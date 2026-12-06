import type { Locale } from "@/i18n/routing";
import type { ExamData } from "@/components/exam/shared";
import { getCert, getCertQuestions, getCertRoadmap } from "./loaders";

/**
 * Exam page data for one certification. The main path (/exam) and the certification feature
 * (/cert/{id}/exam) build it the same way; only `learnHref` differs.
 */
export function buildExamData(locale: Locale, certId: string, learnHref: string) {
  const cert = getCert(certId);
  if (!cert) return null;
  const roadmap = getCertRoadmap(locale, cert.id);
  const published = roadmap.flatMap((d) => d.items.filter((i) => i.published));
  const data: ExamData = {
    certId: cert.id,
    certCode: cert.code,
    learnHref,
    // Only questions whose lesson is published: "learn first, test later" applies to the bank too.
    bank: getCertQuestions(cert.id, locale),
    domains: roadmap.map((d) => ({ id: d.id, label: d.label, title: d.title, weight: d.weight })),
    lessons: Object.fromEntries(published.map((l) => [l.id, { title: l.title, domain: l.domain }])),
    config: { questionCount: cert.exam.questionCount, durationMinutes: cert.exam.durationMinutes, scale: cert.exam.scale },
  };
  return { cert, data, publishedIds: published.map((l) => l.id) };
}
