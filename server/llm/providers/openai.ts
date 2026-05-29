import OpenAI from "openai";
import type { ProviderAdapter } from "../types.js";

export function createOpenAIAdapter(apiKey: string): ProviderAdapter {
  const client = new OpenAI({ apiKey });
  return {
    async generate({ system, user, model }) {
      const res = await client.chat.completions.create({
        model,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
        temperature: 0.4,
      });
      const text = res.choices[0]?.message?.content;
      if (!text) throw new Error("OpenAI returned empty content");
      return text;
    },
  };
}
