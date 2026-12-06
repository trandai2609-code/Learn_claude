import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { certs, getCert, getCertQuestions, getCertRoadmap } from "@/lib/content/loaders";
import { ExamGate } from "@/components/exam/ExamGate";
import { ExamApp } from "@/components/exam/ExamApp";
import { ActiveCertTracker } from "@/components/cert/CertWidgets";
import type { ExamData } from "@/components/exam/shared";

type Params = { locale: string; cert: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return routing.locales.flatMap((locale) => certs.map((c) => ({ locale, cert: c.id })));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const p = await params;
  const c = getCert(p.cert);
  const t = await getTranslations({ locale: p.locale, namespace: "exam" });
  return c ? { title: t("titleFor", { code: c.code }) } : {};
}

export default async function CertExamPage({ params }: { params: Promise<Params> }) {
  const p = await params;
  const locale = p.locale as Locale;
  setRequestLocale(locale);
  const cert = getCert(p.cert);
  if (!cert) notFound();
  const t = await getTranslations("exam");
  const tc = await getTranslations("cert");
  const roadmap = getCertRoadmap(locale, cert.id);
  const published = roadmap.flatMap((d) => d.items.filter((i) => i.published));

  const data: ExamData = {
    certId: cert.id,
    certCode: cert.code,
    // Only questions whose lesson is published: "learn first, test later" applies to the bank too.
    bank: getCertQuestions(cert.id, locale),
    domains: roadmap.map((d) => ({ id: d.id, label: d.label, title: d.title, weight: d.weight })),
    lessons: Object.fromEntries(published.map((l) => [l.id, { title: l.title, domain: l.domain }])),
    config: { questionCount: cert.exam.questionCount, durationMinutes: cert.exam.durationMinutes, scale: cert.exam.scale },
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <ActiveCertTracker certId={cert.id} />
      <nav className="mb-3 text-sm text-muted">
        <Link href={`/cert/${cert.id}`} className="hover:text-fg">← {cert.code} · {tc("learnPath")}</Link>
      </nav>
      <h1 className="text-3xl font-bold tracking-tight">{t("titleFor", { code: cert.code })}</h1>
      <ExamGate certId={cert.id} certCode={cert.code} publishedIds={published.map((l) => l.id)} threshold={cert.unlockThreshold}>
        <ExamApp data={data} />
      </ExamGate>
    </div>
  );
}
