import type { ParsedFrontmatter } from './types.ts';

const FM_RX = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;

/** Parses lightweight YAML frontmatter without pulling in heavy parser dependencies. */
export function parseFrontmatter(raw: string): { meta: ParsedFrontmatter; body: string } {
  const m = FM_RX.exec(raw);
  if (!m) return { meta: {}, body: raw };

  const meta: ParsedFrontmatter = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = /^([a-zA-Z0-9_-]+)\s*:\s*(.*)$/.exec(line.trim());
    if (!kv) continue;
    const key = kv[1].toLowerCase();
    const val = kv[2].trim().replace(/^["']|["']$/g, '');
    if (key === 'title' && val) meta.title = val;
    else if (key === 'description' && val) meta.description = val;
    else if (key === 'canonical' && val) meta.canonical = val;
    else if (key === 'noindex') meta.noindex = val.toLowerCase() === 'true';
    else if (key === 'keywords' && val) {
      meta.keywords = val
        .replace(/^\[|\]$/g, '')
        .split(',')
        .map((s) => s.trim().replace(/^["']|["']$/g, ''))
        .filter(Boolean);
    }
  }
  return { meta, body: raw.slice(m[0].length) };
}

export function extractH1(body: string, fallback: string): string {
  let fenced = false;
  for (const line of body.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
    if (fenced) continue;
    const m = /^#\s+(.+?)\s*$/.exec(line.trim());
    if (m) return m[1].trim();
  }
  return fallback;
}

export function extractDescription(body: string, fallback = ''): string {
  const plain = body
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/^\s*:{3,}[a-z]*[^\n]*$/gm, ' ')
    .replace(/^\s*={3,}[^\n]*$/gm, ' ')
    .replace(/^\s*\|.*\|\s*$/gm, ' ')
    .replace(/^\s*[-*_]{3,}\s*$/gm, ' ')
    .replace(/^\s*#{1,6}\s+.+$/gm, ' ')
    .replace(/^\s*>\s?/gm, '')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[`*_#]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!plain) return fallback;
  if (plain.length <= 160) return plain;
  const cut = plain.slice(0, 157);
  const space = cut.lastIndexOf(' ');
  const trimmed = (space > 90 ? cut.slice(0, space) : cut).replace(/[,:;.\-\s]+$/, '');
  return `${trimmed}...`;
}
