import { useState } from "react";
import { Copy, Download, Loader2, RotateCcw } from "lucide-react";
import type { ContentScope } from "@shared/scope-schema";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import type { GenerationOutput } from "@/hooks/useScopeDraft";

type Props = {
  scope: ContentScope;
  results: GenerationOutput[];
  onResults: (r: GenerationOutput[]) => void;
  onBack: () => void;
};

export function GenerationPanel({ scope, results, onResults, onBack }: Props) {
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(results[0]?.provider ?? "");

  const runGenerate = async (providers?: string[]) => {
    setLoading(true);
    try {
      const body = providers
        ? {
            scope: {
              ...scope,
              generation: {
                ...scope.generation,
                providers: providers as ContentScope["generation"]["providers"],
              },
            },
          }
        : { scope };

      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message ?? "Generation failed");
        return;
      }
      const next = data.results as GenerationOutput[];
      onResults(next);
      if (next[0]) setActive(next[0].provider);
      toast.success("Generation complete");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Network error");
    } finally {
      setLoading(false);
    }
  };

  const copy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  };

  const download = (provider: string, content: string) => {
    const blob = new Blob([content], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${scope.brand.name}-${provider}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-lg border bg-card p-4 text-sm space-y-2">
        <h3 className="font-semibold">Scope summary</h3>
        <p>
          <strong>{scope.brand.name}</strong> · {scope.journey.primaryStage} ·{" "}
          {scope.content.contentType}
        </p>
        <p className="text-muted-foreground italic">"{scope.prompt.leadQuestion}"</p>
        <p className="text-xs text-muted-foreground">
          Providers: {scope.generation.providers.join(", ")}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button onClick={() => runGenerate()} disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin mr-2" /> Generating…
            </>
          ) : (
            "Generate all providers"
          )}
        </Button>
        <Button variant="outline" onClick={onBack}>
          Edit scope
        </Button>
      </div>

      {results.length > 0 && (
        <Tabs value={active || results[0]?.provider} onValueChange={setActive}>
          <TabsList className="flex flex-wrap h-auto">
            {results.map((r) => (
              <TabsTrigger key={r.provider} value={r.provider}>
                {r.provider}
                {r.error && " ⚠"}
              </TabsTrigger>
            ))}
          </TabsList>
          {results.map((r) => (
            <TabsContent key={r.provider} value={r.provider} className="mt-4">
              <div className="flex items-center justify-between mb-2 text-xs text-muted-foreground">
                <span>
                  {r.model && `Model: ${r.model}`}
                  {r.latencyMs > 0 && ` · ${r.latencyMs}ms`}
                </span>
                <div className="flex gap-2">
                  {r.content && (
                    <>
                      <Button variant="ghost" size="sm" onClick={() => copy(r.content!)}>
                        <Copy className="h-3 w-3 mr-1" /> Copy
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => download(r.provider, r.content!)}
                      >
                        <Download className="h-3 w-3 mr-1" /> .md
                      </Button>
                    </>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => runGenerate([r.provider])}
                    disabled={loading}
                  >
                    <RotateCcw className="h-3 w-3 mr-1" /> Re-run
                  </Button>
                </div>
              </div>
              {r.error ? (
                <div className="rounded-md border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
                  {r.error}
                </div>
              ) : (
                <pre className="rounded-md border bg-muted/30 p-4 text-sm whitespace-pre-wrap overflow-auto max-h-[60vh] font-mono">
                  {r.content}
                </pre>
              )}
            </TabsContent>
          ))}
        </Tabs>
      )}
    </div>
  );
}
