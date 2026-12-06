# 05 — Thiết kế v2: học & thi theo từng chứng chỉ

> Phiên bản: v2.1 (2026-12-06) · Trạng thái: **Đã triển khai**
> v2 là **một tính năng riêng** ("Chứng chỉ"), nằm cạnh app v1. Menu **Học / Thi thử** giữ nguyên lộ trình chính của v1 (CCAR-F, D1–D5) như mô tả trong 01–04; menu **Chứng chỉ** là phần mô tả trong file này. Khi có mâu thuẫn về tính năng Chứng chỉ, file này đúng.

---

## 1. Vì sao đổi

v1 chỉ phục vụ *Claude Certified Architect – Foundations* (CCAR-F). Chương trình chứng chỉ của Anthropic hiện có 3 vai trò, 5 chứng chỉ (nguồn: Pearson VUE — trang đăng ký chính thức). App v2 phục vụ **4 chứng chỉ cho developer và architect**:

| Mã | Chứng chỉ | Dành cho | Đề (mô phỏng) |
|---|---|---|---|
| **CCDV-F** | Developer – Foundations | Dev viết code tích hợp Claude API / SDK | 60 câu, 120 phút |
| **CCDV-P** | Developer – Professional | Dev / SRE vận hành ứng dụng Claude trên production | 60 câu, 120 phút |
| **CCAR-F** | Architect – Foundations | Người thiết kế hệ thống agent với Claude | 60 câu, 120 phút |
| **CCAR-P** | Architect – Professional | Kiến trúc sư chịu trách nhiệm cả vòng đời giải pháp | 60 câu, 120 phút |

Thang điểm chung 100–1000, đậu 720. Đề thật của CCDV-F/CCDV-P/CCAR-P có 70 câu (10 câu không tính điểm); app chỉ mô phỏng 60 câu tính điểm.

**Ngoài phạm vi v2:** Associate – Foundations (CCAO-F, đối tượng không phải dev); câu hỏi lấy từ đề thật (toàn bộ câu hỏi là tự biên soạn).

### Nguồn trọng số domain
Exam guide chính thức chỉ phát cho thành viên Claude Partner Network. Trọng số dưới đây lấy theo bản exam guide có hiệu lực **từ 7/12/2026** do các hướng dẫn bên thứ ba tổng hợp, lưu trong `content/certs.json` để sửa một chỗ khi có nguồn chính thức. Trang chứng chỉ trong app ghi rõ điều này.

---

## 2. Nguyên tắc nội dung v2

1. **Bám tài liệu Claude**: mọi bài và câu hỏi có `sources` trỏ tới `docs.claude.com` / `code.claude.com` / blog kỹ thuật `anthropic.com/engineering`. Code dùng SDK chính thức, model ID hiện hành (`claude-opus-5-5`, `claude-sonnet-5-5`, `claude-haiku-5-5`), không API lỗi thời.
2. **Đơn giản, dễ hiểu, cho developer** (áp dụng cho bài mới v2):
   - Mở đầu bằng **một câu giải thích bằng lời thường** trước khi dùng thuật ngữ.
   - Mỗi khái niệm đi kèm **một ví dụ cụ thể trong 4 dự án thật** (TechMart, ResearchHub, DevFlow, InvoiceExtract).
   - Câu ngắn, bảng ngắn (tối đa ~6 dòng), code ngắn nhưng đúng chuẩn production (xử lý lỗi, retry, giới hạn).
   - Không giải thích kiến thức nền chung (HTTP, JSON), nhưng **không giả định** người học đã biết thuật ngữ Claude — định nghĩa lần đầu xuất hiện.
3. **Dùng lại, không viết trùng**: một bài học có thể thuộc nhiều chứng chỉ (ví dụ "Prompt caching" thuộc CCAR-F, CCDV-F, CCDV-P). Bài viết một lần, gắn vào domain của từng chứng chỉ.
4. **Học trước – thi sau**, áp dụng **theo từng chứng chỉ**: thi thử của chứng chỉ X mở khi đã hoàn thành ≥ 80% bài trong lộ trình X (vẫn có nút mở sớm kèm cảnh báo).

Template bài học giữ nguyên 9 phần (`03-CONTENT-SPEC.md` §3) để validator và giao diện dùng chung; với bài mới, các phần được viết ngắn và dễ hiểu hơn.

---

## 3. Mô hình dữ liệu

### 3.1 Nhóm nội dung (content group)
Bài học nằm trong thư mục theo nhóm, nhóm suy ra từ tiền tố id:

