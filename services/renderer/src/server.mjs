import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const port = Number(process.env.RENDERER_PORT ?? 4100);
const maxBodyBytes = Number(process.env.RENDERER_MAX_BODY_BYTES ?? 8_000_000);
const renderTimeoutMs = Number(process.env.RENDERER_TIMEOUT_MS ?? 45_000);
const allowRemoteAssets = process.env.RENDERER_ALLOW_REMOTE_ASSETS === "true";

const server = createServer(async (request, response) => {
  response.setHeader("x-content-type-options", "nosniff");
  if (request.method === "GET" && request.url === "/healthz") {
    return json(response, 200, { status: "ok", service: "komodo-renderer" });
  }
  if (request.method !== "POST" || request.url !== "/render") {
    return json(response, 404, { code: "not_found" });
  }

  let workspace;
  try {
    const body = await readJson(request);
    validate(body);
    workspace = await mkdtemp(join(tmpdir(), "komodo-render-"));
    const sourcePath = join(workspace, "publication.html");
    const outputPath = join(workspace, "publication.pdf");
    await writeFile(sourcePath, publication(body.html, body.css ?? ""), "utf8");
    const diagnostics = await runVivliostyle(sourcePath, outputPath);
    const pdf = await readFile(outputPath);
    response.writeHead(200, {
      "content-type": "application/pdf",
      "content-length": pdf.byteLength,
      "x-komodo-render-diagnostics": Buffer.from(JSON.stringify(diagnostics)).toString("base64url"),
    });
    response.end(pdf);
  } catch (error) {
    const status =
      error?.code === "BODY_TOO_LARGE" ? 413 : error?.code === "INVALID_INPUT" ? 422 : 500;
    json(response, status, {
      code: error?.code ?? "render_failed",
      message: String(error?.message ?? error),
    });
  } finally {
    if (workspace) await rm(workspace, { recursive: true, force: true });
  }
});

server.listen(port, "0.0.0.0", () => console.log(`Komodo renderer listening on ${port}`));

async function readJson(request) {
  let size = 0;
  const chunks = [];
  for await (const chunk of request) {
    size += chunk.byteLength;
    if (size > maxBodyBytes)
      throw typedError("BODY_TOO_LARGE", "Render input exceeds the configured limit");
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

function validate(body) {
  if (!body || typeof body.html !== "string" || body.html.length === 0)
    throw typedError("INVALID_INPUT", "html is required");
  const source = `${body.html}\n${body.css ?? ""}`.toLowerCase();
  if (source.includes("<script") || source.includes("javascript:"))
    throw typedError("INVALID_INPUT", "Executable content is not allowed");
  if (!allowRemoteAssets && /(https?:)?\/\//.test(source))
    throw typedError("INVALID_INPUT", "Remote assets are disabled");
}

function publication(html, css) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>@page { size: A5; margin: 0; } html, body { margin: 0; } ${css}</style></head><body>${html}</body></html>`;
}

function runVivliostyle(source, output) {
  return new Promise((resolve, reject) => {
    const diagnostics = [];
    const child = spawn("vivliostyle", ["build", source, "-o", output, "--press-ready"], {
      stdio: ["ignore", "ignore", "pipe"],
    });
    child.stderr.setEncoding("utf8");
    child.stderr.on("data", (chunk) => diagnostics.push(chunk.trim()));
    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      reject(typedError("RENDER_TIMEOUT", "Render exceeded its time limit"));
    }, renderTimeoutMs);
    child.once("error", (error) => {
      clearTimeout(timer);
      reject(error);
    });
    child.once("exit", (code) => {
      clearTimeout(timer);
      if (code === 0) resolve(diagnostics.filter(Boolean));
      else
        reject(
          typedError(
            "VIVLIOSTYLE_FAILED",
            diagnostics.join("\n") || `Vivliostyle exited with ${code}`,
          ),
        );
    });
  });
}

function typedError(code, message) {
  return Object.assign(new Error(message), { code });
}
function json(response, status, body) {
  const payload = JSON.stringify(body);
  response.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(payload),
  });
  response.end(payload);
}
