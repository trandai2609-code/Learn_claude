"use client";

import { useEffect, useState } from "react";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

type LessonProgress = { done: boolean; quizBest: number; lastVisit: string };

type ProgressState = {
  lessons: Record<string, LessonProgress>;
  lastLessonId: string | null;
  examUnlockedManually: boolean;
  visit: (id: string) => void;
  setDone: (id: string, done: boolean) => void;
  recordQuiz: (id: string, pct: number) => void;
  unlockExam: () => void;
};

const empty = (): LessonProgress => ({ done: false, quizBest: 0, lastVisit: new Date().toISOString() });

export const useProgress = create<ProgressState>()(
  persist(
    (set) => ({
      lessons: {},
      lastLessonId: null,
      examUnlockedManually: false,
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
      unlockExam: () => set({ examUnlockedManually: true }),
    }),
    {
      name: "claudecert-progress",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        lessons: s.lessons,
        lastLessonId: s.lastLessonId,
        examUnlockedManually: s.examUnlockedManually,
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
