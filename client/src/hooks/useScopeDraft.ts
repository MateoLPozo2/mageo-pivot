import { useCallback, useEffect, useState } from "react";
import {
  defaultScope,
  type ContentScope,
} from "@shared/scope-schema";

const STORAGE_KEY = "mageo-pivot-scope-draft";
const RESULTS_KEY = "mageo-pivot-last-results";

export function useScopeDraft() {
  const [scope, setScope] = useState<ContentScope>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return { ...defaultScope, ...JSON.parse(raw) };
    } catch {
      /* ignore */
    }
    return defaultScope;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(scope));
  }, [scope]);

  const reset = useCallback(() => {
    setScope(defaultScope);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const exportJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(scope, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mageo-scope-${scope.brand.name || "draft"}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [scope]);

  const [revision, setRevision] = useState(0);

  const importJson = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as ContentScope;
        setScope({
          ...defaultScope,
          ...parsed,
          brand: { ...defaultScope.brand, ...parsed.brand },
          journey: { ...defaultScope.journey, ...parsed.journey },
          prompt: { ...defaultScope.prompt, ...parsed.prompt },
          cluster: { ...defaultScope.cluster, ...parsed.cluster },
          content: { ...defaultScope.content, ...parsed.content },
          generation: { ...defaultScope.generation, ...parsed.generation },
        });
        setRevision((r) => r + 1);
      } catch {
        alert("Invalid scope JSON file");
      }
    };
    reader.readAsText(file);
  }, []);

  return { scope, setScope, reset, exportJson, importJson, revision };
}

export type GenerationOutput = {
  provider: string;
  content: string | null;
  model: string | null;
  latencyMs: number;
  error: string | null;
};

export function useLastResults() {
  const [results, setResults] = useState<GenerationOutput[]>(() => {
    try {
      const raw = localStorage.getItem(RESULTS_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      /* ignore */
    }
    return [];
  });

  const save = useCallback((next: GenerationOutput[]) => {
    setResults(next);
    localStorage.setItem(RESULTS_KEY, JSON.stringify(next));
  }, []);

  return { results, save };
}
