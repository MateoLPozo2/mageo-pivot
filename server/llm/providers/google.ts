import { GoogleGenerativeAI } from "@google/generative-ai";
import type { ProviderAdapter } from "../types.js";

export function createGeminiAdapter(apiKey: string): ProviderAdapter {
  const genAI = new GoogleGenerativeAI(apiKey);
  return {
    async generate({ system, user, model }) {
      const m = genAI.getGenerativeModel({
        model,
        systemInstruction: system,
      });
      const res = await m.generateContent(user);
      const text = res.response.text();
      if (!text) throw new Error("Gemini returned empty content");
      return text;
    },
  };
}
