# 03 — Đặc tả nội dung học & đề thi

> Phiên bản: v0.2 (2026-12-06) · Trạng thái: **Chờ duyệt**
> Thay đổi v0.2: **Học trước – thi sau**; nội dung nâng lên **chuẩn senior developer**.
> Thay đổi v2.0: nội dung theo **4 chứng chỉ**; bài mới viết **đơn giản, dễ hiểu, có ví dụ dự án thật** (quy tắc viết ở [05-MULTI-CERT.md](05-MULTI-CERT.md) §2, lộ trình ở §5). Template 9 phần giữ nguyên.

---

## 0. Chuẩn nội dung cho senior developer

| Không làm | Làm |
|---|---|
| Giải thích HTTP, JSON, async, "API là gì" | Giả định người học đã vận hành hệ thống production |
| Code "hello world" chỉ chạy đường thành công | Code có xử lý lỗi, timeout, retry, idempotency, giới hạn vòng lặp, logging/tracing |
| "Hãy làm X" | "Chọn X thay vì Y **vì** … ; chấp nhận đánh đổi …" |
| Chỉ nói chức năng | Luôn có: **chi phí, độ trễ, bảo mật, khả năng quan sát, failure mode** |
| Câu quiz hỏi định nghĩa | Câu hỏi tình huống production, nhiều đáp án "nghe đúng" |

Mỗi bài trả lời được 3 câu hỏi của một buổi **design review**:
1. Thiết kế này hỏng ở đâu khi tải tăng / khi model trả về bất ngờ?
2. Đánh đổi gì (cost ↔ latency ↔ chất lượng ↔ độ phức tạp)?
3. Làm sao biết nó đang chạy đúng trên production (metric, trace, eval)?

---

## 1. Dự án thực tế dùng xuyên suốt (case studies)

| Mã | Dự án | Bối cảnh production | Domain chính |
|---|---|---|---|
| `techmart-support` | **TechMart Support Agent** | ~20k hội thoại/ngày; tra đơn, đổi trả, hoàn tiền (> 5 triệu phải có người duyệt); SLA trả lời p95 < 8s; dữ liệu khách là PII | D1, D2, D5 |
| `researchhub` | **ResearchHub Multi-Agent** | Coordinator + subagent tìm kiếm/đọc/tổng hợp; báo cáo phải có trích dẫn kiểm chứng được; ngân sách token/báo cáo | D1, D5 |
| `devflow-ci` | **DevFlow – Claude Code cho team 8 dev** | Monorepo TS; chuẩn hóa CLAUDE.md, hooks chặn lệnh nguy hiểm, review PR tự động trong CI | D3 |
| `invoice-extract` | **InvoiceExtract** | 50k hóa đơn PDF/tháng → JSON theo schema; sai số tiền = sự cố tài chính; xử lý batch ban đêm | D4, D5 |

---

## 2. Lộ trình học (Học trước → Thi sau)

```
Bài học (5 domain, tuần tự)  →  Quiz cuối bài  →  Ôn tập + Design Review Lab cuối domain
        →  [≥ 80% hoàn thành]  →  Luyện tập theo domain  →  Thi thử 60 câu
```

### Curriculum v1 — 30 bài + 5 lab

