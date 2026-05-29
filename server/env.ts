import type { LlmProvider } from "../shared/providers.js";
import { PROVIDER_ENV_KEYS } from "../shared/providers.js";

export function getPort(): number {
  return Number(process.env.PORT ?? 3001);
}

export function requireProviderKey(provider: LlmProvider): string {
  const envKey = PROVIDER_ENV_KEYS[provider];
  const value = process.env[envKey];
  if (!value?.trim()) {
    throw new Error(`Missing ${envKey} for provider ${provider}`);
  }
  return value.trim();
}

export function getModel(provider: LlmProvider, override?: string): string {
  if (override?.trim()) return override.trim();
  switch (provider) {
    case "ChatGPT":
      return process.env.OPENAI_MODEL ?? "gpt-4o";
    case "Claude":
      return process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-20250514";
    case "Gemini":
      return process.env.GEMINI_MODEL ?? "gemini-2.0-flash";
    case "Perplexity":
      return process.env.PERPLEXITY_MODEL ?? "sonar-pro";
  }
}
