import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { certs, certsOfLesson, getCert, getCertRoadmap } from "@/lib/content/loaders";
import { DoneBadge } from "@/components/learn/ProgressWidgets";
import { ActiveCertTracker, CertProgress } from "@/components/cert/CertWidgets";

type Params = { locale: string; cert: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return routing.locales.flatMap((locale) => certs.map((c) => ({ locale, cert: c.id })));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const p = await params;
  const c = getCert(p.cert);
  return c ? { title: `${c.code} · ${c.title[p.locale as Locale]}`, description: c.audience[p.locale as Locale] } : {};
}

export default async function CertPage({ params }: { params: Promise<Params> }) {
  const p = await params;
  const locale = p.locale as Locale;
  setRequestLocale(locale);
  const cert = getCert(p.cert);
  if (!cert) notFound();
  const t = await getTranslations("cert");
  const tl = await getTranslations("learn");
  const roadmap = getCertRoadmap(locale, cert.id);
  const lessonIds = roadmap.flatMap((d) => d.items.filter((i) => i.published).map((i) => i.id));
  const maxWeight = Math.max(...roadmap.map((d) => d.weight));

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <ActiveCertTracker certId={cert.id} />
      <nav className="mb-3 text-sm text-muted">
        <Link href="/learn" className="hover:text-fg">← {t("switch")}</Link>
      </nav>
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-sm font-bold text-accent">{cert.code}</span>
        <span className="rounded-full bg-surface-2 px-2 py-0.5 text-xs font-semibold">
          {t(`role.${cert.role}`)} · {t(`level.${cert.level}`)}
        </span>
      </div>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">{cert.title[locale]}</h1>

      <dl className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-surface p-4 sm:col-span-2">
          <dt className="text-xs font-semibold uppercase tracking-wider text-muted">{t("audience")}</dt>
          <dd className="mt-1 text-sm leading-relaxed">{cert.audience[locale]}</dd>
          <dt className="mt-3 text-xs font-semibold uppercase tracking-wider text-muted">{t("experience")}</dt>
          <dd className="mt-1 text-sm leading-relaxed">{cert.experience[locale]}</dd>
        </div>
        <div className="flex flex-col rounded-xl border border-border bg-surface p-4">
          <dt className="text-xs font-semibold uppercase tracking-wider text-muted">{t("examInfo")}</dt>
          <dd className="mt-1 flex-1 text-sm leading-relaxed">
            {t("examFormat", { count: cert.exam.questionCount, minutes: cert.exam.durationMinutes, pass: cert.exam.scale.pass, max: cert.exam.scale.max })}
          </dd>
          <dd className="mt-3">
            <Link href={`/cert/${cert.id}/exam`} className="inline-block rounded-lg bg-accent px-3 py-2 text-sm font-semibold text-accent-fg">
              {t("takeExam", { code: cert.code })} →
            </Link>
          </dd>
        </div>
      </dl>

      <div className="mt-6">
        <CertProgress lessonIds={lessonIds} />
      </div>

      <h2 className="mt-10 text-xl font-semibold tracking-tight">{t("learnPath")}</h2>
      <p className="mt-1 text-sm text-muted">{t("pathIntro")}</p>

      <ol className="mt-6 space-y-8">
        {roadmap.map((d) => (
          <li key={d.id} id={d.id} className="scroll-mt-20">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-mono text-sm font-semibold text-accent">{d.label}</span>
              <h3 className="text-lg font-semibold tracking-tight">{d.title}</h3>
              <span className="text-sm text-muted">
                {tl("weight", { weight: d.weight })} · {tl("lessonsCount", { count: d.items.filter((i) => i.kind === "lesson").length })}
              </span>
            </div>
            <div className="mt-2 h-1.5 rounded-full bg-surface-2">
              <div className="h-full rounded-full bg-accent" style={{ width: `${(d.weight / maxWeight) * 100}%` }} />
            </div>
            <ul className="mt-3 divide-y divide-border rounded-xl border border-border bg-surface">
              {d.items.map((item, i) => {
                const shared = certsOfLesson(item.id).length > 1;
                const label = (
                  <>
                    <span className="w-7 shrink-0 font-mono text-xs text-muted tabular-nums">
                      {item.kind === "lab" ? tl("lab") : String(i + 1).padStart(2, "0")}
                    </span>
                    <span className={`flex-1 ${item.published ? "font-medium" : "text-muted"}`}>
                      {item.title}
                      {shared && (
                        <span className="ml-2 rounded-full bg-surface-2 px-1.5 py-0.5 align-middle text-[10px] font-semibold text-muted">
                          {t("shared")}
                        </span>
                      )}
                    </span>
                  </>
                );
                return (
                  <li key={item.id}>
                    {item.published ? (
                      <Link
                        href={`/learn/${item.domain}/${item.id}`}
                        className="flex items-center gap-3 px-4 py-3 hover:bg-surface-2 first:rounded-t-xl last:rounded-b-xl"
                      >
                        {label}
                        <DoneBadge lessonId={item.id} />
                        {item.minutes && <span className="hidden text-xs text-muted sm:inline">{tl("minutes", { minutes: item.minutes })}</span>}
                        <span aria-hidden className="text-accent">→</span>
                      </Link>
                    ) : (
                      <div className="flex items-center gap-3 px-4 py-3">
                        {label}
                        <span className="rounded-full bg-surface-2 px-2 py-0.5 text-xs text-muted">{tl("comingSoon")}</span>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ol>

      <footer className="mt-10 border-t border-border pt-6 text-sm text-muted">
        <p>{t("weightsNote")}</p>
        <ul className="mt-2 space-y-1">
          {cert.sources.map((s) => (
            <li key={s}>
              {t("official")}:{" "}
              <a href={s} target="_blank" rel="noreferrer" className="text-accent underline underline-offset-2 break-all">
                {s}
              </a>
            </li>
          ))}
        </ul>
      </footer>
    </div>
  );
}
