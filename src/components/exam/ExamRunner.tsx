"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import type { ClientQuestion } from "@/lib/content/loaders";
import { formatClock, remainingSeconds, sameSet } from "@/lib/exam/engine";
import { useExam, type Attempt } from "@/store/exam";
import { QuestionCard } from "./QuestionCard";
import type { ExamData } from "./shared";

type Props = {
  data: ExamData;
  byId: Map<string, ClientQuestion>;
  attempt: Attempt;
  onFinish: (attempt: Attempt, timedOut?: boolean) => void;
};

export function ExamRunner({ byId, attempt, onFinish }: Props) {
  const t = useTranslations("exam");
  const answer = useExam((s) => s.answer);
  const toggleFlag = useExam((s) => s.toggleFlag);
  const reveal = useExam((s) => s.reveal);
  const goTo = useExam((s) => s.goTo);
  const discard = useExam((s) => s.discard);
  const [confirm, setConfirm] = useState<"submit" | "abandon" | null>(null);
  const [showNav, setShowNav] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  // Questions removed from the bank since the attempt started are skipped.
  const questions = attempt.questionIds.map((id) => byId.get(id)).filter((q): q is ClientQuestion => !!q);
  const total = questions.length;
  const index = Math.min(attempt.index, Math.max(0, total - 1));
  const q = questions[index];
  const practice = attempt.mode === "practice";
  const answered = questions.filter((x) => (attempt.answers[x.id] ?? []).length > 0).length;
  const unanswered = total - answered;

  // Timer: derived from startedAt so it survives reloads; auto-submit at zero.
  const remaining = attempt.durationSec ? remainingSeconds(attempt.startedAt, attempt.durationSec, now) : null;
  useEffect(() => {
    if (!attempt.durationSec) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [attempt.durationSec]);
  useEffect(() => {
    if (remaining === 0) onFinish(useExam.getState().current ?? attempt, true);
  }, [remaining, attempt, onFinish]);

  const choose = (optId: string) => {
    if (!q) return;
    const cur = attempt.answers[q.id] ?? [];
    answer(q.id, q.type === "single" ? [optId] : cur.includes(optId) ? cur.filter((x) => x !== optId) : [...cur, optId]);
  };

  // Keyboard: 1–4 / A–D choose, ←/→ navigate, F flag, Enter check (practice).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || confirm) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable)) return;
      if (!q) return;
      const k = e.key.toLowerCase();
      const optIndex = "1234".indexOf(k) >= 0 ? "1234".indexOf(k) : "abcd".indexOf(k);
      if (optIndex >= 0 && q.options[optIndex]) {
        e.preventDefault();
        if (!(practice && attempt.revealed.includes(q.id))) choose(q.options[optIndex]!.id);
      } else if (e.key === "ArrowRight") goTo(index + 1);
      else if (e.key === "ArrowLeft") goTo(index - 1);
      else if (k === "f") toggleFlag(q.id);
      else if (e.key === "Enter" && practice && (attempt.answers[q.id] ?? []).length) reveal(q.id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!q) return null;
  const picked = attempt.answers[q.id] ?? [];
  const revealed = practice && attempt.revealed.includes(q.id);
  const flagged = attempt.flagged.includes(q.id);

  const navTone = (x: ClientQuestion, i: number) => {
    const a = attempt.answers[x.id] ?? [];
    let tone = "border-border";
    if (practice && attempt.revealed.includes(x.id)) tone = sameSet(a, x.correct) ? "border-ok bg-ok-soft" : "border-bad bg-bad-soft";
    else if (a.length) tone = "border-accent/50 bg-accent-soft";
    return `${tone} ${i === index ? "ring-2 ring-accent" : ""}`;
  };

  return (
    <div className="mt-4">
      {/* Status bar */}
      <div className="sticky top-[calc(3.5rem+env(safe-area-inset-top))] z-20 -mx-4 border-b border-border bg-bg/90 px-4 py-2 backdrop-blur">
        <div className="flex items-center gap-3 text-sm">
          <span className="font-semibold">{practice ? t("modePractice") : t("modeMock")}</span>
          <span className="text-muted tabular-nums">{t("answeredCount", { answered, total })}</span>
          {remaining !== null && (
            <span
              className={`ml-auto rounded-md px-2 py-0.5 font-mono font-semibold tabular-nums ${remaining < 300 ? "bg-bad-soft text-bad" : "bg-surface-2"}`}
              role="timer"
              aria-label={t("timeLeft")}
            >
              {formatClock(remaining)}
            </span>
          )}
          <button
            onClick={() => setShowNav((v) => !v)}
            aria-expanded={showNav}
            className={`${remaining === null ? "ml-auto" : ""} rounded-md border border-border px-2 py-1 text-xs font-medium hover:bg-surface-2`}
          >
            {t("navigator")}
          </button>
        </div>
        <div className="mt-2 h-1 rounded-full bg-surface-2">
          <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${(answered / total) * 100}%` }} />
        </div>
        {showNav && (
          <div className="mt-3 grid grid-cols-8 gap-1.5 pb-1 sm:grid-cols-12">
            {questions.map((x, i) => (
              <button
                key={x.id}
                onClick={() => {
                  goTo(i);
                  setShowNav(false);
                }}
                aria-label={t("progress", { n: i + 1, total })}
                aria-current={i === index}
                className={`relative h-8 rounded-md border text-xs font-semibold tabular-nums ${navTone(x, i)}`}
              >
                {i + 1}
                {attempt.flagged.includes(x.id) && <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-warn" />}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4">
        <QuestionCard
          q={q}
          label={t("progress", { n: index + 1, total })}
          picked={picked}
          reveal={revealed}
          onChoose={revealed ? undefined : choose}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          onClick={() => goTo(index - 1)}
          disabled={index === 0}
          className="rounded-lg border border-border px-3 py-2 text-sm font-medium hover:bg-surface-2 disabled:opacity-40"
        >
          ← {t("prev")}
        </button>
        <button
          onClick={() => toggleFlag(q.id)}
          aria-pressed={flagged}
          className={`rounded-lg border px-3 py-2 text-sm font-medium ${flagged ? "border-warn bg-warn-soft text-warn" : "border-border hover:bg-surface-2"}`}
        >
          ⚑ {flagged ? t("unflag") : t("flag")}
        </button>
        {practice && !revealed && (
          <button
            onClick={() => reveal(q.id)}
            disabled={!picked.length}
            className="rounded-lg bg-fg px-3 py-2 text-sm font-semibold text-bg disabled:opacity-40"
          >
            {t("check")}
          </button>
        )}
        {index < total - 1 ? (
          <button
            onClick={() => goTo(index + 1)}
            className="ml-auto rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-fg"
          >
            {t("next")} →
          </button>
        ) : (
          <button
            onClick={() => setConfirm("submit")}
            className="ml-auto rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-fg"
          >
            {t("submit")}
          </button>
        )}
      </div>

      {confirm && (
        <div role="alertdialog" aria-live="polite" className="mt-4 rounded-xl border border-warn/40 bg-warn-soft p-4 text-sm">
          <p>
            {confirm === "submit"
              ? t("submitConfirm", { unanswered, flagged: attempt.flagged.length })
              : t("abandonConfirm")}
          </p>
          <div className="mt-3 flex gap-2">
            <button
              onClick={() => {
                setConfirm(null);
                if (confirm === "submit") onFinish(attempt);
                else discard();
              }}
              className="rounded-lg bg-fg px-4 py-2 font-semibold text-bg"
            >
              {confirm === "submit" ? t("submitYes") : t("abandonYes")}
            </button>
            <button onClick={() => setConfirm(null)} className="rounded-lg border border-border px-4 py-2 font-medium">
              {t("cancel")}
            </button>
          </div>
        </div>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-xs text-muted">
        <span className="hidden sm:inline">{t("shortcuts")}</span>
        <div className="flex gap-3">
          <button onClick={() => setConfirm("abandon")} className="underline-offset-2 hover:text-bad hover:underline">
            {t("abandon")}
          </button>
          <button onClick={() => setConfirm("submit")} className="font-semibold text-fg underline-offset-2 hover:underline">
            {t("submit")}
          </button>
        </div>
      </div>
    </div>
  );
}