| Nhóm | Tiền tố id | Nội dung |
|---|---|---|
| `d1`–`d5` | `d1-…` … `d5-…` | 30 bài + 5 lab của v1 (gốc từ CCAR-F) |
| `dv` | `dv-…` | Bài mới cho developer (API, streaming, chọn model, bảo mật) |
| `dp` | `dp-…` | Bài mới cho vận hành production (grounding, sự cố, guardrails, cost/latency) |
| `ap` | `ap-…` | Bài mới cho kiến trúc sư (nền tảng triển khai, thiết kế giải pháp, governance, vòng đời) |

Đường dẫn: `content/lessons/{vi,en}/{group}/{id}.mdx` · URL bài học: `/{locale}/learn/{group}/{id}` (không đổi so với v1).
Câu hỏi: `content/questions/*.json`, id `{group}-q-NNNN`, trường `lessonRef` trỏ tới bài.

### 3.2 `content/certs.json`
```ts
type CertsFile = {
  projects: Record<ProjectId, Localized>;
  groups: { id: GroupId; title: Localized }[];
  certs: {
    id: "ccdv-f" | "ccdv-p" | "ccar-f" | "ccar-p";
    code: string;                         // "CCDV-F"
    role: "developer" | "architect";
    level: "foundations" | "professional";
    title: Localized;
    audience: Localized;                  // dành cho ai
    experience: Localized;                // kinh nghiệm gợi ý
    exam: { questionCount: 60; durationMinutes: 120; scale: { min: 100; max: 1000; pass: 720 } };
    unlockThreshold: 0.8;
    sources: string[];                    // trang chính thức
    domains: { weight: number; title: Localized; lessons: string[] }[];   // weight tổng = 100
  }[];
};
```
- Id domain trong chứng chỉ sinh tự động: `{certId}-d{n}` (vd. `ccdv-f-d3`), nhãn hiển thị `D{n}`.
- Một bài không xuất hiện 2 lần trong cùng chứng chỉ; mọi bài trong lộ trình phải được xuất bản (có cả vi + en).

### 3.3 Ngân hàng câu hỏi theo chứng chỉ
Ngân hàng của chứng chỉ X = mọi câu hỏi có `lessonRef` thuộc lộ trình X. Khi gửi xuống client, `domain` của câu hỏi được ghi đè bằng domain của chứng chỉ chứa bài đó → engine thi (`buildExam`, `score`) không đổi, vẫn chia câu theo trọng số. Validator yêu cầu mỗi chứng chỉ có **≥ 60 câu**.

### 3.4 State phía client
| Store | Thay đổi v2 |
|---|---|
| `claudecert-progress` (v2) | thêm `activeCert`; `examUnlockedManually: boolean` → `unlockedCerts: string[]` (migrate: `true` → `["ccar-f"]`) |
| `claudecert-exam` (v2) | `Attempt` và `HistoryEntry` có `certId` (migrate: bản ghi cũ → `"ccar-f"`) |

Tiến độ bài học vẫn lưu theo id bài → học một bài dùng chung được tính cho mọi chứng chỉ chứa nó.

---

## 4. Màn hình & điều hướng

Hai tính năng tách biệt, dùng chung bài học và tiến độ bài học:

| Tính năng | Menu | Nội dung |
|---|---|---|
| **Lộ trình chính** (app v1) | Học · Thi thử | 30 bài + 5 lab D1–D5 và đề thi thử theo blueprint CCAR-F (`MAIN_CERT_ID = "ccar-f"`) |
| **Chứng chỉ** (v2) | Chứng chỉ | 4 lộ trình + 4 đề thi thử: CCDV-F, CCDV-P, CCAR-F, CCAR-P |

```
/                      Trang chủ v1 (hero, các bước, 5 domain) + thẻ giới thiệu tính năng Chứng chỉ
/learn                 Lộ trình chính D1–D5 (như v1)
/exam                  Thi thử lộ trình chính (như v1; khóa mềm 80% bài D1–D5)
/cert                  Tính năng Chứng chỉ: chọn 1 trong 4 chứng chỉ
/cert/{id}             Lộ trình của chứng chỉ: thông tin đề, domain + trọng số, danh sách bài, nút Thi thử
/cert/{id}/exam        Luyện tập theo domain + thi thử 60 câu của chứng chỉ (khóa mềm 80%)
/learn/{group}/{id}    Bài học (dùng chung); breadcrumb + bài trước/sau theo lộ trình đang theo
/progress              Tiến độ: tab "Lộ trình chính" + một tab cho mỗi chứng chỉ
/glossary              Thuật ngữ (lọc theo nhóm nội dung)
```

- **Menu** (header và thanh dưới trên mobile, 6 mục): Trang chủ · Học · Thi thử · **Chứng chỉ** · Tiến độ · Thuật ngữ.
- **Lộ trình đang theo** (`activeCert`): `null` khi mở `/learn` hoặc `/exam` (lộ trình chính); id chứng chỉ khi mở `/cert/{id}`. Bài học dùng giá trị này để chọn breadcrumb và bài trước/sau; mục "Chứng chỉ" trên menu đưa thẳng tới chứng chỉ đang theo.
- **Đề thi:** `/exam` và `/cert/ccar-f/exam` cùng blueprint CCAR-F nên dùng chung lịch sử thi và trạng thái mở khóa (`certId = "ccar-f"`).

