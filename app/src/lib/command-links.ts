export interface CommandMeta {
  name: string;
  anchor: string;
  category: string;
  description: string;
  options: string[];
  needs: string | null;
  kind: string;
}

export interface PageMeta {
  title: string;
  section: string;
}

const CMD_RX = /^\/([a-z0-9_-]+(?:\s+[a-z0-9_-]+){0,2})$/i;

export function commandAnchorId(raw: string): string {
  const slug = raw
    .trim()
    .replace(/^\/+/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug ? `cmd-${slug}` : '';
}

export function resolveCommandRef(
  raw: string,
  commands?: Record<string, CommandMeta>,
): CommandMeta | null {
  if (!commands) return null;
  const m = CMD_RX.exec(raw.trim());
  if (!m) return null;
  const normalized = m[1].toLowerCase().replace(/\s+/g, ' ');
  if (commands[normalized]) return commands[normalized];
  const base = normalized.split(' ')[0];
  return commands[base] ?? null;
}
