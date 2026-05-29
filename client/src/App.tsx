import { useState } from "react";
import { Sparkles } from "lucide-react";
import { Toaster } from "@/components/ui/sonner";
import { ScopeWizard } from "@/components/ScopeWizard";
import { GenerationPanel } from "@/components/GenerationPanel";
import { PlaybookDrawer } from "@/components/PlaybookDrawer";
import { useScopeDraft, useLastResults } from "@/hooks/useScopeDraft";
type Phase = "wizard" | "generate";

export default function App() {
  const { scope, setScope, reset, exportJson, importJson, revision } = useScopeDraft();
  const { results, save } = useLastResults();
  const [phase, setPhase] = useState<Phase>("wizard");

  const handleComplete = () => {
    setPhase("generate");
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border px-6 py-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-md bg-foreground text-background grid place-items-center">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h1 className="text-lg font-semibold leading-none">mageo pivot</h1>
            <p className="text-xs text-muted-foreground mt-1">
              GEO content studio — scope deeply, generate across LLMs
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <PlaybookDrawer />
          <button
            type="button"
            className="text-xs text-muted-foreground hover:text-foreground underline"
            onClick={reset}
          >
            Reset draft
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-6">
        {phase === "wizard" ? (
          <ScopeWizard
            key={revision}
            scope={scope}
            setScope={setScope}
            onComplete={handleComplete}
            exportJson={exportJson}
            importJson={importJson}
          />
        ) : (
          <GenerationPanel
            scope={scope}
            results={results}
            onResults={save}
            onBack={() => setPhase("wizard")}
          />
        )}
      </main>
      <Toaster />
    </div>
  );
}
