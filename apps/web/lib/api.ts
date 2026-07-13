import type { BookCommand, CommandEnvelope } from "@komodo/book-model";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export async function sendCommand(bookId: string, command: BookCommand, expectedVersion = 1) {
  const envelope: CommandEnvelope = {
    id: crypto.randomUUID(),
    bookId,
    expectedVersion,
    command,
    source: "human",
  };

  const response = await fetch(`${API_URL}/v1/books/${bookId}/commands`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(envelope),
  });

  if (!response.ok) throw new Error(`Command failed with status ${response.status}`);
  return response.json();
}
