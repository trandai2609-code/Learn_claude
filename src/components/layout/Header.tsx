"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";

function LocaleSwitch() {
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations("nav");
  const go = (next: Locale) => {
    if (next === locale) return;
    // Section ids are identical in both languages, so keep the hash.
    const hash = typeof window !== "undefined" ? window.location.hash : "";
    router.replace(pathname + hash, { locale: next, scroll: false });
  };
  return (
    <div role="group" aria-label={t("language")} className="flex rounded-lg border border-border p-0.5 text-xs font-semibold">
      {(["vi", "en"] as const).map((l) => (
        <button
          key={l}
          onClick={() => go(l)}
          aria-pressed={l === locale}
          className={`rounded-md px-2.5 py-1 uppercase transition-colors ${l === locale ? "bg-fg text-bg" : "text-muted hover:text-fg"}`}
        >
          {l === "vi" ? "VN" : "EN"}
        </button>
      ))}
    </div>
  );
}

function ThemeToggle() {
  const t = useTranslations("nav");
  const toggle = () => {
    const root = document.documentElement;
    const next = root.dataset.mode === "dark" ? "light" : "dark";
    root.dataset.mode = next;
    try {
      localStorage.setItem("claudecert-mode", next);
    } catch {}
  };
  return (
    <button onClick={toggle} aria-label={t("theme")} title={t("theme")} className="grid h-8 w-8 place-items-center rounded-lg border border-border text-muted hover:text-fg">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
      </svg>
    </button>
  );
}

export function Header() {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const nav = [
    { href: "/learn", label: t("learn") },
    { href: "/exam", label: t("exam") },
    { href: "/progress", label: t("progress") },
    { href: "/glossary", label: t("glossary") },
  ] as const;
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-bg/85 backdrop-blur pt-[env(safe-area-inset-top)]">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-4">
        <Link href="/" className="mr-auto flex items-center gap-2 font-semibold tracking-tight">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-accent text-accent-fg text-sm font-bold">C</span>
          <span className="hidden sm:inline">ClaudeCert Prep</span>
        </Link>
        <nav className="hidden items-center gap-0.5 text-sm sm:flex">
          {nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`rounded-lg px-2.5 py-1.5 font-medium ${pathname.startsWith(n.href) ? "text-fg bg-surface-2" : "text-muted hover:text-fg"}`}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <LocaleSwitch />
        <ThemeToggle />
      </div>
    </header>
  );
}
