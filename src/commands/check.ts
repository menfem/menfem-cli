// ABOUTME: `menfem check` — search The Primary Record: market-moving claims graded against primary documents
// ABOUTME: Each claim carries a sourcing grade (anonymous / named / official-filing) and what the filings say

import { BASE_URL, callTool } from '../api.js';

interface ClaimsResponse {
  query: string;
  count: number;
  claims: Array<Record<string, unknown>>;
}

const CLAIM_FIELDS = ['claim', 'title', 'grade', 'sourcing', 'status', 'verdict', 'company', 'url'] as const;

export function renderClaim(claim: Record<string, unknown>): string {
  const lines: string[] = [];
  for (const field of CLAIM_FIELDS) {
    const value = claim[field];
    if (typeof value === 'string' && value.trim()) lines.push(`  ${field}: ${value}`);
  }
  // Anything else the record carries that we did not anticipate still prints —
  // the ledger's fields may grow, and hiding them would misreport the record.
  for (const [key, value] of Object.entries(claim)) {
    if ((CLAIM_FIELDS as readonly string[]).includes(key)) continue;
    if (typeof value === 'string' && value.trim() && value.length < 200) lines.push(`  ${key}: ${value}`);
  }
  return lines.join('\n');
}

export async function check(query: string, opts: { json: boolean }): Promise<string> {
  const res = await callTool<ClaimsResponse>('checkClaim', { query });
  if (opts.json) return JSON.stringify(res, null, 2);

  if (res.count === 0) {
    return (
      `No graded claims match "${query}" in The Primary Record yet.\n` +
      `The record grades market-moving claims against companies' own filings: ${BASE_URL}/markets/sources`
    );
  }
  const blocks = res.claims.map((claim, i) => `${i + 1}.\n${renderClaim(claim)}`);
  return `${res.count} graded claim(s) for "${query}":\n\n${blocks.join('\n\n')}`;
}
