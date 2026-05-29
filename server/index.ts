import "dotenv/config";
import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import {
  buildScopeContext,
  buildUserTask,
  loadGenerationSystem,
} from "./context/buildScopeContext.js";
import { getPort } from "./env.js";
import { generateForProvider } from "./llm/registry.js";
import type { LlmProvider } from "../shared/providers.js";
import { PROVIDER_ENV_KEYS } from "../shared/providers.js";
import { scopeSchema, type ContentScope } from "../shared/scope-schema.js";

const app = new Hono();

app.use(
  "/api/*",
  cors({
    origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
  }),
);

app.get("/api/health", (c) => c.json({ ok: true }));

app.post("/api/scope/validate", async (c) => {
  const body = await c.req.json();
  const parsed = scopeSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ ok: false, errors: parsed.error.flatten() }, 400);
  }
  return c.json({ ok: true, scope: parsed.data });
});

app.post("/api/generate", async (c) => {
  const body = (await c.req.json()) as { scope?: ContentScope };
  const parsed = scopeSchema.safeParse(body.scope);
  if (!parsed.success) {
    return c.json(
      { ok: false, message: "Invalid scope", errors: parsed.error.flatten() },
      400,
    );
  }

  const scope = parsed.data;
  const providers = scope.generation.providers;

  const missing: string[] = [];
  for (const p of providers) {
    const key = PROVIDER_ENV_KEYS[p as LlmProvider];
    if (!process.env[key]?.trim()) missing.push(`${p} (${key})`);
  }
  if (missing.length) {
    return c.json(
      {
        ok: false,
        message: `Missing API keys for: ${missing.join(", ")}`,
      },
      400,
    );
  }

  const system = `${loadGenerationSystem()}\n\n---\n\n${buildScopeContext(scope)}`;
  const user = buildUserTask(scope);

  const results = await Promise.allSettled(
    providers.map((provider) =>
      generateForProvider(
        provider,
        { system, user },
        scope.generation.modelOverrides?.[provider],
      ),
    ),
  );

  const outputs = results.map((r, i) => {
    const provider = providers[i]!;
    if (r.status === "fulfilled") {
      return { ...r.value, error: null };
    }
    return {
      provider,
      content: null,
      model: null,
      latencyMs: 0,
      error: r.reason instanceof Error ? r.reason.message : String(r.reason),
    };
  });

  return c.json({ ok: true, results: outputs });
});

const port = getPort();
serve({ fetch: app.fetch, port }, () => {
  console.log(`mageo-pivot API listening on http://localhost:${port}`);
});
