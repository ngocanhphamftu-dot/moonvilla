# Hướng dẫn quản lý Moon Villa C27 qua Google Sheets

> ⚠️ **Lưu ý khi test local**: YouTube/TikTok embed **KHÔNG chạy được khi mở file bằng cách double-click** (protocol `file://`). YouTube sẽ báo **Error 153 — Video player configuration error** vì không verify được origin. Cần chạy local HTTP server:
> ```bash
> cd /path/to/website-test
> python3 -m http.server 8765
> ```
> Rồi mở `http://localhost:8765/index.html` trong trình duyệt. Khi deploy lên server thật (nginx/apache/Vercel/Netlify) thì tự động là HTTP/HTTPS nên không gặp lỗi này.



Tài liệu này hướng dẫn bạn (chủ villa) cách cập nhật **lịch trống**, **bảng giá**, **thông tin liên hệ** và **ảnh** cho website mà **không cần biết code**.

Sau khi setup xong (1 lần duy nhất, ~15 phút), bạn chỉ cần mở Google Sheets trên điện thoại / máy tính, sửa ô là website tự cập nhật trong vài phút.

---

## Bước 1 — Tạo Google Sheet mới

1. Vào https://sheets.google.com → bấm **+ Trống** để tạo sheet mới
2. Đặt tên file: **"Moon Villa C27 — Quản lý"**
3. Tạo các tab (sheet con) bằng cách bấm dấu `+` ở góc trái dưới. Tổng cộng cần **5 tabs** với tên chính xác như sau:

| Tên tab       | Mục đích                            |
|---------------|-------------------------------------|
| `LichTrong`   | Ngày villa đã có khách đặt          |
| `BangGia`     | Giá thuê theo loại ngày             |
| `LienHe`      | Hotline, Zalo, địa chỉ, rating      |
| `Gallery`     | Ảnh phần "Khoảnh khắc"              |
| `HeroBanner`  | Ảnh banner đầu trang                |
| `Video`       | Video giới thiệu từ YouTube/TikTok  |
| `Testimonial` | Đánh giá khách (đoàn đã lưu trú)    |
| `Blog`        | Bài viết blog SEO                   |

⚠️ Tên tab phải **viết đúng chính xác** (không dấu, không khoảng trắng).

---

## Bước 2 — Điền dữ liệu cho từng tab

### Tab `LichTrong` (lịch đã book)

| ngay        | ghi_chu          |
|-------------|------------------|
| 2026-04-18  | Anh Hùng đặt     |
| 2026-04-19  | Anh Hùng đặt     |
| 2026-04-25  | Cty ABC team building |
| 2026-05-01  | Lễ 30/4          |

- **Cột A (`ngay`)**: ngày đã có khách, format **YYYY-MM-DD** (ví dụ `2026-04-18`)
- **Cột B (`ghi_chu`)**: ghi chú nội bộ, không hiển thị ra ngoài (tuỳ chọn)
- Mỗi ngày = 1 dòng. Khi khách đặt 3 ngày → thêm 3 dòng

### Tab `BangGia` (bảng giá)

| loai        | gia            |
|-------------|----------------|
| ngay_thuong | 8.000.000      |
| cuoi_tuan   | 12.000.000     |
| le_tet      | 18.000.000     |

- **Cột A (`loai`)**: phải là một trong 3 giá trị: `ngay_thuong`, `cuoi_tuan`, `le_tet`
- **Cột B (`gia`)**: số tiền, có thể viết "Liên hệ" cho lễ tết nếu chưa chốt giá

### Tab `LienHe` (thông tin liên hệ)

| khoa            | gia_tri                                           |
|-----------------|---------------------------------------------------|
| hotline         | 0962 090 938                                      |
| zalo            | 0962090938                                        |
| dia_chi         | Khu biệt thự C27, Sân golf Tam Đảo, Vĩnh Phúc     |
| email           | hello@moonvillatamdao.com                         |
| google_rating   | 4,7                                               |
| google_reviews  | 90                                                |

- **Cột A (`khoa`)**: tên trường, dùng đúng các giá trị: `hotline`, `zalo`, `dia_chi`, `email`, `google_rating`, `google_reviews`
- **Cột B (`gia_tri`)**: nội dung tương ứng
- **`google_rating`** = điểm đánh giá hiện tại trên Google Maps (ví dụ `4,7`)
- **`google_reviews`** = số lượng đánh giá (ví dụ `90`). Bạn nên update 2 số này mỗi tháng khi có review mới — vào Google Maps xem số hiện tại rồi sửa ô này.