---

## 5. Lộ trình từng chứng chỉ

Bài **in đậm** là bài mới của v2; còn lại dùng lại từ v1.

### CCDV-F — Developer Foundations
| D | Domain | % | Bài |
|---|---|---|---|
| 1 | Applications & Integration | 20 | **dv-01 Messages API & SDK**, **dv-02 Streaming, lỗi & retry**, d4-03 Structured output, d5-04 Provenance & citations |
| 2 | Agents & Workflows | 17 | d1-01 Agentic loop, d1-02 Workflow vs agent, d1-03 Coordinator–subagent |
| 3 | Prompt & Context Engineering | 15 | d4-01 Tiêu chí rõ ràng, d4-02 Few-shot, d5-01 Hội thoại dài |
| 4 | Model Selection & Optimization | 12 | **dv-03 Chọn model, thinking & effort**, d5-02 Prompt caching, d4-05 Batches |
| 5 | Eval, Testing & Debugging | 10 | d5-05 Evals, d4-04 Validate & retry |
| 6 | Tools & MCP | 10 | d2-01 Tool như API, d2-04 MCP |
| 7 | Claude Code | 8 | d3-01 CLAUDE.md, d3-03 Hooks |
| 8 | Security & Safety | 8 | **dv-04 Bảo mật ứng dụng Claude**, d2-05 Tool security |

### CCDV-P — Developer Professional
| D | Domain | % | Bài |
|---|---|---|---|
| 1 | Production Integration, Reliability & Grounding | 20 | **dp-01 Grounding & RAG**, dv-02, d5-04 |
| 2 | Advanced Agent Architecture & Orchestration | 17 | d1-04 Fan-out song song, d1-07 Session state, d5-03 Escalation |
| 3 | Observability & Monitoring | 12 | d5-06 Observability & chi phí |
| 4 | Evaluation Engineering & QA | 12 | d5-05 Evals, d4-06 Review độc lập |
| 5 | Debugging & Incident Response | 10 | **dp-02 Debug & xử lý sự cố** |
| 6 | Agent Fleet Operations for Software Delivery | 10 | d3-05 CI/CD, d3-06 Subagents |
| 7 | Runtime Guardrails & Production Security | 11 | **dp-03 Guardrails nhiều lớp**, d1-05 Human-in-the-loop |
| 8 | Cost & Latency at Scale | 8 | **dp-04 Chi phí & độ trễ**, d5-02 |

### CCAR-F — Architect Foundations (giữ nguyên v1)
D1 Agentic Architecture 27% · D2 Tool Design & MCP 18% · D3 Claude Code 20% · D4 Prompt & Structured Output 20% · D5 Context & Reliability 15% — 30 bài + 5 lab.

### CCAR-P — Architect Professional
| D | Domain | % | Bài |
|---|---|---|---|
| 1 | Integration | 21 | **ap-01 Nền tảng triển khai & agent runtime**, d2-03 Phân phối tool, dp-01 |
| 2 | Solution Design & Architecture | 18 | **ap-02 Thiết kế giải pháp**, d1-02, d1-03 |
| 3 | Models, Prompting & Context Engineering | 13 | dv-03, d4-01, d5-01 |
| 4 | Evaluation, Testing & Optimization | 17 | d5-05, d4-06, dp-04 |
| 5 | Governance, Safety & Risk | 16 | **ap-03 Governance & rủi ro**, dp-03, d1-06 Kiểm soát bằng code |
| 6 | Stakeholder Communication & Lifecycle | 7 | **ap-04 Vòng đời giải pháp** |
| 7 | Developer Productivity & Operational Enablement | 8 | d3-01, d3-02 Rules/commands/skills, d3-05 |

**Tổng v2:** 12 bài mới (dv ×4, dp ×4, ap ×4) × 2 ngôn ngữ, 6 câu hỏi/bài mới.

---

## 6. Kiểm tra chất lượng (validator)
- `content/certs.json` đúng schema; trọng số mỗi chứng chỉ = 100; không trùng bài trong một chứng chỉ; mọi bài trong lộ trình đã xuất bản.
- Mọi bài: đủ 9 phần (lab: 4 phần), quiz 4–6 câu tồn tại, quiz giống nhau giữa 2 ngôn ngữ.
- Mọi câu hỏi: `lessonRef` thuộc ít nhất một chứng chỉ; vị trí đáp án đúng phân bố đều (`npm run content:balance`).
- Mỗi chứng chỉ có ≥ 60 câu trong ngân hàng.
