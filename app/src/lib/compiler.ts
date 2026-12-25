import { createCompiler } from '@fumadocs/mdx-remote';
import rehypeKatex from 'rehype-katex';
import remarkMath from 'remark-math';

type MdNode = {
  type: string;
  value?: string;
  children?: MdNode[];
  data?: { hName?: string; hProperties?: Record<string, unknown> };
};

const BLOCK_KINDS = new Set([
  'details',
  'tip',
  'info',
  'warning',
  'steps',
  'cards',
  'flow',
  'tabs',
  'discord',
  'demo',
]);

const OPEN_RX = /^:::([a-z]+)(?:[ \t]+([^\n]+))?(?:\n|$)/;
const CLOSE_LINE_RX = /(?:^|\n):::[ \t]*$/;
const TAB_LINE_RX = /^===[ \t]+([^\n]+)(?:\n|$)/;

const DEFAULT_TITLES: Record<string, string> = {
  details: 'Details',
  tip: 'Tip',
  info: 'Note',
  warning: 'Heads up',
};

function makeEl(tag: string, props: Record<string, unknown>, children: MdNode[] = []): MdNode {
  return {
    type: `docs_${tag}`,
    data: { hName: tag, hProperties: props },
    children,
  };
}

function paragraphFirstText(node: MdNode): string | null {
  if (node.type !== 'paragraph' || !node.children?.length) return null;
  const first = node.children[0];
  return first.type === 'text' && typeof first.value === 'string' ? first.value : null;
}

function inlineToText(node: MdNode): string {
  if (typeof node.value === 'string') return node.value;
  if (node.children?.length) return node.children.map(inlineToText).join('');
  return '';
}

function consumeHeaderLine(
  children: MdNode[],
  prefixLen: number,
): { header: string; rest: MdNode[] } {
  const rest = children.map((c) => ({ ...c }));
  let header = '';
  let first = true;
  while (rest.length > 0) {
    const cur = rest[0];
    if (cur.type === 'text' && typeof cur.value === 'string') {
      const val = first ? cur.value.slice(prefixLen) : cur.value;
      first = false;
      const nl = val.indexOf('\n');
      if (nl >= 0) {
        header += val.slice(0, nl);
        const after = val.slice(nl + 1);
        if (after) rest[0] = { ...cur, value: after };
        else rest.shift();
        break;
      }
      header += val;
      rest.shift();
      continue;
    }
    first = false;
    if (cur.type === 'break') {
      rest.shift();
      break;
    }
    header += inlineToText(cur);
    rest.shift();
  }
  return { header: header.trim(), rest };
}

function trimOpeningMarker(
  node: MdNode,
): { kind: string; title: string; remainder: MdNode | null; selfClosed: boolean } | null {
  const firstVal = paragraphFirstText(node);
  if (firstVal === null) return null;
  const m = OPEN_RX.exec(firstVal);
  if (!m || !BLOCK_KINDS.has(m[1])) return null;
  const kind = m[1];
  const prefixLen = 3 + kind.length;
  const { header: title, rest: children } = consumeHeaderLine(node.children!, prefixLen);

  let selfClosed = false;
  if (children.length > 0) {
    const last = children[children.length - 1];
    if (last.type === 'text' && typeof last.value === 'string' && CLOSE_LINE_RX.test(last.value)) {
      selfClosed = true;
      const cleaned = last.value.replace(CLOSE_LINE_RX, '');
      if (cleaned) last.value = cleaned;
      else children.pop();
    }
  }
  return { kind, title, remainder: children.length > 0 ? { ...node, children } : null, selfClosed };
}

function stripClosingMarker(node: MdNode): { matched: boolean; remainder: MdNode | null } {
  if (!node.children?.length) return { matched: false, remainder: node };
  if (node.type === 'paragraph') {
    const last = node.children[node.children.length - 1];
    if (last.type !== 'text' || typeof last.value !== 'string' || !CLOSE_LINE_RX.test(last.value)) {
      return { matched: false, remainder: node };
    }
    const children = node.children.map((c) => ({ ...c }));
    const cleaned = last.value.replace(CLOSE_LINE_RX, '');
    if (cleaned) children[children.length - 1].value = cleaned;
    else children.pop();
    return { matched: true, remainder: children.length > 0 ? { ...node, children } : null };
  }
  if (node.type === 'list' || node.type === 'listItem' || node.type === 'blockquote') {
    const lastIdx = node.children.length - 1;
    const inner = stripClosingMarker(node.children[lastIdx]);
    if (!inner.matched) return { matched: false, remainder: node };
    const children = node.children.slice(0, lastIdx);
    if (inner.remainder) children.push(inner.remainder);
    return { matched: true, remainder: children.length > 0 ? { ...node, children } : null };
  }
  return { matched: false, remainder: node };
}

function splitTabs(body: MdNode[]): MdNode[] {
  const panels: { label: string; children: MdNode[] }[] = [];
  let current: { label: string; children: MdNode[] } | null = null;

  for (const node of body) {
    const firstVal = paragraphFirstText(node);
    const m = firstVal !== null ? TAB_LINE_RX.exec(firstVal) : null;
    if (m) {
      const { header, rest } = consumeHeaderLine(node.children!, 3);
      const label = header || 'Tab';
      current = { label, children: [] };
      panels.push(current);
      if (rest.length > 0) current.children.push({ ...node, children: rest });
      continue;
    }
    if (!current) {
      current = { label: 'Overview', children: [] };
      panels.push(current);
    }
    current.children.push(node);
  }

  return panels.map((p) =>
    makeEl('div', { 'data-docs-tab': p.label, className: ['docs-tab-panel'] }, p.children),
  );
}

