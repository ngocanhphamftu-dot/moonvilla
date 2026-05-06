# Session State — Moon Villa C27 Tam Đảo

> **Mục đích:** File này capture toàn bộ trạng thái project, dùng để khôi phục context sau khi `/compact` hoặc `/clear`. Claude đọc file này là có thể tiếp tục làm việc không cần re-brief.
>
> **Cập nhật lần cuối:** 2026-04-14 (thêm Chat AI widget)

---

## 🏡 Project Identity

- **Tên:** Moon Villa C27 Tam Đảo (Moon Villa C27 Tam Dao Golf & Resort)
- **Mô tả:** Website giới thiệu và nhận đặt chỗ biệt thự nghỉ dưỡng 5* tại sân Golf Tam Đảo, Vĩnh Phúc
- **Ngôn ngữ:** 100% Tiếng Việt (không i18n)
- **User role:** Chủ villa (non-technical), cần tool dễ dùng
- **Working directory:** `/Users/macbook/Downloads/9. Vibe Code/website-test/`

---

## 🔴 Critical Facts (không thể tái tạo nếu mất)

### Villa thật
- **Quy mô:** 1.300m², 8 phòng ngủ, sức chứa 20–60 khách, **chỉ cho thuê nguyên căn**
- **Đối tượng:** đoàn công ty (team building), gia đình lớn, tiệc sự kiện
- **Giá (updated 2026-04-14):**
  - Ngày thường (T2–T5): **14.000.000đ / đêm**
  - Cuối tuần (T6 & CN): **17.000.000đ / đêm**
  - Đêm Thứ 7 (cao điểm): **21.000.000đ / đêm**
  - Lễ, Tết: **22.000.000đ / đêm**
- **Đoàn tiêu chuẩn:** 18 người lớn + 6 trẻ em (dưới 10 tuổi) HOẶC 20 người lớn
- **Phụ thu vượt tiêu chuẩn:** 300k/người lớn · 200k/trẻ em · 200k/khách không lưu trú
- **Check-in sớm / Check-out muộn:** 1tr/giờ (tùy lịch trống, thông báo trước với chủ nhà/quản gia)
- **Dịch vụ quản gia:** Nướng BBQ 200k/người · Rửa bát 15k/khách/bữa · Than 20k/kg · Đá 20k/túi · Lửa trại 1tr/lần
- **Check-in:** 14:00 · **Check-out:** 12:00

### Liên hệ
- **Hotline:** `0962 090 938`
- **Zalo:** `https://zalo.me/0962090938`
- **Địa chỉ:** Khu biệt thự C27, Sân Golf Tam Đảo, Vĩnh Phúc

### Google Maps
- **Tọa độ GPS:** `21.4067814, 105.6301848`
- **Place ID:** `0x3134e7c634b09ad5:0x2f8b1c4915c19ff4`
- **Short link:** `https://maps.app.goo.gl/9J6GS2dhktVQSRMP9`
- **Embed URL (pb format):** `https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3721.0!2d105.6276099!3d21.4067814!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3134e7c634b09ad5%3A0x2f8b1c4915c19ff4!2sMoon%20Villa%20C27%20Tam%20Dao%20Golf%20%26%20Resort!5e0!3m2!1svi!2s!4v1713100000000!5m2!1svi!2s`

### Social proof
- **Google rating:** **4.7★ / 90 reviews** (user-confirmed screenshot)
- **Press mention:** YouTuber **NhaF** review biệt thự 45 tỷ

### Tiện ích THẬT của villa
- ✅ Bể bơi vô cực 120m² + thác nước tự nhiên
- ✅ Karaoke VIP 50m², dàn JBL 24/7, cách âm
- ✅ BBQ sân vườn cạnh bể bơi
- ✅ Billiards & pool tables
- ✅ Sauna
- ✅ Sân vườn 800m²
- ✅ 8 phòng ngủ nội thất 5*
- ✅ **Pickleball (đối diện villa)**: cụm 2 sân của Sân Golf Tam Đảo, có mái che + đèn. Moon Villa có suất thuê ưu đãi, hỗ trợ book giùm. **🎁 Khách review FB/Google → tặng combo 3h thuê sân miễn phí** (cập nhật 2026-04-14). Lưu ý: sân KHÔNG nằm trong khuôn viên villa, nằm đối diện thuộc quản lý sân golf.

