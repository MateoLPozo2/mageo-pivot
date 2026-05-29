# mageo-pivot — GEO content studio

Define content scope deeply using the GEO playbook, then generate AI-ready Markdown across **ChatGPT**, **Claude**, **Gemini**, and **Perplexity**.

## Setup

```bash
cp .env.example .env
# Add API keys for each provider you plan to select in the wizard

npm install
npm run dev
```

- Client: http://localhost:5173
- API: http://localhost:3001

## Structure

| Path | Purpose |
|------|---------|
| `client/` | Vite React SPA (single route, 6-step scope wizard) |
| `server/` | Hono API — `/api/generate`, `/api/scope/validate` |
| `shared/` | Zod scope schema shared by client and server |
| `knowledge/` | GEO playbook, constraints, generation system prompts |

## Scripts

- `npm run dev` — client + API concurrently
- `npm run build` — production client + server compile
- `npm start` — API only (serve built client separately or use `vite preview`)
