"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useHydrated, useProgress } from "@/store/progress";

export function VisitTracker({ lessonId }: { lessonId: string }) {
  const visit = useProgress((s) => s.visit);
  useEffect(() => visit(lessonId), [lessonId, visit]);
  return null;
}

export function MarkDoneButton({ lessonId }: { lessonId: string }) {
  const t = useTranslations("lesson");
  const hydrated = useHydrated();
  const done = useProgress((s) => s.lessons[lessonId]?.done ?? false);
  const setDone = useProgress((s) => s.setDone);
  const isDone = hydrated && done;
  return (
    <button
      onClick={() => setDone(lessonId, !done)}
      aria-pressed={isDone}
      className={`w-full rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
        isDone ? "bg-ok-soft text-ok border border-ok/40" : "bg-accent text-accent-fg"
      }`}
    >
      {isDone ? t("marked") : t("markDone")}
    </button>
  );
}

/** Table of contents with scroll-spy. Sticky sidebar on desktop, collapsible on mobile. */
export function Toc({ items, title }: { items: { id: string; title: string }[]; title: string }) {
  const [active, setActive] = useState(items[0]?.id);
  useEffect(() => {
    // Active = the last section whose top has scrolled past the header.
    // Only 9 elements, so measuring on every scroll event is cheap.
    const update = () => {
      let current = items[0]?.id;
      for (const i of items) {
        const el = document.getElementById(i.id);
        if (el && el.getBoundingClientRect().top <= 120) current = i.id;
      }
      setActive(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [items]);

  const list = (
    <ol className="space-y-0.5 text-sm">
      {items.map((i, n) => (
        <li key={i.id}>
          <a
            href={`#${i.id}`}
            className={`flex gap-2 rounded-md px-2 py-1.5 transition-colors ${
              active === i.id ? "bg-accent-soft text-fg font-medium" : "text-muted hover:text-fg"
            }`}
          >
            <span className="font-mono text-xs tabular-nums pt-0.5">{String(n + 1).padStart(2, "0")}</span>
            {i.title}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <>
      <details className="lg:hidden rounded-xl border border-border bg-surface px-4 py-3 mb-6">
        <summary className="cursor-pointer text-sm font-semibold">{title}</summary>
        <div className="mt-2">{list}</div>
      </details>
      <nav aria-label={title} className="hidden lg:block">
        <div className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-muted">{title}</div>
        {list}
      </nav>
    </>
  );
}