### Ảnh thật — host trên Ladi CDN
- **Base URL:** `https://w.ladicdn.com/s{SIZE}/5c21992d948dda3a290dabdf/{filename}.jpg`
- **Sizes thường dùng:** `s1400x1050` (hero), `s800x600` (features/gallery), `s1250x1350` (lightbox), `s450x450` (thumbnails)
- **Key files** (cho hero carousel 4 ảnh):
  1. `phong-khach-tam-dao-villa-111-1-20240610110524-rmuzx.jpg` — bể bơi + pergola dining
  2. `517ac71a-06d4-40bf-8292-71b179884549-20240610143353-zancr.jpg` — flycam night aerial
  3. `img_5621-20240614064626-f-xlf.jpg` — phòng khách hiện đại
  4. `img_5526-20240614064810-c1t9w.jpg` — phòng ngủ minimalist

### YouTube videos (đã verify embed)
- **Video 1 — Bể bơi Moon Villa C27:** ID `mf48uGDhUDI` (video channel chính thức)
- **Video 2 — NhaF review biệt thự 45 tỷ:** ID `hPu5izpGzRI`

---

## 🏗 Architecture (đã chốt)

- **Tech stack:** Static HTML/CSS/JS thuần, **không framework**, không build step cho main site
- **CMS:** Google Sheets (Hướng 1) — user edit Sheet → site fetch CSV via JS khi load
  - `SHEETS_CONFIG` object đầu `script.js`, **8 URLs**: bookedDates, prices, contact, gallery, hero, videos, blog, **faq**
  - **Hiện TẤT CẢ trống** → site đang chạy **fallback mode** với hardcoded data
- **Blog system:** Separate — Node.js build script `build-blog.js` dùng `marked` để render static HTML từ Google Sheets tab `Blog`
- **Chat AI:** Cloudflare Worker (`worker/chat.js`) gọi **Google Gemini 2.0 Flash API (FREE tier)**, fetch FAQ từ Google Sheet tab `FAQ` (cache 10 phút). Frontend widget trong `chat.js` + CSS trong `styles.css`. Demo mode khi Worker URL trống. Env var: `GEMINI_API_KEY` (lấy miễn phí tại aistudio.google.com/apikey).
- **Dev server:** `python3 -m http.server 8765` trong project dir (YouTube embed cần HTTP, không chạy được qua `file://`)

---

## 🎨 Design System: "Lakeside Mist"

Palette sáng, gần gũi thiên nhiên Tam Đảo, inspired by superpower.com editorial style + Aman/Topas reference research.

### Colors (CSS variables trong styles.css `:root`)

```css
--green-dark: #3F5A4E;      /* pine/lake green — primary */
--green-darker: #2B3F35;    /* deep forest shadow */
--green-mid: #6E8A72;       /* young pine */
--green-mist: #D4DECB;      /* morning mist */
--green-breath: #E8EDDF;    /* nature whisper */
--gold: #A88A60;            /* muted honey wood (secondary accent) */
--gold-soft: #C9B48A;       /* sand/wood */
--gold-dark: #7A5F3A;       /* deep wood */
--cream: #F5F2EC;           /* bone — main background */
--cream-light: #FAF8F1;     /* paper */
--cream-card: #FFFFFF;
--text: #1C1C1A;            /* editorial near-black */
--text-soft: #3D443B;
--text-muted: #A89B86;      /* warm stone, NOT greenish */
```

### Typography
- **Serif:** **Fraunces** (variable font, `opsz` + `SOFT` axis) — cho display/headline
- **Sans:** **Inter** — cho body
- Display + hero title dùng `font-variation-settings: "opsz" 144, "SOFT" 50`
- Tight letter-spacing (`-0.025em` ở hero) cho editorial feel

