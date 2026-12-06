"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { useHydrated, useProgress } from "@/store/progress";
import { useCompletion } from "@/components/learn/ProgressWidgets";

/** Remembers which track is being followed (null = main path), so lessons show the matching breadcrumb and prev/next. */
export function ActiveCertTracker({ certId }: { certId: string | null }) {
  const setActiveCert = useProgress((s) => s.setActiveCert);
  useEffect(() => setActiveCert(certId), [certId, setActiveCert]);
  return null;
}

export function CertProgress({ lessonIds }: { lessonIds: string[] }) {
  const t = useTranslations("cert");
  const { done, total, pct } = useCompletion(lessonIds);
  const hydrated = useHydrated();
  return (
    <div>
      <div className="flex justify-between text-xs text-muted">
        <span>{hydrated ? t("progress", { done, total }) : "\u00a0"}</span>
        <span className="tabular-nums">{hydrated ? `${pct}%` : ""}</span>
      </div>
      <div className="mt-1 h-1.5 rounded-full bg-surface-2" aria-hidden>
        <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${hydrated ? pct : 0}%` }} />
      </div>
    </div>
  );
}

export function CurrentCertBadge({ certId }: { certId: string }) {
  const t = useTranslations("cert");
  const hydrated = useHydrated();
  const active = useProgress((s) => s.activeCert);
  if (!hydrated || active !== certId) return null;
  return <span className="rounded-full bg-accent px-2 py-0.5 text-[11px] font-semibold text-accent-fg">{t("current")}</span>;
}
