#!/usr/bin/env python3
"""Regenerate <app>/navigation.json from the markdown files in <app>/content/.

A page's url maps to a content file:
    /docs            -> <app>/content/index.md
    /docs/<path>     -> <app>/content/<path>.md

The generator preserves the order, names, and folder grouping already in
navigation.json, and appends any content file that has no node yet. New pages
get a title from the file's first H1, falling back to the file name.
"""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SLUG_RE = re.compile(r"^[a-zA-Z0-9_-]{1,64}(?:/[a-zA-Z0-9_-]{1,64}){0,3}$")
URL_RE = re.compile(r"^/docs(?:/[a-zA-Z0-9_-]{1,64}){0,4}$")


def validate_services_manifest() -> None:
    manifest_path = ROOT / "services.json"
    if not manifest_path.exists():
        return
    data = json.loads(manifest_path.read_text(encoding="utf-8"))
    services = data.get("services")
    if not isinstance(services, list) or not services:
        raise SystemExit("services.json: 'services' must be a non-empty list")
    seen: set[str] = set()
    for svc in services:
        slug = svc.get("slug", "")
        content_path = svc.get("contentPath", "")
        if not SLUG_RE.match(slug) or "/" in slug:
            raise SystemExit(f"services.json: invalid service slug '{slug}'")
        if slug in seen:
            raise SystemExit(f"services.json: duplicate service slug '{slug}'")
        seen.add(slug)
        content_dir = ROOT / content_path / "content"
        if not content_dir.is_dir():
            raise SystemExit(f"services.json: missing content directory for '{slug}': {content_dir}")
        dyn = svc.get("dynamicSource")
        if dyn is not None:
            for forbidden in ("url", "baseUrl", "internalUrl", "token"):
                if forbidden in dyn:
                    raise SystemExit(
                        f"services.json: service '{slug}' dynamicSource must not contain raw '{forbidden}'; use envKey/tokenEnvKey"
                    )
    print(f"services.json: {len(services)} service(s) valid")


def url_for(content_dir: Path, md: Path) -> str:
    rel = md.relative_to(content_dir).with_suffix("")
    if rel.name == "index" and rel.parent == Path("."):
        return "/docs"
    return "/docs/" + rel.as_posix()


def title_for(md: Path) -> str:
    for line in md.read_text(encoding="utf-8").splitlines():
        m = re.match(r"#\s+(.+)", line.strip())
        if m:
            return m.group(1).strip()
    return md.stem.replace("-", " ").title()


def existing_urls(node: dict) -> set[str]:
    urls: set[str] = set()
    for child in node.get("children", []):
        if child.get("type") == "page":
            urls.add(child["url"])
        elif child.get("type") == "folder":
            urls |= existing_urls(child)
    return urls


def folder_for(url: str) -> str | None:
    # /docs/ai/overview -> "ai"; /docs/getting-started -> None
    parts = url.removeprefix("/docs").strip("/").split("/")
    return parts[0] if len(parts) > 1 else None


def generate_for_app(app_dir: Path) -> None:
    content_dir = app_dir / "content"
    nav_path = app_dir / "navigation.json"
    site_name = f"Aserith {app_dir.name.title()} Documentation"

    if nav_path.exists():
        nav = json.loads(nav_path.read_text(encoding="utf-8"))
    else:
        nav = {"name": site_name, "children": []}

    have = existing_urls(nav)
    pages = sorted(content_dir.rglob("*.md"), key=lambda p: url_for(content_dir, p))

    for md in pages:
        url = url_for(content_dir, md)
        if not URL_RE.match(url):
            raise SystemExit(f"{app_dir.name}: invalid doc url '{url}' from {md}")
        if url in have:
            continue
        page = {"type": "page", "name": title_for(md), "url": url}
        folder = folder_for(url)
        if folder is None:
            nav["children"].append(page)
        else:
            node = next(
                (c for c in nav["children"]
                 if c.get("type") == "folder" and c.get("name", "").lower() == folder.lower()),
                None,
            )
            if node is None:
                node = {"type": "folder", "name": folder.title(), "children": []}
                nav["children"].append(node)
            node["children"].append(page)

    nav_path.write_text(json.dumps(nav, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"{app_dir.name}/navigation.json: {len(pages)} page(s) on disk")


def main() -> None:
    validate_services_manifest()
    for app_dir in sorted(p for p in ROOT.iterdir() if p.is_dir() and (p / "content").is_dir()):
        generate_for_app(app_dir)


if __name__ == "__main__":
    main()