### Effects
- **Grain texture** — SVG `feTurbulence fractalNoise` baked vào body background (opacity 0.09, tint green-ish qua feColorMatrix). Fixed attachment.
- **Mist radial gradients** — 2–3 layer trên `.section--cream` và `.section--cream-light` (sage + whisper + center vignette)
- **Pine-tinted shadows** — `rgba(63, 90, 78, ...)` thay vì neutral gray
- **Gradients** — `--grad-forest`, `--grad-mist`, `--grad-gold` cho nav, price card featured, footer
- **Frosted glass nav** — `backdrop-filter: blur(14px)` với rgba(46,68,48,0.72)

---

## 📁 File Structure

```
/Users/macbook/Downloads/9. Vibe Code/website-test/
├── CLAUDE.md                    (slim overview + TOC)
├── MOONVILLA_ADMIN.md           (admin guide tiếng Việt cho user — có section Chat AI)
├── index.html                   (main site ~920 dòng — thêm chat widget DOM)
├── styles.css                   (~2400 dòng — thêm section Chat Widget + ask button)
├── script.js                    (~740 dòng — SHEETS_CONFIG có thêm faq)
├── chat.js                      (~220 dòng — Chat widget frontend: open/close, fetch Worker, history sessionStorage)
├── build-blog.js                (~360 dòng — blog static generator)
├── package.json                 ({ "type": "module", "dependencies": { "marked": "^14" } })
├── node_modules/                (marked installed)
├── sitemap.xml                  (auto-generated by build-blog.js)
├── robots.txt                   (Allow all + sitemap reference)
├── worker/                      (Cloudflare Worker — Chat AI backend)
│   ├── chat.js                  (~290 dòng — endpoint /chat, Claude API, rate limit, CORS)
│   ├── villa-data.js            (VILLA_FACTS + SEED_FAQ fallback — 12 câu hỏi mặc định)
│   ├── wrangler.toml            (config + env vars, FAQ_SHEET_CSV_URL + ALLOWED_ORIGINS)
│   └── package.json             (wrangler dev dependency)
├── blog/
│   ├── _template.html           (post template với SEO placeholders)
│   ├── _listing-template.html   (listing template)
│   ├── blog.css                 (article typography + grid)
│   ├── index.html               (GENERATED listing)
│   ├── 5-ly-do-team-building-tam-dao.html     (GENERATED sample post)
│   └── tour-be-boi-vo-cuc-moon-villa.html     (GENERATED sample post)
├── .claude/
│   ├── settings.local.json      (Claude Code settings, don't touch)
│   ├── rules/                   (9 modular rule files, auto-loaded)
│   │   ├── mandatory-rules.md
│   │   ├── villa-facts.md
│   │   ├── design-direction.md
│   │   ├── site-structure.md
│   │   ├── booking-flow.md
│   │   ├── scope-exclusions.md
│   │   ├── tech-stack.md
│   │   ├── required-assets.md
│   │   └── workflow.md
│   ├── agents/
│   │   └── researcher.md        (research subagent, Sonnet 4.6)
│   └── session-state.md         (FILE NÀY — source of truth cho session state)
├── superpower.com__ref%3Dgodly.jpeg  (design reference đầu tiên, đã outdated)
└── screenshots/                 (iteration history, không deploy)
```

### Memory files (user-level, persist across sessions)
```
~/.claude/projects/-Users-macbook-Downloads-9--Vibe-Code-website-test/memory/
├── MEMORY.md                         (index)
├── feedback_preview_browser.md       (dùng Microsoft Edge không Chrome)
└── project_local_dev_server.md       (YouTube embed cần HTTP server port 8765)
```

---

## ✅ Features đã build xong (checklist)

