"use client";

import { Link } from "@/i18n/navigation";
import { useNavItems, type NavKey } from "./navItems";

const icons: Record<NavKey, React.ReactNode> = {
  home: <path d="M3 11l9-8 9 8M5 9.5V21h5v-6h4v6h5V9.5" />,
  learn: <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5" />,
  exam: <path d="M9 4h6M8 2v4M16 2v4M5 6h14v15H5zM9 12l2 2 4-4" />,
  certs: <path d="M12 2l2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.6-4.8 2.6.9-5.4L4.2 7.7l5.4-.8zM8 17l-2 5 6-2 6 2-2-5" />,
  progress: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  glossary: <path d="M4 4h10l6 6v10H4zM14 4v6h6M8 14h8M8 17h5" />,
};

/** Mobile-only tab bar (app-like navigation for the installed PWA). */
export function BottomNav() {
  const items = useNavItems();
  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden"
    >
      <ul className="grid grid-cols-6">
        {items.map((i) => (
          <li key={i.key}>
            <Link
              href={i.href}
              aria-current={i.active ? "page" : undefined}
              className={`flex flex-col items-center gap-0.5 py-2 text-[10px] font-medium leading-tight ${i.active ? "text-accent" : "text-muted"}`}
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                {icons[i.key]}
              </svg>
              {i.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
