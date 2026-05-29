# mageo-pivot knowledge base

This folder is the **source of truth** for GEO constraints and generation prompts.

| File | Purpose |
|------|---------|
| `geo-playbook.md` | Human-readable methodology (journey, prompt anatomy, trust, iteration) |
| `constraints.json` | Machine-readable stage meta, MVP templates, brief field limits, content structure |
| `generation-system.md` | Master system instructions sent to every LLM provider |

## How it flows

1. User completes the **scope wizard** in the client (validated via `shared/scope-schema.ts`).
2. Server `buildScopeContext()` merges wizard data with `constraints.json` stage meta.
3. `generation-system.md` is loaded as the system prompt prefix; scope context is appended.
4. Each selected provider receives the same context for comparable outputs.

Edit these files to tune generation without changing provider SDK code.
