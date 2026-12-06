"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { DomainScore } from "@/lib/exam/engine";

export type ExamMode = "mock" | "practice";

export type Attempt = {
  id: string;
  certId: string;
  mode: ExamMode;
  questionIds: string[];
  answers: Record<string, string[]>;
  flagged: string[];
  /** Practice mode: questions whose explanation has been revealed (answer locked). */
  revealed: string[];
  index: number;
  startedAt: number;
  /** null = untimed (practice). */
  durationSec: number | null;
  submittedAt: number | null;
  timedOut: boolean;
};

export type HistoryEntry = {
  id: string;
  certId: string;
  mode: ExamMode;
  finishedAt: number;
  scaled: number;
  passed: boolean;
  correct: number;
  total: number;
  byDomain: Record<string, DomainScore>;
};

type ExamState = {
  current: Attempt | null;
  history: HistoryEntry[];
  start: (a: Omit<Attempt, "answers" | "flagged" | "revealed" | "index" | "submittedAt" | "timedOut">) => void;
  answer: (qid: string, options: string[]) => void;
  toggleFlag: (qid: string) => void;
  reveal: (qid: string) => void;
  goTo: (index: number) => void;
  submit: (entry: HistoryEntry, timedOut?: boolean) => void;
  discard: () => void;
};

const MAX_HISTORY = 30;

export const useExam = create<ExamState>()(
  persist(
    (set) => ({
      current: null,
      history: [],
      start: (a) =>
        set({ current: { ...a, answers: {}, flagged: [], revealed: [], index: 0, submittedAt: null, timedOut: false } }),
      answer: (qid, options) =>
        set((s) => {
          const c = s.current;
          if (!c || c.submittedAt || c.revealed.includes(qid)) return s;
          return { current: { ...c, answers: { ...c.answers, [qid]: options } } };
        }),
      toggleFlag: (qid) =>
        set((s) => {
          const c = s.current;
          if (!c || c.submittedAt) return s;
          const flagged = c.flagged.includes(qid) ? c.flagged.filter((x) => x !== qid) : [...c.flagged, qid];
          return { current: { ...c, flagged } };
        }),
      reveal: (qid) =>
        set((s) => {
          const c = s.current;
          if (!c || c.revealed.includes(qid)) return s;
          return { current: { ...c, revealed: [...c.revealed, qid] } };
        }),
      goTo: (index) =>
        set((s) => {
          const c = s.current;
          if (!c) return s;
          return { current: { ...c, index: Math.max(0, Math.min(c.questionIds.length - 1, index)) } };
        }),
      submit: (entry, timedOut = false) =>
        set((s) => {
          const c = s.current;
          // Idempotent: a second submit (timer + click race) is ignored.
          if (!c || c.submittedAt) return s;
          return {
            current: { ...c, submittedAt: entry.finishedAt, timedOut },
            history: [entry, ...s.history.filter((h) => h.id !== entry.id)].slice(0, MAX_HISTORY),
          };
        }),
      discard: () => set({ current: null }),
    }),
    {
      name: "claudecert-exam",
      version: 2,
      storage: createJSONStorage(() => localStorage),
      // v1 attempts all belonged to the only exam, CCAR-F. Their domain ids (d1–d5) are mapped to "ccar-f-d1".
      migrate: (persisted, version) => {
        const p = (persisted ?? {}) as { current?: Attempt | null; history?: HistoryEntry[] };
        if (version >= 2) return p;
        const byDomain = (b: Record<string, DomainScore>) =>
          Object.fromEntries(Object.entries(b ?? {}).map(([k, v]) => [/^d[1-5]$/.test(k) ? `ccar-f-${k}` : k, v]));
        return {
          current: p.current ? { ...p.current, certId: "ccar-f" } : null,
          history: (p.history ?? []).map((h) => ({ ...h, certId: "ccar-f", byDomain: byDomain(h.byDomain) })),
        };
      },
      partialize: (s) => ({ current: s.current, history: s.history }),
    },
  ),
);
