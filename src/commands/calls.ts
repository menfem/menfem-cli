// ABOUTME: `menfem calls` — recent published market calls, each a stated falsifiable view, never advice
// ABOUTME: The scored public record for every resolved call lives at /markets/track-record

import { BASE_URL, callTool } from '../api.js';
import { table } from '../format.js';

interface MarketCall {
  slug: string;
  title: string;
  direction?: string | null;
  conviction?: string | null;
  timeframe?: string | null;
  ticker?: string | null;
  publishedAt?: string | null;
  url?: string;
}

interface CallsResponse {
  count: number;
  marketCalls: MarketCall[];
}

export async function calls(opts: { json: boolean }): Promise<string> {
  const res = await callTool<CallsResponse>('getRecentMarketCalls', {});
  if (opts.json) return JSON.stringify(res, null, 2);
  if (res.count === 0) return `No published calls right now. The record: ${BASE_URL}/markets/track-record`;

  const body = table(
    ['Ticker', 'Direction', 'Conviction', 'Timeframe', 'Published', 'Title'],
    res.marketCalls.map((c) => [
      c.ticker ?? '—',
      c.direction ?? '—',
      c.conviction ?? '—',
      c.timeframe ?? '—',
      c.publishedAt ? c.publishedAt.slice(0, 10) : '—',
      c.title,
    ])
  );
  return (
    body +
    `\n\nEvery call is a stated, falsifiable view with a public grade — never advice.` +
    `\nThe scored record: ${BASE_URL}/markets/track-record`
  );
}
