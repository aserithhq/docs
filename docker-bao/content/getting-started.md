---
description: "Install docker-bao on Linux, macOS, or Windows, learn OpenBao basics in two minutes, and run your first Compose stack with zero .env files on disk."
---

# Getting Started

Everything you need to go from zero to a running Docker Compose container reading secrets from OpenBao, all on one page.

1. [Install the plugin](#1-install-the-plugin)
2. [OpenBao basics (2-minute primer)](#2-openbao-basics) *(skip if you already use OpenBao or Vault)*
3. [Quick start walkthrough](#3-quick-start)

---

## 1. Install the plugin

`docker-bao` ships as a standalone static binary with no runtime dependencies.

| Platform | Architecture | Archive |
|---|---|---|
| Linux (musl static) | `x86_64` | `docker-bao-linux-x86_64.tar.gz` |
| Linux (musl static) | `arm64` / `aarch64` | `docker-bao-linux-aarch64.tar.gz` |
| macOS | Apple Silicon (`arm64`) | `docker-bao-darwin-aarch64.tar.gz` |
| macOS | Intel (`x86_64`) | `docker-bao-darwin-x86_64.tar.gz` |
| Windows | `x86_64` | `docker-bao-windows-x86_64.zip` |

:::tabs
=== Linux
```bash
# 1. Download archive and checksums (swap linux-x86_64 for linux-aarch64 on ARM64)
mkdir -p /tmp/dbao && cd /tmp/dbao
VER="v0.3.3"
BASE="https://github.com/aserithhq/docker-bao/releases/download/${VER}"
curl -fsSLO "${BASE}/docker-bao-linux-x86_64.tar.gz"
curl -fsSLO "${BASE}/SHA256SUMS.txt"

# 2. Verify SHA-256 checksum
grep 'docker-bao-linux-x86_64.tar.gz' SHA256SUMS.txt | sha256sum -c -

# 3. Install for your user
tar -xzf docker-bao-linux-x86_64.tar.gz
mkdir -p ~/.docker/cli-plugins
install -m 0755 docker-bao ~/.docker/cli-plugins/docker-bao

# 4. Optional: also install system-wide (needed if root / sudo runs docker bao)
sudo install -o root -g root -m 0755 docker-bao /usr/libexec/docker/cli-plugins/docker-bao

cd ~ && rm -rf /tmp/dbao
```

=== macOS
```bash
# 1. Download archive and checksums (swap darwin-aarch64 for darwin-x86_64 on Intel Macs)
mkdir -p /tmp/dbao && cd /tmp/dbao
VER="v0.3.3"
BASE="https://github.com/aserithhq/docker-bao/releases/download/${VER}"
curl -fsSLO "${BASE}/docker-bao-darwin-aarch64.tar.gz"
curl -fsSLO "${BASE}/SHA256SUMS.txt"

# 2. Verify SHA-256 checksum
grep 'docker-bao-darwin-aarch64.tar.gz' SHA256SUMS.txt | shasum -a 256 -c -

# 3. Install into Docker CLI plugins folder
tar -xzf docker-bao-darwin-aarch64.tar.gz
mkdir -p ~/.docker/cli-plugins
install -m 0755 docker-bao ~/.docker/cli-plugins/docker-bao

cd ~ && rm -rf /tmp/dbao
```

=== Windows (PowerShell)
```powershell
# 1. Download archive and checksums
$tmp = Join-Path $env:TEMP "dbao"
New-Item -ItemType Directory -Force $tmp | Out-Null
$ver = "v0.3.3"
$base = "https://github.com/aserithhq/docker-bao/releases/download/$ver"
Invoke-WebRequest -Uri "$base/docker-bao-windows-x86_64.zip" -OutFile "$tmp\docker-bao-windows-x86_64.zip"
Invoke-WebRequest -Uri "$base/SHA256SUMS.txt" -OutFile "$tmp\SHA256SUMS.txt"

# 2. Verify SHA-256 checksum
$expected = (Select-String -Path "$tmp\SHA256SUMS.txt" -Pattern "docker-bao-windows-x86_64.zip").Line.Split()[0]
$actual = (Get-FileHash "$tmp\docker-bao-windows-x86_64.zip" -Algorithm SHA256).Hash.ToLowerInvariant()
if ($expected -ne $actual) { throw "SHA-256 mismatch: expected $expected, got $actual" }

# 3. Extract into Docker CLI plugins folder
$pluginDir = Join-Path $env:USERPROFILE ".docker\cli-plugins"
New-Item -ItemType Directory -Force $pluginDir | Out-Null
Expand-Archive -Force "$tmp\docker-bao-windows-x86_64.zip" -DestinationPath $tmp
Move-Item -Force "$tmp\docker-bao.exe" "$pluginDir\docker-bao.exe"
Remove-Item -Recurse -Force $tmp
```

=== Build from source
Requires Rust stable (`edition = "2024"`).

```bash
git clone -b master https://github.com/aserithhq/docker-bao.git
cd docker-bao
cargo test --locked
cargo build --release --locked
mkdir -p ~/.docker/cli-plugins
install -m 0755 target/release/docker-bao ~/.docker/cli-plugins/docker-bao
```
:::

:::warning Linux `sudo` deploys
If a deploy script runs as `root` via `sudo`, Docker looks in `/usr/libexec/docker/cli-plugins/docker-bao` (or `$DOCKER_CONFIG/cli-plugins`). Keep both copies on the same version so manual runs and CI deploys behave identically.
:::

Confirm Docker sees the plugin (and optionally verify its GitHub build provenance):

```bash
docker bao version
docker info --format '{{range .ClientInfo.Plugins}}{{if eq .Name "bao"}}{{.Name}} {{.Version}} ({{.Path}}){{end}}{{end}}'
gh attestation verify docker-bao-linux-x86_64.tar.gz --repo aserithhq/docker-bao
```

Expected version output: `docker-bao 0.3.3`. To upgrade later, replace the binary in `~/.docker/cli-plugins/docker-bao` (and `/usr/libexec/docker/cli-plugins/docker-bao` if installed system-wide). You can also invoke it standalone as `docker-bao`.

---

## 2. OpenBao basics

If you have never used OpenBao or HashiCorp Vault before, here is all you need to know:

- **What is OpenBao?** An open-source secret manager (a fork of HashiCorp Vault). You store secrets once inside an encrypted server instead of keeping `.env` files on every machine.
- **Why does `secret/data/myapp/prod` have `/data/` in the middle?** OpenBao's default key-value engine (**KV v2**) keeps version history, so its HTTP API puts `/data/` between the mount name and your secret name:
  ```text
  secret / data / myapp/prod
    │       │         └── your secret name (like a folder + file)
    │       └── required KV v2 API prefix for reading/writing values
    └── mount name (where the KV engine lives; often `secret`, sometimes `kv`)
  ```
  The web UI and `bao kv put` hide `/data/`, so you may see `secret/myapp/prod` there. Because `docker-bao` calls the HTTP API directly, write the full `secret/data/myapp/prod`. *(Legacy **KV v1** has no version history and no `/data/`; set `kv_version: 1`.)*

| Term | Plain-English meaning |
|---|---|
| **Mount** | Top-level prefix where a feature is enabled, like `secret/` (KV storage) or `auth/approle/`. |
| **Unsealed** | After a restart, OpenBao starts locked ("sealed"). An operator unlocks ("unseals") it before apps can read secrets. |
| **Token** | A temporary bearer key sent in `X-Vault-Token`. `docker-bao` revokes minted tokens right before exiting. |
| **Policy** | A small permission rule attached to a login, e.g. "allow `read` on `secret/data/myapp/prod`, nothing else." |
| **AppRole** | A machine login with two values: `role_id` (like a username) and `secret_id` (like a password). One read-only AppRole per app. |
| **OIDC / userpass / LDAP** | Human login methods for laptops via `docker bao login`. |
| **CAS (Check-And-Set)** | Overwrite protection used by `docker bao push`: refuses to save if someone else changed the secret first. |
| **Response-wrapped `secret_id`** | A one-time envelope token holding a real `secret_id`, unwrapped once on startup. |

---

## 3. Quick start

This assumes OpenBao is running and unlocked ("unsealed"), for example at `http://127.0.0.1:8200` or `https://bao.example.com`.

:::info Don't have an OpenBao server yet?
Spin up a throwaway local dev server in Docker (stores data in RAM only, already unlocked, never use for real secrets):

```bash
docker run --rm -d \
  --name openbao-dev \
  -p 127.0.0.1:8200:8200 \
  -e BAO_DEV_ROOT_TOKEN_ID="dev-root" \
  quay.io/openbao/openbao:latest

# Dev mode enables KV v2 at secret/ automatically, but AppRole is off by default:
curl -fsS -X POST \
  -H "X-Vault-Token: dev-root" \
  -H "Content-Type: application/json" \
  -d '{"type":"approle"}' \
  "http://127.0.0.1:8200/v1/sys/auth/approle" >/dev/null
```

Remove it when finished with `docker stop openbao-dev`.
:::

:::steps
1. **Export your admin session for setup:**
   Points the commands below at your OpenBao server. (If you used the dev container above, enter `dev-root`.)
   ```bash
   export BAO_ADDR="http://127.0.0.1:8200"
   read -rsp "OpenBao admin token: " BAO_TOKEN && echo ""
   export BAO_TOKEN
   ```

2. **Create a secret in KV v2:**
   Stores `API_SECRET` and `APP_ENV` at `secret/data/myapp/prod`.
   ```bash
   API_SECRET="$(openssl rand -hex 32)"
   curl -fsS -X POST \
     -H "X-Vault-Token: $BAO_TOKEN" \
     -H "Content-Type: application/json" \
     -d "{\"data\":{\"API_SECRET\":\"${API_SECRET}\",\"APP_ENV\":\"production\"}}" \
     "$BAO_ADDR/v1/secret/data/myapp/prod" >/dev/null
   unset API_SECRET
   ```
   *(Already have a `.env` file? Skip this and run `docker bao push .env --path secret/data/myapp/prod` later.)*

3. **Create a read-only policy and short-lived AppRole:**
   Instead of giving your app your admin token, create a policy (`myapp-ro`) that can only read `secret/data/myapp/prod`, then attach it to an AppRole (`myapp`) whose tokens expire in 5 to 10 minutes.
   *(If AppRole is not enabled on your server yet, enable it once via `POST /v1/sys/auth/approle` with `{"type":"approle"}`.)*
   ```bash
   curl -fsS -X PUT \
     -H "X-Vault-Token: $BAO_TOKEN" \
     -H "Content-Type: application/json" \
     -d '{"policy":"path \"secret/data/myapp/prod\" { capabilities = [\"read\"] }"}' \
     "$BAO_ADDR/v1/sys/policies/acl/myapp-ro" >/dev/null

   curl -fsS -X POST \
     -H "X-Vault-Token: $BAO_TOKEN" \
     -H "Content-Type: application/json" \
     -d '{"token_policies":["myapp-ro"],"token_ttl":"5m","token_max_ttl":"10m","secret_id_num_uses":0}' \
     "$BAO_ADDR/v1/auth/approle/role/myapp" >/dev/null
   ```

4. **Save the AppRole credential file (`chmod 600`):**
   Saves `role_id` (username) and `secret_id` (password) into an owner-only file, then clears the admin token from your shell.
   ```bash
   mkdir -p ~/.openbao/approle && chmod 700 ~/.openbao/approle
   ROLE_ID="$(curl -fsS -H "X-Vault-Token: $BAO_TOKEN" "$BAO_ADDR/v1/auth/approle/role/myapp/role-id" | jq -r '.data.role_id')"
   SECRET_ID="$(curl -fsS -X POST -H "X-Vault-Token: $BAO_TOKEN" "$BAO_ADDR/v1/auth/approle/role/myapp/secret-id" | jq -r '.data.secret_id')"
   (umask 077 && printf 'BAO_ROLE_ID=%s\nBAO_SECRET_ID=%s\n' "$ROLE_ID" "$SECRET_ID" > ~/.openbao/approle/myapp.env)
   unset BAO_TOKEN ROLE_ID SECRET_ID
   ```

5. **Create `docker-compose.yml` with `x-openbao`:**
   Top-level `x-openbao` sets the server address and login file. Service-level `x-openbao` sets which secret path that container receives and which keys are required.
   ```yaml
   name: myapp-demo

   x-openbao:
     addr: http://127.0.0.1:8200
     approle: ~/.openbao/approle/myapp.env

   services:
     app:
       image: alpine:latest
       command: ["sh", "-c", "sleep 3600"]
       environment:
         LOG_LEVEL: info
       x-openbao:
         path: secret/data/myapp/prod
         required_keys:
           - API_SECRET
   ```

6. **Validate config and key names (never prints secret values):**
   ```bash
   docker bao check
   ```
   Expected output:
   ```text
   [ok] service `app` -> http://127.0.0.1:8200 (approle file (/home/you/.openbao/approle/myapp.env))
     path `secret/data/myapp/prod` v1: 2 keys
     resolved keys (2): API_SECRET, APP_ENV
   OpenBao check passed (short-lived tokens revoked; no secret values printed).
   ```

7. **Preview the masked Compose output:**
   ```bash
   docker bao config
   ```
   Secrets appear as `'********'`, while static vars like `LOG_LEVEL: info` show normally.

8. **Start the container and verify the value arrived in memory:**
   ```bash
   docker bao up -d
   docker bao exec app -- printenv APP_ENV
   ls -la
   ```
   `printenv APP_ENV` prints `production`, and `ls -la` confirms there is no `.env` file in the directory.
:::

## Next steps

- Configure multiple services, pinned versions, `/dev/shm` file secrets, HA failover, or mTLS in [Configuration](/docs/configuration).
- Set up CI JWT, human browser OIDC, or response-wrapped secrets in [Auth Methods](/docs/auth-methods).
- Keep local `.env` files in sync with OpenBao using [Diff & Push](/docs/diff-and-push).
