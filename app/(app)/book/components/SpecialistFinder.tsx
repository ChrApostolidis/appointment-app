"use client";

import { Search, Sparkles } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Alert, Spinner } from "@/app/components/ui/extra";
import { Button, InfoTip, Input } from "@/app/components/ui/ui";

type Match = { category: string; reason: string };

const AI_MATCHES_PARAM = "aiMatches";

function decodeMatches(raw: string | null): Match[] | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(decodeURIComponent(raw));
    if (
      Array.isArray(parsed) &&
      parsed.every(
        (m) =>
          m && typeof m.category === "string" && typeof m.reason === "string"
      )
    ) {
      return parsed as Match[];
    }
    return null;
  } catch {
    return null;
  }
}

type ClassifyResponse = {
  needs_clarification: boolean;
  clarification_question?: string;
  matches: Match[];
};

type State =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "matched"; matches: Match[] }
  | { kind: "clarify"; question: string }
  | { kind: "error"; message: string };

const fade = {
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0 },
};

/** X2 Specialist Finder: describe a problem, get matching professions, filter /book by them. */
export default function SpecialistFinder() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [problem, setProblem] = useState("");
  const [state, setState] = useState<State>({ kind: "idle" });

  useEffect(() => {
    const hydrated = decodeMatches(searchParams.get(AI_MATCHES_PARAM));
    if (hydrated && hydrated.length > 0) {
      setState({ kind: "matched", matches: hydrated });
    }
  }, [searchParams]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = problem.trim();
    if (trimmed.length < 3) {
      setState({
        kind: "clarify",
        question:
          "Could you describe your problem in a bit more detail? A short sentence is enough.",
      });
      return;
    }

    setState({ kind: "loading" });

    try {
      const res = await fetch("/api/classifySpecialistAIFeauture", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ problem: trimmed }),
      });

      if (!res.ok) {
        const errorBody = await res.text();
        console.error(
          "classifySpecialist failed:",
          res.status,
          res.statusText,
          errorBody
        );
        setState({
          kind: "error",
          message:
            res.status === 429
              ? "You have used the specialist finder a lot this hour. Please try again later."
              : "We couldn't reach the matching service right now. Please try again in a moment.",
        });
        return;
      }

      const data = (await res.json()) as ClassifyResponse;

      if (data.needs_clarification || data.matches.length === 0) {
        setState({
          kind: "clarify",
          question:
            data.clarification_question ??
            "Could you give a bit more detail about the problem you need help with?",
        });
        return;
      }

      setState({ kind: "matched", matches: data.matches });

      const params = new URLSearchParams();
      for (const m of data.matches) {
        params.append("serviceCategory", m.category);
      }
      params.set(
        AI_MATCHES_PARAM,
        encodeURIComponent(JSON.stringify(data.matches))
      );
      router.push(`/book?${params.toString()}`);
    } catch {
      setState({
        kind: "error",
        message:
          "Something went wrong. Please check your connection and try again.",
      });
    }
  };

  const reset = () => {
    setState({ kind: "idle" });
    setProblem("");
  };

  const loading = state.kind === "loading";

  return (
    <section
      aria-labelledby="specialist-finder-title"
      className="mb-5 rounded-md border border-border bg-surface p-5"
    >
      <div className="mb-1 flex items-center gap-2 max-[359px]:-mr-2 max-[359px]:gap-1.5">
        <span className="ai-shimmer inline-flex h-5 items-center gap-1 rounded-[5px] bg-primary-muted px-1.5 text-[11px] font-semibold text-primary">
          <Sparkles className="h-3 w-3" /> AI
        </span>
        <h2
          id="specialist-finder-title"
          className="text-base font-medium text-foreground"
        >
          Not sure who you need?
        </h2>
        {/* Wider than the default so it stays short under the header. On phones it opens leftwards to stay on screen. */}
        <span className="inline-flex max-sm:[&_[role=tooltip]]:-right-2.5 max-sm:[&_[role=tooltip]]:left-auto max-sm:[&_[role=tooltip]]:mb-1 max-sm:[&_[role=tooltip]]:w-68 max-sm:[&_[role=tooltip]]:origin-bottom-right max-sm:[&_[role=tooltip]>span]:right-[13px] max-sm:[&_[role=tooltip]>span]:left-auto sm:[&_[role=tooltip]]:w-80">
          <InfoTip label="How the specialist finder works">
            AI reads your problem, picks up to three kinds of professional and
            filters the list below. It can be wrong, so you choose. Your words go
            to Google Gemini, so leave out private details.
          </InfoTip>
        </span>
      </div>
      <p className="mb-3 text-sm text-muted-foreground">
        Describe the problem and we&apos;ll suggest the right kind of
        specialist.
      </p>

      <form onSubmit={submit} className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-subtle" />
          <Input
            type="text"
            value={problem}
            onChange={(e) => setProblem(e.target.value)}
            placeholder="e.g. My kitchen pipes are leaking"
            disabled={loading}
            aria-label="Describe your problem"
            className="pl-9"
          />
        </div>
        <Button
          type="submit"
          variant="primary"
          disabled={loading}
          className="w-full sm:w-auto"
        >
          {loading ? "Matching..." : "Find specialist"}
        </Button>
      </form>

      <div aria-live="polite">
        <AnimatePresence mode="wait">
          {state.kind === "loading" && (
            <motion.div
              key="loading"
              {...fade}
              className="mt-4 flex items-center gap-3 text-sm text-muted-foreground"
            >
              <Spinner size={16} />
              <span>Looking for the right specialists for you...</span>
            </motion.div>
          )}

          {state.kind === "matched" && (
            <motion.div key="matched" {...fade} className="mt-4">
              <p className="mb-2 text-sm text-muted-foreground">
                {`Here ${state.matches.length === 1 ? "is the match" : "are the matches"} we found for your problem. We've filtered the professionals below.`}
              </p>
              <ul className="flex flex-col gap-2">
                {state.matches.map((m) => (
                  <li
                    key={m.category}
                    className="rounded-md border border-border bg-surface-sunken px-3 py-2"
                  >
                    <p className="text-sm font-medium text-foreground">
                      {m.category}
                    </p>
                    <p className="text-sm text-muted-foreground">{m.reason}</p>
                  </li>
                ))}
              </ul>
            </motion.div>
          )}

          {state.kind === "clarify" && (
            <motion.div key="clarify" {...fade} className="mt-4">
              <Alert variant="warning">
                <p className="text-foreground">{state.question}</p>
                <button
                  type="button"
                  onClick={reset}
                  className="mt-1 cursor-pointer rounded-sm text-xs text-primary underline underline-offset-2"
                >
                  Start over
                </button>
              </Alert>
            </motion.div>
          )}

          {state.kind === "error" && (
            <motion.div key="error" {...fade} className="mt-4">
              <Alert variant="danger">
                <p className="text-foreground">{state.message}</p>
              </Alert>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
