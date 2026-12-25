---
description: "Configure every docker-bao auth method: AppRole, response-wrapped secret_id, JWT/OIDC for CI/Kubernetes, browser OIDC, userpass/LDAP, static tokens, and OS keyring."
---

# Auth Methods

`docker-bao` separates **machine/CI auth** (read-only AppRoles, response-wrapped `secret_id`, JWT) from **human auth** (browser OIDC, userpass/LDAP, OS keyring). Ephemeral tokens minted by AppRole, JWT, or userpass/LDAP are always revoked before exit.

## Auth resolution order

When reading secrets for a Compose target, `docker-bao` checks in this order:

1. `userpass` / `ldap` (if `auth_method` is `userpass`/`ldap`, or `username` is set)
2. `jwt` (if `auth_method: jwt`, or `jwt_file`/`jwt_env`/`jwt_role` is set)
3. `approle` file (`x-openbao.approle`)
4. `token_file` (`x-openbao.token_file`)
5. AppRole env vars (`BAO_ROLE_ID` + `BAO_WRAPPED_SECRET_ID` or `BAO_SECRET_ID`)
6. Static token env vars (`BAO_TOKEN` or `VAULT_TOKEN`)
7. OS keyring lookup (when `use_keyring: true`, or `auth_method` is `oidc` or `keyring`)

---

## 1. AppRole (recommended for servers)

Best for long-running VPS hosts and `systemd`/`deploy-stack` flows. Keep every AppRole strictly **read-only** and scoped to one app's path.

```yaml
x-openbao:
  addr: https://bao.example.com
  approle: /home/ops/openbao/approle/api.env
```

Format of `api.env` (`chmod 600`):

```sh
BAO_ROLE_ID=<role-id>
BAO_SECRET_ID=<secret-id>
```

On Unix, `docker-bao` warns if `api.env` has group or world permission bits (`mode & 0o077 != 0`), and fails closed when you pass `--strict-perms` or set `DOCKER_BAO_STRICT_PERMS=1`.

---

## 2. Response-wrapped `secret_id`

If your orchestrator delivers a single-use response-wrapped `secret_id` instead of a static one, set `wrap_token: true` (or pass `BAO_WRAPPED_SECRET_ID` in the environment). `docker-bao` calls `POST /v1/sys/wrapping/unwrap` first, extracts `data.secret_id` into zeroized memory, and logs in with it.

:::tabs
=== Via Compose file
```yaml
x-openbao:
  addr: https://bao.example.com
  approle: ~/.openbao/approle/wrapped.env   # BAO_ROLE_ID + BAO_WRAPPED_SECRET_ID
  wrap_token: true
```

=== Via environment
```bash
export BAO_ADDR="https://bao.example.com"
export BAO_ROLE_ID="<role-id>"
export BAO_WRAPPED_SECRET_ID="<single-use-wrap-token>"
docker bao up -d
```
:::

---

## 3. JWT / OIDC (CI runners & Kubernetes)

Use this when a platform (GitHub Actions, GitLab CI, Kubernetes) already gives your job a short-lived signed JWT. `docker-bao` posts `{"role": "<jwt_role>", "jwt": "<token>"}` to `/v1/auth/{auth_mount}/login` and revokes the resulting OpenBao token on exit.

:::tabs
=== From file (Kubernetes projected token)
```yaml
services:
  worker:
    image: ghcr.io/example/worker:latest
    x-openbao:
      addr: https://bao.example.com
      auth_method: jwt
      auth_mount: kubernetes   # or jwt
      jwt_role: worker-prod
      jwt_file: /var/run/secrets/kubernetes.io/serviceaccount/token
      path: secret/data/prod/worker
```

=== From env var (GitHub Actions / CI)
```yaml
services:
  api:
    image: ghcr.io/example/api:latest
    x-openbao:
      addr: https://bao.example.com
      auth_method: jwt
      jwt_role: ci-deploy
      jwt_env: ACTIONS_ID_TOKEN   # defaults to BAO_JWT
      path: secret/data/prod/api
```
:::

---

## 4. Interactive browser OIDC (humans)

`docker bao login --method oidc` uses the same OpenBao OIDC setup as the Web UI (for example Microsoft Entra ID or Google Workspace). No separate user sync is needed.

### How it works

1. Binds a temporary loopback listener on `127.0.0.1:<listen-port>/oidc/callback` (default port `8250`).
2. Generates a 24-byte OS-CSPRNG `client_nonce` and calls `POST /v1/auth/{mount}/oidc/auth_url`.
3. Prints the login URL and attempts to open your default browser (`--no-open` skips auto-open).
4. Receives `code` and `state`, rejects any CSRF `state` mismatch, and exchanges them via `GET /v1/auth/{mount}/oidc/callback`.
5. Saves the minted token into your **OS keyring** (unless `--no-keyring` is passed).

### Setup checklist (Microsoft Entra ID example)

Make sure `http://localhost:8250/oidc/callback` is registered in **both**:

1. **OpenBao role (`auth/oidc/role/admin`):** `allowed_redirect_uris` includes `http://localhost:8250/oidc/callback`, and `oidc_scopes` includes `["profile", "email"]` if using `preferred_username`.
2. **Microsoft Entra ID:** App Registration -> Authentication -> Redirect URIs includes `http://localhost:8250/oidc/callback`.

### Usage

```bash
# Sign in and store token in OS keyring
docker bao login --method oidc --addr https://bao.example.com --role admin

# Custom mount or callback port (if 8250 is busy)
docker bao login --method oidc \
  --addr https://bao.example.com \
  --mount oidc \
  --role admin \
  --listen-port 8251

# Headless SSH session (prints URL, skips browser and keyring)
docker bao login --method oidc \
  --addr https://bao.example.com \
  --role admin \
  --no-open \
  --no-keyring \
  --print-token
```

Then in Compose:

```yaml
x-openbao:
  addr: https://bao.example.com
  use_keyring: true
```

---

## 5. Userpass & LDAP

:::tabs
=== Interactive CLI login (stores in keyring)
```bash
docker bao login --method userpass --addr https://bao.example.com --username alice
docker bao login --method ldap --addr https://bao.example.com --username alice
```
Prompts for the password hidden on Unix (or reads `BAO_PASSWORD`). On Windows, set `$env:BAO_PASSWORD` to avoid terminal echo.

=== Direct in Compose
```yaml
services:
  dev-app:
    image: alpine:latest
    x-openbao:
      addr: https://bao.example.com
      auth_method: ldap
      auth_mount: ldap
      username: alice
      password_env: BAO_PASSWORD   # default
      path: secret/data/dev/app
```
:::

---

## 6. OS keyring & static tokens

| Platform | Backend | Notes |
|---|---|---|
| macOS | Keychain (`security -i`) | Passed over stdin so tokens never appear in `ps` argv. |
| Linux (desktop) | `secret-tool` (libsecret) | Headless servers typically do not have `secret-tool`; use AppRole, `BAO_TOKEN`, or `--no-keyring --print-token`. |
| Windows | Credential Manager (`advapi32` FFI) | Native `CredWriteW` / `CredReadW` / `CredDeleteW`, zero external tools. |

Tokens are keyed by service `docker-bao` and account `<addr>` (or `<addr>|<namespace>` when a namespace is set).

Check or remove your saved session:

```bash
# macOS check (does not print token)
security find-generic-password -s docker-bao -a https://bao.example.com >/dev/null && echo "Keychain OK"

# Revoke token in OpenBao AND delete from OS keyring
docker bao logout --addr https://bao.example.com --revoke
```
