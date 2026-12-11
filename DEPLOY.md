# MTGReferino — Deployment to Hetzner (Portainer + Nginx Proxy Manager)

This document gets the MVP live on your Hetzner server and reachable via
your DuckDNS domain through the existing Nginx Proxy Manager (NPM) running
in Portainer.

## Overview

| Item | Value |
|------|-------|
| Git remote | `git@github.com:PabloBiceps/MTGReferino.git` |
| Project dir on server | `~/MTGReferino` (example) |
| External Docker network | `webservices_custom_jonas` |
| Container names | `MTGReferino-frontend`, `MTGReferino-backend`, `MTGReferino-mcp` |
| Container ports | frontend `3000`, backend `8080`, mcp `8090` (internal only) |
| Host ports | None published — NPM reaches services by container name on `webservices_custom_jonas` |
| Public domains | `MTGReferino.duckdns.org` → frontend<br>`api.MTGReferino.duckdns.org` → backend |
| SSL | Let's Encrypt via NPM (DuckDNS DNS challenge) |

The frontend calls the backend with **browser-relative** paths
(`fetch("/api/ping")`), so it works unchanged behind NPM once routing is in
place (see the routing note in Step 5).

---

## Step 1 — Get the code onto the Hetzner server

SSH into the server (`ssh <user>@<hetzner-ip>`), then choose A or B.

### A) Via git (recommended)
```bash
# On the server
mkdir -p ~/Coding/webdev && cd ~/Coding/webdev
git clone git@github.com:PabloBiceps/MTGReferino.git MTGReferino
cd MTGReferino
git checkout main
```

To update later: `git pull --ff-only origin main`.

### B) Via rsync (if you prefer not to use git on the server)
```bash
# From your local machine
rsync -av --delete \
  --exclude='.git' --exclude='node_modules' --exclude='.env' --exclude='.next' \
  /home/jonas/Coding/webdev/MTGReferino/ \
  <user>@<hetzner-ip>:~/Coding/webdev/MTGReferino/
```

### C) Server-side env file
```bash
cd ~/Coding/webdev/MTGReferino
cp .env.example .env
# Edit .env and fill in secrets (see below).
nano .env
```

Fill in at minimum:
- `NVIDIA_API_KEY=` — leave empty until Step 10 (Nemotron integration). Get a key at https://build.nvidia.com/
- `STARTING_LIFE=40`, `DEFAULT_PLAYERS=4` — fine as-is for the MVP.
- `MCP_SERVER_URL=http://MTGReferino-mcp:8090` — fine as-is (container name on the shared network).

> Note: no service consumes these variables yet in the MVP (Step 5), so the
> stack runs without them. They will be wired into containers in later steps
> (either via Portainer stack environment fields or `env_file` in
> `docker-compose.yml`).

---

## Step 2 — Ensure the external network exists

The stack attaches to the pre-existing Docker network
`webservices_custom_jonas`. NPM must also be on this network so it can
reach the containers by container name.

**In Portainer:**
1. Portainer → **Networks** → **Add network**
2. Name: `webservices_custom_jonas`
3. Driver: `bridge` (enable "Attachable" if you plan to attach other stacks)
4. Create the network.

**Verify on the server CLI:**
```bash
docker network ls | grep webservices_custom_jonas
docker network inspect webservices_custom_jonas
```
Make sure the NPM container is attached to this network (Portainer → Containers → NPM → Network connections, or `docker network inspect`).

---

## Step 3 — Deploy the stack via Portainer Stacks

### Option A: Portainer web editor (recommended for this step)
1. Portainer → **Stacks** → **+ Add stack**
2. Name: `MTGReferino`
3. Editor: **Web editor**
4. Paste the full contents of `docker-compose.yml` from the repo.
5. Click **Deploy the stack**.

### Option B: Git deployment
1. Portainer → **Stacks** → **+ Add stack**
2. Name: `MTGReferino`
3. Repository: `git@github.com:PabloBiceps/MTGReferino.git` (or HTTPS)
4. Branch: `main`
5. Compose file path: `docker-compose.yml`
6. Deploy.

### Verify containers are running
```bash
docker compose ps            # if using the CLI on the server
# or Portainer → Stacks → MTGReferino → check all 3 containers are "Up"
curl http://MTGReferino-frontend:3000   # frontend (from the server, via Docker DNS)
curl http://MTGReferino-backend:8080/api/ping -X POST   # backend
```

