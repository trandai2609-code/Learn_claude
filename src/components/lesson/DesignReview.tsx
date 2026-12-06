"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { ClientFinding } from "@/lib/content/loaders";
import { rng, shuffle } from "@/lib/exam/engine";
import { useProgress } from "@/store/progress";

const WEIGHT = { critical: 3, major: 2, minor: 1 } as const;

/** Deterministic per lab so server and client render the same order. */
function seedOf(id: string) {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return h >>> 0;
}

/**
 * Rubric score: each real issue found earns its severity weight; each distractor wrongly
 * flagged costs 1 point. Clamped to 0–100%.
 */
export function gradeReview(findings: ClientFinding[], picked: string[]) {
  const issues = findings.filter((f) => f.kind === "issue");
  const max = issues.reduce((s, f) => s + WEIGHT[f.severity ?? "minor"], 0);
  const earned = issues.filter((f) => picked.includes(f.id)).reduce((s, f) => s + WEIGHT[f.severity ?? "minor"], 0);
  const penalty = findings.filter((f) => f.kind === "distractor" && picked.includes(f.id)).length;
  const pct = max ? Math.max(0, Math.round(((earned - penalty) / max) * 100)) : 0;
  const missedCritical = issues.filter((f) => f.severity === "critical" && !picked.includes(f.id)).length;
  return { pct, found: issues.filter((f) => picked.includes(f.id)).length, total: issues.length, penalty, missedCritical };
}

export function DesignReview({ labId, findings }: { labId: string; findings: ClientFinding[] }) {
  const t = useTranslations("lab");
  const recordQuiz = useProgress((s) => s.recordQuiz);
  const best = useProgress((s) => s.lessons[labId]?.quizBest ?? 0);
  const ordered = useMemo(() => shuffle(findings, rng(seedOf(labId))), [findings, labId]);
  const notesKey = `claudecert-lab-notes:${labId}`;
  const [notes, setNotes] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [graded, setGraded] = useState(false);

  useEffect(() => {
    setNotes(localStorage.getItem(notesKey) ?? "");
  }, [notesKey]);
  const saveNotes = (v: string) => {
    setNotes(v);
    try {
      localStorage.setItem(notesKey, v);
    } catch {
      /* storage full or disabled: notes stay in memory */
    }
  };

  const toggle = (id: string) => !graded && setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const result = gradeReview(findings, picked);
  const submit = () => {
    setGraded(true);
    recordQuiz(labId, result.pct);
  };

  return (
    <div className="not-prose space-y-6">
      <div>
        <label htmlFor={`${labId}-notes`} className="font-semibold">
          1. {t("notesTitle")}
        </label>
        <p className="mt-1 text-sm text-muted">{t("notesHint")}</p>
        <textarea
          id={`${labId}-notes`}
          value={notes}
          onChange={(e) => saveNotes(e.target.value)}
          rows={6}
          className="mt-2 w-full rounded-lg border border-border bg-surface p-3 text-[15px] leading-relaxed outline-none focus:border-accent"
          placeholder={t("notesPlaceholder")}
        />
      </div>

      <div>
        <div className="font-semibold">2. {t("pickTitle")}</div>
        <p className="mt-1 text-sm text-muted">{t("pickHint")}</p>
        <ul className="mt-3 space-y-2">
          {ordered.map((f) => {
            const sel = picked.includes(f.id);
            const real = f.kind === "issue";
            let tone = sel ? "border-accent bg-accent-soft" : "border-border hover:bg-surface-2";
            if (graded) tone = real ? (sel ? "border-ok bg-ok-soft" : "border-warn bg-warn-soft") : sel ? "border-bad bg-bad-soft" : "border-border";
            return (
              <li key={f.id} className={`rounded-lg border ${tone}`}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={sel}
                  disabled={graded}
                  onClick={() => toggle(f.id)}
                  className="flex w-full items-start gap-3 px-3 py-2.5 text-left text-[15px] leading-snug"
                >
                  <span
                    aria-hidden
                    className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded border text-xs font-bold ${
                      sel ? "border-accent bg-accent text-accent-fg" : "border-border"
                    }`}
                  >
                    {sel ? "✓" : ""}
                  </span>
                  <span>{f.title}</span>
                </button>
                {graded && (
                  <div className="space-y-1.5 border-t border-border/60 px-3 pb-3 pt-2 text-sm leading-relaxed">
                    <div className="flex flex-wrap items-center gap-2">
                      {real ? (
                        <span className={`rounded-full px-2 py-0.5 text-xs font-semibold sev-${f.severity}`}>
                          {t(`severity.${f.severity ?? "minor"}`)}
                        </span>
                      ) : (
                        <span className="rounded-full bg-surface-2 px-2 py-0.5 text-xs font-semibold">{t("notAnIssue")}</span>
                      )}
                      <span className="text-xs font-semibold text-muted">
                        {real ? (sel ? t("found") : t("missed")) : sel ? t("falsePositive") : t("correctlySkipped")}
                      </span>
                    </div>
                    <p>{f.explanation}</p>
                    {f.fix && (
                      <p>
                        <span className="font-semibold">{t("fix")}: </span>
                        {f.fix}
                      </p>
                    )}
                    {f.lesson && (
                      <Link href={`/learn/${f.lesson.domain}/${f.lesson.id}`} className="inline-block text-accent underline-offset-2 hover:underline">
                        {t("study", { lesson: f.lesson.title })} →
                      </Link>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {!graded ? (
        <div className="flex flex-wrap items-center gap-3">
          <button onClick={submit} disabled={!picked.length} className="rounded-lg bg-accent px-4 py-2 font-semibold text-accent-fg disabled:opacity-50">
            {t("grade")}
          </button>
          {best > 0 && <span className="text-sm text-muted">{t("best", { best })}</span>}
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-surface p-4" role="status">
          <div className="text-2xl font-bold tabular-nums">{result.pct}%</div>
          <p className="mt-1 text-sm text-muted">
            {t("summary", { found: result.found, total: result.total, penalty: result.penalty })}
          </p>
          {result.missedCritical > 0 && <p className="mt-2 text-sm font-semibold text-bad">{t("missedCritical", { n: result.missedCritical })}</p>}
          <p className="mt-2 text-sm text-muted">{t("rubric")}</p>
          <button
            onClick={() => {
              setGraded(false);
              setPicked([]);
            }}
            className="mt-3 rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-surface-2"
          >
            {t("retry")}
          </button>
        </div>
      )}
    </div>
  );
}