| Domain | # | Bài học (single page) | Dự án |
|---|---|---|---|
| **D1** Agentic Architecture (27%) | 1 | Agentic loop production-grade: `stop_reason`, giới hạn vòng, timeout, tool song song | techmart |
| | 2 | Workflow vs Agent: tiêu chí chọn, chi phí của tự chủ | techmart |
| | 3 | Coordinator–subagent: phân rã, hợp đồng dữ liệu giữa agent, truyền ngữ cảnh tối thiểu | researchhub |
| | 4 | Fan-out song song, gộp kết quả, xử lý subagent thất bại một phần | researchhub |
| | 5 | Human-in-the-loop: approval gate, idempotency cho hành động không đảo ngược | techmart |
| | 6 | Enforcement bằng code (hooks, policy) vs bằng prompt — khi nào prompt là không đủ | techmart |
| | 7 | Session state, resume, fork; lưu trạng thái agent dài hạn | researchhub |
| | Lab | **Design Review D1**: review thiết kế agent hoàn tiền có lỗ hổng | techmart |
| **D2** Tool Design & MCP (18%) | 8 | Thiết kế tool như thiết kế API công khai: tên, mô tả, schema, `strict` | techmart |
| | 9 | Hợp đồng lỗi của tool: `is_error`, lỗi tạm thời/vĩnh viễn, thông tin để model tự sửa | techmart |
| | 10 | Phân bổ tool giữa các agent, `tool_choice`, giảm số tool để tăng độ chính xác | researchhub |
| | 11 | MCP: kiến trúc server, tools vs resources, phạm vi cấu hình, quản lý secret | devflow |
| | 12 | Bảo mật tool: prompt injection qua dữ liệu tool, least privilege, sandbox | techmart |
| | Lab | **Design Review D2**: bộ tool 15 hàm chồng chéo cần thiết kế lại | techmart |
| **D3** Claude Code (20%) | 13 | Phân cấp CLAUDE.md & `@import`: chuẩn hóa cho monorepo | devflow |
| | 14 | `.claude/rules` theo path, slash commands, skills | devflow |
| | 15 | Hooks: chặn lệnh nguy hiểm, format/test tự động | devflow |
| | 16 | Plan mode vs thực thi; vòng lặp TDD với Claude Code | devflow |
| | 17 | Claude Code trong CI/CD: non-interactive, output có cấu trúc, phân quyền | devflow |
| | 18 | Subagent trong Claude Code & cô lập ngữ cảnh cho task lớn | devflow |
| | Lab | **Design Review D3**: setup Claude Code của team đang gây sự cố | devflow |
| **D4** Prompt & Structured Output (20%) | 19 | Tiêu chí tường minh thay vì chỉ dẫn mơ hồ; giảm false positive | invoice |
| | 20 | Few-shot cho ca biên (edge cases), tránh overfit ví dụ | invoice |
| | 21 | Structured output: JSON schema, tool use, trường nullable để tránh bịa | invoice |
| | 22 | Validate → retry có feedback; khi nào retry vô ích | invoice |
| | 23 | Message Batches API: SLA, chi phí, xử lý kết quả lỗi theo `custom_id` | invoice |
| | 24 | Self-review vs review độc lập (instance riêng) | invoice |
| | Lab | **Design Review D4**: pipeline trích xuất sai 3% số tiền | invoice |
| **D5** Context & Reliability (15%) | 25 | Quản lý ngữ cảnh dài: case facts, tóm tắt, "lost in the middle" | techmart |
| | 26 | Prompt caching: thiết kế prefix ổn định, đo cache hit | techmart |
| | 27 | Escalation & lan truyền lỗi trong multi-agent | researchhub |
| | 28 | Provenance: trích dẫn, độ tin cậy, xử lý nguồn mâu thuẫn | researchhub |
| | 29 | Evals: bộ test cho hệ thống LLM, đo hồi quy khi đổi prompt/model | invoice |
| | 30 | Observability & cost: trace, token usage, cảnh báo chi phí | techmart |
| | Lab | **Design Review D5**: agent "quên" thông tin khách sau 40 lượt | techmart |

**Design Review Lab** (đặc thù cho senior): đưa một bản thiết kế/đoạn code có 4–6 lỗi kiến trúc ẩn → người học liệt kê vấn đề → so với đáp án có chấm theo rubric (mức độ nghiêm trọng, cách sửa).

---

## 3. Template bài học single page (9 phần)

