---
description: "Deploy Meridian in production with Docker Compose, prebuilt binaries and systemd, TLS reverse proxies (Caddy, Nginx, Apache, Traefik), backups, and upgrades."
---

# Deploying in Production

Meridian ships as a Docker image (`ghcr.io/aserithhq/meridian:latest`) and standalone binaries on [GitHub Releases](https://github.com/aserithhq/meridian/releases).

## 1. Docker Compose with built-in Caddy TLS

By default, `deploy/compose.yml` binds Meridian to `127.0.0.1:8787` (`MERIDIAN_BIND_HOST=127.0.0.1`) so the admin UI is never exposed without TLS.

1. Clone the repository (or download `compose.yml`, `.env.example`, and `Caddyfile` from `deploy/`):

```bash
git clone https://github.com/aserithhq/meridian.git
cd meridian/deploy
```

2. Generate `.env` with `MERIDIAN_ADMIN_TOKEN`, `MERIDIAN_MASTER_KEY`, and your domain:

```bash
ADMIN_TOKEN=$(openssl rand -hex 32)
sed -e "s|^MERIDIAN_ADMIN_TOKEN=.*|MERIDIAN_ADMIN_TOKEN=$ADMIN_TOKEN|" \
    -e "s|^MERIDIAN_MASTER_KEY=.*|MERIDIAN_MASTER_KEY=$(openssl rand -hex 32)|" \
    .env.example > .env
printf '\nMERIDIAN_DOMAIN=gateway.example.com\n' >> .env
echo "Admin token: $ADMIN_TOKEN"
```

3. Uncomment the `caddy` service and `caddy-data` / `caddy-config` volumes in `compose.yml` (and comment out `ports:` on `meridian` if you only want ports `80`/`443` public).
4. Start the stack:

```bash
docker compose pull && docker compose up -d
```

Caddy obtains and renews TLS certificates automatically and forwards `X-Forwarded-Proto: https`.

---

## 2. Linux binary + systemd

1. Install the latest binary:

```bash
curl -fsSL https://github.com/aserithhq/meridian/releases/latest/download/meridian-x86_64-unknown-linux-gnu.tar.gz \
  | sudo tar -xz -C /usr/local/bin meridian
```

2. Create a dedicated user, directories, and `/etc/meridian/meridian.env`:

```bash
sudo useradd --system --home /var/lib/meridian --shell /sbin/nologin meridian
sudo mkdir -p /var/lib/meridian /etc/meridian
sudo chown -R meridian:meridian /var/lib/meridian

ADMIN_TOKEN=$(openssl rand -hex 32)
cat <<EOF | sudo tee /etc/meridian/meridian.env >/dev/null
MERIDIAN_LISTEN_ADDR=127.0.0.1:8787
MERIDIAN_DB_PATH=/var/lib/meridian/meridian.db
MERIDIAN_ADMIN_TOKEN=$ADMIN_TOKEN
MERIDIAN_MASTER_KEY=$(openssl rand -hex 32)
MERIDIAN_ZERO_LOG=true
EOF
sudo chmod 600 /etc/meridian/meridian.env
echo "Admin token: $ADMIN_TOKEN"
```

3. Create `/etc/systemd/system/meridian.service` and start it:

```ini
[Unit]
Description=Meridian AI Gateway
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=meridian
Group=meridian
EnvironmentFile=/etc/meridian/meridian.env
ExecStart=/usr/local/bin/meridian serve
Restart=on-failure
RestartSec=3
NoNewPrivileges=true
ProtectSystem=strict
ReadWritePaths=/var/lib/meridian

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload && sudo systemctl enable --now meridian
```

---

## 3. Reverse proxies (TLS, SSE, WebSockets)

Every reverse proxy in front of Meridian needs four things:

1. **TLS termination** with `X-Forwarded-Proto: https` (so admin session cookies are marked `Secure`).
2. **SSE buffering disabled** so streaming responses flush token-by-token immediately.
3. **WebSocket upgrade** on `/ws/telemetry` for the live topology UI.
4. **32 MB body limit** so audio transcriptions and vision payloads do not hit HTTP 413.

If your browser accesses the UI from a different origin than the gateway URL, set `MERIDIAN_CORS_ORIGINS=https://gateway.example.com`.

:::tabs
=== Caddy
```caddyfile
gateway.example.com {
	encode gzip zstd
	header -Server

	reverse_proxy 127.0.0.1:8787 {
		flush_interval -1
		header_up X-Real-IP {remote_host}
	}
}
```

=== Nginx
```nginx
server {
    listen 443 ssl http2;
    server_name gateway.example.com;

    ssl_certificate     /etc/letsencrypt/live/gateway.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/gateway.example.com/privkey.pem;

    client_max_body_size 32m;

    location / {
        proxy_pass http://127.0.0.1:8787;
        proxy_http_version 1.1;

        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # WebSocket (/ws/telemetry)
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";

        # Disable buffering for SSE token streams
        proxy_buffering off;
        proxy_cache off;
        proxy_read_timeout 300s;
    }
}
```

=== Apache
```apache
<VirtualHost *:443>
    ServerName gateway.example.com

    SSLEngine on
    SSLCertificateFile    /etc/letsencrypt/live/gateway.example.com/fullchain.pem
    SSLCertificateKeyFile /etc/letsencrypt/live/gateway.example.com/privkey.pem

    LimitRequestBody 33554432
    ProxyPreserveHost On
    RequestHeader set X-Forwarded-Proto "https"

    RewriteEngine On
    RewriteCond %{HTTP:Upgrade} =websocket [NC]
    RewriteRule ^/(.*)$ ws://127.0.0.1:8787/$1 [P,L]

    ProxyPass / http://127.0.0.1:8787/ flushpackets=on
    ProxyPassReverse / http://127.0.0.1:8787/
</VirtualHost>
```

=== Traefik
```yaml
    labels:
      - "traefik.enable=true"
      - "traefik.http.routers.meridian.rule=Host(`gateway.example.com`)"
      - "traefik.http.routers.meridian.entrypoints=websecure"
      - "traefik.http.routers.meridian.tls.certresolver=letsencrypt"
      - "traefik.http.services.meridian.loadbalancer.server.port=8787"
      - "traefik.http.services.meridian.loadbalancer.responseforwarding.flushinterval=1ms"
```
:::

---

## 4. Backups, exports, and upgrades

- **Online SQLite backup:** Meridian runs in WAL mode, so never copy `meridian.db` alone while running. Use SQLite's online backup command:
  ```bash
  sqlite3 /var/lib/meridian/meridian.db ".backup '/backup/meridian.db'"
  ```
- **Protect `MERIDIAN_MASTER_KEY`:** Keep a secure copy of `MERIDIAN_MASTER_KEY` alongside backups. Without it, encrypted upstream API keys and webhook secrets in SQLite cannot be decrypted.
- **Declarative TOML export/import:** Export non-secret configuration (`settings`, `upstreams`, `aliases`) from **Settings** or `GET /api/v1/settings/export.toml` and boot with `meridian serve --config meridian.toml`.
- **Upgrades:** Schema migrations run automatically on startup. Pull the new image (`docker compose pull && docker compose up -d`) or replace the binary and restart `meridian`. Active streams drain gracefully up to `MERIDIAN_SHUTDOWN_DRAIN_SECS` (default `15` seconds).
