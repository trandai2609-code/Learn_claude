"use client";

import { useTranslations } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import { useHydrated, useProgress } from "@/store/progress";

export type NavKey = "home" | "learn" | "exam" | "certs" | "progress" | "glossary";

/**
 * Primary navigation. "Learn" / "Exam" are the original app (main path); "Certifications" is a separate
 * feature with its own 4 paths and exams, and leads back to the certification being followed, if any.
 */
export function useNavItems() {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const hydrated = useHydrated();
  const activeCert = useProgress((s) => s.activeCert);
  const cert = hydrated ? activeCert : null;
  // A lesson page belongs to whichever track the learner came from.
  const inLesson = pathname.startsWith("/learn/");

  const items: { key: NavKey; href: string; label: string; active: boolean }[] = [
    { key: "home", href: "/", label: t("home"), active: pathname === "/" },
    { key: "learn", href: "/learn", label: t("learn"), active: pathname === "/learn" || (inLesson && !cert) },
    { key: "exam", href: "/exam", label: t("exam"), active: pathname.startsWith("/exam") },
    { key: "certs", href: cert ? `/cert/${cert}` : "/cert", label: t("certs"), active: pathname.startsWith("/cert") || (inLesson && !!cert) },
    { key: "progress", href: "/progress", label: t("progress"), active: pathname.startsWith("/progress") },
    { key: "glossary", href: "/glossary", label: t("glossary"), active: pathname.startsWith("/glossary") },
  ];
  return items;
}