### Main site (index.html)
- [x] **Nav** — logo Moon Villa C27, menu (Giới thiệu/Tiện ích/Lịch trống/Bảng giá/Blog/Liên hệ), hotline, frosted glass blur
- [x] **Hero carousel** — 4 ảnh villa thật auto-advance 6s, arrows, dots, keyboard nav, pause on hover
- [x] **Trust strip** (dưới hero) — 4 items: 4.7★ Google · 200+ đoàn · Resort 5* · YouTube Featured. Mobile horizontal scroll.
- [x] **Giới thiệu** — eyebrow + serif title + divider + lead + big feature card + 6 stat cards + callout pine border
- [x] **8 Tiện ích** (2×4 grid) — mỗi card click → **lightbox modal** với 4–6 ảnh category-specific. Keys: pool, bedroom, bbq, karaoke, mountain, architecture, teambuilding, events
- [x] **Testimonial** — 3 cards với serif quote, 5 sao vàng (MOCK data, cần thay bằng real testimonial)
- [x] **Gallery "Khoảnh khắc"** — 6 ảnh 3 cột
- [x] **Video section** 2-col — YouTube `mf48uGDhUDI` + `hPu5izpGzRI`, `toEmbedUrl` parser hỗ trợ YouTube/TikTok
- [x] **Calendar** — navigable prev/next, urgency badges (cuối tuần còn X ngày, Y booking/tháng), fallback booked dates
- [x] **3-tier Pricing** — Ngày thường / Cuối tuần (featured, grad-forest gradient) / Lễ Tết
- [x] **Liên hệ** — form với **Zalo deeplink prefill** (thay alert() placeholder), info sidebar
- [x] **Map section** — iframe Google với pb URL + **Google Review card 2 cột** (4.7★ serif 64px, 5 sao vàng, 2 badges, 2 buttons — "Xem chỉ đường đến villa" gold primary, "Xem đánh giá" outline dark)
- [x] **Footer** — logo + divider + tag + footer__links row + copy, grad-forest gradient
- [x] **Floating** — Zalo + Calendar buttons bottom-right
- [x] **Sticky mobile booking bar** — frosted glass, hiện khi hero scroll out, ẩn floating để tránh duplication
- [x] **Scroll reveal** — `.reveal` class với IntersectionObserver, respects `prefers-reduced-motion`, capture mode override

### SEO (index.html `<head>`)
- [x] Meta title + description (giàu keyword tiếng Việt)
- [x] Meta keywords, author, robots
- [x] Canonical URL
- [x] Favicon SVG inline (M gold trên nền pine)
- [x] Open Graph full (type, title, description, url, image 1400×1050, locale vi_VN)
- [x] Twitter Card summary_large_image
- [x] **JSON-LD `LodgingBusiness`** với aggregate rating, amenities array, geo, starRating, priceRange
- [x] Preconnect fonts + Ladi CDN

### Blog system (blog/ directory)
- [x] **Static generator** `build-blog.js` — fetch Google Sheets CSV, parse markdown với `marked`, render HTML template, output blog/{slug}.html + blog/index.html + sitemap.xml
- [x] **Post template** với full SEO: meta, OG, Twitter, JSON-LD BlogPosting + BreadcrumbList
- [x] **Listing template** với grid cards
- [x] **blog.css** — article typography (H2/H3 Fraunces, body Inter 17px, prose styles)
- [x] **2 sample fallback posts** khi SHEETS_BLOG_URL trống
- [x] **FALLBACK_POSTS** hard-coded trong build-blog.js cho demo
- [x] **sitemap.xml** auto với main site + blog posts
- [x] **robots.txt** với Allow + sitemap reference
- [x] Main site nav + footer có link tới `blog/index.html`

### Dynamic content (Google Sheets CMS)
- [x] `SHEETS_CONFIG` block đầu script.js với 8 URLs trống (có thêm `faq`)
- [x] CSV parser + `fetchCSV` + `rowsToObjects` utilities
- [x] `loadBookedDates`, `loadContact`, `loadPrices`, `loadGallery`, `loadVideos` — tất cả async, fallback graceful
- [x] `data-content` attributes: hotline, hotline-tel, zalo-link, address, price-ngay_thuong, price-cuoi_tuan, price-le_tet, google-rating, google-reviews

