// ABOUTME: Tests the client-side model filter and the spreads row derivation

import { describe, expect, it } from 'vitest';

import { filterByModel, type Price } from './prices.js';
import { spreadRows } from './spreads.js';

const price = (model: string, provider: string): Price =>
  ({ model, provider } as unknown as Price);

describe('filterByModel', () => {
  const rows = [price('Claude Fable 5', 'anthropic'), price('Gemini 3.1 Pro', 'google')];

  it('matches model name or provider, case-insensitive', () => {
    expect(filterByModel(rows, 'fable')).toHaveLength(1);
    expect(filterByModel(rows, 'GOOGLE')).toHaveLength(1);
    expect(filterByModel(rows, undefined)).toHaveLength(2);
  });
});

describe('spreadRows', () => {
  it('derives the closed/open multiple when the API does not send one', () => {
    const rows = spreadRows([
      {
        tier: 'frontier',
        models: 8,
        byProfile: {
          general: {
            open: { value: 6, model: 'Kimi K3' },
            closed: { value: 3, model: 'Grok 4.6' },
          },
        },
      },
    ]);
    expect(rows[0][4]).toBe('0.5×');
  });

  it('renders missing halves as em dashes', () => {
    const rows = spreadRows([{ tier: 'small', models: 2 }]);
    expect(rows[0]).toEqual(['small', '2', '—', '—', '—']);
  });
});
