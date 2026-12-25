import test from 'node:test';
import assert from 'node:assert/strict';
import { parseFrontmatter, extractDescription, extractH1 } from '../frontmatter.ts';
import { rewriteDocHref, rewriteTreeUrls, trailTo, neighbours } from '../tree.ts';
import { searchStaticIndex } from '../search.ts';

test('parseFrontmatter strips yaml metadata and preserves body', () => {
  const { meta, body } = parseFrontmatter('---\ndescription: "Test desc"\nkeywords: [a, b]\n---\n\n# Hello\nWorld');
  assert.equal(meta.description, 'Test desc');
  assert.deepEqual(meta.keywords, ['a', 'b']);
  assert.equal(extractH1(body, 'Fallback'), 'Hello');
  assert.equal(extractDescription(body), 'World');
});

test('rewriteDocHref maps legacy /docs links into the current service', () => {
  assert.deepEqual(rewriteDocHref('/docs', 'discord'), { kind: 'internal', href: '/discord' });
  assert.deepEqual(rewriteDocHref('/docs/ai/overview#modes', 'discord'), { kind: 'internal', href: '/discord/ai/overview#modes' });
  assert.deepEqual(rewriteDocHref('/docs/writers/lore-model', 'atlas'), { kind: 'internal', href: '/atlas/writers/lore-model' });
  assert.deepEqual(rewriteDocHref('javascript:alert(1)', 'discord'), { kind: 'invalid', href: '' });
  assert.deepEqual(rewriteDocHref('https://aserith.com', 'discord'), { kind: 'external', href: 'https://aserith.com/' });
});

test('rewriteTreeUrls, trailTo, and neighbours agree across services', () => {
  const tree = rewriteTreeUrls('atlas', {
    name: 'Atlas',
    children: [
      { type: 'page', name: 'Overview', url: '/docs' },
      {
        type: 'folder',
        name: 'Writers',
        children: [
          { type: 'page', name: 'Start', url: '/docs/writers/start' },
          { type: 'page', name: 'Model', url: '/docs/writers/model' },
        ],
      },
    ],
  });
  const trail = trailTo('atlas', tree, '/atlas/writers/start');
  assert.ok(trail);
  assert.deepEqual(trail.folders, ['Writers']);
  assert.equal(trail.page.url, '/atlas/writers/start');
  const nb = neighbours('atlas', tree, '/atlas/writers/start');
  assert.equal(nb.prev?.url, '/atlas');
  assert.equal(nb.next?.url, '/atlas/writers/model');
});

test('extractDescription strips tables and headings and breaks on word boundaries', () => {
  const md = '# Top Features\n\n| Col A | Col B |\n|---|---|\n| Foo | Bar |\n\nAserith helps Discord servers automate moderation, support tickets, music playback, economy quests, and AI-assisted workflows from one clean dashboard without installing six separate bots.';
  const desc = extractDescription(md);
  assert.ok(!desc.includes('Col A'));
  assert.ok(!desc.includes('Top Features'));
  assert.ok(desc.endsWith('...'));
  assert.ok(desc.length <= 160);
});

test('searchStaticIndex scopes to current service or searches globally', () => {
  const entries = [
    {
      service: 'discord',
      serviceName: 'Discord',
      slug: 'getting-started',
      url: '/discord/getting-started',
      title: 'Getting Started',
      description: 'Discord bot setup',
      sections: [{ heading: 'Invite', anchor: 'invite', body: 'Invite Aserith to your Discord server' }],
    },
    {
      service: 'atlas',
      serviceName: 'Atlas',
      slug: 'writers/getting-started',
      url: '/atlas/writers/getting-started',
      title: 'Getting Started',
      description: 'Atlas lore engine',
      sections: [{ heading: 'Workspace', anchor: 'workspace', body: 'Create your lore workspace' }],
    },
  ];
  const scoped = searchStaticIndex('getting started', entries, 'discord');
  assert.equal(scoped.length, 1);
  assert.equal(scoped[0].service, 'discord');

  const global = searchStaticIndex('getting started', entries, 'all');
  assert.equal(global.length, 2);
});

test('searchStaticIndex supports typos, prefixes, word boundaries, OR fallback, and clean snippets', () => {
  const entries = [
    {
      service: 'docker-bao',
      serviceName: 'docker-bao',
      slug: 'auth-methods',
      url: '/docker-bao/auth-methods',
      title: 'Auth Methods',
      description: 'AppRole, JWT, and OIDC auth for OpenBao',
      sections: [
        {
          heading: 'AppRole login',
          anchor: 'approle-login',
          body: 'Use AppRole with short-lived tokens for OpenBao servers. Call the HTTP api endpoint with X-Vault-Token for authentication and automatic revocation.',
        },
        {
          heading: 'Rapid troubleshooting',
          anchor: 'rapid',
          body: 'This section discusses rapid iteration and capacity limits rather than the endpoint itself.',
        },
      ],
    },
    {
      service: 'docker-bao',
      serviceName: 'docker-bao',
      slug: 'configuration',
      url: '/docker-bao/configuration',
      title: 'Configuration',
      description: 'x-openbao Compose config reference',
      sections: [
        {
          heading: 'Complete example',
          anchor: 'complete-example',
          body: 'Long prose '.repeat(30) + 'secret injection keeps your credentials completely off persistent disk storage inside Docker Compose containers.',
        },
      ],
    },
  ];

  // Typo tolerance: "openboa" -> OpenBao, "approl" -> AppRole
  assert.equal(searchStaticIndex('openboa', entries, 'all')[0]?.slug, 'auth-methods');
  assert.equal(searchStaticIndex('approl', entries, 'all')[0]?.anchor, 'approle-login');

  // Prefix matching: "config" -> Configuration
  assert.equal(searchStaticIndex('config', entries, 'all')[0]?.slug, 'configuration');

  // Word-boundary precision: "api" ranks the section containing exact word "api" above "rapid"
  assert.equal(searchStaticIndex('api', entries, 'all')[0]?.anchor, 'approle-login');

  // OR fallback when one extra word does not appear anywhere
  const fallback = searchStaticIndex('openbao kubernetes', entries, 'all');
  assert.ok(fallback.length >= 1);
  assert.equal(fallback[0].slug, 'auth-methods');

  // Snippet respects word boundaries (no chopped word directly after leading ellipsis)
  const longHit = searchStaticIndex('credentials', entries, 'all')[0];
  assert.ok(longHit.snippet.includes('credentials'));
  if (longHit.snippet.startsWith('…')) {
    const firstWord = longHit.snippet.slice(1).split(/\s+/)[0];
    assert.ok(['Long', 'prose', 'secret', 'injection', 'keeps', 'your', 'credentials'].includes(firstWord), `unexpected partial word: ${firstWord}`);
  }
});
