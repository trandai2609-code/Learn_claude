"use client";

import { useEffect, useState } from "react";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

type LessonProgress = { done: boolean; quizBest: number; lastVisit: string };

type ProgressState = {
  lessons: Record<string, LessonProgress>;
  lastLessonId: string | null;
  /** Certification the learner is following; drives the "Learn" / "Exam" nav targets. */
  activeCert: string | null;
  /** Certifications whose mock exam was unlocked early ("I have experience"). */
  unlockedCerts: string[];
  visit: (id: string) => void;
  setDone: (id: string, done: boolean) => void;
  recordQuiz: (id: string, pct: number) => void;
  /** null = the main path (/learn, /exam); a certification id = the certification feature. */
  setActiveCert: (certId: string | null) => void;
  unlockExam: (certId: string) => void;
};

const empty = (): LessonProgress => ({ done: false, quizBest: 0, lastVisit: new Date().toISOString() });

export const useProgress = create<ProgressState>()(
  persist(
    (set) => ({
      lessons: {},
      lastLessonId: null,
      activeCert: null,
      unlockedCerts: [],
      visit: (id) =>
        set((s) => ({
          lastLessonId: id,
          lessons: { ...s.lessons, [id]: { ...(s.lessons[id] ?? empty()), lastVisit: new Date().toISOString() } },
        })),
      setDone: (id, done) =>
        set((s) => ({ lessons: { ...s.lessons, [id]: { ...(s.lessons[id] ?? empty()), done } } })),
      recordQuiz: (id, pct) =>
        set((s) => {
          const cur = s.lessons[id] ?? empty();
          return { lessons: { ...s.lessons, [id]: { ...cur, quizBest: Math.max(cur.quizBest, pct) } } };
        }),
      setActiveCert: (certId) => set({ activeCert: certId }),
      unlockExam: (certId) =>
        set((s) => (s.unlockedCerts.includes(certId) ? s : { unlockedCerts: [...s.unlockedCerts, certId] })),
    }),
    {
      name: "claudecert-progress",
      version: 2,
      storage: createJSONStorage(() => localStorage),
      // v1 had one exam (CCAR-F): its manual unlock carries over to that certification.
      migrate: (persisted, version) => {
        const p = (persisted ?? {}) as Record<string, unknown>;
        if (version < 2) {
          const { examUnlockedManually, ...rest } = p;
          return { ...rest, activeCert: null, unlockedCerts: examUnlockedManually ? ["ccar-f"] : [] };
        }
        return p;
      },
      partialize: (s) => ({
        lessons: s.lessons,
        lastLessonId: s.lastLessonId,
        activeCert: s.activeCert,
        unlockedCerts: s.unlockedCerts,
      }),
    },
  ),
);

/** Persisted state is only available after hydration on the client. */
export function useHydrated() {
  const [h, setH] = useState(false);
  useEffect(() => setH(true), []);
  return h;
}