### Tab `Gallery` (ảnh "Khoảnh khắc tại Moon Villa")

| stt | url                                   | mo_ta              |
|-----|---------------------------------------|--------------------|
| 1   | https://i.imgur.com/abc123.jpg        | Bể bơi vô cực      |
| 2   | https://i.imgur.com/def456.jpg        | Phòng ngủ master   |
| 3   | https://drive.google.com/uc?id=xyz... | Sân vườn BBQ       |

- **Cột A (`stt`)**: số thứ tự (chỉ để bạn dễ quản lý)
- **Cột B (`url`)**: link trực tiếp đến ảnh — xem **Bước 3** bên dưới
- **Cột C (`mo_ta`)**: mô tả ngắn dùng làm alt text (cho SEO + accessibility)

### Tab `HeroBanner` (ảnh banner đầu trang — tuỳ chọn)

Cấu trúc giống tab `Gallery`. Mỗi dòng = 1 ảnh trong carousel hero. Khuyến nghị 4 ảnh đẹp nhất.

### Tab `Video` (video YouTube / TikTok)

| stt | url                                                  | tieu_de                              | mo_ta                                                |
|-----|------------------------------------------------------|--------------------------------------|------------------------------------------------------|
| 1   | https://www.youtube.com/watch?v=mf48uGDhUDI         | Tour tổng thể Moon Villa C27         | Khám phá kiến trúc, bể bơi, karaoke tại villa        |
| 2   | https://www.tiktok.com/@username/video/123456789    | Review từ khách lưu trú              | Góc nhìn thực tế của khách về dịch vụ villa          |

- **Cột A (`stt`)**: số thứ tự
- **Cột B (`url`)**: link gốc từ YouTube hoặc TikTok — **paste nguyên link là được**, site sẽ tự chuyển thành embed
  - Hỗ trợ: `youtube.com/watch?v=...`, `youtu.be/...`, `youtube.com/shorts/...`
  - Hỗ trợ: `tiktok.com/@username/video/...`
- **Cột C (`tieu_de`)**: tiêu đề hiển thị dưới video
- **Cột D (`mo_ta`)**: mô tả ngắn (tuỳ chọn)

Mỗi dòng = 1 video. Có thể thêm nhiều video tuỳ ý — grid sẽ tự render.

**Lưu ý TikTok:** một số video TikTok có thể bị chặn embed do cài đặt quyền riêng tư. Nếu video không hiện, kiểm tra video đó có public không, và trên TikTok chọn "Cho phép nhúng".

### Tab `Blog` (bài viết SEO — QUAN TRỌNG cho Google ranking)

| slug                          | tieu_de                                    | ngay       | tac_gia        | anh_bia        | tom_tat             | tu_khoa                      | noi_dung             | trang_thai |
|-------------------------------|--------------------------------------------|------------|----------------|----------------|---------------------|------------------------------|----------------------|------------|
| 5-ly-do-team-building-tam-dao | 5 lý do chọn Moon Villa cho team building  | 2026-04-14 | Moon Villa C27 | https://...jpg | Với bể bơi vô cực…  | team building tam đảo, villa | (markdown bên dưới)  | published  |
| tour-be-boi-vo-cuc             | Tour 360° bể bơi vô cực Moon Villa         | 2026-04-13 | Moon Villa C27 | https://...jpg | Khám phá bể bơi…    | bể bơi tam đảo, pool party   | (markdown bên dưới)  | draft      |

**Chi tiết từng cột:**