| # | Phần | Nội dung | Component |
|---|---|---|---|
| 1 | ⚡ **TL;DR** | 3 dòng: kết luận then chốt cho người bận | `<TLDR>` |
| 2 | 🏗 **Bài toán production** | Tình huống cụ thể + ràng buộc (tải, SLA, chi phí, rủi ro) | `<ProjectCase>` |
| 3 | 🧠 **Mô hình tư duy** | Cơ chế hoạt động + sơ đồ kiến trúc/sequence | `<Diagram>` |
| 4 | ⚖️ **Quyết định thiết kế & trade-off** | Bảng so sánh ≥ 2 phương án, khi nào chọn cái nào | `<Tradeoffs>` |
| 5 | 💻 **Code production-grade** | TypeScript (+ Python), SDK chính thức, đủ xử lý lỗi | `<CodeTabs>` |
| 6 | 🔥 **Failure modes & vận hành** | Hỏng thế nào, phát hiện bằng gì, khắc phục ra sao; cost/latency/security | `<FailureModes>` |
| 7 | ✔️ **Checklist design review** | 5–8 câu hỏi kiểm tra trước khi lên production | `<Checklist>` |
| 8 | 🧪 **Mẹo thi** | Bẫy trong câu hỏi tình huống | `<ExamTip>` |
| 9 | ✅ **Quiz** | 4–6 câu tình huống, chấm ngay, giải thích từng phương án | `<Quiz>` |

Quy tắc viết:
- Đọc trong **15–25 phút**; dài hơn → tách bài.
- Code typecheck được (`npm run check:snippets`), model ID hiện hành, không dùng API lỗi thời.
- Mọi khẳng định kỹ thuật có `sources` tới docs chính thức + `reviewedAt`.
- Bản VN giữ thuật ngữ EN; cùng `id` heading với bản EN.

---

## 4. Bài mẫu (rút gọn) — `vi/d1-agentic/01-agentic-loop.mdx`

```mdx
---
id: d1-01-agentic-loop
domain: d1
objectives: [d1.1]
title: "Agentic loop production-grade"
minutes: 20
level: senior
project: techmart-support
sources: [https://docs.claude.com/en/docs/agents-and-tools/tool-use/overview]
reviewedAt: 2026-12-06
---

## TL;DR {#tldr}
- Điều khiển vòng lặp bằng `stop_reason`, **không bao giờ** bằng việc đọc text.
- Giới hạn vòng/thời gian là lưới an toàn, không phải cơ chế dừng chính.
- Hành động không đảo ngược (hoàn tiền) phải idempotent và đi qua approval gate trong **code**.

## Bài toán production {#problem}
TechMart: 20k hội thoại/ngày, p95 < 8s. Sự cố tuần trước: agent gọi `refund` 2 lần
do retry sau timeout → khách được hoàn tiền gấp đôi. Một số hội thoại "treo" 40+ vòng
vì tool trả lỗi mơ hồ, đốt token.

## Mô hình tư duy {#model}
<Diagram name="agentic-loop-sequence" />
Claude chỉ *đề xuất* gọi tool (`tool_use`). Hệ thống của bạn là nơi thực thi,
kiểm quyền, ghi log — tức là nơi duy nhất có thể đảm bảo bất biến (invariants).

## Quyết định thiết kế {#tradeoffs}
<Tradeoffs rows={[
 ["Dừng vòng lặp", "Parse text 'done'", "stop_reason", "stop_reason: có cấu trúc, xác định"],
 ["Chặn hoàn tiền lớn", "Ghi trong system prompt", "Kiểm tra trong handler tool", "Prompt là xác suất; code là đảm bảo"],
 ["Tool lỗi", "Ném exception làm sập request", "tool_result is_error + gợi ý", "Model tự điều chỉnh hoặc escalate"],
 ["Nhiều tool_use 1 lượt", "Chạy tuần tự, nhiều message", "Chạy song song, 1 message chứa mọi tool_result", "Giảm latency, giữ đúng giao thức"],
]} />

## Code {#code}
<CodeTabs>
```ts
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ timeout: 60_000, maxRetries: 2 }); // SDK tự retry 429/5xx
const MAX_TURNS = 8;
const REFUND_APPROVAL_THRESHOLD = 5_000_000; // VND

