// ABOUTME: `menfem spreads` — per capability tier, cheapest open vs closed model and the cost multiple
// ABOUTME: The open/closed spread is the Token Price Index's headline derived number

import { BASE_URL, getJson } from '../api.js';
import { footer, money, table } from '../format.js';

interface PricePoint {
  value: number;
  model: string;
}

interface Profile {
  overall?: PricePoint | null;
  open?: PricePoint | null;
  closed?: PricePoint | null;
  multiple?: number | null;
}

interface Tier {
  tier: string;
  models: number;
  byProfile?: Record<string, Profile>;
}

interface SpreadsResponse {
  data: { observedAt: string; tiers: Tier[] };
}

export function spreadRows(tiers: Tier[]): string[][] {
  return tiers.map((t) => {
    const general = t.byProfile?.general ?? {};
    const open = general.open ?? null;
    const closed = general.closed ?? null;
    const multiple =
      general.multiple ??
      (open && closed && open.value > 0 ? closed.value / open.value : null);
    return [
      t.tier,
      String(t.models),
      open ? `${money(open.value)} (${open.model})` : '—',
      closed ? `${money(closed.value)} (${closed.model})` : '—',
      multiple == null ? '—' : `${multiple.toFixed(1)}×`,
    ];
  });
}

export async function spreads(opts: { json: boolean }): Promise<string> {
  const res = await getJson<SpreadsResponse>('/api/v1/inference/spreads');
  if (opts.json) return JSON.stringify(res.data, null, 2);

  const body = table(
    ['Tier', 'Models', 'Cheapest open', 'Cheapest closed', 'Closed/open'],
    spreadRows(res.data.tiers)
  );
  return (
    'Blended $/Mtok on the general workload profile, per capability tier.\n\n' +
    body +
    footer(`${BASE_URL}/markets/inference`, res.data.observedAt)
  );
}