- **`slug`**: URL-friendly key, **unique**, chỉ chứa chữ thường, số, và gạch ngang. Đây sẽ là filename HTML và URL của bài (`/blog/slug.html`). Ví dụ: `5-ly-do-chon-tam-dao`.
- **`tieu_de`**: Tiêu đề hiển thị (H1 tag + meta title). Nên **50–65 ký tự** cho SEO Google.
- **`ngay`**: Ngày đăng, format `YYYY-MM-DD`.
- **`tac_gia`**: Tên tác giả. Mặc định `Moon Villa C27`.
- **`anh_bia`**: URL ảnh thumbnail. Dùng làm `og:image` khi share lên Facebook/Zalo. Khuyến nghị 1400×1050.
- **`tom_tat`**: 1–2 câu tóm tắt (150–160 ký tự). Dùng làm meta description.
- **`tu_khoa`**: Comma-separated keywords. Ví dụ: `villa tam đảo, team building tam đảo, đoàn công ty`.
- **`noi_dung`**: **Toàn bộ bài viết, format markdown**. Có thể viết trực tiếp trong Sheet hoặc soạn ở ChatGPT/Notion/Google Docs rồi paste vào.
- **`trang_thai`**: `published` hoặc `draft`. Chỉ bài `published` mới render ra HTML.

**Cheatsheet markdown cơ bản:**

```markdown
## Tiêu đề section lớn (H2)
### Tiêu đề nhỏ hơn (H3)

Đây là đoạn văn bình thường.

**Chữ đậm** và *chữ nghiêng*.

- Gạch đầu dòng
- Gạch đầu dòng tiếp theo

1. Danh sách có số
2. Item tiếp theo

[Link về trang chủ](https://moonvillac27tamdao.com)

![Mô tả ảnh](https://url-to-image.jpg)

> Đây là blockquote (câu nói nổi bật)

---
```

**Workflow đăng bài mới (5 phút):**

1. Mở Google Sheet, sang tab `Blog`
2. Thêm 1 dòng mới với đầy đủ 9 cột ở trên
3. Paste markdown vào cột `noi_dung`
4. Set `trang_thai = published`
5. Save Sheet (Google tự lưu)
6. Trên máy tính: mở terminal trong project folder, chạy:
   ```
   npm run build
   ```
   (lần đầu cần `npm install` 1 lần duy nhất)
7. Script tự động tạo file `blog/[slug].html` và cập nhật `sitemap.xml`
8. Upload thư mục `blog/` + `sitemap.xml` lên server qua FTP/scp/FileZilla
9. Google sẽ crawl sau 1–14 ngày → bài xuất hiện trên search

**Ý tưởng nội dung khởi đầu (gợi ý 10 bài):**

1. 5 lý do chọn Moon Villa C27 cho team building 50 người tại Tam Đảo
2. Tour 360° bể bơi vô cực 120m² và thác nước tại Moon Villa
3. Lịch trình 2 ngày 1 đêm hoàn hảo: Tam Đảo cho đoàn công ty
4. Tour 8 phòng ngủ Moon Villa C27 — Nội thất 5* sang trọng
5. BBQ sân vườn tại Tam Đảo: Gợi ý menu cho đoàn 30–60 người
6. Chi phí thuê villa Tam Đảo 2026 — So sánh các phân khúc giá
7. Từ Hà Nội đến Moon Villa Tam Đảo: Hướng dẫn đường đi chi tiết
8. 10 dịch vụ kèm theo giúp team building ở Tam Đảo vui hơn
9. Review Moon Villa C27 qua góc nhìn YouTuber NhaF
10. Gia đình 30 người có thể làm gì trong kỳ nghỉ 2 đêm ở Moon Villa?

**Gợi ý writing workflow tối ưu:**

1. Dùng ChatGPT hoặc Gemini: paste prompt *"Viết bài blog SEO tiếng Việt về [chủ đề], target từ khóa [keywords], tone thân thiện chuyên nghiệp, format markdown với H2/H3, 600–1000 từ, có CTA cuối bài"*
2. Edit lại cho đúng giọng điệu villa
3. Thêm 2–3 ảnh thật (link từ CDN)
4. Paste vào cột `noi_dung` trong Sheet
5. Build + deploy

---

## Bước 3 — Upload ảnh và lấy link

Google Sheets không lưu được ảnh trực tiếp, bạn cần upload ảnh lên **dịch vụ host ảnh** rồi paste link vào sheet. Có 3 cách:

### Cách 1 — Imgur (đơn giản nhất, miễn phí, không cần đăng ký)

1. Vào https://imgur.com/upload
2. Kéo ảnh vào trang
3. Sau khi upload xong, **chuột phải vào ảnh → "Sao chép địa chỉ ảnh"** (URL kết thúc bằng `.jpg` hoặc `.png`)
4. Paste vào cột `url` trong Google Sheet

