---
description: "Complete x-openbao configuration guide: full Compose example, every field, key transforms, rich paths, /dev/shm secret_files, multi-service isolation, HA failover, retries, and mTLS."
---

# Configuration (`x-openbao`)

Everything you can put in `x-openbao` inside `docker-compose.yml`, on one page.

`docker-bao` reads `x-openbao` at two levels:
- **Top-level `x-openbao:`** sets shared defaults (`addr`, auth settings, TLS, `namespace`, `request_id`). If top-level also sets `path` or `paths`, those keys are used for Compose YAML interpolation only and do **not** leak into service containers.
- **Service-level `services.<name>.x-openbao:`** selects the exact secrets and files that single container receives.

Unknown fields inside `x-openbao` fail immediately (`deny_unknown_fields`) so typos like `aproole` are caught right away.

## Complete example

```yaml
name: atlas

x-openbao:
  addr:
    - https://bao-1.example.com
    - https://bao-2.example.com
  approle: /home/ops/openbao/approle/atlas.env
  namespace: platform/prod
  request_id: deploy-2026-12-25-001

services:
  server:
    image: ghcr.io/example/atlas/server:latest
    read_only: true
    tmpfs: [/tmp]
    environment:
      BIND_ADDR: "0.0.0.0:4000"
    x-openbao:
      paths:
        - path: secret/data/shared/postgres
          version: 3                # pinned KV v2 version
          only: [HOST, PORT, PASS]
          prefix: DB_
        - path: secret/legacy/atlas # KV v1 engine (no /data/)
          kv_version: 1
        - secret/data/prod/atlas    # plain string = KV v2 latest
        - path: secret/data/prod/atlas-canary
          optional: true            # skip if 404
      required_keys:
        - DB_HOST
        - DB_PASS
      secret_files:
        - path: secret/data/prod/tls
          key: CLIENT_KEY_PEM
          target: /run/secrets/client.key
          mode: "0400"

  web:
    image: ghcr.io/example/atlas/web:latest
    read_only: true
    tmpfs: [/tmp]
    environment:
      PORT: "3000"
    x-openbao:
      path: secret/data/prod/atlas
      only: [PUBLIC_ORIGIN]
      remap:
        PUBLIC_ORIGIN: ORIGIN       # web receives ONLY ORIGIN + PORT
```

Verify per-service isolation without printing any values:

```bash
docker bao check
docker bao config --format json | jq -r '.services.web.environment | keys | join(",")'
# Output: ORIGIN,PORT
```

---

## Full field reference

