# Moon Villa C27 Tam Đảo

Website giới thiệu và nhận đặt chỗ villa nghỉ dưỡng **Moon Villa C27** tại Tam Đảo, Vĩnh Phúc.

Ngôn ngữ: **Tiếng Việt** (không cần i18n).

## 🔴 IMPORTANT — Đọc file này trước khi làm bất cứ việc gì

**[.claude/session-state.md](.claude/session-state.md)** — Source of truth cho trạng thái hiện tại của project: facts villa (hotline, địa chỉ, tọa độ, rating), architecture đã chốt, design system Lakeside Mist, features đã build, files đã tạo, preferences, và TODO còn lại. File này được cập nhật sau mỗi thay đổi lớn — luôn tin file này hơn là ghi nhớ cũ.

## Rules

Toàn bộ quy tắc và hướng dẫn đã được tổ chức thành các file modular trong [.claude/rules/](.claude/rules/). Mỗi file có 1 chủ đề rõ ràng:

- [mandatory-rules.md](.claude/rules/mandatory-rules.md) — 3 quy tắc bắt buộc (MUST)
- [villa-facts.md](.claude/rules/villa-facts.md) — Thông tin thực tế về villa + dịch vụ kèm
- [design-direction.md](.claude/rules/design-direction.md) — Nguyên tắc + design tokens
- [site-structure.md](.claude/rules/site-structure.md) — Cấu trúc 11 section + floating CTA
- [booking-flow.md](.claude/rules/booking-flow.md) — Booking V1 flow
- [scope-exclusions.md](.claude/rules/scope-exclusions.md) — Những gì KHÔNG làm
- [tech-stack.md](.claude/rules/tech-stack.md) — Tech stack
- [required-assets.md](.claude/rules/required-assets.md) — Assets cần xin user
- [workflow.md](.claude/rules/workflow.md) — Workflow khi làm việc

Claude Code sẽ auto-load tất cả files trong `.claude/rules/` cùng với `CLAUDE.md` tại session start.