### Cách 2 — Cloudinary (chất lượng cao, tự resize)

1. Đăng ký tài khoản miễn phí tại https://cloudinary.com
2. Upload ảnh qua Media Library
3. Copy link "Image URL"
4. Paste vào sheet

### Cách 3 — Google Drive (nếu đã quen Google)

1. Upload ảnh lên Drive
2. Chuột phải ảnh → "Chia sẻ" → đặt thành "Bất kỳ ai có liên kết → Người xem"
3. Lấy link, ví dụ: `https://drive.google.com/file/d/ABC123/view`
4. Đổi thành format trực tiếp: `https://drive.google.com/uc?id=ABC123` (thay `ABC123` bằng ID trong link gốc)
5. Paste vào sheet

⚠️ **Lưu ý kích thước**: khuyến nghị ảnh **width 1600–1920px**, dung lượng dưới **500KB** mỗi ảnh để load nhanh.

---

## Bước 4 — Publish từng tab thành CSV

Đây là bước quan trọng để website đọc được dữ liệu.

**Lặp lại cho từng tab** (`LichTrong`, `BangGia`, `LienHe`, `Gallery`, `HeroBanner`):

1. Trên Google Sheets, vào menu **File → Share → Publish to web** (Tệp → Chia sẻ → Xuất bản lên web)
2. Chuyển sang tab **Link**
3. Ở dropdown đầu tiên, chọn đúng tab (ví dụ `LichTrong`) — KHÔNG để "Toàn bộ tài liệu"
4. Ở dropdown thứ hai, chọn **"Comma-separated values (.csv)"**
5. Bấm **Publish** → bấm **OK** khi có popup xác nhận
6. **Copy URL** hiện ra (URL dạng `https://docs.google.com/spreadsheets/d/e/2PACX-.../pub?output=csv&gid=...`)
7. Mở file `script.js`, tìm phần `SHEETS_CONFIG` ở đầu file, paste URL vào đúng chỗ:

```js
const SHEETS_CONFIG = {
  bookedDates: 'PASTE_URL_LichTrong_HERE',
  prices:      'PASTE_URL_BangGia_HERE',
  contact:     'PASTE_URL_LienHe_HERE',
  gallery:     'PASTE_URL_Gallery_HERE',
  hero:        'PASTE_URL_HeroBanner_HERE',
};
```

8. Lưu file, deploy lại website (hoặc reload nếu test local)

---

## Bước 5 — Cập nhật hàng ngày

Sau khi setup xong, bạn chỉ cần:

- **Khi có khách đặt mới**: mở tab `LichTrong` → thêm dòng mới với ngày đã book
- **Khi giá thay đổi**: mở tab `BangGia` → sửa ô giá
- **Khi đổi số hotline / Zalo**: mở tab `LienHe` → sửa ô tương ứng
- **Khi muốn thêm/đổi ảnh**: upload ảnh lên Imgur → paste link mới vào tab `Gallery`

**Website sẽ tự cập nhật trong vòng 5–15 phút** (Google cache CSV trong khoảng đó). Khách hàng vào sau thời gian đó sẽ thấy data mới.

---

## Câu hỏi thường gặp

**Q: Tôi quên publish 1 tab, có sao không?**
A: Không sao. Phần đó sẽ dùng data mặc định trong code. Site vẫn hoạt động bình thường.

**Q: Lỡ ghi sai format ngày, calendar có lỗi không?**
A: Ngày sai format sẽ bị bỏ qua, không hiển thị màu đỏ. Nhớ format chuẩn `YYYY-MM-DD`.

**Q: Tôi muốn chỉnh sửa giao diện (đổi màu, thêm section, sửa text trong "Giới thiệu", v.v.)?**
A: Liên hệ developer (hoặc Claude). Phần đó nằm trong code HTML/CSS, không quản lý qua Sheets.

**Q: Có thể chia sẻ Sheet với nhiều người cùng quản lý không?**
A: Có. Trong Google Sheets, bấm **Share** → thêm email người khác với quyền **Editor**. Họ sẽ thấy được sheet và sửa được. Lịch sử chỉnh sửa có sẵn (Google tự lưu).

**Q: Nếu Google Sheets bị xoá / mất link thì sao?**
A: Site sẽ tự động dùng data dự phòng đã hardcode trong `script.js`. Không bị crash. Chỉ cần tạo lại Sheet mới và update URL trong config.

