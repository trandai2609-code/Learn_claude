import type { ReactNode } from "react";

export function Section({ id, title, index, children }: { id: string; title: string; index: number; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20 border-t border-border pt-8 mt-10 first:mt-0 first:border-t-0 first:pt-0">
      <h2 className="flex items-baseline gap-3 text-xl sm:text-2xl font-semibold tracking-tight mb-3">
        <span className="font-mono text-sm text-accent tabular-nums">{String(index).padStart(2, "0")}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

export function TLDR({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-xl border border-accent/30 bg-accent-soft px-5 py-1 [&_ul]:my-3">{children}</div>
  );
}

export function ProjectCase({ name, label, children }: { name: string; label: string; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-surface px-5 py-4">
      <div className="text-xs font-semibold uppercase tracking-wider text-muted">
        {label} · <span className="text-fg">{name}</span>
      </div>
      <div className="[&>p:first-child]:mt-2 [&>*:last-child]:mb-0">{children}</div>
    </div>
  );
}

const calloutStyles = {
  tip: "border-info/30 bg-info-soft",
  warn: "border-warn/40 bg-warn-soft",
  danger: "border-bad/30 bg-bad-soft",
} as const;

export function Callout({ kind = "tip", title, children }: { kind?: keyof typeof calloutStyles; title?: string; children: ReactNode }) {
  return (
    <div className={`my-4 rounded-xl border px-5 py-3 ${calloutStyles[kind]} [&>*:first-child]:mt-1 [&>*:last-child]:mb-1`}>
      {title && <div className="font-semibold mb-1">{title}</div>}
      {children}
    </div>
  );
}

type Node = { title: string; sub?: string; accent?: boolean };

function NodeBox({ n }: { n: Node }) {
  return (
    <div
      className={`rounded-xl border px-3 py-2.5 text-center ${
        n.accent ? "border-accent bg-accent-soft" : "border-border bg-surface"
      }`}
    >
      <div className="text-[14px] font-semibold leading-snug">{n.title}</div>
      {n.sub && <div className="mt-0.5 text-xs leading-snug text-muted">{n.sub}</div>}
    </div>
  );
}

/** Linear pipeline. Horizontal on wide screens, vertical on phones. */
export function Flow({ steps, caption }: { steps: Node[]; caption?: string }) {
  return (
    <figure className="my-5 rounded-xl border border-border bg-surface-2 p-4">
      <div className="flex flex-col items-stretch gap-1 md:flex-row md:items-center">
        {steps.map((s, i) => (
          <div key={i} className="contents">
            {i > 0 && (
              <div aria-hidden className="text-center text-accent md:px-1">
                <span className="md:hidden">↓</span>
                <span className="hidden md:inline">→</span>
              </div>
            )}
            <div className="md:flex-1">
              <NodeBox n={s} />
            </div>
          </div>
        ))}
      </div>
      {caption && <figcaption className="mt-3 text-center text-xs text-muted">{caption}</figcaption>}
    </figure>
  );
}

/** One node fans out to parallel branches, which join into one node. */
export function FanOut({ root, branches, join, caption }: { root: Node; branches: Node[]; join: Node; caption?: string }) {
  return (
    <figure className="my-5 rounded-xl border border-border bg-surface-2 p-4">
      <div className="mx-auto max-w-sm">
        <NodeBox n={root} />
      </div>
      <div aria-hidden className="py-1 text-center text-accent">↓ ↓ ↓</div>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {branches.map((b, i) => (
          <NodeBox key={i} n={b} />
        ))}
      </div>
      <div aria-hidden className="py-1 text-center text-accent">↓ ↓ ↓</div>
      <div className="mx-auto max-w-sm">
        <NodeBox n={join} />
      </div>
      {caption && <figcaption className="mt-3 text-center text-xs text-muted">{caption}</figcaption>}
    </figure>
  );
}

export function TableWrap(props: React.ComponentProps<"table">) {
  return (
    <div className="table-wrap">
      <table {...props} />
    </div>
  );
}
