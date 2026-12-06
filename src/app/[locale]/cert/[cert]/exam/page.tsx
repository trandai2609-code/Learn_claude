import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { certs, getCert } from "@/lib/content/loaders";
import { buildExamData } from "@/lib/content/exam-data";
import { ExamGate } from "@/components/exam/ExamGate";
import { ExamApp } from "@/components/exam/ExamApp";
import { ActiveCertTracker } from "@/components/cert/CertWidgets";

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
  const built = buildExamData(locale, p.cert, `/cert/${p.cert}`);
  if (!built) notFound();
  const { cert, data, publishedIds } = built;
  const t = await getTranslations("exam");
  const tc = await getTranslations("cert");

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <ActiveCertTracker certId={cert.id} />
      <nav className="mb-3 text-sm text-muted">
        <Link href={`/cert/${cert.id}`} className="hover:text-fg">← {cert.code} · {tc("learnPath")}</Link>
      </nav>
      <h1 className="text-3xl font-bold tracking-tight">{t("titleFor", { code: cert.code })}</h1>
      <ExamGate certId={cert.id} certCode={cert.code} learnHref={data.learnHref} publishedIds={publishedIds} threshold={cert.unlockThreshold}>
        <ExamApp data={data} />
      </ExamGate>
    </div>
  );
}