**Q: Tôi có thể xem trước thay đổi không?**
A: Có. Sau khi sửa Sheet, đợi ~5 phút rồi mở lại website (nhớ Ctrl+Shift+R / Cmd+Shift+R để bỏ cache trình duyệt).

---

## Hỗ trợ

Nếu gặp vấn đề về Google Sheets hoặc cần thay đổi giao diện website, liên hệ developer / Claude với:
- File `script.js` (không cần share toàn bộ, chỉ cần phần `SHEETS_CONFIG`)
- Mô tả lỗi: ảnh chụp màn hình + bước thực hiện

---

# 🤖 Trợ lý AI Moon Villa (Chat Bot)

Website đã tích hợp **chatbot AI** trả lời khách tự động 24/7 bằng tiếng Việt. Khách hàng bấm nút tròn xanh ở góc phải dưới (có badge "AI") → chat với trợ lý, hỏi về giá, tiện ích, lịch trống, đường đi…

## Kiến trúc

- **Frontend** (có sẵn trong site): nút floating + widget chat → file [chat.js](chat.js) và phần CSS `/* CHAT WIDGET */` trong [styles.css](styles.css)
- **Backend**: một **Cloudflare Worker** nhẹ (free) tên `moon-villa-chat` → gọi **Google Gemini API** (miễn phí hoàn toàn) với bộ Q&A bạn cung cấp
- **Knowledge base**: lấy từ Google Sheet tab `FAQ` (hoặc dùng Q&A mặc định trong [worker/villa-data.js](worker/villa-data.js) khi chưa setup)

Luồng khi khách hỏi:

```
Khách gõ "Giá cuối tuần?"
    ↓
[chat.js] → POST /chat tới Cloudflare Worker
    ↓
[Worker] Đọc FAQ từ Google Sheet (cache 10 phút)
    ↓  → Gộp villa facts + FAQ vào system prompt
    ↓  → Gọi Gemini 2.0 Flash API (Google AI Studio)
    ↓
Gemini trả lời linh hoạt tiếng Việt → hiển thị trong widget
```

> 💰 **TẤT CẢ MIỄN PHÍ**: Gemini free tier (Google AI Studio) cho phép **1.500 request/ngày** và **1 triệu token/ngày** — gấp nhiều lần nhu cầu villa, không cần thẻ tín dụng, không có billing gì hết. Cloudflare Worker free tier cho 100.000 request/ngày.

## Bước 1 — Lấy Gemini API key miễn phí (chủ villa tự làm, ~3 phút)

