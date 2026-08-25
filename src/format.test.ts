// ABOUTME: Tests table alignment and money formatting — the human-output layer

import { describe, expect, it } from 'vitest';

import { footer, money, table } from './format.js';

describe('table', () => {
  it('aligns columns to the widest cell', () => {
    const out = table(['A', 'Long header'], [['xx', 'y'], ['x', 'value']]);
    const lines = out.split('\n');
    expect(lines[0]).toBe('A   Long header');
    expect(lines[1]).toBe('--  -----------');
    expect(lines[2]).toBe('xx  y');
    expect(lines[3]).toBe('x   value');
  });

  it('tolerates missing cells', () => {
    expect(() => table(['A', 'B'], [['only-a']])).not.toThrow();
  });
});

describe('money', () => {
  it('keeps whole dollars whole and sub-dollar to cents', () => {
    expect(money(10)).toBe('$10');
    expect(money(0.5)).toBe('$0.50');
    expect(money(2.25)).toBe('$2.25');
  });

  it('renders null as an em dash', () => {
    expect(money(null)).toBe('—');
    expect(money(undefined)).toBe('—');
  });
});

describe('footer', () => {
  it('carries the canonical URL and the as-of date', () => {
    expect(footer('https://menfem.com/markets/inference', '2026-08-18')).toContain('as of 2026-08-18');
    expect(footer('https://menfem.com/x')).not.toContain('as of');
  });
});
