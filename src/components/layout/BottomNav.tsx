"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

const icons: Record<string, React.ReactNode> = {
  "/learn": <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5" />,
  "/exam": <path d="M9 4h6M8 2v4M16 2v4M5 6h14v15H5zM9 12l2 2 4-4" />,
  "/progress": <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  "/glossary": <path d="M4 4h10l6 6v10H4zM14 4v6h6M8 14h8M8 17h5" />,
};

/** Mobile-only tab bar (app-like navigation for the installed PWA). */
export function BottomNav() {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const items = [
    { href: "/learn", label: t("learn") },
    { href: "/exam", label: t("exam") },
    { href: "/progress", label: t("progress") },
    { href: "/glossary", label: t("glossary") },
  ] as const;
  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden"
    >
      <ul className="grid grid-cols-4">
        {items.map((i) => {
          const active = pathname.startsWith(i.href);
          return (
            <li key={i.href}>
              <Link
                href={i.href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${active ? "text-accent" : "text-muted"}`}
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  {icons[i.href]}
                </svg>
                {i.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
