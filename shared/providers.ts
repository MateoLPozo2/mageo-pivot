
export const LLM_PROVIDERS = ["ChatGPT", "Claude", "Gemini", "Perplexity"] as const;
export type LlmProvider = (typeof LLM_PROVIDERS)[number];

export const PROVIDER_ENV_KEYS: Record<LlmProvider, string> = {
  ChatGPT: "OPENAI_API_KEY",
  Claude: "ANTHROPIC_API_KEY",
  Gemini: "GOOGLE_GENERATIVE_AI_API_KEY",
  Perplexity: "PERPLEXITY_API_KEY",
};
