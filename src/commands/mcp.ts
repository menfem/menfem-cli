// ABOUTME: `menfem mcp` — stdio↔HTTP bridge to MenFem's remote MCP server, for stdio-only MCP clients
// ABOUTME: One line to wire it up:  claude mcp add menfem -- npx -y menfem mcp

import { createInterface } from 'node:readline';

import { MCP_URL } from '../api.js';

interface JsonRpcMessage {
  jsonrpc?: string;
  id?: number | string | null;
  method?: string;
}

/**
 * MCP stdio transport: newline-delimited JSON-RPC on stdin/stdout. Each
 * incoming message is forwarded verbatim to the remote HTTP endpoint; the
 * response is written back as one line. Notifications (no id) are forwarded
 * but produce no output line, per JSON-RPC 2.0.
 *
 * Optional MENFEM_API_KEY env adds a Bearer header — the same partner keys the
 * developer portal issues; without one the anonymous tool surface is served.
 */
export async function mcpBridge(): Promise<void> {
  const headers: Record<string, string> = { 'content-type': 'application/json' };
  if (process.env.MENFEM_API_KEY) headers.authorization = `Bearer ${process.env.MENFEM_API_KEY}`;

  const rl = createInterface({ input: process.stdin, crlfDelay: Infinity });
  for await (const line of rl) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    let message: JsonRpcMessage;
    try {
      message = JSON.parse(trimmed) as JsonRpcMessage;
    } catch {
      process.stdout.write(
        JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }) + '\n'
      );
      continue;
    }
    const isNotification = message.id === undefined;

    try {
      const res = await fetch(MCP_URL, { method: 'POST', headers, body: trimmed });
      if (isNotification) continue;
      const text = await res.text();
      // The remote answers JSON-RPC even on HTTP errors; pass its body through
      // when it parses, and synthesize a transport error only when it doesn't.
      try {
        JSON.parse(text);
        process.stdout.write(text.replace(/\n/g, '') + '\n');
      } catch {
        process.stdout.write(
          JSON.stringify({
            jsonrpc: '2.0',
            id: message.id ?? null,
            error: { code: -32000, message: `menfem.com answered HTTP ${res.status} with a non-JSON body` },
          }) + '\n'
        );
      }
    } catch (cause) {
      if (isNotification) continue;
      process.stdout.write(
        JSON.stringify({
          jsonrpc: '2.0',
          id: message.id ?? null,
          error: { code: -32000, message: `Could not reach menfem.com: ${(cause as Error).message}` },
        }) + '\n'
      );
    }
  }
}
