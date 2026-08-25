// ABOUTME: Tests the argv parser — flags with values, boolean flags, positionals

import { describe, expect, it } from 'vitest';

import { parseArgs } from './index.js';

describe('parseArgs', () => {
  it('separates command, positionals, and flags', () => {
    const parsed = parseArgs(['check', 'openai', 'loses', 'money', '--json']);
    expect(parsed.command).toBe('check');
    expect(parsed.positional).toEqual(['openai', 'loses', 'money']);
    expect(parsed.flags.json).toBe(true);
  });

  it('binds a value to a flag when one follows', () => {
    const parsed = parseArgs(['prices', '--tier', 'frontier', '--json']);
    expect(parsed.flags.tier).toBe('frontier');
    expect(parsed.flags.json).toBe(true);
  });

  it('handles no command at all', () => {
    expect(parseArgs([]).command).toBeUndefined();
  });

  it('treats a bare flag invocation as flags, not a command', () => {
    const parsed = parseArgs(['--version']);
    expect(parsed.command).toBeUndefined();
    expect(parsed.flags.version).toBe(true);
  });
});
