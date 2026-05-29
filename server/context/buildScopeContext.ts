import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { ContentScope } from "../../shared/scope-schema.js";
import { composeBuyerPrompt } from "../../shared/scope-schema.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");

function loadJson() {
  const raw = readFileSync(join(root, "knowledge/constraints.json"), "utf-8");
  return JSON.parse(raw) as {
    stageMeta: Record<
      string,
      { hubspotLifecycle: string; promptShape: string; recommendation: string }
    >;
    contentStructure: string[];
    trustSignals: { externalSources: string[] };
  };
}

export function loadGenerationSystem(): string {
  return readFileSync(join(root, "knowledge/generation-system.md"), "utf-8");
}

export function buildScopeContext(scope: ContentScope): string {
  const constraints = loadJson();
  const stage = scope.journey.primaryStage;
  const meta = constraints.stageMeta[stage];
  const composed = composeBuyerPrompt(scope);

  const lines = [
    "# Scope context",
    "",
    "## Brand & market",
    `- **Brand:** ${scope.brand.name}`,
    `- **Category:** ${scope.brand.category}`,
    `- **Positioning:** ${scope.brand.positioning}`,
    `- **ICP:** ${scope.brand.icpRole}, ${scope.brand.icpCompanySize}, ${scope.brand.icpIndustry}, ${scope.brand.icpGeography}`,
    `- **Primary use case:** ${scope.brand.primaryUseCase}`,
    `- **Differentiators:** ${scope.brand.differentiators}`,
    `- **Competitors:** ${scope.brand.competitors}`,
    "",
    "## Journey & intent",
    `- **Primary stage:** ${stage}`,
    `- **Secondary stages:** ${scope.journey.secondaryStages.join(", ") || "none"}`,
    `- **HubSpot lifecycle:** ${meta.hubspotLifecycle}`,
    `- **Prompt shape:** ${meta.promptShape}`,
    `- **Stage recommendation:** ${meta.recommendation}`,
    `- **Buyer persona:** ${scope.journey.personaTitle} (${scope.journey.personaSeniority}, ${scope.journey.buyingRole})`,
    `- **Pain point:** ${scope.journey.painPoint}`,
    `- **Context:** ${scope.journey.context}`,
    `- **Search intent:** ${scope.journey.searchIntent}`,
    "",
    "## Prompt engineering",
    `- **Persona / Problem / Context / Intent:** ${composed}`,
    `- **Lead question:** ${scope.prompt.leadQuestion}`,
    scope.prompt.mvpTemplate ? `- **MVP template used:** ${scope.prompt.mvpTemplate}` : "",
    "",
    "## Topic cluster",
    `- **Cluster:** ${scope.cluster.name}`,
    `- **Cluster lead question:** ${scope.cluster.leadQuestion}`,
    scope.cluster.existingAssets
      ? `- **Existing assets:** ${scope.cluster.existingAssets}`
      : "",
    scope.cluster.authorityGaps
      ? `- **Authority gaps:** ${scope.cluster.authorityGaps}`
      : "",
    scope.cluster.comparisonUseCase
      ? `- **Comparison use case:** ${scope.cluster.comparisonUseCase}`
      : "",
    scope.cluster.namedAlternatives
      ? `- **Named alternatives:** ${scope.cluster.namedAlternatives}`
      : "",
    "",
    "## Content spec",
    `- **Title:** ${scope.content.title}`,
    `- **Direct answer (BLUF seed):** ${scope.content.directAnswer}`,
    scope.content.keywords ? `- **Keywords / entities:** ${scope.content.keywords}` : "",
    scope.content.quotable ? `- **Quotable line:** ${scope.content.quotable}` : "",
    scope.content.cta ? `- **CTA:** ${scope.content.cta}` : "",
    `- **Content type:** ${scope.content.contentType}`,
    `- **Distribution:** ${scope.content.distribution}`,
    `- **Trust sources to reference:** ${scope.content.trustSources.join(", ") || "none specified"}`,
    scope.content.datedStats ? `- **Available stats:** ${scope.content.datedStats}` : "",
    scope.content.objections ? `- **Objections (Decision):** ${scope.content.objections}` : "",
    "",
    "## Generation constraints",
    `- **Tone:** ${scope.generation.tone}`,
    `- **Reading level:** ${scope.generation.readingLevel}`,
    `- **Max words:** ${scope.generation.maxWords}`,
    scope.generation.mustInclude
      ? `- **Must include:** ${scope.generation.mustInclude}`
      : "",
    scope.generation.mustAvoid ? `- **Must avoid:** ${scope.generation.mustAvoid}` : "",
    scope.generation.accuracyQuestions
      ? `- **Accuracy test questions:** ${scope.generation.accuracyQuestions}`
      : "",
    "",
    "## Required structure (from GEO constraints)",
    constraints.contentStructure.map((s, i) => `${i + 1}. ${s}`).join("\n"),
    "",
    "## External validation sources",
    constraints.trustSignals.externalSources.join(", "),
  ];

  return lines.filter(Boolean).join("\n");
}

export function buildUserTask(scope: ContentScope): string {
  return `Produce a **${scope.content.contentType}** for ${scope.brand.name} following all GEO constraints in the system prompt and scope context.

The content must answer this lead question prominently: "${scope.prompt.leadQuestion}"

Return complete Markdown ready for ${scope.content.distribution}.`;
}
