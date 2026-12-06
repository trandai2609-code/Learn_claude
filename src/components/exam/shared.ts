import type { ClientQuestion } from "@/lib/content/loaders";
import type { Scale } from "@/lib/exam/engine";
import type { ExamMode } from "@/store/exam";

export type ExamData = {
  certId: string;
  certCode: string;
  /** Study page for this exam: `/learn` (main path) or `/cert/{id}` (certification feature). */
  learnHref: string;
  bank: ClientQuestion[];
  /** Certification domains; `label` is the short display name ("D3"). */
  domains: { id: string; label: string; title: string; weight: number }[];
  lessons: Record<string, { title: string; domain: string }>;
  config: { questionCount: number; durationMinutes: number; scale: Scale };
};

export type StartOptions = { domains?: string[]; count?: number; ids?: string[] };
export type StartFn = (mode: ExamMode, opts?: StartOptions) => void;

/** Real-exam pace: durationMinutes / questionCount (2 min/question). */
export function mockSize(data: ExamData) {
  const count = Math.min(data.config.questionCount, data.bank.length);
  const perQuestion = (data.config.durationMinutes * 60) / data.config.questionCount;
  return { count, durationSec: Math.round(count * perQuestion) };
}

export function formatDuration(ms: number) {
  const totalMin = Math.max(1, Math.round(ms / 60000));
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return h ? `${h}h ${String(m).padStart(2, "0")}m` : `${m}m`;
}
