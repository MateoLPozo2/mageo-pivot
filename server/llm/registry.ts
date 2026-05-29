import type { LlmProvider } from "../../shared/providers.js";
import { getModel, requireProviderKey } from "../env.js";
import { createAnthropicAdapter } from "./providers/anthropic.js";
import { createGeminiAdapter } from "./providers/google.js";
import { createOpenAIAdapter } from "./providers/openai.js";
import { createPerplexityAdapter } from "./providers/perplexity.js";
import type { GenerateInput, GenerateResult, ProviderAdapter } from "./types.js";

function getAdapter(provider: LlmProvider): ProviderAdapter {
  const key = requireProviderKey(provider);
  switch (provider) {
    case "ChatGPT":
      return createOpenAIAdapter(key);
    case "Claude":
      return createAnthropicAdapter(key);
    case "Gemini":
      return createGeminiAdapter(key);
    case "Perplexity":
      return createPerplexityAdapter(key);
  }
}

export async function generateForProvider(
  provider: LlmProvider,
  input: Omit<GenerateInput, "model">,
  modelOverride?: string,
): Promise<GenerateResult> {
  const model = getModel(provider, modelOverride);
  const adapter = getAdapter(provider);
  const start = Date.now();
  const content = await adapter.generate({ ...input, model });
  return {
    provider,
    content,
    model,
    latencyMs: Date.now() - start,
  };
}
