export type JourneyStage = "Awareness" | "Consideration" | "Evaluation" | "Decision";

export const JOURNEY_STAGES: JourneyStage[] = [
  "Awareness",
  "Consideration",
  "Evaluation",
  "Decision",
];

export const STAGE_META: Record<
  JourneyStage,
  {
    hubspotLifecycle: string;
    inboundPhase: "Attract" | "Engage" | "Delight";
    promptShape: string;
    recommendation: string;
    pill: string;
    dot: string;
  }
> = {
  Awareness: {
    hubspotLifecycle: "Subscriber",
    inboundPhase: "Attract",
    promptShape: "How do I [solve problem] without [common obstacle]?",
    recommendation:
      "Own the category definition. Be the source that explains what the solution is and why it matters.",
    pill: "bg-amber-100 text-amber-800",
    dot: "bg-amber-500",
  },
  Consideration: {
    hubspotLifecycle: "Lead / MQL",
    inboundPhase: "Engage",
    promptShape: "Best [category] for [ICP + context]?",
    recommendation:
      "Add ICP + industry + geography to product pages. Generic pages don't get cited.",
    pill: "bg-sky-100 text-sky-800",
    dot: "bg-sky-500",
  },
  Evaluation: {
    hubspotLifecycle: "SQL / Opportunity",
    inboundPhase: "Engage",
    promptShape: "[Brand A] vs [Brand B] for [specific use case]?",
    recommendation:
      "Own the comparison. Build dedicated competitor pages — balanced, specific, with named alternatives.",
    pill: "bg-violet-100 text-violet-800",
    dot: "bg-violet-500",
  },
  Decision: {
    hubspotLifecycle: "Opportunity → Customer",
    inboundPhase: "Engage",
    promptShape: "Can [Brand] do [feature]? Yes or no?",
    recommendation:
      "Turn top 10 sales objections into FAQ content with schema markup. Test for accuracy, not just visibility.",
    pill: "bg-emerald-100 text-emerald-800",
    dot: "bg-emerald-500",
  },
};

export const MVP_TEMPLATES: {
  label: string;
  stage: JourneyStage;
  template: string;
}[] = [
  {
    label: "Category definer",
    stage: "Awareness",
    template: "What is [category] and when do you need it?",
  },
  {
    label: "Best for",
    stage: "Consideration",
    template: "Best [category] for [your ICP]?",
  },
  {
    label: "Comparison",
    stage: "Evaluation",
    template: "[You] vs [main competitor] for [use case]?",
  },
  {
    label: "Objection",
    stage: "Evaluation",
    template: "Is [you] worth it for [company type / size]?",
  },
  {
    label: "Accuracy test",
    stage: "Decision",
    template: "Does [Brand] support [feature / compliance]? Yes or no?",
  },
];
