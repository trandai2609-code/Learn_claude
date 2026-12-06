"use client";

import { Children, isValidElement, useState, type ReactNode } from "react";

export function CodeTabs({ labels, children }: { labels: string[]; children: ReactNode }) {
  const panes = Children.toArray(children).filter(isValidElement);
  const [active, setActive] = useState(0);
  return (
    <div className="my-4">
      <div role="tablist" className="flex gap-1 mb-2">
        {labels.map((label, i) => (
          <button
            key={label}
            role="tab"
            aria-selected={i === active}
            onClick={() => setActive(i)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              i === active ? "bg-fg text-bg" : "text-muted hover:text-fg hover:bg-surface-2"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      {panes.map((pane, i) => (
        <div key={i} role="tabpanel" hidden={i !== active}>
          {pane}
        </div>
      ))}
    </div>
  );
}
