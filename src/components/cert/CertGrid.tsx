import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { certs, getCertRoadmap } from "@/lib/content/loaders";
import { CertProgress, CurrentCertBadge } from "./CertWidgets";

/** The 4 certifications as cards; `to` picks the study path or the exam page. */
export async function CertGrid({ locale, to = "path" }: { locale: Locale; to?: "path" | "exam" }) {
  const t = await getTranslations("cert");
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {certs.map((c) => {
        const roadmap = getCertRoadmap(locale, c.id);
        const lessonIds = roadmap.flatMap((d) => d.items.filter((i) => i.published).map((i) => i.id));
        return (
          <li key={c.id}>
            <Link
              href={to === "exam" ? `/cert/${c.id}/exam` : `/cert/${c.id}`}
              className="flex h-full flex-col rounded-xl border border-border bg-surface p-5 hover:border-accent hover:bg-surface-2"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-sm font-bold text-accent">{c.code}</span>
                <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-semibold">
                  {t(`role.${c.role}`)} · {t(`level.${c.level}`)}
                </span>
                <CurrentCertBadge certId={c.id} />
              </div>
              <div className="mt-2 font-semibold leading-snug">{c.title[locale]}</div>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{c.audience[locale]}</p>
              <div className="mt-3 text-xs text-muted">
                {t("domains", { count: c.domains.length })} · {t("lessons", { count: lessonIds.length })} ·{" "}
                {t("examFormat", { count: c.exam.questionCount, minutes: c.exam.durationMinutes, pass: c.exam.scale.pass, max: c.exam.scale.max })}
              </div>
              <div className="mt-3">
                <CertProgress lessonIds={lessonIds} />
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
