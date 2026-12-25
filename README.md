<h1 align="center">Aserith Docs</h1>

<p align="center">
  Public documentation source for Aserith products.
</p>

<p align="center">
  <a href="https://aserith.com/docs">Aserith Discord Bot</a> ·
  <a href="https://atlas.aserith.com">Atlas</a> ·
  <a href="https://docs.aserith.com/docker-bao">docker-bao</a> ·
  <a href="https://docs.aserith.com/meridian">Meridian</a>
</p>

---

## Structure

Each top-level folder is one app with its own `content/` tree and generated `navigation.json`:

```text
docs/
├── services.json         public product manifest for the docs site & core backend
├── app/                  Next.js static multi-service docs site (Cloudflare Pages)
├── discord/
│   ├── navigation.json   sidebar tree (page / folder nodes)
│   ├── changelog.json    release notes
│   ├── content/          markdown, one file per page
│   └── images/           assets referenced from markdown
├── atlas/
│   ├── navigation.json
│   └── content/
├── docker-bao/
│   ├── navigation.json
│   └── content/
├── meridian/
│   ├── navigation.json
│   └── content/
└── scripts/
    └── gen_nav.py        validates services.json and regenerates <app>/navigation.json
```

## Navigation

A page's `url` maps to `<app>/content/`: `/docs` -> `content/index.md`, `/docs/<path>` -> `content/<path>.md`.

`navigation.json` can be edited by hand or regenerated for all apps by `.github/workflows/gen-nav.yml`. It preserves existing order and names while appending new pages:

```bash
python scripts/gen_nav.py
```
