import { z } from "zod";
import { LLM_PROVIDERS } from "./providers.js";

export const journeyStages = [
  "Awareness",
  "Consideration",
  "Evaluation",
  "Decision",
] as const;

export const searchIntents = ["learn", "compare", "validate", "decide"] as const;

export const contentTypes = [
  "brief",
  "article",
  "comparison_page",
  "faq_schema",
] as const;

export const trustSources = ["G2", "Reddit", "Wikipedia", "LinkedIn"] as const;

export const scopeSchema = z.object({
  brand: z.object({
    name: z.string().min(1, "Brand name is required"),
    category: z.string().min(1, "Product category is required"),
    positioning: z.string().min(10, "Add a one-line positioning (min 10 chars)"),
    icpRole: z.string().min(1),
    icpCompanySize: z.string().min(1),
    icpIndustry: z.string().min(1),
    icpGeography: z.string().min(1),
    primaryUseCase: z.string().min(10),
    differentiators: z.string().min(10),
    competitors: z.string().min(1),
  }),
  journey: z.object({
    primaryStage: z.enum(journeyStages),
    secondaryStages: z.array(z.enum(journeyStages)).default([]),
    personaTitle: z.string().min(1),
    personaSeniority: z.string().min(1),
    buyingRole: z.string().min(1),
    painPoint: z.string().min(20, "Be specific about the pain (min 20 chars)"),
    context: z.string().min(10),
    searchIntent: z.enum(searchIntents),
  }),
  prompt: z.object({
    persona: z.string().min(1),
    problem: z.string().min(1),
    context: z.string().min(1),
    intent: z.string().min(1),
    leadQuestion: z.string().min(10).max(200),
    mvpTemplate: z.string().optional(),
  }),
  cluster: z.object({
    name: z.string().min(1),
    leadQuestion: z.string().min(10),
    existingAssets: z.string().optional(),
    authorityGaps: z.string().optional(),
    comparisonUseCase: z.string().optional(),
    namedAlternatives: z.string().optional(),
  }),
  content: z.object({
    title: z.string().min(1).max(120),
    directAnswer: z.string().min(20).max(500),
    keywords: z.string().optional(),
    quotable: z.string().max(300).optional(),
    cta: z.string().max(120).optional(),
    contentType: z.enum(contentTypes),
    trustSources: z.array(z.enum(trustSources)).default([]),
    datedStats: z.string().optional(),
    objections: z.string().optional(),
    distribution: z.string().min(1),
  }),
  generation: z.object({
    providers: z.array(z.enum(LLM_PROVIDERS)).min(1, "Select at least one provider"),
    modelOverrides: z
      .object({
        ChatGPT: z.string().optional(),
        Claude: z.string().optional(),
        Gemini: z.string().optional(),
        Perplexity: z.string().optional(),
      })
      .optional(),
    tone: z.string().min(1),
    readingLevel: z.string().min(1),
    maxWords: z.coerce.number().min(200).max(8000),
    mustInclude: z.string().optional(),
    mustAvoid: z.string().optional(),
    accuracyQuestions: z.string().optional(),
  }),
});

export type ContentScope = z.infer<typeof scopeSchema>;

export const defaultScope: ContentScope = {
  brand: {
    name: "",
    category: "",
    positioning: "",
    icpRole: "",
    icpCompanySize: "",
    icpIndustry: "",
    icpGeography: "",
    primaryUseCase: "",
    differentiators: "",
    competitors: "",
  },
  journey: {
    primaryStage: "Awareness",
    secondaryStages: [],
    personaTitle: "",
    personaSeniority: "",
    buyingRole: "",
    painPoint: "",
    context: "",
    searchIntent: "learn",
  },
  prompt: {
    persona: "",
    problem: "",
    context: "",
    intent: "",
    leadQuestion: "",
  },
  cluster: {
    name: "",
    leadQuestion: "",
  },
  content: {
    title: "",
    directAnswer: "",
    contentType: "brief",
    trustSources: [],
    distribution: "",
  },
  generation: {
    providers: ["ChatGPT"],
    tone: "authoritative, plain language",
    readingLevel: "professional B2B",
    maxWords: 1200,
  },
};

export function composeBuyerPrompt(scope: Pick<ContentScope, "prompt">): string {
  const { persona, problem, context, intent } = scope.prompt;
  return `${persona} — ${problem} — ${context} — ${intent}`.replace(/\s+/g, " ").trim();
}