type ToolHandler = (input: unknown, ctx: RunContext) => Promise<string>;
interface RunContext { conversationId: string; log: Logger }

const handlers: Record<string, ToolHandler> = {
  get_order_status: async (input) => JSON.stringify(await orderApi.getStatus(parseOrderId(input))),
  issue_refund: async (input, ctx) => {
    const { order_id, amount } = parseRefund(input);           // validate bằng Zod
    if (amount > REFUND_APPROVAL_THRESHOLD) {
      await approvals.enqueue({ order_id, amount, conversationId: ctx.conversationId });
      return "PENDING_APPROVAL: Số tiền vượt ngưỡng, đã chuyển nhân viên duyệt. Hãy báo khách.";
    }
    // Idempotency key cố định theo hội thoại + đơn: retry không gây hoàn tiền 2 lần
    const r = await payments.refund({ order_id, amount,
      idempotencyKey: `${ctx.conversationId}:${order_id}` });
    return JSON.stringify(r);
  },
};

export async function runAgent(messages: Anthropic.MessageParam[], ctx: RunContext) {
  for (let turn = 0; turn < MAX_TURNS; turn++) {
    const res = await client.messages.create({
      model: "claude-opus-5-5", max_tokens: 16000, system: SYSTEM_PROMPT, tools, messages,
    });
    ctx.log.info("turn", { turn, stop: res.stop_reason, usage: res.usage }); // cost tracking

    messages.push({ role: "assistant", content: res.content });

    switch (res.stop_reason) {
      case "end_turn":   return { status: "done", messages };
      case "refusal":    return { status: "escalate", reason: "refusal", messages };
      case "max_tokens": return { status: "escalate", reason: "truncated", messages };
      case "tool_use":   break;
      default:           return { status: "escalate", reason: res.stop_reason, messages };
    }

    const calls = res.content.filter((b): b is Anthropic.ToolUseBlock => b.type === "tool_use");
    const results = await Promise.all(calls.map(async (call): Promise<Anthropic.ToolResultBlockParam> => {
      const handler = handlers[call.name];
      if (!handler) return { type: "tool_result", tool_use_id: call.id, is_error: true,
                             content: `Unknown tool ${call.name}` };
      try {
        return { type: "tool_result", tool_use_id: call.id, content: await handler(call.input, ctx) };
      } catch (e) {
        const retryable = isTransient(e);
        return { type: "tool_result", tool_use_id: call.id, is_error: true,
                 content: retryable ? "TRANSIENT: dịch vụ tạm lỗi, có thể thử lại 1 lần."
                                    : `PERMANENT: ${safeMessage(e)}. Không thử lại; hãy escalate.` };
      }
    }));
    messages.push({ role: "user", content: results }); // mọi tool_result trong 1 message
  }
  return { status: "escalate", reason: "max_turns", messages };
}
```
</CodeTabs>

## Failure modes & vận hành {#failure-modes}
| Failure | Triệu chứng | Phát hiện | Khắc phục |
|---|---|---|---|
| Vòng lặp vô hạn | Token/hội thoại tăng vọt | Metric `turns_per_conversation` p99 | `MAX_TURNS` + lỗi tool có phân loại TRANSIENT/PERMANENT |
| Hành động lặp | Hoàn tiền 2 lần | Đối soát payments | Idempotency key |
| Prompt injection qua dữ liệu đơn hàng | Agent làm theo "ghi chú" trong đơn | Eval với payload độc hại | Ngưỡng & quyền kiểm tra trong code, không trong prompt |
| Latency vượt SLA | p95 > 8s | Trace theo turn | Tool song song, prompt caching cho system prompt + tools |

## Checklist design review {#checklist}
- [ ] Vòng lặp dừng theo `stop_reason`, có xử lý `refusal`/`max_tokens`?
- [ ] Mọi hành động không đảo ngược có idempotency + approval trong code?
- [ ] Lỗi tool phân loại được và đủ thông tin để model quyết định?
- [ ] Có metric token/turn/latency theo hội thoại?
- [ ] Có eval cho ca injection và ca tool lỗi?

## Mẹo thi {#exam-tips}
- Đáp án "thêm câu vào system prompt" để **đảm bảo** một quy tắc nghiệp vụ → thường sai khi đề hỏi "đảm bảo/guarantee".
- "Parse text để dừng vòng lặp" → sai.

## Quiz {#quiz}
<Quiz ids={["d1-q-0001", "d1-q-0002", "d1-q-0003", "d1-q-0004"]} />
```

