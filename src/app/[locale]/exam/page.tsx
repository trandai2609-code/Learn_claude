import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { buildExamData } from "@/lib/content/exam-data";
import { MAIN_CERT_ID } from "@/lib/content/schemas";
import { ExamGate } from "@/components/exam/ExamGate";
import { ExamApp } from "@/components/exam/ExamApp";
import { ActiveCertTracker } from "@/components/cert/CertWidgets";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const t = await getTranslations({ locale: (await params).locale, namespace: "exam" });
  return { title: t("title") };
}

/** The original app's mock exam (D1–D5 blueprint). Per-certification exams live under /cert/{id}/exam. */
export default async function ExamPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("exam");
  const built = buildExamData(locale, MAIN_CERT_ID, "/learn");
  if (!built) notFound();
  const { cert, data, publishedIds } = built;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <ActiveCertTracker certId={null} />
      <h1 className="text-3xl font-bold tracking-tight">{t("title")}</h1>
      <ExamGate certId={cert.id} certCode={cert.code} learnHref="/learn" publishedIds={publishedIds} threshold={cert.unlockThreshold}>
        <ExamApp data={data} />
      </ExamGate>
    </div>
  );
}
