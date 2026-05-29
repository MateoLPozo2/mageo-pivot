import type { LlmProvider } from "../../shared/providers.js";

export type GenerateInput = {
  system: string;
  user: string;
  model: string;
};

export type GenerateResult = {
  provider: LlmProvider;
  content: string;
  model: string;
  latencyMs: number;
};

export type ProviderAdapter = {
  generate(input: GenerateInput): Promise<string>;
};
