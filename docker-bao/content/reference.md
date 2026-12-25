---
description: "Complete docker-bao reference: every CLI command, flag, exit code, environment variable, security model, honest test coverage, HTTP status hints, and troubleshooting."
---

# Reference & Troubleshooting

One searchable page for every command, flag, environment variable, security guarantee, HTTP hint, and common fix.

1. [Commands & flags](#commands--flags)
2. [Exit codes](#exit-codes)
3. [Environment variables](#environment-variables)
4. [Security model & test coverage](#security-model--test-coverage)
5. [HTTP status hints & troubleshooting](#http-status-hints--troubleshooting)

---

## Commands & flags

Invoke as a Docker CLI plugin (`docker bao <command>`) or standalone (`docker-bao <command>`). Docker global flags before `bao` (`--context`, `-H`, `-D`, `--config`, etc.) are forwarded cleanly to `docker compose`.

### Global Compose flags

| Flag | Env var | Description |
|---|---|---|
| `-f, --file <FILE>` | `COMPOSE_FILE` | Compose configuration file(s); repeatable. |
| `-p, --project-name <NAME>` | `COMPOSE_PROJECT_NAME` | Alternate project name (also sets `/dev/shm` folder for `secret_files`). |
| `--project-directory <PATH>` | none | Alternate working directory for Compose discovery. |
| `--profile <NAME>` | none | Enable a Compose profile; repeatable. |
| `--env-file <PATH>` | none | Pass an alternate environment file to `docker compose`. |

### `version`
Prints the installed `docker-bao` version.

### `login`
Authenticates a human user and stores the minted token in the OS keyring by default. Does not require a Compose file if `--addr` or `BAO_ADDR` is passed.

| Flag | Default | Description |
|---|---|---|
| `--method <METHOD>` | `oidc` | One of `oidc`, `userpass`, or `ldap`. |
| `--addr <URL>` | `BAO_ADDR` / Compose | OpenBao server URL. |
| `--mount <MOUNT>` | matches method | Auth mount name in OpenBao. |
| `--role <ROLE>` | `admin` | Role name for OIDC login. |
| `--username <USER>` | prompts | Username for `userpass` or `ldap` login. |
| `--namespace <NS>` | none | Optional `X-Vault-Namespace`. |
| `--listen-port <PORT>` | `8250` | Localhost callback port for OIDC (`127.0.0.1:<port>/oidc/callback`). |
| `--no-open` | `false` | Print login URL without auto-opening a browser. |
| `--no-keyring` | `false` | Do not save the token in the OS keyring. |
| `--print-token` | `false` | Emit the minted token to stdout. |

### `logout`
Removes the stored OpenBao token from the OS keyring.

| Flag | Default | Description |
|---|---|---|
| `--addr <URL>` | `BAO_ADDR` / Compose | OpenBao server URL. |
| `--namespace <NS>` | none | Optional `X-Vault-Namespace`. |
| `--revoke` | `false` | Call `POST /v1/auth/token/revoke-self` before removing from the keyring. |

### `check`
Validates `x-openbao` config, authenticates, reads every configured path, applies transforms, verifies `required_keys`, and revokes ephemeral tokens. Never prints secret values.

| Flag | Description |
|---|---|
| `--env-example <FILE>` | Verify every key in `<FILE>` exists in OpenBao (exits `2` if missing). |
| `--service <NAME>` | Scope `--env-example` validation to one service (use when a `web` service omits backend keys). |
| `--json` | Output machine-readable JSON (key names and versions only). |
| `--strict-perms` | Fail closed on Unix if any credential/key file has group/world permission bits (`mode & 0o077 != 0`). |

### `diff <FILE>`
Compares a local `.env` or `.env.example` against an OpenBao KV v2 path without printing secret values.

| Flag | Description |
|---|---|
| `--service <NAME>` | Target service from Compose `x-openbao` (defaults to the first service). |
| `--path <PATH>` | Explicit KV v2 path (overrides Compose `x-openbao`). |
| `--addr <URL>` | Explicit OpenBao URL (comma-separated for HA failover). |
| `--approle <FILE>` | Explicit AppRole credential file. |
| `--token-file <FILE>` | Explicit token file. |
| `--namespace <NS>` | Optional `X-Vault-Namespace`. |
| `--keys-only` | Compare key names only (recommended for `.env.example`). |
| `--skip <KEYS>` | Skip key names (repeatable or comma-separated). |
| `--strict` | Exit `2` when keys are missing in OpenBao (or values differ unless `--keys-only`). |
| `--json` | Emit machine-readable JSON (zero secret values). |
| `--strict-perms` | Fail closed on loose Unix credential file permissions. |

### `push [FILE]`
One-way sync from a local `.env` file (and/or interactively prompted missing keys from `--prompt-missing`) into OpenBao KV v2. Never falls back to read-only AppRole credentials.

| Flag | Description |
|---|---|
| `--service <NAME>` | Target service from Compose `x-openbao`. |
| `--path <PATH>` | Explicit KV v2 path. |
| `--addr <URL>` | Explicit OpenBao URL (comma-separated for HA failover). |
| `--token-file <FILE>` | Admin/write token file (otherwise `BAO_TOKEN`, `VAULT_TOKEN`, or hidden prompt). |
| `--namespace <NS>` | Optional `X-Vault-Namespace`. |
| `--skip <KEYS>` | Skip key names (repeatable or comma-separated). |
| `--prune` | Delete keys from OpenBao absent from the local file (off by default). |
| `--dry-run` | Print diff summary without writing to OpenBao. |
| `-y, --yes` | Skip the confirmation prompt. |
| `--no-cas` | Disable KV v2 Check-And-Set (`options.cas`) conflict protection. |
| `--prompt-missing <FILE>` | Read key names from an example file and prompt hidden for any missing in OpenBao. |
| `--strict-perms` | Fail closed on loose Unix token/key file permissions. |

### `config`
Renders the resolved Compose config with OpenBao secrets injected as placeholders.

| Flag | Description |
|---|---|
| `--mask` | Replace secret values with `********` (default). |
| `--reveal` | Output resolved secret values (Compose escapes `$` as `$$` in rendered YAML/JSON). |

### Compose lifecycle commands

| Command | Injects service secrets | Writes `secret_files` | Notes |
|---|---|---|---|
| `up` | Yes | Yes (kept mounted) | Cleans `/dev/shm` if `up` fails. |
| `create` | Yes | Yes (kept mounted) | Cleans `/dev/shm` if `create` fails. |
| `run` | Yes | Yes (cleaned on exit) | Always removes ephemeral `/dev/shm` dir after command finishes. |
| `exec` | Top-level interpolation only | No | Strips `--` right after `<service>` (`docker bao exec api -- sh -c 'env'`) while preserving later `--`. |
| `restart` | Top-level interpolation only | No | Passes straight through to `docker compose restart`. |
| `down` | Top-level interpolation only | Removes `/dev/shm` dir | Deletes `/dev/shm/docker-bao/<project>` on success. |
| Any other subcommand | Top-level interpolation only | No | Forwarded transparently to `docker compose`. |

---

## Exit codes

| Code | Meaning |
|---|---|
| `0` | Success (or no drift under `diff` / `check`) |
| `1` | Error (config, missing file/flag, auth, HTTP, cancelled prompt, insecure perms under `--strict-perms`) |
| `2` | Drift or missing keys (`diff --strict` or `check --env-example`) |

---

## Environment variables

All variables are optional unless needed by your chosen auth method or command.

### OpenBao connection & auth

| Variable | Description |
|---|---|
| `BAO_ADDR` / `VAULT_ADDR` | OpenBao server URL (or comma-separated list for HA failover). |
| `BAO_TOKEN` / `VAULT_TOKEN` | Static OpenBao token (used for read auth or `docker bao push` writes). |
| `BAO_ROLE_ID` | AppRole `role_id` when not using an `approle` file. |
| `BAO_SECRET_ID` | AppRole `secret_id` when not using an `approle` file. |
| `BAO_WRAPPED_SECRET_ID` | Single-use response-wrapped `secret_id`; unwrapped via `/v1/sys/wrapping/unwrap` before login. |
| `BAO_JWT` | Default env var for raw JWT when `auth_method: jwt` is set without `jwt_file` or custom `jwt_env`. |
| `BAO_JWT_ROLE` | Fallback role name for JWT auth when `jwt_role` is omitted. |
| `BAO_USERNAME` | Fallback username for `userpass`/`ldap` auth. |
| `BAO_PASSWORD` | Default password env var for `userpass`/`ldap` auth. |

### Security, audit & runtime controls

| Variable | Values | Description |
|---|---|---|
| `DOCKER_BAO_FORBID_INSECURE` | `1`, `true`, `yes` | Refuse `tls_skip_verify: true` globally. |
| `DOCKER_BAO_STRICT_PERMS` | `1`, `true`, `yes` | Fail closed on Unix if `approle`, `token_file`, `jwt_file`, or `client_key` has `mode & 0o077 != 0`. Same as `--strict-perms`. |
| `DOCKER_BAO_REQUEST_ID` | string | Default `X-Request-ID` header on every API request. |
| `DOCKER_BAO_SHM_DIR` | path | Override the default `/dev/shm/docker-bao` base dir for `secret_files`. |
| `DOCKER_BAO_DOCKER_BIN` | path/name | Override the `docker` executable invoked (default: `docker`). |

### Standard Docker Compose variables

| Variable | Description |
|---|---|
| `COMPOSE_FILE` | Default Compose file list when `-f` is not passed. |
| `COMPOSE_PATH_SEPARATOR` | Separator for `COMPOSE_FILE` (`:` on Unix, `;` on Windows). |
| `COMPOSE_PROJECT_NAME` | Project name for Compose and `/dev/shm/docker-bao/<project>`. |
| `HOME` / `USERPROFILE` | Used to expand `~/...` and `~\...` paths inside `x-openbao`. |

### Credential file format (`approle`)
Supports `#` comments, blank lines, optional `export ` prefixes, single quotes, and double quotes with `\n`/`\r`/`\t`/`\"`/`\\` escapes:

```sh
# chmod 600
BAO_ROLE_ID=00000000-0000-0000-0000-000000000000
BAO_SECRET_ID=11111111-1111-1111-1111-111111111111
```

If `wrap_token: true` is set, the file can use either `BAO_SECRET_ID` or `BAO_WRAPPED_SECRET_ID`.

---

## Security model & test coverage

### How secrets stay off disk
1. **Anonymous pipe override (Unix):** Generates an override YAML containing only placeholders (`${__DOCKER_BAO_S0_K0}`), clears `FD_CLOEXEC` right before `exec`, and passes `-f /dev/fd/<fd>` to `docker compose`. `stdin` (`fd 0`) stays free.
2. **Windows fallback:** Passes `-f -` on `stdin` for container-creating commands.
3. **Zero process-argv leakage:** Values travel via child process env, and macOS Keychain writes go over `security -i` stdin.
4. **Scoped placeholders:** Every `(service, key)` gets a unique `__DOCKER_BAO_S<svc>_K<key>` name so services cannot leak into each other.
5. **Memory zeroization:** Secrets, AppRole credentials, tokens, mTLS keys, and decoded file payloads use `zeroize::Zeroizing<...>`.
6. **Automatic token revocation:** Tokens minted via AppRole, JWT, or userpass/LDAP are revoked via `POST /v1/auth/token/revoke-self` on exit, even on mid-flight failures.
7. **Special characters preserved:** `$`, `$$`, `=`, quotes, newlines, unicode, and empty strings arrive intact inside the container.
8. **Permission checks & TLS guardrails:** Warns on loose Unix file perms (fails closed with `--strict-perms`), warns on `tls_skip_verify: true` (blocked by `DOCKER_BAO_FORBID_INSECURE=1`), and rejects unknown `x-openbao` fields.

### Explicit non-goals & known limits
- **No `pull` to disk** (will not materialize `.env` files).
- **No dynamic-secret lease daemon** (deploy-time CLI, not a sidecar; use OpenBao Agent for rotating DB leases).
- **No `docker compose` stderr scrubbing** if Compose echoes a resolved value inside an error message.
- **Windows hidden prompts:** `termios` echo suppression is Unix-only; set `$env:BAO_TOKEN` / `$env:BAO_PASSWORD` on Windows.
- **OS keyring on headless Linux:** `secret-tool` needs libsecret / D-Bus (use AppRole on servers).

### Honest testing status

| Area | Status | Notes |
|---|---|---|
| CI (`fmt`, `clippy -D warnings`, `test --locked`, `build --release --locked`) | Verified | Passing on `ubuntu-latest` and `windows-latest`. |
| 5-target release builds + `SHA256SUMS.txt` | Verified | Linux x64/arm64 (musl), macOS x64/arm64, Windows x64. |
| Production OpenBao (`2.7.4`) AppRole + `check` + `config` + `up -d` | Verified live | Running in production for `core-gateway` (33 keys) and `atlas` (`server` 27 keys, `web` isolated to `ORIGIN`). |
| HashiCorp Vault (`2.2.3`) AppRole + `wrap_token` + `userpass` + KV v1/v2 + `push`/`diff` + `secret_files` | Verified live | 20/20 smoke checks passed against `hashicorp/vault:latest` dev container (version pinning, `$` chars, isolation, CAS push, `--prune`, drift exit `2`, `/dev/shm` `0400` cleanup). |
| `diff`, `--env-example`, `--skip`, `--strict`, `--json`, `--strict-perms` | Verified live | Real OpenBao + real binary (exit codes `0`, `1`, `2`, zero value leaks). |
| Special chars (`$`, `\n`, `=`, unicode, `""`) in container | Verified live | `printenv DOLLAR` returned exact `a$b$$c`. |
| `secret_files` (`/dev/shm`, `0400`, base64, cleanup, preview) | Verified live | Tested end-to-end inside Alpine on Linux. |
| Error message audit | Verified live | Sampled `login`, `--service typo`, `push`, `check` without Compose file. |
| `push` (dry-run, CAS merge, `--prune`, `--no-cas`, `--prompt-missing`) | Mock-verified | Local HTTP mock with real binary; live writes skipped on prod secrets. |
| HA failover, retries + `Retry-After`, `403` no-retry + revoke | Mock-verified | Local HTTP mock with real binary. |
| `wrap_token`, JWT, `userpass`, `ldap`, headers, OIDC loopback + CSRF | Mock-verified | Local HTTP mock; live Entra ID browser login pending on macOS/Windows. |
| mTLS (`client_cert` + `client_key`) | Compiled only | Wired with `reqwest::Identity::from_pem`; no live HTTPS mTLS test yet. |
| OS keyring (macOS, Windows, desktop Linux) | Compiled / CI only | Unit-tested key formatting; live Keychain / Credential Manager pending. |
| Sigstore / GitHub build provenance attestation | Wired | Enabled in `release.yml` via `actions/attest-build-provenance@v2` for public releases. |

---

## HTTP status hints & troubleshooting

### OpenBao HTTP status hints

| Status | Meaning & fix |
|---|---|
| `400` | Bad request. Check secret path format, CAS version, or auth role/mount settings. |
| `401` | Unauthorized. Token is missing, expired, or revoked (re-run `docker bao login`). |
| `403` | Permission denied. Check your OpenBao policy/AppRole capabilities or re-login. |
| `404` | Not found. For KV v2, include `/data/` in the path (e.g. `secret/data/app`), or set `optional: true`. |
| `409` / `412` | CAS conflict. Another writer updated the secret; re-run `docker bao push` (or `--no-cas` to overwrite). |
| `429` | Rate limited. Wait briefly and retry (`docker-bao` already retries twice honoring `Retry-After`). |
| `500` | OpenBao internal error. Check OpenBao server logs. |
| `502` / `504` | Reverse-proxy or upstream gateway error. Check your proxy and OpenBao health. |
| `503` | OpenBao is sealed or unavailable. Check `/v1/sys/seal-status` and unseal if needed. |

### Common issues & exact fixes

- **`no OpenBao address found for cli`:** `login`, `logout`, `diff`, and `push` do not require a Compose file, but still need the URL. Pass `--addr https://bao.example.com` or set `BAO_ADDR`.
- **`'bao' is not a docker command`:** Check the binary is executable (`chmod 0755`) in `~/.docker/cli-plugins/docker-bao` (or `/usr/libexec/docker/cli-plugins/docker-bao` / `%USERPROFILE%\.docker\cli-plugins\docker-bao.exe`) and run `docker info --format '{{json .ClientInfo.Plugins}}'`.
- **`sudo` image pull fails with `ghcr.io` `unauthorized`:** Under `sudo`, Docker reads `/root/.docker/config.json`. Export `DOCKER_CONFIG="/home/<deploy-user>/.docker"` in your deploy script and keep `/usr/libexec/docker/cli-plugins/docker-bao` on the same version.
- **`docker bao config --reveal` shows `$$` instead of `$`:** Normal Compose escaping so rendered YAML/JSON re-parses cleanly. Inside the container, `$` arrives intact (`a$b$$c` stays `a$b$$c`).
- **`check --env-example` exits `2` on a multi-service stack:** Pass `--service server` when `web` intentionally omits backend keys.
- **`secret-tool unavailable` on headless Linux:** Servers usually lack `libsecret` / D-Bus. Use AppRole on servers, or `--no-keyring --print-token` for one-off `login` calls.
- **OIDC redirect URI or `preferred_username` error:** Register `http://localhost:8250/oidc/callback` (or your `--listen-port`) in **both** OpenBao's `allowed_redirect_uris` and your IdP app. If `preferred_username` is missing, add `"oidc_scopes": ["profile", "email"]` to the OpenBao OIDC role.
- **`insecure permissions (0644)` with `--strict-perms`:** Run `chmod 600 ~/.openbao/approle/*.env`.
- **`secret_files` unreadable inside a non-root container:** Check `docker bao exec <service> -- stat -c '%a %u:%g' /run/secrets/<file>`, then use `mode: "0440"` with a shared group or align the container UID.

For day-2 tasks (rotating AppRole `secret_id` or app secrets, rolling back KV v2 versions, upgrading, state paths, and uninstalling), see **[FAQ & Day-2 Operations](/docs/faq)**.