### Chat AI widget (Moon Villa Assistant)
- [x] **Floating button** thứ 3 với badge "AI" + animated pulse ring, màu `--green-dark`, ẩn 2 nút kia khi mở
- [x] **Panel chat** 380×560 desktop / full-screen mobile, frosted gradient header với gold avatar "M"
- [x] **Welcome intro** + 6 quick-reply chips (Giá cuối tuần?, Có bể bơi?, Check-in mấy giờ?, Sức chứa?, Team building?, Đường đi từ HN?)
- [x] **Messages UI** — user (gold align right) vs bot (cream align left), linkify phone + URL trong bot replies
- [x] **Typing indicator** 3 dots animation
- [x] **sessionStorage history** — lưu 6 turns, xoá khi đóng tab
- [x] **ESC to close**, aria-labels, respects `prefers-reduced-motion`
- [x] **Demo mode** khi `CHAT_CONFIG.workerUrl` trống → trả về câu "liên hệ hotline"
- [x] **Cloudflare Worker** (`worker/chat.js`) — endpoint `/chat` + `/health`, CORS whitelist, rate limit 10/IP/phút, cache FAQ 10 phút. **Provider: Google Gemini (FREE)** — convert messages format (assistant → model), safetySettings BLOCK_ONLY_HIGH
- [x] **System prompt tiếng Việt** với VILLA_FACTS + FAQ rows + guardrails (không bịa giá, redirect payment về hotline)
- [x] **SEED_FAQ** 12 câu mặc định trong `worker/villa-data.js` khi Sheet chưa setup
- [x] **Debug param** `?chat=open` để auto-open widget cho screenshot testing
- [x] **MOONVILLA_ADMIN.md** — section "Trợ lý AI" hướng dẫn user đăng ký Anthropic + Cloudflare + deploy Worker + edit Q&A qua Sheet

---

## 🧠 Preferences & Lessons Learned

1. **Browser preview:** Dùng **Microsoft Edge**, KHÔNG Chrome — đã save `~/.claude/.../memory/feedback_preview_browser.md`. Chỉ dùng headless Chrome cho screenshot automation (`--headless=new`).

2. **YouTube embed Error 153:** YouTube iframe verify parent origin. `file://` không hợp lệ → Error 153. **PHẢI chạy HTTP server** (`python3 -m http.server 8765`) rồi mở `http://localhost:8765/index.html`. Đã save `~/.claude/.../memory/project_local_dev_server.md`.

3. **Google Maps embed:** URL format `?q=LAT,LNG&output=embed` của `www.google.com` đã deprecate → "Không tải được thông tin về địa điểm". Phải dùng **pb format** (Share → Embed) với place_id.

4. **Font Fraunces:** Dùng variable font với `font-variation-settings: "opsz" 144, "SOFT" 50` cho headline, `"opsz" 48 "SOFT" 50` cho H3. Weight 500 đủ đậm.

5. **Grain texture:** SVG data URI trong body `background-image`, fixed attachment, opacity 0.09. Green-tinted qua `feColorMatrix`.

---

## ⏳ Pending / TODO

1. **🚀 Deploy** — User có server riêng nhưng **CHƯA trả lời**:
   - Server loại gì? (VPS / shared hosting / cloud provider)
   - OS? (Ubuntu / CentOS / Windows)
   - Domain đã có chưa?

