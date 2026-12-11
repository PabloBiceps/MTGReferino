# Table Judge — Development Plan

This document breaks the MVP plan (`MTGReferino-mvp.md`) into sequential, bite-sized steps.
Work through them one at a time. Do not move to the next step until the current one is verified.

## Monorepo Structure

```
/home/jonas/Coding/webdev/MTGReferino/
├── docker-compose.yml
├── .env.example
├── MTGReferino-mvp.md
├── development-plan.md
├── frontend/              # Next.js
│   ├── app/
│   ├── components/
│   ├── lib/api.ts
│   └── Dockerfile
├── backend/               # Go
│   ├── main.go
│   ├── internal/
│   └── Dockerfile
├── mcp-server/            # Scryfall wrapper
│   └── ...
└── README.md
```

Container names: `MTGReferino-frontend`, `MTGReferino-backend`, `MTGReferino-mcp`
External Docker network: `webservices_custom_jonas`

---

## Phase 0: Scaffolding & Plumbing

### Step 1 — Bootstrap frontend and backend

**Goal:** Empty but runnable Next.js app and Go binary with a health endpoint.

- [ ] Create `frontend/` with a minimal Next.js (App Router) + Tailwind scaffold
  - `npx create-next-app@latest frontend --typescript --tailwind --app --no-src-dir`
  - Keep only `app/layout.tsx` and `app/page.tsx` with a placeholder header
- [ ] Create `backend/` with a minimal Go module
  - `go mod init MTGReferino/backend`
  - `main.go` with `net/http` listening on `:8080`
  - `GET /health` returning `{"status":"ok"}`
- [ ] Verify both run locally (`npm run dev` and `go run .`)

**Definition of done:** `curl localhost:8080/health` returns `{"status":"ok"}` and the Next.js dev server loads on `localhost:3000`.

---

### Step 2 — Dockerfiles and docker-compose.yml

**Goal:** All three services containerized and attached to your existing network.

- [ ] Create `frontend/Dockerfile` (Next.js standalone output)
- [ ] Create `backend/Dockerfile` (distroless or alpine Go binary)
- [ ] Create `mcp-server/Dockerfile` (placeholder — empty service for now, or minimal Python/Go stub)
- [ ] Create root `docker-compose.yml`
  - Services: `MTGReferino-frontend`, `MTGReferino-backend`, `MTGReferino-mcp`
  - Network: `webservices_custom_jonas` declared as `external: true`
  - Expose frontend `3000` and backend `8080` to host (so your existing NPM can reach them)
  - MCP server internal-only (no host port needed)
- [ ] Create `.env.example` with `STARTING_LIFE=40`, `DEFAULT_PLAYERS=4`, `NVIDIA_API_KEY=`, `NEMOTRON_MODEL=`, `MCP_SERVER_URL=http://MTGReferino-mcp:8090`
- [ ] `docker compose up -d` locally and verify containers are running

**Definition of done:** `docker compose ps` shows all three containers up; NPM can theoretically reach them by container name.

---

### Step 3 — Initial git commit

**Goal:** Push the scaffolded state to your existing remote repository.

- [ ] `git init` in `/home/jonas/Coding/webdev/MTGReferino`
- [ ] Add `.gitignore` (node_modules, .env, Docker build artifacts, .next, etc.)
- [ ] `git add .`
- [ ] `git commit -m "chore: initial scaffold — frontend, backend, docker-compose"`
- [ ] Add your existing remote and `git push -u origin main` (or your default branch)

**Definition of done:** Remote repo contains the initial scaffold.

---

## Phase 1: Connection Test (Frontend ↔ Backend)

### Step 4 — Button that calls backend and displays text

**Goal:** Prove the frontend can talk to the backend through your NPM-style routing.

- [ ] Backend: add `POST /api/ping` returning `{"message":"pong from backend"}`
- [ ] Frontend: add a button on the home page
  - On click: `fetch('/api/ping')` → display the returned text below the button
  - Use relative path `/api/ping` so it works behind Nginx Proxy Manager later
- [ ] Verify locally: click button → see "pong from backend" on screen

**Definition of done:** Frontend button successfully calls backend and renders the response text.

---

### Step 5 — Deploy to server and open via URL

**Goal:** Get it live on your Hetzner server through your DuckDNS domain + Nginx Proxy Manager.

