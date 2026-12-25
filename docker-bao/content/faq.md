---
description: "Practical FAQ and day-2 operations for docker-bao: rotate AppRole secret_id without downtime, rotate app secrets, roll back KV v2 versions, upgrade, check stored files, log out, and uninstall."
---

# FAQ & Day-2 Operations

Practical answers for managing `docker-bao` after your first deploy.

## How do I rotate an AppRole `secret_id` without downtime?

Create a new `secret_id` while leaving the old one active, swap `~/.openbao/approle/<app>.env` atomically, verify `docker bao check`, then destroy the old `secret_id` by its accessor:

```bash
export BAO_ADDR="https://bao.example.com"
read -rsp "OpenBao admin token: " BAO_TOKEN && echo ""
export BAO_TOKEN

# 1. Read the current role_id and mint a new secret_id
ROLE_ID="$(curl -fsS -H "X-Vault-Token: $BAO_TOKEN" "$BAO_ADDR/v1/auth/approle/role/myapp/role-id" | jq -r '.data.role_id')"
NEW_SECRET_ID="$(curl -fsS -X POST -H "X-Vault-Token: $BAO_TOKEN" "$BAO_ADDR/v1/auth/approle/role/myapp/secret-id" | jq -r '.data.secret_id')"

# 2. Atomically replace the credential file (mode 600)
(umask 077 && printf 'BAO_ROLE_ID=%s\nBAO_SECRET_ID=%s\n' "$ROLE_ID" "$NEW_SECRET_ID" > ~/.openbao/approle/myapp.env.new)
mv ~/.openbao/approle/myapp.env.new ~/.openbao/approle/myapp.env
unset NEW_SECRET_ID ROLE_ID

# 3. Verify the new credential works before revoking old accessors
docker bao check --strict-perms

# 4. List accessors and destroy the old one (replace <OLD_ACCESSOR>)
curl -fsS -X LIST -H "X-Vault-Token: $BAO_TOKEN" "$BAO_ADDR/v1/auth/approle/role/myapp/secret-id" | jq -r '.data.keys[]'
curl -fsS -X POST -H "X-Vault-Token: $BAO_TOKEN" -H "Content-Type: application/json" \
  -d '{"secret_id_accessor":"<OLD_ACCESSOR>"}' \
  "$BAO_ADDR/v1/auth/approle/role/myapp/secret-id-accessor/destroy" >/dev/null
unset BAO_TOKEN
```

## How do I change or rotate an app secret and apply it?

`docker-bao` injects secrets at container start (`up`, `create`, `run`). Changing a secret in OpenBao or Vault does **not** update an already-running container until you recreate it:

```bash
# Push an updated .env with CAS conflict protection
docker bao push .env --path secret/data/myapp/prod --addr https://bao.example.com --dry-run
docker bao push .env --path secret/data/myapp/prod --addr https://bao.example.com

# Recreate containers so the new values are injected in memory (do not use `restart`)
docker bao up -d --force-recreate
```

## How do I roll back to a previous secret version?

KV v2 in OpenBao and Vault automatically saves a new revision (`v1`, `v2`, `v3`, ...) every time you write a secret. Pin `version` to the older revision you want, then recreate:

```yaml
x-openbao:
  paths:
    - path: secret/data/myapp/prod
      version: 2  # revision #2 of this secret (not kv_version)
```

```bash
docker bao check
docker bao up -d --force-recreate
```

*(Note: `version` is the secret's revision number; `kv_version` is the KV engine type, which defaults to `2`.)*

## Does `docker-bao` work with HashiCorp Vault?

Yes. `docker-bao` only calls standard Vault HTTP v1 APIs and headers (`X-Vault-Token`, `X-Vault-Namespace`). It is verified live against both **OpenBao `2.7.4`** and **HashiCorp Vault `2.2.3`**. See [Testing status](/docs/reference#honest-testing-status) for the exact breakdown.

## How do I upgrade `docker-bao` (including `sudo` deploy scripts)?

Download the latest release, verify `SHA256SUMS.txt`, and replace **every** installed copy (user and system-wide if `sudo` runs your deploys):

```bash
mkdir -p /tmp/dbao && cd /tmp/dbao
BASE="https://github.com/aserithhq/docker-bao/releases/latest/download"
curl -fsSLO "${BASE}/docker-bao-linux-x86_64.tar.gz"
curl -fsSLO "${BASE}/SHA256SUMS.txt"
grep 'docker-bao-linux-x86_64.tar.gz' SHA256SUMS.txt | sha256sum -c -
tar -xzf docker-bao-linux-x86_64.tar.gz

install -m 0755 docker-bao ~/.docker/cli-plugins/docker-bao
sudo install -o root -g root -m 0755 docker-bao /usr/libexec/docker/cli-plugins/docker-bao
cd ~ && rm -rf /tmp/dbao

docker bao version
/usr/libexec/docker/cli-plugins/docker-bao version
```

On macOS, swap `linux-x86_64` for `darwin-aarch64` (Apple Silicon) or `darwin-x86_64` (Intel) and use `shasum -a 256 -c -`. On Windows, re-run the PowerShell block in [Getting Started](/docs/getting-started#1-install-the-plugin).

## Where does `docker-bao` store files or state?

`docker-bao` has no database, daemon, or config directory of its own:

- **Plugin binary:** `~/.docker/cli-plugins/docker-bao` (and optionally `/usr/libexec/docker/cli-plugins/docker-bao`, or `%USERPROFILE%\.docker\cli-plugins\docker-bao.exe` on Windows).
- **Credential file (only if you use AppRole or `token_file`):** wherever `x-openbao.approle` points (for example `~/.openbao/approle/*.env`, `chmod 600`).
- **Cached human login token (only if you ran `docker bao login`):** your OS keyring (macOS Keychain, Windows Credential Manager, or Linux `secret-tool`).
- **Mounted `secret_files` (only while running):** RAM-backed `/dev/shm/docker-bao/<project>/<service>/` (or `DOCKER_BAO_SHM_DIR`), deleted automatically by `docker bao down` and after `docker bao run`.

## How do I log out or revoke my saved `login` token?

```bash
docker bao logout --addr https://bao.example.com --revoke
```

Add `--namespace <NS>` if you logged in with a namespace.

## How do I uninstall `docker-bao` cleanly?

```bash
# 1. Optional: remove any running /dev/shm secret_files and stop Compose stacks
docker bao down

# 2. Remove the plugin binary (user and optional system-wide copy)
rm -f ~/.docker/cli-plugins/docker-bao
sudo rm -f /usr/libexec/docker/cli-plugins/docker-bao

# 3. Optional: remove any AppRole env files you created
rm -rf ~/.openbao/approle
```

On Windows, delete `$env:USERPROFILE\.docker\cli-plugins\docker-bao.exe`. Your OpenBao or Vault secrets are untouched.
