# Quy tắc bắt buộc (MUST)

1. **Mobile-friendly bắt buộc** — mọi layout, component, ảnh, typography phải responsive đẹp trên mobile trước, desktop sau. Test mọi thay đổi ở viewport 375px, 768px, 1280px trước khi báo xong.
2. **Screenshot & so sánh với design gốc sau mỗi thay đổi lớn** — sau khi build xong một section hoặc sửa layout đáng kể, phải chụp màn hình trang đang chạy (dev server) và so sánh trực tiếp với `superpower.com__ref%3Dgodly.jpeg` để kiểm tra độ bám sát design reference (tỉ lệ whitespace, cỡ chữ, cấu trúc grid, tone màu). Nếu lệch, tự sửa trước khi báo user.
3. **Mọi section phải có scroll animation** — dùng scroll-triggered animation (fade-in, slide-up, hoặc reveal) khi section xuất hiện trong viewport. Animation phải **tinh tế, mượt, không gây chóng mặt** — ưu tiên fade + translate nhẹ (~20–40px), duration 400–700ms, easing tự nhiên. Mỗi section chỉ animate **một lần** khi lần đầu vào viewport, không lặp lại. Tôn trọng `prefers-reduced-motion`.
