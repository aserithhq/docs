---
description: "Official docker-bao documentation: inject OpenBao and HashiCorp Vault KV v1/v2 secrets into Docker Compose in memory with zero .env files on disk."
---

# docker-bao

`docker-bao` is a single-binary Rust Docker CLI plugin (`docker bao`) that fetches secrets from OpenBao (or HashiCorp Vault) and hands them straight to Docker Compose in memory. No `.env` file is written to disk.

:::flow
- OpenBao / Vault | Encrypted secret store
- `docker bao up -d` | Reads in memory, no `.env`
- Docker Compose | Injects into containers
:::

## Start here

If this is your first time here, open **[Getting Started](/docs/getting-started)**. It takes you from installing the binary, to a two-minute OpenBao primer (no Vault experience required), to a running container with secrets loaded in memory.

:::cards
- [Getting Started](/docs/getting-started) Install the plugin, learn what `secret/data/...` and AppRole mean, and run your first stack.
- [Configuration](/docs/configuration) Write `x-openbao` in Compose: full example, field table, rich paths, `/dev/shm` files, HA, and mTLS.
- [Auth Methods](/docs/auth-methods) Choose machine auth (AppRole, wrapped `secret_id`, CI JWT) or human auth (browser OIDC, userpass, keyring).
:::

**Other pages:** [Diff & Push](/docs/diff-and-push) (sync local `.env` one-way into OpenBao) · [CI/CD & Zero-SSH](/docs/ci-cd) (automated server deploys) · [Reference & Troubleshooting](/docs/reference) (every command, env var, security detail, and error fix) · [FAQ](/docs/faq) (rotating secrets, rollbacks, upgrades, and uninstalling).

## How it works

1. **Zero `.env` files on disk:** On Unix, `docker-bao` feeds the generated Compose override over an anonymous pipe (`-f /dev/fd/<fd>`) so secrets never touch persistent storage and `stdin` stays free.
2. **One-way into OpenBao:** `diff` and `push` check drift and upload secrets *up* to OpenBao. There is intentionally no `pull` command that writes plaintext secrets back to disk.
3. **Short-lived tokens:** Tokens minted via AppRole, JWT, or userpass/LDAP are revoked immediately via `/v1/auth/token/revoke-self`, even if a read fails halfway through.
4. **Fail before deploy:** All targets are authenticated, read, transformed, and checked against `required_keys` before `docker compose` starts recreating containers.

## Status

| Item | Details |
|---|---|
| **Repository** | [github.com/aserithhq/docker-bao](https://github.com/aserithhq/docker-bao) |
| **Releases** | [GitHub Releases](https://github.com/aserithhq/docker-bao/releases) (Linux, macOS, Windows binaries + `SHA256SUMS.txt`) |
| **License** | MIT |
| **Compatibility** | OpenBao (`2.7.4`, live-verified) and HashiCorp Vault (`2.2.3`, live-verified), KV v1 & KV v2 |