---

## 5. Câu hỏi mẫu (tình huống production)

```json
{
  "id": "d1-q-0002",
  "domain": "d1",
  "objective": "d1.5",
  "difficulty": 3,
  "type": "single",
  "scenario": {
    "en": "TechMart's agent can call issue_refund. Policy: refunds above 5,000,000 VND require human approval. The system prompt states this rule, yet audits show 0.4% of large refunds were issued without approval.",
    "vi": "Agent TechMart có thể gọi issue_refund. Chính sách: hoàn tiền trên 5.000.000đ phải có người duyệt. System prompt đã ghi quy tắc này, nhưng kiểm toán cho thấy 0,4% khoản hoàn tiền lớn được thực hiện không qua duyệt."
  },
  "stem": {
    "en": "What is the most effective way to guarantee compliance?",
    "vi": "Cách hiệu quả nhất để đảm bảo tuân thủ là gì?"
  },
  "options": [
    { "id": "A", "text": { "en": "Repeat the rule in bold at the start and end of the system prompt.", "vi": "Nhắc lại quy tắc in đậm ở đầu và cuối system prompt." } },
    { "id": "B", "text": { "en": "Enforce the threshold in the issue_refund handler and route large amounts to an approval queue.", "vi": "Kiểm tra ngưỡng trong handler của issue_refund và chuyển khoản lớn vào hàng đợi duyệt." } },
    { "id": "C", "text": { "en": "Add few-shot examples of correctly escalated refunds.", "vi": "Thêm ví dụ few-shot về các ca hoàn tiền được chuyển duyệt đúng." } },
    { "id": "D", "text": { "en": "Use a second model call to review each refund decision.", "vi": "Dùng một lần gọi model thứ hai để review từng quyết định hoàn tiền." } }
  ],
  "correct": ["B"],
  "explanation": {
    "A": { "en": "Prompt emphasis improves odds but is still probabilistic.", "vi": "Nhấn mạnh trong prompt tăng xác suất nhưng vẫn không đảm bảo." },
    "B": { "en": "Deterministic enforcement in code is the only guarantee for business invariants.", "vi": "Kiểm soát xác định bằng code là cách duy nhất đảm bảo bất biến nghiệp vụ." },
    "C": { "en": "Few-shot helps behavior but cannot guarantee it.", "vi": "Few-shot cải thiện hành vi nhưng không đảm bảo." },
    "D": { "en": "Adds cost and latency while remaining probabilistic.", "vi": "Tăng chi phí và độ trễ mà vẫn mang tính xác suất." }
  },
  "lessonRef": "d1-05-human-in-the-loop",
  "sources": ["https://docs.claude.com/en/docs/agents-and-tools/tool-use/overview"],
  "reviewedAt": "2026-12-06"
}
```

### Tiêu chuẩn câu hỏi
- Luôn có **tình huống production** (số liệu, ràng buộc, sự cố) gắn với 1 trong 4 dự án.
- 4 phương án đều "nghe đúng" với người có kinh nghiệm; phương án sai là **lỗi senior hay mắc** (dùng prompt thay cho code, over-engineering, tối ưu sai chỗ).
- Giải thích cho **từng** phương án.
- Mục tiêu v1: **≥ 300 câu** + 5 Design Review Lab.