2. **🤖 Chat AI — User actions còn lại** (toàn bộ FREE, không cần card):
   - [ ] Lấy Gemini API key tại [aistudio.google.com/apikey](https://aistudio.google.com/apikey) (dạng `AIzaSy...`)
   - [ ] Đăng ký [dash.cloudflare.com](https://dash.cloudflare.com) (free)
   - [ ] Chạy `cd worker && npm install && npx wrangler login && npx wrangler secret put GEMINI_API_KEY && npx wrangler deploy`
   - [ ] Copy Worker URL paste vào `CHAT_CONFIG.workerUrl` trong `chat.js`
   - [ ] (Optional) Tạo tab `FAQ` trong Google Sheet, publish CSV, paste URL vào `worker/wrangler.toml` → redeploy
   - [ ] Cung cấp bộ Q&A thật (~20-60 câu) cho chủ villa để upload Sheet

3. **📅 Booking.com iCal sync** (task riêng, plan sau):
   - User cần bật iCal export trong Booking Extranet → Rates & Availability → Sync calendars
   - Tạo Worker mới `booking-ical-sync` fetch .ics URL mỗi 30 phút → parse → endpoint `/booked-dates`
   - Calendar frontend đọc từ endpoint mới thay vì JSON hardcode

4. **📊 Google Sheets setup** — `SHEETS_CONFIG` vẫn trống. Cần:
   - Tạo Google Sheet với 8 tabs (LichTrong, BangGia, LienHe, Gallery, HeroBanner, Video, Testimonial, Blog, FAQ)
   - Publish từng tab as CSV
   - Paste URLs vào `SHEETS_CONFIG` object

3. **📝 Testimonials** — Hiện là **MOCK data** (3 quotes tự viết với tên/công ty giả):
   - Chị Thu Hương, HR Director, Công ty ABC Technology (không tồn tại)
   - Anh Minh Đức, Gia đình 30 người (generic)
   - Anh Quang Vinh, CEO Startup XYZ Solutions (không tồn tại)
   - **Cần thay** bằng testimonial thật từ khách + logo công ty thật

4. **📰 Blog content** — 2 sample posts (Team building 5 lý do + Tour bể bơi) là **FALLBACK hardcoded** trong build-blog.js. User cần tạo tab Blog trong Sheet và viết bài thật.

5. **🖼 Ảnh villa** — Đang load từ **Ladi CDN của moonvillatamdao.com** (phụ thuộc external). Nếu site đó down → ảnh mất. Khuyến nghị tải về host local hoặc Cloudinary.

6. **📧 Sitemap submission** — Chưa submit tới Google Search Console.

---

## 🔧 Dev workflow

### Start HTTP server (nếu chưa chạy)
```bash
cd "/Users/macbook/Downloads/9. Vibe Code/website-test"
python3 -m http.server 8765 &
```

### Open site trong Edge
```bash
open -a "Microsoft Edge" "http://localhost:8765/index.html"
```

### Rebuild blog
```bash
cd "/Users/macbook/Downloads/9. Vibe Code/website-test"
node build-blog.js
# → Output: blog/*.html + sitemap.xml
```

### Screenshot automation (for verification)
```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  --headless=new --disable-gpu --hide-scrollbars --no-sandbox \
  --window-size=1440,12000 \
  --screenshot="screenshots/test.png" \
  --virtual-time-budget=20000 \
  "http://127.0.0.1:8765/index.html?capture=1"
```

---

## ✅ Verification questions (test sau compact/clear)

Nếu context có vẻ bị mất, hỏi Claude 5 câu sau để verify:

1. **Hotline villa?** → Phải trả lời `0962 090 938`
2. **Tech stack?** → Static HTML/CSS/JS + Google Sheets CMS + Node build-blog.js
3. **Lệnh preview site?** → `python3 -m http.server 8765` trong project dir + mở Edge `http://localhost:8765/`
4. **Tên palette màu?** → "Lakeside Mist" (pine `#3F5A4E` + honey `#A88A60` + bone `#F5F2EC` + Fraunces + Inter)
5. **Còn TODO gì?** → Deploy server, setup Google Sheets thật, thay testimonial mock, viết blog content thật, tải ảnh về local

Nếu trả lời sai bất kỳ câu nào → bảo Claude đọc lại file này (`.claude/session-state.md`) + `.claude/rules/*.md` + `MOONVILLA_ADMIN.md`.

---

**Cập nhật file này bằng cách nào:**
Sau mỗi thay đổi lớn (feature mới, palette đổi, deploy config mới), edit file này để giữ nguồn truth mới nhất. Đây là "living document".
