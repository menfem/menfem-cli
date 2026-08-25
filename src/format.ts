// ABOUTME: Terminal output helpers — aligned tables, money formatting, canonical-URL footers
// ABOUTME: Human output is the default; every command also has --json, which bypasses all of this

/** Render rows as an aligned plain-text table. Never wraps; terminals scroll. */
export function table(headers: string[], rows: string[][]): string {
  const widths = headers.map((h, i) => Math.max(h.length, ...rows.map((r) => (r[i] ?? '').length)));
  const line = (cells: string[]) => cells.map((c, i) => (c ?? '').padEnd(widths[i])).join('  ').trimEnd();
  return [line(headers), line(widths.map((w) => '-'.repeat(w))), ...rows.map(line)].join('\n');
}

/** $/Mtok money cell: whole dollars stay whole, sub-dollar keeps cents. */
export function money(value: number | null | undefined): string {
  if (value == null) return '—';
  return `$${value % 1 === 0 ? value : value.toFixed(2)}`;
}

export function footer(url: string, asOf?: string | null): string {
  const dated = asOf ? ` · as of ${asOf}` : '';
  return `\nSource: ${url}${dated}`;
}