| Field | Type | Scope | Default | Description |
|---|---|---|---|---|
| `addr` | `string \| string[]` | both | `BAO_ADDR` / `VAULT_ADDR` | OpenBao server URL, or an ordered list of URLs for HA failover. Trailing slashes are trimmed. |
| `path` | `string` | both | none | Single KV v2 path (leading `/` and `v1/` are stripped automatically). Appended after `paths`. |
| `paths` | `(string \| object)[]` | both | `[]` | Ordered list of secret paths; later entries override earlier keys. See [Rich paths](#rich-paths-object-entries). |
| `secret_files` | `object[]` | service | `[]` | Secrets mounted as read-only files in `/dev/shm` tmpfs. See [In-memory file secrets](#in-memory-file-secrets-secret_files). |
| `approle` | `path` | both | none | Path to `chmod 600` file containing `BAO_ROLE_ID` and `BAO_SECRET_ID` (or `BAO_WRAPPED_SECRET_ID`). |
| `token_file` | `path` | both | none | Path to a file containing a single-line OpenBao token. |
| `auth_method` | `string` | both | auto | One of `approle`, `jwt`, `token`, `userpass`, `ldap`, `oidc`, `keyring`. See [Auth Methods](/docs/auth-methods). |
| `auth_mount` | `string` | both | matches method | Auth mount name (defaults to `jwt`, `userpass`, `ldap`, `oidc`, else `approle`). |
| `jwt_role` | `string` | both | `BAO_JWT_ROLE` | Role name sent to `/v1/auth/{auth_mount}/login` for JWT auth. |
| `jwt_file` | `path` | both | none | File containing the raw JWT (e.g. Kubernetes projected service-account token). |
| `jwt_env` | `string` | both | `BAO_JWT` | Environment variable name holding the raw JWT. |
| `username` | `string` | both | `BAO_USERNAME` | Username for `userpass` or `ldap` auth. |
| `password_env` | `string` | both | `BAO_PASSWORD` | Environment variable name holding the password for `userpass` or `ldap`. |
| `use_keyring` | `bool` | both | `false` | Look up a saved token from the OS keyring for `(addr, namespace)`. |
| `wrap_token` | `bool` | both | `false` | Treat `BAO_SECRET_ID` as a response-wrapping token and unwrap it via `/v1/sys/wrapping/unwrap` first. |
| `namespace` | `string` | both | none | Sent as `X-Vault-Namespace` on every OpenBao API call. |
| `tls_skip_verify` | `bool` | both | `false` | Skip TLS certificate verification. Prints a warning; blocked when `DOCKER_BAO_FORBID_INSECURE=1`. |
| `ca_cert` | `path` | both | none | Custom PEM CA certificate added to the TLS trust store. |
| `client_cert` | `path` | both | none | PEM client certificate for mTLS (must be paired with `client_key`). |
| `client_key` | `path` | both | none | PEM client private key for mTLS (must be paired with `client_cert`; Unix permission check runs on this file). |
| `request_id` | `string` | both | `DOCKER_BAO_REQUEST_ID` | Sent as `X-Request-ID` header for correlating OpenBao audit logs across services. |
| `only` | `string[]` | both | all keys | Allowlist of key names to keep from the fetched map. |
| `prefix` | `string` | both | none | Prefix added to kept keys (unless renamed by `remap`). |
| `remap` | `map<string, string>` | both | `{}` | Exact renames (`SOURCE_KEY: TARGET_KEY`). |
| `required_keys` | `string[]` | both | `[]` | Final resolved key names that must exist; fails fast before invoking Compose if any are missing. |

---

## Key transforms, merging & path rules

### Key transform order
Transforms run at two layers:
1. **Per-path transforms** (on object entries inside `paths`): `only` -> `remap` -> `prefix`, then merged in order (later paths win).
2. **Target-level transforms** (on the merged map for the service): `only` -> `remap` -> `prefix`.

If a `remap` produces an empty name or two keys collide onto the same target name after `remap`/`prefix`, `docker-bao` fails with an explicit config error before starting Compose.

### Multi-file Compose merging
When you pass multiple files (`docker bao -f compose.yml -f compose.prod.yml up -d`) or use `COMPOSE_FILE` / `compose.override.yml`:
- Relative paths (`./secrets/api.env`) resolve relative to the **directory of the Compose file that declared them**, not the current working directory.
- Home-relative paths (`~/...` or `~\...`) expand via `HOME` (or `USERPROFILE` on Windows).
- Later files override scalar fields (`addr`, `approle`, `auth_mount`, etc.), replace `path`/`paths` when set, extend `remap`/`secret_files`, and union `required_keys`.

### Path normalization
All of these normalize to the same request (`/v1/secret/data/prod/app`):
- `secret/data/prod/app`
- `/secret/data/prod/app`
- `/v1/secret/data/prod/app`
- `v1/secret/data/prod/app`

### Per-service isolation under the hood
`docker-bao` generates unique scoped placeholders (`__DOCKER_BAO_S0_K0`, `__DOCKER_BAO_S1_K0`, ...) so service A's secrets can never collide with or bleed into service B.

---

## Rich `paths` (object entries)

Mix plain strings and objects inside `paths:` whenever you need version pinning, optional overrides, KV v1 compatibility, or per-path scoping:

| Field | Type | Default | Description |
|---|---|---|---|
| `path` | `string` | required | Secret path (`secret/data/...` for KV v2, `secret/...` for KV v1). |
| `version` | `integer` | latest | Pin a specific KV v2 version (`?version=<n>`) for reproducible deploys or rollbacks. Ignored for KV v1. |
| `optional` | `bool` | `false` | Skip cleanly if OpenBao returns `404` instead of aborting the deploy. `403` still fails. |
| `kv_version` | `1 \| 2` | `2` | `2` reads `.data.data` and `metadata.version`; `1` reads `.data` directly. |
| `only` | `string[]` | all keys | Keep only these keys from this path before merging. |
| `prefix` | `string` | none | Prefix keys from this path (unless renamed by `remap`). |
| `remap` | `map<string, string>` | `{}` | Rename specific keys from this path before merging. |

During `docker bao check`, each path prints its resolved version and whether an optional path was skipped:

```text
  path `secret/data/shared/postgres` v3: 3 keys
  path `secret/legacy/api`: 2 keys
  path `secret/data/prod/api` v7: 12 keys
  path `secret/data/prod/api-canary`: 0 keys (optional, skipped)
```

---

## In-memory file secrets (`secret_files`)

For TLS certificates, private keys, service-account JSON files, or binary keystores, `secret_files` writes secrets into **RAM-backed tmpfs** (`/dev/shm/docker-bao/<project>/<service>/`) with restrictive permissions and injects read-only bind mounts into Compose.

:::info
`secret_files` requires Linux/Unix tmpfs (`/dev/shm`, or a custom tmpfs set via `DOCKER_BAO_SHM_DIR`). On Windows it returns a clear error instead of writing secrets to persistent disk.
:::

| Field | Type | Default | Description |
|---|---|---|---|
| `path` | `string` | required | OpenBao secret path containing the value. |
| `key` | `string` | required | Key inside that secret holding the file contents. |
| `target` | `string` | required | Absolute path inside the container (mounted `:ro`). |
| `mode` | `string` | `"0400"` | Octal Unix permission mode applied after writing (e.g. `"0400"`, `"0440"`, `"0o600"`). |
| `base64` | `bool` | `false` | Decode the OpenBao value from RFC 4648 base64 (whitespace ignored) before writing bytes. |
| `kv_version` | `1 \| 2` | `2` | KV engine version. |
| `version` | `integer` | latest | Optional KV v2 pinned version. |
| `optional` | `bool` | `false` | Skip mount cleanly if the path (`404`) or key is missing. |

### Base64 binary keystore example

```yaml
secret_files:
  - path: secret/data/prod/tls
    key: CLIENT_CERT_PEM
    target: /run/secrets/client.crt
    mode: "0444"
  - path: secret/data/prod/kafka
    key: TRUSTSTORE_JKS_B64
    target: /run/secrets/truststore.jks
    base64: true
    mode: "0400"
```

### Lifecycle & previews
- **`docker bao config`:** Never writes any files. Shows a placeholder path (`/dev/shm/docker-bao-preview/<service>/<index>_<filename>`).
- **`docker bao up -d` / `create`:** Creates the `0700` dir and `0400` files. Kept mounted on success; deleted immediately on failure.
- **`docker bao run --rm`:** Mounted for the command duration, then deleted on exit.
- **`docker bao down`:** Deletes `/dev/shm/docker-bao/<project>` after stopping containers.
- **Project key resolution:** Uses `-p` / `COMPOSE_PROJECT_NAME`, falling back to the Compose file's parent directory name (sanitized to `[A-Za-z0-9._-]`).
- **Custom tmpfs location:** Override with `DOCKER_BAO_SHM_DIR`.

:::warning
If a container runs as a non-root UID (for example `1000`), mode `0400` owned by the host user may deny read inside the container unless UIDs match or you use `mode: "0440"` with shared group ownership. Verify with `docker bao exec <service> -- stat -c '%a %u:%g' <target>`.
:::

---

## HA failover, retries, TLS & audit headers

### HA failover (`addr` list)
Pass a list of URLs in `addr` (or comma-separated `BAO_ADDR`). On network errors, timeouts, or gateway errors (`502`, `503`, `504`), `docker-bao` tries the next URL in order and pins the session to the healthy node. Non-failover errors (`400`, `401`, `403`, `404`) stop immediately.

### Retries & timeouts
- **Connect timeout:** `10s` · **Total request timeout:** `15s` · **Max retries per node:** `2` (3 total attempts)
- **Retryable:** `429`, `502`, `503`, `504`, connect errors, and timeouts
- **Never retried:** `400`, `401`, `403`, `404`, TLS verification errors
- **Backoff:** honors numeric `Retry-After` headers (capped at `5s`), otherwise linear (`200ms`, `400ms`).

### TLS, custom CAs, and mTLS

```yaml
x-openbao:
  addr: https://bao.internal:8200
  ca_cert: /etc/ssl/certs/internal-ca.pem
  client_cert: /etc/openbao/mtls/client.crt
  client_key: /etc/openbao/mtls/client.key     # checked for 0600/0400 perms on Unix
  approle: /etc/openbao/approle/api.env
```

- Both `client_cert` and `client_key` must be set together. Rustls accepts both RSA and EC PEM private keys.
- `tls_skip_verify: true` prints a loud warning to stderr. Set `DOCKER_BAO_FORBID_INSECURE=1` in CI or production to fail closed.
- Live mTLS verification against an HTTPS OpenBao server has not been exercised in our environment yet (compiled and wired via `reqwest::Identity::from_pem`). Test before enforcing in production.

### Namespaces & audit log correlation
- `User-Agent: docker-bao/<version>` is sent on every request.
- `X-Vault-Namespace` is sent when `namespace` is set.
- `X-Request-ID` is sent when `request_id` (or `DOCKER_BAO_REQUEST_ID`) is set, letting audit logs tie every service read to a single deploy run.
