import Anthropic from "@anthropic-ai/sdk";
import type { ProviderAdapter } from "../types.js";

export function createAnthropicAdapter(apiKey: string): ProviderAdapter {
  const client = new Anthropic({ apiKey });
  return {
    async generate({ system, user, model }) {
      const res = await client.messages.create({
        model,
        max_tokens: 8192,
        system,
        messages: [{ role: "user", content: user }],
      });
      const block = res.content.find((b) => b.type === "text");
      if (!block || block.type !== "text") throw new Error("Claude returned no text");
      return block.text;
    },
  };
}
