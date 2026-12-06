import type { Locale } from "@/i18n/routing";

const labels = {
  "agentic-loop": {
    en: {
      app: "Your orchestrator",
      appSub: "loop · limits · logging",
      api: "Claude API",
      apiSub: "decides, never executes",
      tools: "Tool handlers",
      toolsSub: "validate · authz · idempotency",
      s1: "① messages + tools",
      s2: "② tool_use  (stop_reason: tool_use)",
      s3: "③ execute (in parallel)",
      s4: "④ result or is_error",
      s5: "⑤ all tool_results in ONE user message",
      s6: "⑥ final answer  (stop_reason: end_turn)",
      note: "Invariants live here, not in the prompt",
    },
    vi: {
      app: "Orchestrator của bạn",
      appSub: "vòng lặp · giới hạn · log",
      api: "Claude API",
      apiSub: "quyết định, không thực thi",
      tools: "Tool handlers",
      toolsSub: "validate · phân quyền · idempotency",
      s1: "① messages + tools",
      s2: "② tool_use  (stop_reason: tool_use)",
      s3: "③ thực thi (song song)",
      s4: "④ kết quả hoặc is_error",
      s5: "⑤ mọi tool_result trong MỘT user message",
      s6: "⑥ câu trả lời  (stop_reason: end_turn)",
      note: "Bất biến nghiệp vụ nằm ở đây, không nằm trong prompt",
    },
  },
} as const;

export function Diagram({ name, locale }: { name: keyof typeof labels; locale: Locale }) {
  const t = labels[name][locale];
  // Sequence diagram: three lifelines, six messages.
  const x = { app: 120, api: 400, tools: 680 };
  const rows = [150, 195, 240, 285, 330, 375];
  const arrow = (from: number, to: number, y: number, text: string, strong = false) => {
    const dir = to > from ? 1 : -1;
    return (
      <g key={text}>
        <line x1={from} y1={y} x2={to - dir * 8} y2={y} stroke="currentColor" strokeWidth={strong ? 2 : 1.4} className={strong ? "text-accent" : "text-muted"} />
        <path d={`M ${to} ${y} l ${-dir * 9} -5 v 10 z`} fill="currentColor" className={strong ? "text-accent" : "text-muted"} />
        <text x={(from + to) / 2} y={y - 7} textAnchor="middle" className="fill-fg" fontSize="13">
          {text}
        </text>
      </g>
    );
  };
  const box = (cx: number, title: string, sub: string, accent = false) => (
    <g key={title}>
      <rect x={cx - 115} y={20} width={230} height={66} rx={12} className={accent ? "fill-accent-soft stroke-accent" : "fill-surface stroke-border"} strokeWidth={1.5} />
      <text x={cx} y={48} textAnchor="middle" className="fill-fg" fontSize="15" fontWeight={650}>{title}</text>
      <text x={cx} y={69} textAnchor="middle" className="fill-muted" fontSize="12">{sub}</text>
      <line x1={cx} y1={86} x2={cx} y2={410} stroke="currentColor" strokeDasharray="4 5" className="text-border" />
    </g>
  );
  return (
    <figure className="my-5 overflow-x-auto rounded-xl border border-border bg-surface p-3">
      <svg viewBox="0 0 800 440" role="img" aria-label={t.note} className="min-w-[640px] w-full h-auto">
        {box(x.app, t.app, t.appSub)}
        {box(x.api, t.api, t.apiSub)}
        {box(x.tools, t.tools, t.toolsSub, true)}
        {arrow(x.app, x.api, rows[0], t.s1)}
        {arrow(x.api, x.app, rows[1], t.s2)}
        {arrow(x.app, x.tools, rows[2], t.s3, true)}
        {arrow(x.tools, x.app, rows[3], t.s4, true)}
        {arrow(x.app, x.api, rows[4], t.s5)}
        {arrow(x.api, x.app, rows[5], t.s6)}
        <text x={x.tools} y={428} textAnchor="middle" className="fill-accent" fontSize="12.5" fontWeight={600}>{t.note}</text>
      </svg>
    </figure>
  );
}
