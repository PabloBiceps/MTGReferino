# Table Judge — MVP Plan

## Project
- **Name:** Table Judge
- **Purpose:** Magic: The Gathering lifecounter + voice-activated judge rulings for friends playing around a single device.
- **Target device:** One phone/tablet in the middle of the table (single device, no multi-device sync needed for MVP).
- **Public visibility:** Friends only, not for public use.

---

## Tech Stack (MVP)

| Layer | Choice | Notes |
|-------|--------|-------|
| Frontend | Next.js (App Router) + React + Tailwind CSS | Single-page web app, PWA-friendly for phones |
| Backend | Go (stdlib `net/http`) | Small binary, only handles judge pipeline in MVP |
| STT | Web Speech API (browser) | Free, Chrome/Android support; text-input fallback |
| Card/Ruling data | Scryfall API (free, no key) | Via MCP server |
| LLM | Nemotron 3.5 Super VL Free | Via NVIDIA NIM API (OpenAI-compatible endpoint) |
| MCP server | Thin wrapper around Scryfall (Go or Python) | Exposes card search + ruling search tools |
| Orchestration | Docker Compose on Hetzner | `docker compose up` |
| Reverse proxy / SSL | Existing Nginx Proxy Manager (Portainer) | DuckDNS domain, TLS via NPM GUI |
| Docker network | `webservices_custom_jonas` (external) | All containers attach here |

---

## MVP Scope

### Lifecounter (frontend state only)
- Selectable player count: 2, 3, or 4 players
- Per player: name input, life total (+/−), poison counters
- Commander damage matrix: attacker → defender tracking, flag at 21
- State toggles: Monarch (who is monarch), Initiative (who has initiative)
- Active player indicator with **Random starting player** button
- Configurable starting life (default **40** for Commander)
- Touch-first UI; optional per-player card rotation (180°) for players sitting across the table
- **In-memory only:** state is lost on page reload / container restart (acceptable for MVP)

### Voice Judge
1. User taps mic button → browser records speech → Web Speech API transcribes to text
2. Transcript appears in an editable text box (user can correct before sending)
3. Frontend POSTs text to Go backend `/api/judge`
4. Go backend queries MCP server for relevant cards/rulings (Scryfall)
5. Go backend builds system+user prompt: "You are a Magic: The Gathering judge..." + retrieved rulings + user question
6. Go backend calls Nemotron 3.5 Super VL Free via NVIDIA NIM
7. Backend returns ruling text to frontend, displayed in a chat bubble

### API (Go backend, MVP)
- `POST /api/judge` — `{ text: string }` → `{ answer: string }`
- No game-state endpoints in MVP (state lives in frontend React state)

### Deployment
- `docker-compose.yml` with 3 services:
  - `table-judge-frontend` (port 3000)
  - `table-judge-backend` (port 8080)
  - `table-judge-mcp` (port 8090, internal only)
- All on external network `webservices_custom_jonas`
- Nginx Proxy Manager (existing, Portainer) routes:
  - `tablejudge.duckdns.org` → `http://table-judge-frontend:3000`
  - `api.tablejudge.duckdns.org` (or same domain `/api`) → `http://table-judge-backend:8080`
- SSL handled by NPM (Let's Encrypt via DuckDNS DNS challenge)

---

## File Structure

```
table-judge/
├── docker-compose.yml
├── .env.example
├── npm-config.md                 # Notes for Nginx Proxy Manager GUI setup
├── README.md
├── frontend/                     # Next.js
│   ├── app/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── GameBoard.tsx
│   │   ├── PlayerCard.tsx
│   │   ├── PlayerCountSelector.tsx
│   │   ├── GameControls.tsx
│   │   ├── StateToggles.tsx
│   │   ├── VoiceButton.tsx
│   │   └── JudgeResponse.tsx
│   ├── lib/api.ts                # Relative /api paths
│   └── Dockerfile
├── backend/                      # Go
│   ├── main.go
│   ├── internal/mcp/             # MCP client (Scryfall)
│   ├── internal/llm/             # NVIDIA NIM client (Nemotron)
│   └── Dockerfile
├── mcp-server/                   # Scryfall wrapper (Go or Python)
│   ├── main.go / main.py
│   └── Dockerfile / requirements.txt
```

---

## Environment Variables (`.env.example`)

```env
# App
STARTING_LIFE=40
DEFAULT_PLAYERS=4

# LLM
NVIDIA_API_KEY=your_nvidia_nim_key
NEMOTRON_MODEL=nvidia/nemotron-3.5-super-vl-free

# MCP
MCP_SERVER_URL=http://table-judge-mcp:8090
```

---

## Future Plan (Post-MVP)

1. **Persist data in SQLite**
   - Store games, players, life totals, and events in SQLite (via `modernc.org/sqlite` pure-Go driver, no CGO).
   - Survive container restarts; resume games after reload.

2. **Magic Stack**
   - Build a stack based on cards and turn effects (spells, abilities, triggers).
   - Let users add items to the stack and remove them one by one as they resolve.

3. **Persist the stack + game history**
   - Save the stack state to SQLite so it persists across reloads.
   - Keep a full history/log of the game (life changes, damage, stack actions, judge rulings).

---

## Decisions Already Made
- Single device in the middle of the table (no WebSocket/multi-device sync for MVP).
- Frontend holds all game state; Go backend only handles judge pipeline.
- Browser Web Speech API for STT (no backend audio upload yet).
- Existing Nginx Proxy Manager in Portainer handles SSL and routing; no local NGINX container.
- Docker network is external: `webservices_custom_jonas`.
- SQLite and game persistence are explicitly out of MVP scope.