import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getCertRoadmap } from "@/lib/content/loaders";
import { MAIN_CERT_ID } from "@/lib/content/schemas";
import { DoneBadge } from "@/components/learn/ProgressWidgets";
import { ActiveCertTracker } from "@/components/cert/CertWidgets";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const t = await getTranslations({ locale: (await params).locale, namespace: "learn" });
  return { title: t("title") };
}

/** The original app's roadmap (D1–D5). The per-certification paths live under the "Certifications" menu. */
export default async function LearnPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("learn");
  const roadmap = getCertRoadmap(locale, MAIN_CERT_ID);
  const maxWeight = Math.max(...roadmap.map((d) => d.weight));

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <ActiveCertTracker certId={null} />
      <h1 className="text-3xl font-bold tracking-tight">{t("title")}</h1>
      <p className="mt-2 text-muted">{t("subtitle")}</p>

      <ol className="mt-8 space-y-8">
        {roadmap.map((d) => (
          <li key={d.id} id={d.id} className="scroll-mt-20">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-mono text-sm font-semibold text-accent">{d.label}</span>
              <h2 className="text-xl font-semibold tracking-tight">{d.title}</h2>
              <span className="text-sm text-muted">
                {t("weight", { weight: d.weight })} · {t("lessonsCount", { count: d.items.filter((i) => i.kind === "lesson").length })}
              </span>
            </div>
            <div className="mt-2 h-1.5 rounded-full bg-surface-2">
              <div className="h-full rounded-full bg-accent" style={{ width: `${(d.weight / maxWeight) * 100}%` }} />
            </div>
            <ul className="mt-3 divide-y divide-border rounded-xl border border-border bg-surface">
              {d.items.map((item, i) => {
                const label = (
                  <>
                    <span className="w-7 shrink-0 font-mono text-xs text-muted tabular-nums">
                      {item.kind === "lab" ? t("lab") : String(i + 1).padStart(2, "0")}
                    </span>
                    <span className={`flex-1 ${item.published ? "font-medium" : "text-muted"}`}>{item.title}</span>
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
                        {item.minutes && <span className="text-xs text-muted">{t("minutes", { minutes: item.minutes })}</span>}
                        <span aria-hidden className="text-accent">→</span>
                      </Link>
                    ) : (
                      <div className="flex items-center gap-3 px-4 py-3">
                        {label}
                        <span className="rounded-full bg-surface-2 px-2 py-0.5 text-xs text-muted">{t("comingSoon")}</span>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ol>

      <Link href="/cert" className="mt-10 block rounded-xl border border-dashed border-border p-5 hover:border-accent hover:bg-surface-2">
        <div className="font-semibold">{t("certsTitle")} →</div>
        <p className="mt-1 text-sm text-muted">{t("certsBody")}</p>
      </Link>
    </div>
  );
}
