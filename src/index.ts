#!/usr/bin/env node
// ABOUTME: menfem — MenFem's receipts in your terminal: prices, spreads, claim checks, search, calls
// ABOUTME: Wraps ONLY the public no-key surface (plus the MCP bridge); every command has --json

import { ApiError } from './api.js';
import { calls } from './commands/calls.js';
import { check } from './commands/check.js';
import { mcpBridge } from './commands/mcp.js';
import { prices } from './commands/prices.js';
import { search } from './commands/search.js';
import { spreads } from './commands/spreads.js';

const HELP = `menfem — MenFem's receipts in your terminal (https://menfem.com)

Usage: menfem <command> [options]

Commands:
  prices     Token Price Index — dated, sourced $/Mtok across providers
             --tier frontier|strong|mid|small   --access open|closed
             --model <substring>                filter by model or provider name
  spreads    Cheapest open vs closed model per tier, and the cost multiple
  check <q>  Search The Primary Record — claims graded against primary filings
  search <q> Search the knowledge base and published articles
  calls      Recent published market calls (views with a public grade, not advice)
  mcp        stdio bridge to MenFem's MCP server, for MCP clients:
               claude mcp add menfem -- npx -y menfem mcp

Options:
  --json     Machine-readable output (every command)
  --help     This help
  --version  Version

No account, no API key, no config. Data carries observation dates and source
URLs — cite the canonical URL printed with each result.`;

interface ParsedArgs {
  command: string | undefined;
  positional: string[];
  flags: Record<string, string | boolean>;
}

export function parseArgs(argv: string[]): ParsedArgs {
  // Bare `menfem --version` / `--help`: no command, everything is flags.
  const command = argv[0]?.startsWith('--') ? undefined : argv[0];
  const rest = command === undefined ? argv : argv.slice(1);
  const positional: string[] = [];
  const flags: Record<string, string | boolean> = {};
  for (let i = 0; i < rest.length; i++) {
    const arg = rest[i];
    if (arg.startsWith('--')) {
      const key = arg.slice(2);
      const next = rest[i + 1];
      if (next !== undefined && !next.startsWith('--')) {
        flags[key] = next;
        i++;
      } else {
        flags[key] = true;
      }
    } else {
      positional.push(arg);
    }
  }
  return { command, positional, flags };
}

async function main(): Promise<void> {
  const { command, positional, flags } = parseArgs(process.argv.slice(2));
  const json = flags.json === true;

  if (flags.version === true || command === 'version') {
    // createRequire, not a JSON import: `with { type: 'json' }` needs Node
    // 20.10+, and the engines floor is 18.
    const { createRequire } = await import('node:module');
    const pkg = createRequire(import.meta.url)('../package.json') as { version: string };
    console.log(pkg.version);
    return;
  }
  if (!command || flags.help === true || command === 'help') {
    console.log(HELP);
    return;
  }

  switch (command) {
    case 'prices':
      console.log(
        await prices({
          tier: typeof flags.tier === 'string' ? flags.tier : undefined,
          access: typeof flags.access === 'string' ? flags.access : undefined,
          model: typeof flags.model === 'string' ? flags.model : undefined,
          json,
        })
      );
      break;
    case 'spreads':
      console.log(await spreads({ json }));
      break;
    case 'check': {
      const query = positional.join(' ').trim();
      if (!query) throw new ApiError('Usage: menfem check "<claim or company>"');
      console.log(await check(query, { json }));
      break;
    }
    case 'search': {
      const query = positional.join(' ').trim();
      if (!query) throw new ApiError('Usage: menfem search <query>');
      console.log(await search(query, { json }));
      break;
    }
    case 'calls':
      console.log(await calls({ json }));
      break;
    case 'mcp':
      await mcpBridge();
      break;
    default:
      console.error(`Unknown command: ${command}\n`);
      console.log(HELP);
      process.exitCode = 2;
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof ApiError ? error.message : String(error));
  process.exitCode = 1;
});