- [ ] Push code to server (git pull or rsync)
- [ ] On server: `docker compose up -d`
- [ ] In Nginx Proxy Manager (web GUI):
  - Add Proxy Host: `tablejudge.duckdns.org` → `MTGReferino-frontend:3000`
  - Add Proxy Host: `api.tablejudge.duckdns.org` → `MTGReferino-backend:8080` (or same domain `/api`)
  - Enable SSL (Let's Encrypt via DuckDNS DNS challenge)
- [ ] Open `https://tablejudge.duckdns.org` in browser
- [ ] Click the ping button → verify it works over HTTPS via the domain

**Definition of done:** App is reachable at your DuckDNS URL and the frontend↔backend connection works over HTTPS.

---

## Phase 2: Actual MVP Implementation (small sequential steps)

Now start building the real features from `MTGReferino-mvp.md`. Each step below should be small enough to finish in one sitting.

### Step 6 — Frontend: lifecounter UI (static, no backend)

- [ ] `PlayerCard` component: name input, life total display, +/− life buttons, poison counter
- [ ] `PlayerCountSelector`: toggle between 2, 3, 4 players (hide unused cards)
- [ ] `GameControls`: starting life input (default 40), random starting player button, active player highlight
- [ ] `StateToggles`: Monarch badge, Initiative badge
- [ ] Wire everything with React state (useState / context) — no backend yet

**Definition of done:** You can change life, poison, toggle monarch/initiative, randomize start, and adjust player count entirely in the frontend.

---

### Step 7 — Frontend: commander damage matrix

- [ ] Per attacking player, track damage dealt to each other player
- [ ] UI: small matrix or per-player "commander damage vs X" counters
- [ ] Visual flag/warning when a player reaches 21 commander damage from a single opponent

**Definition of done:** Commander damage is tracked per attacker→defender pair and flags at 21.

---

### Step 8 — Backend: judge pipeline skeleton

- [ ] `POST /api/judge` endpoint accepting `{ text: string }`
- [ ] For now: return a hardcoded string like `"Judge says: I received your question: <text>"` (no MCP, no LLM yet)
- [ ] Frontend: `VoiceButton` component with a text input (or mic button that just opens a prompt for now)
- [ ] Send text to `/api/judge`, display the returned answer in `JudgeResponse` component

**Definition of done:** You can type a question, send it to the backend, and see a canned response.

---

### Step 9 — MCP server: card + ruling search

- [ ] Create `mcp-server/` (Go with official MCP SDK, or Python `fastmcp`)
- [ ] Tool: `search_cards(query, limit)` → calls Scryfall `GET /cards/search?q=...`
- [ ] Tool: `get_card_by_name(name)` → Scryfall `GET /cards/named`
- [ ] Tool: `get_card_rulings(card_name)` → Scryfall rulings endpoint
- [ ] Backend: `internal/mcp/` client that calls the MCP server over HTTP

**Definition of done:** Backend can ask the MCP server for card text and rulings.

---

### Step 10 — Backend: LLM integration (Nemotron 3.5 Super VL Free)

- [ ] `internal/llm/` client calling NVIDIA NIM API (`POST` to `https://integrate.api.nvidia.com/v1/chat/completions`)
- [ ] Build system prompt: "You are a Magic: The Gathering judge..."
- [ ] Inject retrieved card/ruling text into the prompt
- [ ] Return the LLM's answer from `/api/judge`

**Definition of done:** `/api/judge` returns a real AI-generated ruling based on Scryfall data.

---

### Step 11 — Frontend: voice input (Web Speech API)

- [ ] `VoiceButton`: mic icon, recording state (red dot while listening)
- [ ] Use `window.webkitSpeechRecognition` to transcribe speech
- [ ] Show transcript in an editable text box before sending
- [ ] Fallback: plain text input if Speech Recognition is unsupported
- [ ] Send final text to `/api/judge`, display answer

**Definition of done:** You can click mic, speak a judge question, see the transcript, and get a ruling back.

---

### Step 12 — Polish & deploy final MVP

- [ ] Touch-friendly button sizes for phone use
- [ ] Optional: per-player card rotation (180° CSS transform) for across-the-table readability
- [ ] Final `docker compose up -d` on server, verify via DuckDNS URL

**Definition of done:** Complete MVP usable on a single phone at the table.

---

## Notes

- **Do not add SQLite yet.** It is explicitly out of MVP scope.
- **Do not add WebSocket / multi-device sync yet.** Single device only.
- **Nginx Proxy Manager:** You already manage this in Portainer. Add proxy hosts as you reach Step 5.
- **Environment variables:** Copy `.env.example` to `.env` on the server and fill in your NVIDIA API key before deploying.
