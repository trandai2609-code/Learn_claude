"use client";

import { useTranslations } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import { useHydrated, useProgress } from "@/store/progress";

export type NavKey = "home" | "learn" | "exam" | "progress" | "glossary";

/** Primary navigation. "Learn" / "Exam" lead straight to the certification being followed, if any. */
export function useNavItems() {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const hydrated = useHydrated();
  const activeCert = useProgress((s) => s.activeCert);
  const cert = hydrated ? activeCert : null;

  const isExam = pathname.startsWith("/exam") || /^\/cert\/[^/]+\/exam/.test(pathname);
  const isLearn = !isExam && (pathname.startsWith("/learn") || pathname.startsWith("/cert"));

  const items: { key: NavKey; href: string; label: string; active: boolean }[] = [
    { key: "home", href: "/", label: t("home"), active: pathname === "/" },
    { key: "learn", href: cert ? `/cert/${cert}` : "/learn", label: t("learn"), active: isLearn },
    { key: "exam", href: cert ? `/cert/${cert}/exam` : "/exam", label: t("exam"), active: isExam },
    { key: "progress", href: "/progress", label: t("progress"), active: pathname.startsWith("/progress") },
    { key: "glossary", href: "/glossary", label: t("glossary"), active: pathname.startsWith("/glossary") },
  ];
  return items;
}
