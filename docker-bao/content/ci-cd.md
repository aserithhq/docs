---
description: "Production CI/CD patterns for docker-bao: least-privilege self-hosted runners, root-owned deploy wrappers, and safe deploys for open-source repositories."
---

# CI/CD & Zero-SSH Deploys

A production host should never need SSH keys or OpenBao secrets stored inside GitHub Actions. Pair `docker-bao` with a root-owned allowlisted wrapper script and a least-privilege self-hosted runner.

## Pattern 1: Private repo on a self-hosted runner

:::steps
1. **Create an unprivileged runner user** (not in the `docker` group):
   ```bash
   sudo useradd -m -s /bin/bash gha-runner
   sudo chmod 700 /home/gha-runner
   sudo chmod 700 /home/<deploy-user>
   ```

2. **Install a root-owned deploy script** at `/usr/local/sbin/deploy-stack` (`chmod 0755`, copied with `sudo install`, **never** symlinked into a user home dir):
   ```bash
   #!/usr/bin/env bash
   set -euo pipefail
   export PATH="/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"
   # Use the deploy user's GHCR auth while running as root
   export DOCKER_CONFIG="/home/<deploy-user>/.docker"
   umask 077

   APP="${1:-}"
   case "$APP" in
     core-gateway)
       STACK_DIR="/home/<deploy-user>/aserith/core-gateway"
       HEALTH_URL="http://127.0.0.1:8095/healthz"
       ;;
     *)
       echo "Unknown app: $APP" >&2
       exit 1
       ;;
   esac

   # Abort early if OpenBao is sealed or unreachable
   SEALED="$(curl -fsS http://127.0.0.1:8200/v1/sys/seal-status | jq -r '.sealed')"
   if [[ "$SEALED" != "false" ]]; then
     echo "OpenBao is sealed; aborting deploy." >&2
     exit 1
   fi

   cd "$STACK_DIR"
   docker compose pull
   docker bao up -d

   for _ in {1..20}; do
     curl -fsS "$HEALTH_URL" >/dev/null && { echo "$APP is healthy."; exit 0; }
     sleep 2
   done
   echo "$APP failed healthcheck." >&2
   exit 1
   ```

3. **Restrict `sudoers`** (`/etc/sudoers.d/gha-runner`, mode `0440`):
   ```text
   gha-runner ALL=(root) NOPASSWD: /usr/local/sbin/deploy-stack core-gateway
   ```
   Always validate before installing:
   ```bash
   sudo visudo -cf ./gha-runner.sudoers && \
     sudo install -o root -g root -m 0440 ./gha-runner.sudoers /etc/sudoers.d/gha-runner
   ```

4. **Lock the GitHub Runner Group:** restrict to **selected private repos only**, disable public repos, and pin **Workflow access** to exact workflow refs (`org/repo/.github/workflows/release.yml@refs/heads/master`, comma-separated if multiple).
:::

:::warning
Make sure `DOCKER_CONFIG` is exported in `deploy-stack` if your GHCR credentials live under `/home/<deploy-user>/.docker/config.json`. Otherwise `sudo` looks in `/root/.docker/config.json` and image pulls fail with `unauthorized`.
:::

## Pattern 2: Open-source repos (never attach public repos to your runner)

Never attach a public repository to a self-hosted runner. Instead:

1. Keep the **public repo** (`org/app`) building and pushing images on GitHub-hosted `ubuntu-latest` runners.
2. Put a tiny **`deploy.yml`** inside a **private `infra` repo** attached to your runner group:
   ```yaml
   name: Deploy Stack

   on:
     workflow_dispatch:
       inputs:
         app:
           type: choice
           required: true
           options: [atlas, core-gateway]

   permissions: {}

   concurrency:
     group: deploy-${{ inputs.app }}
     cancel-in-progress: false

   jobs:
     deploy:
       runs-on: [self-hosted, prod]
       steps:
         - env:
             APP: ${{ inputs.app }}
           run: |
             case "$APP" in
               atlas|core-gateway) sudo /usr/local/sbin/deploy-stack "$APP" ;;
               *) exit 1 ;;
             esac
   ```
3. Create a **fine-grained PAT** scoped strictly to the private `infra` repo with only **Actions: Read and write**. Save it as `INFRA_DEPLOY_TOKEN` in the public repo.
4. At the end of the public repo's release tag workflow (never on `pull_request`), trigger `infra`:
   ```yaml
     deploy:
       needs: [server, web]
       runs-on: ubuntu-latest
       steps:
         - env:
             GH_TOKEN: ${{ secrets.INFRA_DEPLOY_TOKEN }}
           run: |
             gh workflow run deploy.yml --repo org/infra --ref master -f app=atlas
   ```

Even if the public repo or trigger token were misused, the worst it can do is pull your own published image and restart an allowlisted app.

## Pattern 3: Pre-deploy contract & audit correlation

Add these two lines right before `docker bao up -d`:

```bash
export DOCKER_BAO_REQUEST_ID="deploy-${APP}-$(date -u +%Y%m%dT%H%M%SZ)"
export DOCKER_BAO_STRICT_PERMS=1
export DOCKER_BAO_FORBID_INSECURE=1
docker bao check --env-example .env.example --service server
docker bao up -d
```

Every OpenBao audit log entry for that deploy shares the same `X-Request-ID`, loose credential file permissions fail closed, `tls_skip_verify` is blocked, and missing keys abort before containers restart.
