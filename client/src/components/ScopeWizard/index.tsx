import { useState } from "react";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronLeft, ChevronRight, Download, Upload } from "lucide-react";
import {
  scopeSchema,
  type ContentScope,
  composeBuyerPrompt,
  searchIntents,
  contentTypes,
} from "@shared/scope-schema";
import { LLM_PROVIDERS } from "@shared/providers";
import { STAGE_META, JOURNEY_STAGES, MVP_TEMPLATES } from "@/lib/domain/aeo";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TextField, TextAreaField } from "./StepFields";
import { cn } from "@/lib/utils";

const STEPS = [
  "Brand & market",
  "Journey & intent",
  "Prompt engineering",
  "Topic cluster",
  "Content spec",
  "Generation",
] as const;

type Props = {
  scope: ContentScope;
  setScope: (s: ContentScope) => void;
  onComplete: () => void;
  exportJson: () => void;
  importJson: (f: File) => void;
};

export function ScopeWizard({ scope, setScope, onComplete, exportJson, importJson }: Props) {
  const [step, setStep] = useState(0);
  const methods = useForm<ContentScope>({
    defaultValues: scope,
    resolver: zodResolver(scopeSchema),
    mode: "onBlur",
  });

  const { register, watch, setValue, trigger, formState } = methods;
  const values = watch();
  const stageMeta = STAGE_META[values.journey?.primaryStage ?? "Awareness"];
  const composed = composeBuyerPrompt({ prompt: values.prompt ?? scope.prompt });

  const syncToParent = () => {
    setScope(methods.getValues());
  };

  const next = async () => {
    syncToParent();
    const fieldsByStep: (keyof ContentScope)[][] = [
      ["brand"],
      ["journey"],
      ["prompt"],
      ["cluster"],
      ["content"],
      ["generation"],
    ];
    const ok = await trigger(fieldsByStep[step] as never);
    if (!ok) return;
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      const full = scopeSchema.safeParse(methods.getValues());
      if (full.success) {
        setScope(full.data);
        onComplete();
      }
    }
  };

  const prev = () => {
    syncToParent();
    setStep(Math.max(0, step - 1));
  };

  const applyTemplate = (template: string) => {
    setValue("prompt.leadQuestion", template);
    setValue("prompt.mvpTemplate", template);
  };

  return (
    <FormProvider {...methods}>
      <div className="space-y-6">
        <div className="flex flex-wrap gap-2">
          {STEPS.map((label, i) => (
            <button
              key={label}
              type="button"
              onClick={() => {
                syncToParent();
                setStep(i);
              }}
              className={cn(
                "text-xs px-3 py-1.5 rounded-full border transition-colors",
                i === step
                  ? "bg-foreground text-background border-foreground"
                  : "border-border text-muted-foreground hover:bg-accent",
              )}
            >
              {i + 1}. {label}
            </button>
          ))}
        </div>

        {step === 0 && (
          <div className="grid gap-4 md:grid-cols-2">
            <TextField label="Brand name *" {...register("brand.name")} error={formState.errors.brand?.name?.message} />
            <TextField label="Product category *" {...register("brand.category")} error={formState.errors.brand?.category?.message} />
            <div className="md:col-span-2">
              <TextAreaField
                label="One-line positioning *"
                hint="What you do and for whom — min 10 characters"
                rows={2}
                {...register("brand.positioning")}
                error={formState.errors.brand?.positioning?.message}
              />
            </div>
            <TextField label="ICP role *" placeholder="e.g. VP Marketing" {...register("brand.icpRole")} />
            <TextField label="Company size *" placeholder="e.g. 50–200 employees" {...register("brand.icpCompanySize")} />
            <TextField label="Industry *" {...register("brand.icpIndustry")} />
            <TextField label="Geography *" {...register("brand.icpGeography")} />
            <div className="md:col-span-2">
              <TextAreaField label="Primary use case *" rows={2} {...register("brand.primaryUseCase")} />
            </div>
            <div className="md:col-span-2">
              <TextAreaField
                label="Top differentiators *"
                hint="What makes you cite-worthy vs alternatives"
                rows={3}
                {...register("brand.differentiators")}
              />
            </div>
            <div className="md:col-span-2">
              <TextField
                label="Named competitors *"
                hint="Comma-separated; required for Evaluation content"
                {...register("brand.competitors")}
              />
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <div className="rounded-md border border-border p-4 bg-muted/30 text-sm">
              <div className="text-xs uppercase tracking-wider text-muted-foreground mb-2">
                Stage guidance — {values.journey?.primaryStage}
              </div>
              <p className="italic">"{stageMeta.promptShape}"</p>
              <p className="text-xs mt-2 text-muted-foreground">{stageMeta.recommendation}</p>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">Primary journey stage *</label>
                <Select
                  value={values.journey?.primaryStage}
                  onValueChange={(v) =>
                    setValue("journey.primaryStage", v as ContentScope["journey"]["primaryStage"])
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {JOURNEY_STAGES.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Search intent *</label>
                <Select
                  value={values.journey?.searchIntent}
                  onValueChange={(v) =>
                    setValue("journey.searchIntent", v as ContentScope["journey"]["searchIntent"])
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {searchIntents.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <TextField label="Persona title *" {...register("journey.personaTitle")} />
              <TextField label="Seniority *" {...register("journey.personaSeniority")} />
              <TextField label="Buying committee role *" {...register("journey.buyingRole")} />
              <TextField label="Budget / stack context *" {...register("journey.context")} />
              <div className="md:col-span-2">
                <TextAreaField
                  label="Specific pain point *"
                  hint="Avoid generic pain — be concrete (min 20 chars)"
                  rows={3}
                  {...register("journey.painPoint")}
                  error={formState.errors.journey?.painPoint?.message}
                />
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Playbook anatomy: <strong>[Persona] + [Problem] + [Context] + [Intent]</strong>
            </p>
            <div className="grid gap-4 md:grid-cols-2">
              <TextAreaField label="Persona *" rows={2} {...register("prompt.persona")} />
              <TextAreaField label="Problem *" rows={2} {...register("prompt.problem")} />
              <TextAreaField label="Context *" rows={2} {...register("prompt.context")} />
              <TextAreaField label="Intent *" rows={2} {...register("prompt.intent")} />
            </div>
            <TextField
              label="Lead question *"
              hint="What the buyer types into ChatGPT (max 200 chars)"
              maxLength={200}
              {...register("prompt.leadQuestion")}
              error={formState.errors.prompt?.leadQuestion?.message}
            />
            <div className="grid grid-cols-2 gap-4 text-sm rounded-md border p-4">
              <div>
                <div className="text-xs text-muted-foreground mb-1">Weak</div>
                <div className="italic">"best CRM"</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">Composed (preview)</div>
                <div className="italic">{composed || "—"}</div>
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium">MVP templates (optional prefill)</p>
              <div className="flex flex-wrap gap-2">
                {MVP_TEMPLATES.map((t) => (
                  <Button
                    key={t.label}
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => applyTemplate(t.template)}
                  >
                    {t.label}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="grid gap-4 md:grid-cols-2">
            <TextField label="Cluster name *" {...register("cluster.name")} />
            <TextAreaField
              label="Cluster lead question *"
              rows={2}
              {...register("cluster.leadQuestion")}
            />
            <div className="md:col-span-2">
              <TextAreaField
                label="Existing assets"
                hint="URLs or titles you already have"
                rows={2}
                {...register("cluster.existingAssets")}
              />
            </div>
            <div className="md:col-span-2">
              <TextAreaField
                label="Authority gaps"
                hint="What do engines get wrong about you today?"
                rows={2}
                {...register("cluster.authorityGaps")}
              />
            </div>
            {values.journey?.primaryStage === "Evaluation" && (
              <>
                <TextField label="Comparison use case" {...register("cluster.comparisonUseCase")} />
                <TextField label="Named alternatives" {...register("cluster.namedAlternatives")} />
              </>
            )}
          </div>
        )}

        {step === 4 && (
          <div className="grid gap-4 md:grid-cols-2">
            <TextField label="Title *" maxLength={120} {...register("content.title")} />
            <div className="space-y-2">
              <label className="text-sm font-medium">Content type *</label>
              <Select
                value={values.content?.contentType}
                onValueChange={(v) =>
                  setValue("content.contentType", v as ContentScope["content"]["contentType"])
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {contentTypes.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t.replace("_", " ")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="md:col-span-2">
              <TextAreaField
                label="Direct answer / BLUF *"
                hint="TL;DR AI can quote — max 500 chars"
                rows={4}
                maxLength={500}
                {...register("content.directAnswer")}
                error={formState.errors.content?.directAnswer?.message}
              />
            </div>
            <TextField label="Keywords / entities" {...register("content.keywords")} />
            <TextField label="Quotable line" maxLength={300} {...register("content.quotable")} />
            <TextField label="CTA" maxLength={120} {...register("content.cta")} />
            <TextField label="Distribution target *" placeholder="blog, product page, LinkedIn…" {...register("content.distribution")} />
            <div className="md:col-span-2">
              <TextAreaField label="Dated stats you can cite" rows={2} {...register("content.datedStats")} />
            </div>
            {values.journey?.primaryStage === "Decision" && (
              <div className="md:col-span-2">
                <TextAreaField label="Sales objections (FAQ source)" rows={2} {...register("content.objections")} />
              </div>
            )}
            <div className="md:col-span-2 space-y-2">
              <p className="text-sm font-medium">Trust signal sources</p>
              <div className="flex flex-wrap gap-4">
                {(["G2", "Reddit", "Wikipedia", "LinkedIn"] as const).map((src) => (
                  <label key={src} className="flex items-center gap-2 text-sm">
                    <Checkbox
                      checked={values.content?.trustSources?.includes(src)}
                      onCheckedChange={(checked) => {
                        const current = values.content?.trustSources ?? [];
                        setValue(
                          "content.trustSources",
                          checked
                            ? [...current, src]
                            : current.filter((s) => s !== src),
                        );
                      }}
                    />
                    {src}
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-4">
            <div className="space-y-2">
              <p className="text-sm font-medium">LLM providers *</p>
              <div className="grid grid-cols-2 gap-3">
                {LLM_PROVIDERS.map((p) => (
                  <label key={p} className="flex items-center gap-2 text-sm border rounded-md p-3">
                    <Checkbox
                      checked={values.generation?.providers?.includes(p)}
                      onCheckedChange={(checked) => {
                        const current = values.generation?.providers ?? [];
                        setValue(
                          "generation.providers",
                          checked ? [...current, p] : current.filter((x) => x !== p),
                        );
                      }}
                    />
                    {p}
                  </label>
                ))}
              </div>
              {formState.errors.generation?.providers && (
                <p className="text-xs text-destructive">
                  {formState.errors.generation.providers.message}
                </p>
              )}
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <TextField label="Tone *" {...register("generation.tone")} />
              <TextField label="Reading level *" {...register("generation.readingLevel")} />
              <TextField
                label="Max words *"
                type="number"
                {...register("generation.maxWords", { valueAsNumber: true })}
              />
            </div>
            <TextAreaField label="Must include" rows={2} {...register("generation.mustInclude")} />
            <TextAreaField label="Must avoid" rows={2} {...register("generation.mustAvoid")} />
            <TextAreaField
              label="Accuracy test questions (Decision)"
              hint="Yes/no questions to validate after publishing"
              rows={2}
              {...register("generation.accuracyQuestions")}
            />
          </div>
        )}

        <div className="flex items-center justify-between pt-4 border-t">
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" onClick={exportJson}>
              <Download className="h-4 w-4 mr-1" /> Export
            </Button>
            <label className="inline-flex">
              <Button type="button" variant="outline" size="sm" asChild>
                <span>
                  <Upload className="h-4 w-4 mr-1" /> Import
                </span>
              </Button>
              <input
                type="file"
                accept="application/json"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) importJson(f);
                }}
              />
            </label>
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={prev} disabled={step === 0}>
              <ChevronLeft className="h-4 w-4" /> Back
            </Button>
            <Button type="button" onClick={next}>
              {step === STEPS.length - 1 ? "Review & generate" : "Next"}
              {step < STEPS.length - 1 && <ChevronRight className="h-4 w-4 ml-1" />}
            </Button>
          </div>
        </div>
      </div>
    </FormProvider>
  );
}
