---
description: "Compare local .env or .env.example files against OpenBao with docker bao diff, and one-way sync into OpenBao KV v2 using CAS conflict protection."
---

# Diff & Push (One-Way Sync)

`docker-bao` keeps secrets strictly **one-way into OpenBao**:

- **`docker bao diff`** checks what differs between a local `.env` / `.env.example` and OpenBao (key names and status only; never prints secret values).
- **`docker bao push`** writes changes *up* into OpenBao KV v2 with **CAS (Check-And-Set)** conflict protection.

There is intentionally **no `pull` command** that writes plaintext secrets back to disk.

## `docker bao diff`

### Common examples

```bash
# Check .env.example keys exist in OpenBao (reads target from docker-compose.yml)
docker bao diff .env.example --keys-only --strict

# Scope to a specific service in a multi-service Compose file
docker bao diff .env.example --service server --keys-only --strict

# Compare a local .env (values compared in memory, NEVER printed)
docker bao diff .env --path secret/data/prod/atlas --addr https://bao.example.com

# Skip local-only / Compose-only keys (comma-separated or repeatable)
docker bao diff .env \
  --path secret/data/prod/atlas \
  --addr https://bao.example.com \
  --skip POSTGRES_USER,POSTGRES_PASSWORD,POSTGRES_DB,ATLAS_DOMAIN,ATLAS_VERSION \
  --strict

# Machine-readable JSON for CI
docker bao diff .env.example --service server --keys-only --json
```

### Output symbols

| Symbol | Meaning |
|---|---|
| `+ KEY` | Present in local file, missing in OpenBao |
| `~ KEY` | Present in both, value differs (omitted when `--keys-only` is set) |
| `- KEY` | Present in OpenBao, absent from local file |
| `=` (in summary) | Present in both and matches (or exists when `--keys-only` is set) |

### Exit codes

- `0`: clean (or `--strict` was not passed)
- `1`: config, file, auth, or network error
- `2`: under `--strict`, OpenBao is missing keys from the file (or values differ when `--keys-only` is not set)

---

## `docker bao push`

`push` **never** falls back to your read-only Compose AppRole. It requires an explicit write token via `--token-file`, `BAO_TOKEN`, `VAULT_TOKEN`, or an interactive hidden prompt.

### Safety defaults

- Shows the key-only diff before asking `Write these changes to OpenBao? [y/N]:`
- **Merges by default:** keys that exist only in OpenBao are kept unless you pass `--prune`.
- **CAS enabled by default:** sends `options: { cas: <current_version> }` (or `0` for brand-new paths). If someone else edited the secret between your read and write, OpenBao rejects the write (`400`/`409`/`412`) instead of silently overwriting their change.
- Prints the new KV v2 version number after writing so you can always roll back cleanly.

### Common examples

:::tabs
=== Preview safely (`--dry-run`)
```bash
docker bao push .env \
  --path secret/data/prod/myapp \
  --addr https://bao.example.com \
  --dry-run
```
Prints the exact `+`/`~`/`-` summary and sends zero write requests.

=== Import from `.env` (skipping Compose-only keys)
```bash
docker bao push .env \
  --path secret/data/prod/atlas \
  --addr https://bao.example.com \
  --skip POSTGRES_USER,POSTGRES_PASSWORD,POSTGRES_DB,ATLAS_DOMAIN,ATLAS_VERSION
```

=== Bootstrap a brand-new app with ZERO `.env` file
```bash
docker bao push \
  --prompt-missing .env.example \
  --path secret/data/prod/newapp \
  --addr https://bao.example.com
```
Reads only the key names from `.env.example`, skips keys that already exist in OpenBao, and prompts hidden for every missing key. No plaintext `.env` file is ever created on disk.

=== Replace & delete removed keys (`--prune`)
```bash
docker bao push .env \
  --path secret/data/prod/myapp \
  --addr https://bao.example.com \
  --prune
```
Drops any key in OpenBao that is absent from `.env` (while still skipping keys listed in `--skip`). Use `--yes` only in non-interactive scripts.
:::

:::warning
On Windows PowerShell, `prompt_secret` warns that terminal input may echo because `termios` is Unix-only. Set `$env:BAO_TOKEN` (from a password manager) before running `docker bao push` on Windows.
:::

## Pre-deploy contract check

Before recreating containers in production, run:

```bash
docker bao check --env-example .env.example --service server
```

If a release added a new variable to `.env.example` that nobody added to OpenBao yet, `check` exits with code `2` and names the missing keys *before* `docker bao up -d` touches your running container.
