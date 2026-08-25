// ABOUTME: `menfem prices` — the Token Price Index: dated, provenance-stamped $/Mtok by provider
// ABOUTME: Server filters: --tier, --access. Client filter: --model (substring on model/provider)

import { BASE_URL, getJson } from '../api.js';
import { footer, money, table } from '../format.js';

export interface Price {
  provider: string;
  model: string;
  modelSlug: string;
  access: string;
  tier: string;
  inputPerMtok: number;
  outputPerMtok: number;
  cachedInputPerMtok: number | null;
  contextWindow: number | null;
  sourceUrl: string;
  observedAt: string;
}

interface PricesResponse {
  data: Price[];
  meta?: { asOf?: string | null };
}

export function filterByModel(prices: Price[], model: string | undefined): Price[] {
  if (!model) return prices;
  const needle = model.toLowerCase();
  return prices.filter(
    (p) => p.model.toLowerCase().includes(needle) || p.provider.toLowerCase().includes(needle)
  );
}

export async function prices(opts: {
  tier?: string;
  access?: string;
  model?: string;
  json: boolean;
}): Promise<string> {
  const params = new URLSearchParams();
  if (opts.tier) params.set('tier', opts.tier);
  if (opts.access) params.set('access', opts.access);
  const qs = params.size ? `?${params}` : '';
  const res = await getJson<PricesResponse>(`/api/v1/inference/prices${qs}`);
  const rows = filterByModel(res.data, opts.model);

  if (opts.json) return JSON.stringify({ data: rows, meta: res.meta ?? {} }, null, 2);
  if (rows.length === 0) return 'No prices match that filter.';

  const body = table(
    ['Provider', 'Model', 'Tier', 'Access', 'In $/M', 'Out $/M', 'Cached', 'Observed'],
    rows.map((p) => [
      p.provider,
      p.model,
      p.tier,
      p.access,
      money(p.inputPerMtok),
      money(p.outputPerMtok),
      money(p.cachedInputPerMtok),
      p.observedAt,
    ])
  );
  return body + footer(`${BASE_URL}/markets/inference`, res.meta?.asOf);
}
