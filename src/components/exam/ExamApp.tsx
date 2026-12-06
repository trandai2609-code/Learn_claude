"use client";

import { useCallback, useMemo } from "react";
import type { ClientQuestion } from "@/lib/content/loaders";
import { buildExam, score } from "@/lib/exam/engine";
import { useExam, type Attempt, type ExamMode } from "@/store/exam";
import { useHydrated } from "@/store/progress";
import { ExamSetup } from "./ExamSetup";
import { ExamRunner } from "./ExamRunner";
import { ExamResult } from "./ExamResult";
import { mockSize, type ExamData, type StartOptions } from "./shared";
import { OtherAttempt } from "./OtherAttempt";

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;


export function ExamApp({ data }: { data: ExamData }) {
  const hydrated = useHydrated();
  const current = useExam((s) => s.current);
  const start = useExam((s) => s.start);
  const submit = useExam((s) => s.submit);
  const byId = useMemo(() => new Map(data.bank.map((q) => [q.id, q])), [data.bank]);
  const weights = useMemo(() => Object.fromEntries(data.domains.map((d) => [d.id, d.weight])), [data.domains]);

  const startAttempt = useCallback(
    (mode: ExamMode, opts: StartOptions = {}) => {
      const seed = Math.floor(Math.random() * 2 ** 31);
      const { count, durationSec } = mockSize(data);
      const questionIds =
        opts.ids ??
        buildExam({
          bank: data.bank,
          weights,
          total: mode === "mock" ? count : (opts.count ?? data.bank.length),
          seed,
          domains: opts.domains,
        });
      if (!questionIds.length) return;
      start({ id: newId(), certId: data.certId, mode, questionIds, startedAt: Date.now(), durationSec: mode === "mock" ? durationSec : null });
      window.scrollTo({ top: 0 });
    },
    [data, weights, start],
  );

  const finish = useCallback(
    (attempt: Attempt, timedOut = false) => {
      const qs = attempt.questionIds.map((id) => byId.get(id)).filter((q): q is ClientQuestion => !!q);
      const r = score(qs, attempt.answers, data.config.scale);
      submit(
        {
          id: attempt.id,
          certId: attempt.certId,
          mode: attempt.mode,
          finishedAt: Date.now(),
          scaled: r.scaled,
          passed: r.passed,
          correct: r.correct,
          total: r.total,
          byDomain: r.byDomain,
        },
        timedOut,
      );
      window.scrollTo({ top: 0 });
    },
    [byId, data.config.scale, submit],
  );

  if (!hydrated) return <div className="mt-6 h-40 animate-pulse rounded-xl bg-surface" aria-hidden />;
  const otherCert = current && current.certId !== data.certId;
  // A finished attempt of another certification doesn't block; an unfinished one must be resolved first.
  if (!current || (otherCert && current.submittedAt)) return <ExamSetup data={data} onStart={startAttempt} />;
  if (otherCert) return <OtherAttempt attempt={current} />;
  if (!current.submittedAt) return <ExamRunner data={data} byId={byId} attempt={current} onFinish={finish} />;
  return <ExamResult data={data} byId={byId} attempt={current} onStart={startAttempt} />;
}