### ⚠️ Image tags must be lowercase
Each service has an explicit `image:` name (`mtgreferino-frontend`, `mtgreferino-backend`, `mtgreferino-mcp`). Do not change these to mixed case — Docker image repository names must be all lowercase. The `container_name` fields can stay mixed case; only the `image` tags are restricted.

---

## Step 4 — Add two Proxy Hosts in Nginx Proxy Manager

Log into NPM (the Portainer-deployed NPM instance, usually on port 81 or its own domain).

**Proxy Hosts → Add Proxy Host** (fill in, then Save):

### Host 1 — Frontend
| Field | Value |
|-------|-------|
| Domain names | `MTGReferino.duckdns.org` |
| Scheme | `http` |
| Host | `MTGReferino-frontend` |
| Port | `3000` |
| Websockets Support | off (not needed yet) |
| Block Common Exploits | on |

### Host 2 — Backend
| Field | Value |
|-------|-------|
| Domain names | `api.MTGReferino.duckdns.org` |
| Scheme | `http` |
| Host | `MTGReferino-backend` |
| Port | `8080` |
| Websockets Support | off |
| Block Common Exploits | on |

> Why no host ports? NPM and the MTGReferino containers all live on
> `webservices_custom_jonas`, so NPM reaches them by container name
> (`MTGReferino-frontend:3000`, `MTGReferino-backend:8080`) via Docker's
> embedded DNS. No host ports need to be published, which avoids conflicts
> with other containers (e.g. your existing container on port 8080).

---

## Step 5 — Enable SSL via Let's Encrypt (DuckDNS)

### 5.1 Request the certificates
1. NPM → **SSL Certificates** → **+ Add SSL Certificate**
2. Domain names: `MTGReferino.duckdns.org` (add `api.MTGReferino.duckdns.org` to the same certificate, or request a second one)
3. Select **Let's Encrypt**
4. Challenge type: **DNS Challenge**
5. DNS provider: **DuckDNS**
6. DuckDNS token: your token from https://www.duckdns.org (copy from the DuckDNS homepage)
7. "I agree to the Let's Encrypt Terms of Service" → check
8. Click **Request SSL Certificate**

### 5.2 Attach certificates to the proxy hosts
1. **Proxy Hosts → MTGReferino.duckdns.org → Edit → SSL tab**
   - Select the issued certificate
   - Enable **Force SSL** (recommended) and **HSTS** if desired
   - Save
2. Repeat for **api.MTGReferino.duckdns.org**.

### 5.3 DuckDNS DNS records
Make sure both DuckDNS records point at your Hetzner server's public IP:
- `MTGReferino.duckdns.org` → `<hetzner-ip>`
- `api.MTGReferino.duckdns.org` → `<hetzner-ip>`

The DNS-01 challenge validates via TXT records, so ports 80/443 do not
strictly need to be open for issuance — but they must be reachable for
users to access the site.

---

## Step 6 — Verify end-to-end

1. Open **https://MTGReferino.duckdns.org** in a browser → the Table Judge
   home page loads (green "Ping Backend" button).
2. Click **Ping Backend** → expect `pong from backend`.
3. (Optional) Direct backend check:
   ```bash
   curl -X POST https://api.MTGReferino.duckdns.org/api/ping
   # {"message":"pong from backend"}
   ```

### ⚠️ Routing note — relative `/api` paths
The frontend calls `fetch("/api/ping")`. From
`https://MTGReferino.duckdns.org` that requests
`https://MTGReferino.duckdns.org/api/ping` — it does **not** go to
`api.MTGReferino.duckdns.org`. NPM proxy hosts route whole domains to one
upstream, not URL path prefixes.

With the two proxy hosts above:
- `MTGReferino.duckdns.org` serves the UI.
- `api.MTGReferino.duckdns.org/api/ping` reaches the Go backend directly.

If the ping button on the main domain returns a 404, choose one fix:
1. **NPM:** add custom Nginx config on the `MTGReferino.duckdns.org` proxy
   host to forward `location /api` to `http://MTGReferino-backend:8080`.
2. **Later step (no code change now):** add a Next.js rewrite in
   `frontend/next.config.ts` proxying `/api/:path*` to
   `http://MTGReferino-backend:8080/:path*`; then a single proxy host
   `MTGReferino.duckdns.org` → frontend handles everything over HTTPS.

---

## Maintenance

- Redeploy after code changes: Portainer → Stacks → MTGReferino → **Redeploy** (pulls latest image / rebuilds).
- View logs: Portainer → Stacks → MTGReferino → click a container → Logs.
- Let's Encrypt certificates renew automatically in NPM; check **SSL Certificates** expiry occasionally.