function buildBlockNode(kind: string, title: string, body: MdNode[]): MdNode {
  if (kind === 'details') {
    return makeEl('details', { className: ['docs-accordion'] }, [
      makeEl('summary', { className: ['docs-accordion-summary'] }, [
        { type: 'text', value: title || DEFAULT_TITLES.details },
      ]),
      makeEl('div', { className: ['docs-accordion-body'] }, body),
    ]);
  }
  if (kind === 'tip' || kind === 'info' || kind === 'warning') {
    return makeEl('div', { className: ['docs-callout', `docs-callout-${kind}`] }, [
      makeEl('p', { className: ['docs-callout-title'] }, [
        { type: 'text', value: title || DEFAULT_TITLES[kind] },
      ]),
      makeEl('div', { className: ['docs-callout-body'] }, body),
    ]);
  }
  if (kind === 'steps') return makeEl('div', { className: ['docs-steps'] }, body);
  if (kind === 'cards') return makeEl('div', { className: ['docs-cards'] }, body);
  if (kind === 'flow') return buildFlowNode(title, body);
  if (kind === 'tabs') return makeEl('div', { 'data-docs-tabs': 'true', className: ['docs-tabs'] }, splitTabs(body));
  if (kind === 'discord') {
    const embedChildren: MdNode[] = [];
    if (title) embedChildren.push(makeEl('p', { className: ['docs-discord-title'] }, [{ type: 'text', value: title }]));
    embedChildren.push(...body);
    return makeEl('div', { className: ['docs-discord'] }, [
      makeEl('div', { className: ['docs-discord-head'] }, [
        makeEl('span', { className: ['docs-discord-bot'] }, [{ type: 'text', value: 'Aserith' }]),
        makeEl('span', { className: ['docs-discord-tag'] }, [{ type: 'text', value: 'APP' }]),
      ]),
      makeEl('div', { className: ['docs-discord-embed'] }, embedChildren),
    ]);
  }
  if (kind === 'demo') return makeEl('div', { 'data-docs-demo': title || 'verification' }, []);
  return makeEl('div', {}, body);
}

function buildFlowNode(title: string, body: MdNode[]): MdNode {
  const items: string[] = [];
  for (const node of body) {
    if (node.type === 'list' && node.children?.length) {
      for (const li of node.children) {
        const txt = inlineToText(li).trim();
        if (txt) items.push(txt);
      }
    } else {
      const raw = inlineToText(node).trim();
      for (const line of raw.split('\n')) {
        const clean = line.replace(/^[-*]\s+/, '').trim();
        if (clean) items.push(clean);
      }
    }
  }
  const nodes: MdNode[] = [];
  items.forEach((entry, idx) => {
    if (idx > 0) {
      nodes.push(makeEl('span', { className: ['docs-flow-arrow'], 'aria-hidden': 'true' }, []));
    }
    const [label, ...rest] = entry.split('|');
    const sub = rest.join('|').trim();
    const inner: MdNode[] = [makeEl('strong', { className: ['docs-flow-title'] }, [{ type: 'text', value: label.trim() }])];
    if (sub) {
      inner.push(makeEl('span', { className: ['docs-flow-sub'] }, [{ type: 'text', value: sub }]));
    }
    nodes.push(makeEl('div', { className: ['docs-flow-node'] }, inner));
  });
  const children: MdNode[] = [];
  if (title) {
    children.push(makeEl('p', { className: ['docs-flow-label'] }, [{ type: 'text', value: title }]));
  }
  children.push(makeEl('div', { className: ['docs-flow-track'] }, nodes));
  return makeEl('figure', { className: ['docs-flow'], role: 'img', 'aria-label': items.map((s) => s.replace(/\s*\|\s*/, ': ')).join(' -> ') }, children);
}

function transformChildren(parent: MdNode) {
  if (!parent.children?.length) return;
  const out: MdNode[] = [];
  for (let i = 0; i < parent.children.length; i++) {
    const node = parent.children[i];
    const opened = trimOpeningMarker(node);
    if (!opened) {
      transformChildren(node);
      out.push(node);
      continue;
    }
    if (opened.selfClosed || (opened.kind === 'demo' && !opened.remainder)) {
      out.push(buildBlockNode(opened.kind, opened.title, opened.remainder ? [opened.remainder] : []));
      continue;
    }
    const body: MdNode[] = opened.remainder ? [opened.remainder] : [];
    let closed = false;
    let j = i + 1;
    for (; j < parent.children.length; j++) {
      const candidate = parent.children[j];
      const closing = stripClosingMarker(candidate);
      if (closing.matched) {
        if (closing.remainder) body.push(closing.remainder);
        closed = true;
        break;
      }
      transformChildren(candidate);
      body.push(candidate);
    }
    if (closed) {
      out.push(buildBlockNode(opened.kind, opened.title, body));
      i = j;
    } else {
      out.push(node);
    }
  }
  parent.children = out;
}

export function remarkDocsBlocks() {
  return (tree: MdNode) => {
    transformChildren(tree);
  };
}

export const compiler = createCompiler({
  format: 'md',
  remarkImageOptions: false,
  rehypeCodeOptions: { fallbackLanguage: 'text' },
  remarkPlugins: (v) => [...v, remarkMath, remarkDocsBlocks],
  rehypePlugins: (v) => [rehypeKatex, ...v],
});
