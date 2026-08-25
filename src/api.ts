// ABOUTME: HTTP client for MenFem's public surface — the v1 REST API and the anonymous MCP tools
// ABOUTME: Zero dependencies; Node 18+ built-in fetch. No API key anywhere — this wraps only open endpoints

export const BASE_URL = process.env.MENFEM_BASE_URL ?? 'https://menfem.com';
export const MCP_URL = `${BASE_URL}/api/mcp/menfem`;

const USER_AGENT = `menfem-cli/${process.env.npm_package_version ?? '0.1.0'}`;

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status?: number
  ) {
    super(message);
  }
}

export async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { accept: 'application/json', 'user-agent': USER_AGENT },
  });
  if (!res.ok) {
    throw new ApiError(`GET ${path} failed: HTTP ${res.status}`, res.status);
  }
  return (await res.json()) as T;
}

interface JsonRpcResponse {
  result?: { content?: Array<{ type: string; text?: string }>; isError?: boolean };
  error?: { code: number; message: string };
}

/**
 * Call one anonymous MCP tool and return its parsed payload. The server wraps
 * every tool result in an MCP text content block holding JSON — unwrap it.
 */
export async function callTool<T>(name: string, args: Record<string, unknown> = {}): Promise<T> {
  const res = await fetch(MCP_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'user-agent': USER_AGENT },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/call',
      params: { name, arguments: args },
    }),
  });
  if (!res.ok) {
    throw new ApiError(`MCP ${name} failed: HTTP ${res.status}`, res.status);
  }
  const body = (await res.json()) as JsonRpcResponse;
  if (body.error) {
    throw new ApiError(`MCP ${name} failed: ${body.error.message}`);
  }
  const text = body.result?.content?.[0]?.text;
  if (typeof text !== 'string') {
    throw new ApiError(`MCP ${name} returned no content`);
  }
  if (body.result?.isError) {
    throw new ApiError(`MCP ${name}: ${text}`);
  }
  return JSON.parse(text) as T;
}
