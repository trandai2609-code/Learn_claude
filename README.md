# ClaudeCert Prep

App học và thi thử chứng chỉ *Claude Certified Architect – Foundations*, song ngữ Việt – Anh, nội dung chuẩn senior developer. Dùng được trên máy tính, iPhone và Android (PWA – cài lên màn hình chính, học offline các bài đã mở).

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start   # bản production (bật offline/PWA)
```

## Nội dung

| Phần | Số lượng |
|---|---|
| Bài học senior (9 phần, có trade-off, failure modes, code production) | 30 bài · 5 domain |
| Design Review Lab (mỗi domain 1 lab) | 5 lab |
| Câu hỏi tình huống song ngữ (giải thích cho mọi phương án) | 150 câu |
| Thuật ngữ EN ↔ VN | 39 thuật ngữ |

Luồng học: **Học** (bài + quiz) → **Lab** cuối domain → **Thi thử** (mở khóa khi học ≥ 80%; chế độ luyện tập theo domain có sẵn) → **Kết quả** gợi ý bài cần ôn.

## Kiểm tra trước khi phát hành

```bash
npm run validate:content && npm run typecheck && npm run lint && npm test && npm run build
```

Tài liệu thiết kế: [docs/](docs/README.md). Hướng dẫn viết nội dung: [CLAUDE.md](CLAUDE.md).

> Tài liệu ôn tập không chính thức, không liên kết với Anthropic.
