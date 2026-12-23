import Link from 'next/link';
import React from 'react';
import type { MDXComponents } from 'mdx/types';
import HeadingAnchor from './HeadingAnchor';
import DocVideo from './DocVideo';
import DocCodeBlock from './DocCodeBlock';
import DocTabs from './DocTabs';
import DocImage from './DocImage';
import { normalizePath, rewriteDocHref } from '@/lib/tree';
import { commandAnchorId, resolveCommandRef, type CommandMeta, type PageMeta } from '@/lib/command-links';

export interface DocsMdxContext {
  service: string;
  appUrl?: string;
  currentPath?: string;
  pages?: Record<string, PageMeta>;
  commands?: Record<string, CommandMeta>;
}

const DASHBOARD_ROUTE_RX = /^\/dashboard\/(?:<id>|\[id\])(?:\/([a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*))?$/;

const plainText = (node: React.ReactNode): string =>
  typeof node === 'string' || typeof node === 'number'
    ? String(node)
    : Array.isArray(node)
      ? node.map(plainText).join('')
      : node && typeof node === 'object' && 'props' in node
        ? plainText((node as React.ReactElement<{ children?: React.ReactNode }>).props.children)
        : '';

function makeDocLink(ctx: DocsMdxContext) {
  const currentNorm = ctx.currentPath ? normalizePath(ctx.currentPath) : '';
  return function DocLink({ href = '', children, ...rest }: React.ComponentProps<'a'>) {
    const dashMatch = DASHBOARD_ROUTE_RX.exec(href.trim());
    if (dashMatch && ctx.appUrl) {
      const sub = dashMatch[1] ? `?pick=${encodeURIComponent(dashMatch[1])}` : '';
      return (
        <a href={`${ctx.appUrl.replace(/\/+$/, '')}/dashboard${sub}`} target="_blank" rel="noopener noreferrer" className="docs-server-link">
          {children}
        </a>
      );
    }
    const safe = rewriteDocHref(href, ctx.service);
    if (safe.kind === 'invalid') return <span>{children}</span>;
    if (safe.kind === 'mailto' || safe.kind === 'hash') return <a href={safe.href} {...rest}>{children}</a>;
    if (safe.kind === 'external') {
      return <a href={safe.href} target="_blank" rel="noopener noreferrer" {...rest}>{children}</a>;
    }
    const targetNorm = normalizePath(safe.href);
    const meta = ctx.pages?.[targetNorm];
    if (meta && targetNorm !== currentNorm) {
      return (
        <span className="docs-ref-wrap">
          <Link href={safe.href} className="docs-ref-link">{children}</Link>
          <span className="docs-ref-card" role="tooltip">
            <span className="docs-ref-meta">{meta.section}</span>
            <span className="docs-ref-title">{meta.title}</span>
            <span className="docs-ref-foot">{safe.href}</span>
          </span>
        </span>
      );
    }
    return <Link href={safe.href}>{children}</Link>;
  };
}

function makeDocCode(ctx: DocsMdxContext) {
  const isCommandsPage = normalizePath(ctx.currentPath ?? '') === `/${ctx.service}/reference/commands`;
  return function DocCode({ children, className, ...rest }: React.ComponentProps<'code'>) {
    if (!className && typeof children === 'string') {
      const dashMatch = DASHBOARD_ROUTE_RX.exec(children.trim());
      if (dashMatch && ctx.appUrl) {
        const sub = dashMatch[1] ? `?pick=${encodeURIComponent(dashMatch[1])}` : '';
        return (
          <a href={`${ctx.appUrl.replace(/\/+$/, '')}/dashboard${sub}`} target="_blank" rel="noopener noreferrer" className="docs-server-code">
            <code>{children}</code>
          </a>
        );
      }
      if (!isCommandsPage) {
        const cmd = resolveCommandRef(children, ctx.commands);
        if (cmd && cmd.anchor) {
          return (
            <span className="docs-ref-wrap">
              <Link href={`/${ctx.service}/reference/commands#${cmd.anchor}`} className="docs-cmd-code">
                <code>{children}</code>
              </Link>
              <span className="docs-ref-card" role="tooltip">
                <span className="docs-ref-meta">/{cmd.name} · {cmd.category}</span>
                {cmd.description && <span className="docs-ref-desc">{cmd.description}</span>}
                {(cmd.options.length > 0 || cmd.needs) && (
                  <span className="docs-ref-foot">
                    {cmd.options.length > 0 ? `Options: ${cmd.options.join(', ')}` : ''}
                    {cmd.options.length > 0 && cmd.needs ? ' · ' : ''}
                    {cmd.needs ? `Needs: ${cmd.needs}` : ''}
                  </span>
                )}
              </span>
            </span>
          );
        }
      }
    }
    return <code className={className} {...rest}>{children}</code>;
  };
}

function makeDocTr(isCommandsPage: boolean) {
  return function DocTr({ children, className, ...rest }: React.ComponentProps<'tr'>) {
    if (isCommandsPage) {
      const cells = React.Children.toArray(children).filter(React.isValidElement);
      const first = cells[0] as React.ReactElement<{ children?: React.ReactNode }> | undefined;
      if (first && first.type === 'td') {
        const text = plainText(first.props.children).trim();
        if (text.startsWith('/')) {
          const anchor = commandAnchorId(text);
          if (anchor) {
            return (
              <tr id={anchor} className={className ? `${className} docs-cmd-row` : 'docs-cmd-row'} {...rest}>
                {children}
              </tr>
            );
          }
        }
      }
    }
    return <tr className={className} {...rest}>{children}</tr>;
  };
}

function heading(Tag: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6', isCommandsPage = false) {
  function DocHeading({ id, children, ...rest }: React.ComponentProps<'h2'>) {
    let cmdAnchor: string | null = null;
    if (isCommandsPage && Tag === 'h3') {
      const m = /^\/([a-z0-9_-]+)/i.exec(plainText(children).trim());
      if (m) cmdAnchor = commandAnchorId(m[1]);
    }
    return (
      <Tag id={id} {...rest}>
        {cmdAnchor && cmdAnchor !== id && <span id={cmdAnchor} className="docs-cmd-anchor" aria-hidden />}
        {children}
        {id && <HeadingAnchor id={id} label={plainText(children)} />}
      </Tag>
    );
  }
  return DocHeading;
}

function makeDocMedia(service: string) {
  return function DocMedia({ src, alt, ...rest }: React.ComponentProps<'img'>) {
    if (typeof src !== 'string' || !src.trim()) return null;
    const trimmed = src.trim();
    const resolved =
      trimmed.startsWith('/images/') || trimmed.startsWith('images/')
        ? `/assets/${service}/${trimmed.replace(/^\/+/, '')}`
        : trimmed;
    if (/\.(webm|mp4)(?:[?#].*)?$/i.test(resolved)) {
      return <DocVideo src={resolved} alt={alt} />;
    }
    return <DocImage src={resolved} alt={alt ?? ''} className="doc-media w-full rounded-xl my-4" />;
  };
}

function DocDiv(props: React.ComponentProps<'div'> & { 'data-docs-tabs'?: string; 'data-docs-demo'?: string }) {
  if (props['data-docs-tabs'] === 'true') return <DocTabs>{props.children}</DocTabs>;
  if (props['data-docs-demo']) {
    return (
      <div className="docs-callout docs-callout-info">
        <p className="docs-callout-title">Interactive demo</p>
        <div className="docs-callout-body">
          <p>Try the full interactive verification simulator directly inside the Aserith dashboard.</p>
        </div>
      </div>
    );
  }
  return <div {...props} />;
}

export function getMDXComponents(ctx: DocsMdxContext, components?: MDXComponents) {
  const isCommandsPage = normalizePath(ctx.currentPath ?? '') === `/${ctx.service}/reference/commands`;
  return {
    a: makeDocLink(ctx),
    code: makeDocCode(ctx),
    tr: makeDocTr(isCommandsPage),
    pre: DocCodeBlock,
    div: DocDiv,
    img: makeDocMedia(ctx.service),
    h1: heading('h1'),
    h2: heading('h2'),
    h3: heading('h3', isCommandsPage),
    h4: heading('h4'),
    h5: heading('h5'),
    h6: heading('h6'),
    ...components,
  } satisfies MDXComponents;
}
