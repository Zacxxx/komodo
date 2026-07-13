use std::{collections::VecDeque, path::Path, process::Stdio};

use anyhow::{Context, bail};
use serde_json::{Value, json};
use tokio::{
    io::{AsyncBufReadExt, AsyncWriteExt, BufReader},
    process::{Child, ChildStdin, ChildStdout, Command},
};

/// A small transport client for the stable Codex App Server JSONL protocol.
///
/// It deliberately keeps protocol values as JSON. A production build should generate
/// version-matched schemas with `codex app-server generate-json-schema` in the runner image.
pub struct CodexAppServer {
    _child: Child,
    stdin: ChildStdin,
    stdout: BufReader<ChildStdout>,
    next_id: u64,
    queued_notifications: VecDeque<Value>,
}

impl CodexAppServer {
    pub async fn spawn(
        executable: &str,
        extra_args: &[String],
        cwd: &Path,
    ) -> anyhow::Result<Self> {
        let mut command = Command::new(executable);
        command
            .args(["app-server", "--listen", "stdio://"])
            .args(extra_args)
            .current_dir(cwd)
            .stdin(Stdio::piped())
            .stdout(Stdio::piped())
            .stderr(Stdio::inherit())
            .kill_on_drop(true);
        let mut child = command
            .spawn()
            .context("failed to start Codex App Server")?;
        let stdin = child
            .stdin
            .take()
            .context("Codex App Server stdin was not piped")?;
        let stdout = child
            .stdout
            .take()
            .context("Codex App Server stdout was not piped")?;
        let mut server = Self {
            _child: child,
            stdin,
            stdout: BufReader::new(stdout),
            next_id: 1,
            queued_notifications: VecDeque::new(),
        };
        server.initialize().await?;
        Ok(server)
    }

    async fn initialize(&mut self) -> anyhow::Result<()> {
        self.request(
            "initialize",
            json!({
                "clientInfo": {
                    "name": "komodo",
                    "title": "Komodo Book Studio",
                    "version": env!("CARGO_PKG_VERSION")
                }
            }),
        )
        .await?;
        self.notify("initialized", json!({})).await
    }

    pub async fn list_models(&mut self) -> anyhow::Result<Value> {
        self.request("model/list", json!({ "limit": 50, "includeHidden": false }))
            .await
    }

    pub async fn start_thread(
        &mut self,
        cwd: &Path,
        model: Option<&str>,
    ) -> anyhow::Result<String> {
        let mut params = json!({ "cwd": cwd.to_string_lossy() });
        if let Some(model) = model {
            params["model"] = Value::String(model.to_owned());
        }
        let result = self.request("thread/start", params).await?;
        result
            .pointer("/thread/id")
            .and_then(Value::as_str)
            .map(ToOwned::to_owned)
            .context("thread/start response did not include thread.id")
    }

    pub async fn start_turn(&mut self, thread_id: &str, text: &str) -> anyhow::Result<Value> {
        self.request(
            "turn/start",
            json!({
                "threadId": thread_id,
                "input": [{ "type": "text", "text": text }]
            }),
        )
        .await
    }

    pub async fn interrupt_turn(
        &mut self,
        thread_id: &str,
        turn_id: &str,
    ) -> anyhow::Result<Value> {
        self.request(
            "turn/interrupt",
            json!({ "threadId": thread_id, "turnId": turn_id }),
        )
        .await
    }

    pub async fn next_notification(&mut self) -> anyhow::Result<Value> {
        if let Some(notification) = self.queued_notifications.pop_front() {
            return Ok(notification);
        }
        loop {
            let message = self.read_message().await?;
            if message.get("id").is_none() {
                return Ok(message);
            }
        }
    }

    async fn request(&mut self, method: &str, params: Value) -> anyhow::Result<Value> {
        let id = self.next_id;
        self.next_id += 1;
        self.write_message(&json!({ "method": method, "id": id, "params": params }))
            .await?;
        loop {
            let message = self.read_message().await?;
            if message.get("id").and_then(Value::as_u64) == Some(id) {
                if let Some(error) = message.get("error") {
                    bail!("Codex App Server {method} failed: {error}");
                }
                return message
                    .get("result")
                    .cloned()
                    .context("response did not include result");
            }
            if message.get("id").is_none() {
                self.queued_notifications.push_back(message);
            }
        }
    }

    async fn notify(&mut self, method: &str, params: Value) -> anyhow::Result<()> {
        self.write_message(&json!({ "method": method, "params": params }))
            .await
    }

    async fn write_message(&mut self, message: &Value) -> anyhow::Result<()> {
        let mut encoded = serde_json::to_vec(message)?;
        encoded.push(b'\n');
        self.stdin.write_all(&encoded).await?;
        self.stdin.flush().await?;
        Ok(())
    }

    async fn read_message(&mut self) -> anyhow::Result<Value> {
        let mut line = String::new();
        let bytes = self.stdout.read_line(&mut line).await?;
        if bytes == 0 {
            bail!("Codex App Server closed its output stream");
        }
        serde_json::from_str(&line).context("Codex App Server emitted invalid JSONL")
    }
}