1. Vào **[aistudio.google.com/apikey](https://aistudio.google.com/apikey)**
2. Đăng nhập bằng tài khoản Google (nếu chưa có thì tạo mới)
3. Chấp nhận terms of service của Google AI Studio
4. Bấm **"Create API key"** → chọn **"Create API key in new project"** (hoặc chọn project sẵn có)
5. Google sẽ tạo key dạng `AIzaSy...` (dài khoảng 39 ký tự) → bấm icon **copy**
6. **Lưu key vào nơi an toàn** — ví dụ Google Keep/Notes riêng. Không gửi qua Zalo/Facebook công khai. Không commit vào code.

> ℹ️ **Giới hạn free tier** (model `gemini-2.0-flash`):
> - **15 request/phút** (RPM)
> - **1.500 request/ngày** (RPD)
> - **1 triệu token/ngày** (TPD)
>
> Villa có ~300-800 chat/tháng → dư xa. Nếu một ngày nào đó đột biến vượt quota, chatbot sẽ tạm thời trả về "liên hệ hotline" và tự hoạt động lại vào 00:00 giờ Thái Bình Dương hôm sau.
>
> **Không cần thẻ tín dụng**. Google AI Studio hoàn toàn miễn phí cho mức sử dụng free tier, không có bill gì.

## Bước 2 — Đăng ký Cloudflare (free)

1. Vào **[dash.cloudflare.com](https://dash.cloudflare.com)** → **Sign up**
2. Xác nhận email
3. Không cần thêm domain hoặc card — Cloudflare Workers có gói **Free** với 100,000 request/ngày (thừa cho villa dùng)

## Bước 3 — Cài Wrangler CLI và deploy Worker

Bước này cần máy tính có **Node.js** (bản 18+). Nếu chưa có: tải từ [nodejs.org](https://nodejs.org/).

Mở Terminal (Mac) hoặc Command Prompt (Windows), gõ:

```bash
# Di chuyển vào folder worker của site
cd "/đường/dẫn/tới/website-test/worker"

# Cài wrangler (tool deploy của Cloudflare)
npm install

# Đăng nhập Cloudflare (mở browser tự động)
npx wrangler login

# Lưu Gemini API key thành secret (KHÔNG commit vào code)
npx wrangler secret put GEMINI_API_KEY
# → Paste key AIzaSy... khi được hỏi → Enter

# Deploy Worker lên Cloudflare (free)
npx wrangler deploy
```

Sau khi deploy xong, Cloudflare sẽ in ra URL dạng:
```
https://moon-villa-chat.{username}.workers.dev
```

**Copy URL này** — bạn sẽ cần ở Bước 4.

## Bước 4 — Kết nối Worker với website

Mở file [chat.js](chat.js) (trong thư mục gốc website, không phải `worker/chat.js`), tìm block này ở đầu file:

```js
const CHAT_CONFIG = {
  workerUrl: '',
  ...
};
```

Thay `workerUrl: ''` bằng URL vừa nhận được + `/chat` ở cuối:

```js
const CHAT_CONFIG = {
  workerUrl: 'https://moon-villa-chat.username.workers.dev/chat',
  ...
};
```

Save file, reload website → chatbot đã hoạt động thật với Gemini AI!

## Bước 5 — Tạo tab `FAQ` trong Google Sheet (tuỳ chọn — để tự sửa Q&A)

> **Mẹo**: Nếu chưa muốn làm bước này, bạn có thể bỏ qua — Worker sẽ dùng bộ Q&A mặc định (12 câu) trong file [worker/villa-data.js](worker/villa-data.js). Khi có thêm câu hỏi thường gặp, bạn sẽ thấy muốn cập nhật → lúc đó làm Bước 5 này.

1. Mở Google Sheet **"Moon Villa C27 — Quản lý"** của bạn (ở Bước 1 phía trên của tài liệu này)
2. Tạo tab mới tên **`FAQ`** (dấu `+` góc trái dưới)
3. Điền các cột sau (hàng 1 là header):

| cau_hoi                          | cau_tra_loi                                                                                   | tags                       | uu_tien |
|----------------------------------|------------------------------------------------------------------------------------------------|----------------------------|---------|
| Giá villa ngày thường?           | Ngày thường T2-T5 là 14 triệu/đêm, bao trọn 8 phòng cho đoàn 18 NL + 6 TE hoặc 20 NL ạ. | giá,ngày thường            | 10      |
| Có bể bơi không?                 | Có ạ, bể bơi vô cực 120m² với thác nước tự nhiên, view hồ + núi.                                | bể bơi,pool                | 9       |
| Check-in mấy giờ?                | Check-in 14:00, check-out 12:00 ngày hôm sau. Sớm/muộn 1tr/giờ tùy lịch trống.                | checkin,giờ                | 10      |
| ...                              | ...                                                                                           | ...                        | ...     |

- **`cau_hoi`**: Câu hỏi khách hay hỏi (càng nhiều biến thể càng tốt, AI sẽ paraphrase)
- **`cau_tra_loi`**: Câu trả lời bạn muốn AI dùng (ngắn gọn, tiếng Việt, thân thiện)
- **`tags`**: (tuỳ chọn) từ khoá cách nhau bởi dấu phẩy, giúp AI nhận ra câu hỏi tương tự
- **`uu_tien`**: (tuỳ chọn) số từ 0-10, câu quan trọng nhất để 10

4. **Publish tab dưới dạng CSV**:
   - File menu → **Share** → **Publish to web**
   - Chọn tab `FAQ` + format **Comma-separated values (.csv)** → bấm **Publish** → Copy URL

5. **Thêm URL vào Worker**:

Mở file [worker/wrangler.toml](worker/wrangler.toml) và sửa dòng:

```toml
FAQ_SHEET_CSV_URL = "https://docs.google.com/spreadsheets/d/.../pub?..."
```

Redeploy Worker:

```bash
cd worker
npx wrangler deploy
```

Từ giờ mỗi khi bạn sửa Sheet, Worker sẽ tự refresh cache Q&A sau ~10 phút. Không cần redeploy.

## Bước 6 — Thêm domain website vào CORS whitelist (khi deploy production)

Khi site moonvillac27.com đã live (không phải localhost nữa), mở file [worker/wrangler.toml](worker/wrangler.toml), sửa:

```toml
[vars]
ALLOWED_ORIGINS = "https://moonvillac27.com,https://www.moonvillac27.com,http://localhost:8765"
```

Redeploy Worker:
```bash
cd worker
npx wrangler deploy
```

> Nếu quên bước này, trình duyệt sẽ chặn request từ site production tới Worker (CORS error).

## Cập nhật Q&A về sau

**Cách 1 — Qua Google Sheet (khuyến nghị):** Mở tab `FAQ` → sửa/thêm dòng → save. Chờ ~10 phút là Worker cache mới cập nhật.

**Cách 2 — Qua file fallback:** Sửa [worker/villa-data.js](worker/villa-data.js) (phần `SEED_FAQ`) → chạy `npx wrangler deploy` lại.

## Theo dõi sử dụng

- **Quota Gemini API**: [aistudio.google.com](https://aistudio.google.com) → **API keys** → xem số request theo ngày (free, không có bill)
- **Request tới Worker**: [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages** → `moon-villa-chat` → tab **Metrics**
- **Logs Worker** (debug lỗi): Terminal chạy `cd worker && npx wrangler tail` → xem log realtime

## Câu hỏi thường gặp về chatbot

**Q: Nếu vượt quota Gemini free tier 1.500 request/ngày thì sao?**
A: Chatbot sẽ trả về câu "đang gặp trục trặc, liên hệ hotline" cho đến khi sang ngày mới (reset lúc 00:00 giờ Thái Bình Dương ≈ 15:00 giờ Việt Nam). Với traffic villa ~300-800 chat/tháng thì gần như không thể đạt 1.500/ngày. Nếu thật sự cần nhiều hơn, Google có gói **Paid Tier** với giá rất rẻ (~$0.075/1M input tokens với Gemini 2.0 Flash) — tức khoảng 100 VND cho 1000 câu chat.

**Q: Gemini có tốt bằng Claude / GPT không cho tiếng Việt?**
A: Gemini 2.0 Flash rất tốt cho Q&A tiếng Việt — paraphrase tự nhiên, hiểu ngữ cảnh multi-turn, ít bịa khi có system prompt rõ ràng. Cho bài toán villa Q&A (không phải code/toán phức tạp), chất lượng tương đương Claude Haiku và GPT-4o-mini.

**Q: AI trả lời sai / bịa thông tin?**
A: Kiểm tra tab `FAQ` xem có câu đó không. Nếu chưa, thêm vào. System prompt đã dặn "không bịa, không biết thì hướng dẫn gọi hotline" nên thường sẽ redirect thay vì bịa. Nếu vẫn bịa, liên hệ dev để tinh chỉnh prompt.

**Q: Muốn dùng model khác (ví dụ Gemini 2.5 Flash)?**
A: Sửa `GEMINI_MODEL` trong `worker/wrangler.toml` thành tên model khác (`gemini-2.5-flash`, `gemini-2.5-flash-lite`, v.v.) rồi `npx wrangler deploy` lại. Lưu ý một số model Gemini 2.5 có free tier thấp hơn 2.0 Flash.

**Q: Khách chat xúc phạm / spam / hỏi chính trị?**
A: Worker có guardrail basic — khách hỏi ngoài chủ đề villa sẽ bị từ chối lịch sự. Có rate limit 10 tin nhắn / IP / phút để chống spam.

**Q: Có lưu lịch sử chat không?**
A: Lưu trong **sessionStorage** của browser khách (tự xoá khi đóng tab). Server **KHÔNG** lưu log chi tiết — tôn trọng privacy. Nếu muốn analytics câu hỏi phổ biến, cần bật thêm Cloudflare Analytics Engine (liên hệ dev).

**Q: Muốn tắt chatbot tạm thời?**
A: Mở [chat.js](chat.js), đổi `workerUrl` thành `''` (chuỗi rỗng) → widget sẽ vào demo mode, trả về câu "liên hệ hotline" cho mọi câu hỏi.
