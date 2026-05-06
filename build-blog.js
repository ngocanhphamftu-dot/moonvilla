#!/usr/bin/env node
/**
 * Moon Villa C27 — Blog build script
 *
 * Usage:
 *   node build-blog.js
 *
 * Reads posts from Google Sheets (if SHEETS_BLOG_URL configured)
 * hoặc fallback hardcoded posts. Renders mỗi post thành static HTML
 * với đầy đủ SEO tags (meta, OG, Twitter, JSON-LD BlogPosting).
 *
 * Outputs:
 *   - blog/<slug>.html         — 1 file mỗi post
 *   - blog/index.html          — listing page
 *   - sitemap.xml              — tất cả URLs
 */

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { marked } from 'marked';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = __dirname;
const BLOG_DIR = join(ROOT, 'blog');

// ============================================================
// CONFIG
// ============================================================
const SITE_URL = 'https://moonvillatamdao.com';
const SITE_NAME = 'Moon Villa C27 Tam Đảo';

// ⬇ Paste Google Sheets "Blog" tab published CSV URL here.
// Nếu để trống, script dùng FALLBACK_POSTS bên dưới (test mode).
const SHEETS_BLOG_URL = '';

// ============================================================
// FALLBACK SAMPLE POSTS — dùng khi Google Sheet chưa cấu hình
// ============================================================
const FALLBACK_POSTS = [
  {
    slug: 'cam-nang-du-lich-tam-dao-mua-he-2026',
    tieu_de: 'Cẩm nang du lịch Tam Đảo mùa hè 2026: 5 trải nghiệm không thể bỏ lỡ cùng Moon Villa C27',
    ngay: '2026-04-14',
    tac_gia: 'Moon Villa C27',
    anh_bia: '../images/banner3.jpg',
    tom_tat: 'Trốn nóng mùa hè 2026 tại Tam Đảo — thị trấn mờ sương se lạnh quanh năm. Moon Villa C27 bật mí 5 điểm thăm quan đặc sắc: check-in thị trấn, Thiền Viện Trúc Lâm, Vườn Quốc Gia, Trại Gấu và sân Golf.',
    tu_khoa: 'du lịch tam đảo 2026, du lịch tam đảo mùa hè, check in tam đảo, thác bạc tam đảo, thiền viện trúc lâm tam đảo, trại gấu tam đảo, vườn quốc gia tam đảo, villa tam đảo, moon villa c27',
    trang_thai: 'published',
    noi_dung: `Mùa hè 2026 đang đến gần — và nếu Hà Nội đã bắt đầu oi ả 38–40°C, thì **Tam Đảo chỉ cách thủ đô 90 phút lái xe** luôn là lựa chọn hàng đầu để trốn nóng. Ở độ cao **900m so với mực nước biển**, nhiệt độ Tam Đảo mùa hè luôn **mát mẻ 18–25°C**, không khí trong lành, sương mù lãng đãng buổi sớm — cảm giác như một Đà Lạt thu nhỏ ngay sát Hà Nội.

![Bể bơi vô cực Moon Villa C27 view hoàng hôn Tam Đảo](../images/banner2.jpg)

Để kỳ nghỉ của gia đình, nhóm bạn hay đoàn công ty thêm trọn vẹn, **Moon Villa C27** xin bật mí danh sách **5 hoạt động và điểm thăm quan thú vị nhất tại Tam Đảo mùa hè 2026** — tất cả đều cách villa chỉ vài phút di chuyển.

## 1. Check-in thị trấn Tam Đảo mờ sương

Thị trấn Tam Đảo mùa hè luôn phủ một lớp sương mỏng huyền ảo, đặc biệt là **sáng sớm và chiều muộn** — thời điểm vàng để chụp ảnh. Đây là nơi tập trung những địa điểm check-in đã thành biểu tượng của Tam Đảo:

- **Quảng trường thị trấn** — trái tim của Tam Đảo, sôi động về đêm với hàng quán, chợ đêm
- **Rock Cafe** — quán cafe đá nổi tiếng, view thị trấn từ trên cao
- **Nhà thờ đá Tam Đảo** — kiến trúc Pháp cổ hơn 80 năm tuổi, background chụp ảnh cực đẹp
- **Quán Gió** — điểm ngắm bình minh mây luồn lãng mạn bậc nhất Tam Đảo
- **Thác Bạc** — dòng thác trắng xóa giữa rừng nguyên sinh, đi bộ 15 phút từ thị trấn
- **Cổng Trời** — cửa ngõ vào Tam Đảo với view toàn cảnh thung lũng

> **Mẹo của Moon Villa:** Hãy dậy sớm khoảng 5h30 để đón bình minh tại Quán Gió — đây là lúc mây luồn đẹp nhất, và ít khách du lịch nhất.

## 2. Vãn cảnh và chiêm bái Thiền Viện Trúc Lâm Tam Đảo

**Thiền Viện Trúc Lâm Tây Thiên** là một trong ba thiền viện lớn nhất Việt Nam, tọa lạc trên độ cao hơn 300m giữa rừng quốc gia. Không gian tĩnh lặng, lối kiến trúc cổ kính hài hòa với thiên nhiên — đây là nơi lý tưởng cho những ai muốn **tìm chút bình yên** giữa kỳ nghỉ.

Kết hợp với lịch trình thăm **Đền Bà Chúa Thượng Ngàn** — ngôi đền linh thiêng gắn với tín ngưỡng thờ Mẫu Tam phủ — bạn sẽ có một buổi sáng thanh tịnh đúng nghĩa.

**Gợi ý lịch trình:** Buổi sáng (7h–11h) khi thời tiết mát và ít khách. Mang giày thể thao vì có nhiều bậc thang.

![Ngoại thất Moon Villa C27 hiện đại giữa Sân Golf Tam Đảo](../images/399654327_329731243135308_2797366783655462237_n.jpg)

## 3. Camping và lội suối tại Vườn Quốc Gia Tam Đảo

Đối với những ai yêu thiên nhiên hoang dã, **Vườn Quốc Gia Tam Đảo** là thiên đường không thể bỏ lỡ. Rừng nguyên sinh rộng hơn **34.000 hecta** với hệ sinh thái đa dạng — bạn có thể:

- **Trekking** qua các cung đường rừng cấp độ từ dễ đến trung bình
- **Lội suối** trong những con suối trong vắt, mát lạnh đặc trưng mùa hè
- **Camping qua đêm** tại các khu cắm trại được cấp phép
- **Ngắm bướm và chim rừng** — Tam Đảo có hơn 650 loài côn trùng và 250 loài chim
- **Tận hưởng không khí trong lành** với nồng độ oxy cao gấp 2 lần thành phố

Đây là hoạt động phù hợp cho **gia đình có trẻ nhỏ** muốn cho con trải nghiệm thiên nhiên thật sự — thay vì chỉ qua màn hình điện thoại.

![Team building đoàn công ty trên sân vườn Moon Villa C27](../images/399548327_326190593489373_603515740155264802_n.jpg)

## 4. Thăm Trung tâm cứu hộ Gấu Việt Nam — Trại Gấu Tam Đảo

Chỉ cách Moon Villa **3km**, **Trung tâm cứu hộ Gấu Việt Nam** (hay còn gọi là **Trại Gấu Tam Đảo**) là điểm đến đặc biệt mà ít ai biết — nhưng lại là một trong những trải nghiệm ý nghĩa nhất bạn có thể có tại đây.

Đây là **trung tâm cứu hộ gấu lớn nhất Việt Nam và khu vực Đông Nam Á**, nằm ngay trong thung lũng Chắt Dậu thuộc Vườn Quốc Gia Tam Đảo. Trung tâm hiện đang chăm sóc **hơn 200 chú gấu** được giải cứu từ các cơ sở nuôi lấy mật trái phép.

Khi đến đây, khách tham quan có thể:

- **Quan sát gấu sinh hoạt** trong môi trường bán tự nhiên rộng rãi
- **Tìm hiểu câu chuyện** của từng chú gấu qua các bảng thông tin
- **Nghe giới thiệu** về công tác cứu hộ và phục hồi động vật hoang dã
- **Giáo dục con trẻ** về lòng yêu thương và bảo vệ động vật

> **Lưu ý:** Trại Gấu yêu cầu đặt lịch tham quan trước. Moon Villa có thể hỗ trợ bạn liên hệ và đặt slot nếu cần — chỉ cần nhắn Zalo trước 1 ngày.

![Tiệc tối sang trọng cạnh bể bơi Moon Villa C27](../images/banner1.jpg)

## 5. Ngồi xe điện tham quan Sân Golf Tam Đảo

**Sân Golf Tam Đảo** là một trong những **sân golf đẹp nhất miền Bắc**, được thiết kế bởi kiến trúc sư nổi tiếng thế giới. Nếu bạn không chơi golf, vẫn có thể trải nghiệm vẻ đẹp của sân bằng cách **ngồi xe điện tham quan** quanh khu biệt thự và toàn bộ 18 hố golf.

![Check-in Sân Golf Tam Đảo — view hồ nước trong vắt và dãy núi Tam Đảo hùng vĩ](../images/xe%20dien%20san%20golf/IMG_0880.JPG)

Đây là hoạt động **lý tưởng cho các cặp đôi** và **gia đình có người lớn tuổi** — vừa nhẹ nhàng, vừa ngắm cảnh, vừa có những tấm ảnh sống ảo cực chất giữa những thảm cỏ xanh mướt và hồ nước trong vắt.

![Chụp ảnh sống ảo dưới bóng cây xanh mát tại Sân Golf Tam Đảo](../images/xe%20dien%20san%20golf/IMG_0881.JPG)

Vì Moon Villa C27 **nằm ngay trong khuôn viên sân golf**, bạn có thể đi bộ hoặc nhờ villa gọi xe điện đến đón ngay trước cửa — không mất công di chuyển. Các thảm cỏ mênh mông với phông nền núi rừng Tam Đảo là background tuyệt đẹp cho ảnh nhóm, đặc biệt vào **buổi sáng sớm** và **chiều muộn** khi ánh nắng vàng.

![Nhóm bạn check-in giữa thảm cỏ xanh Sân Golf Tam Đảo, phông nền núi Tam Đảo](../images/xe%20dien%20san%20golf/IMG_0882.JPG)

---

## Lịch trình gợi ý 2 ngày 1 đêm mùa hè 2026

**Ngày 1 — Khám phá thiên nhiên**
- 09:00 — Khởi hành từ Hà Nội
- 11:00 — Check-in Moon Villa C27, nghỉ ngơi, ăn trưa BBQ sân vườn
- 14:00 — Tham quan Trại Gấu và Vườn Quốc Gia Tam Đảo
- 17:00 — Về villa, bơi bể bơi vô cực 120m², BBQ tối, pool party
- 21:00 — Karaoke VIP 50m² tại villa

**Ngày 2 — Tâm linh và check-in**
- 06:00 — Đón bình minh tại Quán Gió
- 08:00 — Ăn sáng, thăm Thiền Viện Trúc Lâm
- 11:00 — Check-in Nhà thờ đá, Rock Cafe
- 12:00 — Check-out villa, khởi hành về Hà Nội

---

![Phòng khách mở thông ra bể bơi và thác nước — Moon Villa C27](../images/401564383_329731129801986_3167662311114462909_n.jpg)

## Tại sao chọn Moon Villa C27 làm base du lịch hè 2026?

Moon Villa C27 có **vị trí đắc địa** — nằm ngay trong khuôn viên sân Golf Tam Đảo, cách tất cả các điểm tham quan trên chỉ **5–15 phút di chuyển**:

- ✅ **Bể bơi vô cực 120m²** có thác nước tự nhiên — giải nhiệt tại chỗ sau mỗi chuyến đi
- ✅ **8 phòng ngủ nội thất 5 sao** cho đoàn 20–60 người
- ✅ **Karaoke VIP 50m²** hoạt động 24/7, dàn JBL cao cấp
- ✅ **Sân vườn 800m²** cho BBQ và team building ngoài trời
- ✅ **Mát mẻ 18–25°C** suốt mùa hè, không cần điều hòa
- ✅ **Giá từ 14 triệu/đêm** cho cả villa — chia đầu người cực rẻ cho đoàn 20 người

![Bể bơi vô cực Moon Villa C27 ban đêm lung linh dưới đèn vàng](../images/387130820_310537228388043_7185651664563429947_n.jpg)

> **Đặt sớm cho mùa hè 2026:** Tam Đảo mùa hè là mùa cao điểm. Các cuối tuần tháng 6–8 thường được đặt kín trước **1–2 tháng**. Liên hệ ngay để giữ chỗ.

**📞 Hotline / Zalo:** [0962 090 938](https://zalo.me/0962090938)

Chat Zalo hoặc gọi ngay để nhận **tư vấn lịch trình miễn phí** và **báo giá trọn gói** cho đoàn của bạn. Moon Villa cam kết mang đến cho bạn kỳ nghỉ hè 2026 đáng nhớ nhất tại Tam Đảo.`,
  },
  {
    slug: '5-ly-do-team-building-tam-dao',
    tieu_de: '5 lý do chọn Moon Villa C27 cho team building 50 người tại Tam Đảo',
    ngay: '2026-04-14',
    tac_gia: 'Moon Villa C27',
    anh_bia: '../images/399548327_326190593489373_603515740155264802_n.jpg',
    tom_tat: 'Với bể bơi vô cực 120m², sân vườn 800m² và sức chứa 60 khách, Moon Villa C27 là lựa chọn hàng đầu cho team building đoàn công ty tại Tam Đảo.',
    tu_khoa: 'team building tam đảo, villa tam đảo, đoàn công ty tam đảo, moon villa c27',
    trang_thai: 'published',
    noi_dung: `Chọn địa điểm tổ chức team building cho đoàn công ty 50 người là quyết định không dễ — vừa phải đủ rộng, vừa phải đẹp, vừa phải có đầy đủ dịch vụ. Moon Villa C27 tại sân Golf Tam Đảo là đáp án toàn diện cho bài toán này.

## 1. Không gian rộng rãi cho đoàn đông

Moon Villa C27 có diện tích **1.300m²** với **8 phòng ngủ** được thiết kế tối giản 5 sao, sức chứa lên tới **60 khách**. Sân vườn BBQ rộng **800m²** là nơi lý tưởng cho mọi hoạt động ngoài trời: trò chơi team building, lửa trại, pool party.

## 2. Tiện ích cao cấp 5 sao

Villa được trang bị đầy đủ tiện nghi cho kỳ nghỉ trọn vẹn:

- **Bể bơi vô cực 120m²** với thác nước tự nhiên chảy quanh năm
- **Karaoke VIP 50m²** hoạt động 24/7 với dàn JBL cao cấp, phòng cách âm
- **BBQ sân vườn** cạnh bể bơi, view sân golf
- **Phòng Billiards** với bàn bida chuẩn
- **Sauna** thư giãn
- **Nội thất 5 sao** tối giản hiện đại, giường đệm êm ái

## 3. Vị trí đắc địa trong sân Golf Tam Đảo

Villa nằm ngay trong khuôn viên **sân Golf Tam Đảo**, cách trung tâm Hà Nội chỉ **90 phút lái xe**. Lưng tựa núi, mặt hướng hồ nước và sân golf, không khí trong lành quanh năm mát mẻ.

Đoàn công ty có thể kết hợp team building với trải nghiệm chơi golf buổi sáng, tạo nên một kỳ nghỉ khó quên.

## 4. Dịch vụ trọn gói cho đoàn

Chúng tôi hỗ trợ tổ chức trọn gói mọi hoạt động đi kèm:

- Team building chuyên nghiệp với MC, hoạt náo viên
- Lửa trại buổi tối với đầy đủ dụng cụ
- Ca sỹ, DJ, MC, âm thanh ánh sáng theo yêu cầu
- Trang trí sự kiện, backdrop công ty, decor tiệc
- Thợ chụp ảnh lưu giữ khoảnh khắc

## 5. Giá cả hợp lý cho đoàn doanh nghiệp

Giá thuê trọn gói biệt thự minh bạch, áp dụng cho **đoàn tiêu chuẩn 18 người lớn + 6 trẻ em** (hoặc 20 người lớn):

- **Ngày thường** (Thứ 2 – Thứ 5): 14.000.000đ/đêm
- **Cuối tuần** (Thứ 6 & Chủ Nhật): 17.000.000đ/đêm
- **Đêm Thứ 7 (cao điểm)**: 21.000.000đ/đêm
- **Lễ Tết & sự kiện đặc biệt**: 22.000.000đ/đêm

Với đoàn đông hơn, phụ thu chỉ **300.000đ/người lớn** và **200.000đ/trẻ em** — rẻ hơn rất nhiều so với đặt khách sạn 5 sao cùng tiêu chuẩn.

> **Chia đầu người cực rẻ:** Đoàn 20 khách weekday chỉ 700.000đ/người/đêm — bao gồm bể bơi riêng, karaoke VIP 50m², BBQ sân vườn, và toàn bộ nội thất 5 sao.

---

**Liên hệ ngay** qua Zalo **0962 090 938** để được tư vấn và giữ chỗ cho đoàn công ty của bạn tại Moon Villa C27 Tam Đảo.`,
  },
  {
    slug: 'tour-be-boi-vo-cuc-moon-villa',
    tieu_de: 'Tour 360° bể bơi vô cực 120m² và thác nước tại Moon Villa Tam Đảo',
    ngay: '2026-04-13',
    tac_gia: 'Moon Villa C27',
    anh_bia: '../images/387130820_310537228388043_7185651664563429947_n.jpg',
    tom_tat: 'Khám phá bể bơi vô cực 120m² với thác nước tự nhiên chảy quanh năm — điểm nhấn kiến trúc của Moon Villa C27 Tam Đảo.',
    tu_khoa: 'bể bơi vô cực tam đảo, villa bể bơi tam đảo, thác nước moon villa, pool party tam đảo',
    trang_thai: 'published',
    noi_dung: `Bể bơi vô cực tại Moon Villa C27 không chỉ là nơi để bơi — đó là điểm nhấn kiến trúc biến kỳ nghỉ thành trải nghiệm khó quên.

## Bể bơi vô cực 120m² — view thẳng ra sân golf

Bể bơi được **thiết kế tràn viền (infinity)** với diện tích **120m²**, view thẳng ra sân golf Tam Đảo. Khi đứng ở mép bể, mặt nước trong vắt hòa vào màu xanh của rừng núi phía xa, tạo cảm giác không gian mở không giới hạn.

![Bể bơi vô cực ban đêm lung linh](../images/387130820_310537228388043_7185651664563429947_n.jpg)

## Thác nước tự nhiên quanh năm

Điểm đặc biệt nhất của bể bơi là **thác nước tự nhiên** chảy quanh năm từ bức tường đá phía trên. Âm thanh dịu mát của nước chảy kết hợp với view núi rừng mang lại cảm giác thư giãn tuyệt đối.

Buổi tối, hệ thống đèn LED vàng ấm phản chiếu trên mặt nước tạo nên khung cảnh như trong mơ — đặc biệt phù hợp cho những buổi pool party sang trọng.

## Khu pergola dining cạnh bể bơi

Liền kề bể bơi là khu **pergola có mái che** với:

- **Bàn ăn lớn** sức chứa 20 người
- **Ghế lounge** phơi nắng ngay cạnh mép bể
- **Ghế hammock** đu đưa ngắm hoàng hôn
- **Hệ thống đèn vàng** ấm áp về đêm
- **Quầy bar mini** phục vụ đồ uống

## Trải nghiệm Pool Party

Moon Villa hỗ trợ tổ chức **pool party trọn gói** cho đoàn với:

1. **DJ và hệ thống âm thanh ánh sáng** chuyên nghiệp
2. **Đồ uống** theo yêu cầu (cocktail, bia, soft drink)
3. **Trang trí chủ đề** (tropical, neon, white party, ...)
4. **Menu BBQ** set sẵn cho buổi tiệc
5. **Phao và đồ chơi bể bơi** đa dạng

## Video thực tế

Xem video tour bể bơi ban đêm:

> **Bể bơi Moon Villa C27** — [YouTube kênh chính thức](https://www.youtube.com/watch?v=mf48uGDhUDI)

---

**Muốn trải nghiệm bể bơi vô cực?** Chat Zalo **0962 090 938** để đặt lịch ngay hôm nay.`,
  },
];

// ============================================================
// CSV UTILS
// ============================================================
function parseCSV(text) {
  const rows = [];
  let row = [], field = '', inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i], next = text[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') { field += '"'; i++; }
      else if (ch === '"') inQuotes = false;
      else field += ch;
    } else {
      if (ch === '"') inQuotes = true;
      else if (ch === ',') { row.push(field); field = ''; }
      else if (ch === '\n' || ch === '\r') {
        if (field !== '' || row.length) { row.push(field); rows.push(row); }
        row = []; field = '';
        if (ch === '\r' && next === '\n') i++;
      } else field += ch;
    }
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  return rows;
}

function rowsToObjects(rows) {
  if (!rows || rows.length < 2) return [];
  const headers = rows[0].map(h => (h || '').trim().toLowerCase());
  return rows.slice(1)
    .filter(r => r.some(c => (c || '').trim() !== ''))
    .map(r => {
      const obj = {};
      headers.forEach((h, i) => { obj[h] = (r[i] || '').trim(); });
      return obj;
    });
}

async function fetchPosts() {
  if (!SHEETS_BLOG_URL) {
    console.log('ℹ️  SHEETS_BLOG_URL trống → dùng FALLBACK_POSTS (demo mode)');
    return FALLBACK_POSTS;
  }
  try {
    const res = await fetch(SHEETS_BLOG_URL, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    const rows = parseCSV(text);
    const objs = rowsToObjects(rows);
    console.log(`📡 Fetched ${objs.length} posts từ Google Sheets`);
    return objs;
  } catch (e) {
    console.warn(`⚠️  Fetch Sheet thất bại (${e.message}) → dùng FALLBACK_POSTS`);
    return FALLBACK_POSTS;
  }
}

// ============================================================
// HELPERS
// ============================================================
function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const months = [
    'Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6',
    'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12',
  ];
  return `${d.getDate()} ${months[d.getMonth()]}, ${d.getFullYear()}`;
}

function readingTime(content) {
  const words = (content || '').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

function escapeHTML(s) {
  return (s || '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

// Convert relative path like "../images/foo.jpg" to absolute site URL
// "https://moonvillatamdao.com/images/foo.jpg" — needed for og:image,
// Schema.org image fields, sitemap, etc. (crawlers cannot resolve "../").
function toAbsoluteUrl(path) {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;
  const clean = path.replace(/^\.\.\//, '').replace(/^\//, '');
  return `${SITE_URL}/${clean}`;
}

// ============================================================
// RENDERERS
// ============================================================
async function renderPost(post, allPosts) {
  const template = await readFile(join(BLOG_DIR, '_template.html'), 'utf-8');

  // Configure marked for safe output
  marked.setOptions({
    gfm: true,
    breaks: false,
    headerIds: true,
    mangle: false,
  });

  const contentHtml = marked.parse(post.noi_dung || '');

  // Related: 3 latest posts excluding current
  const related = allPosts
    .filter(p => p.slug !== post.slug)
    .slice(0, 3);
  const relatedHtml = related.map(r => `
      <a href="${r.slug}.html" class="blog-card">
        <div class="blog-card__image"><img src="${r.anh_bia}" alt="${escapeHTML(r.tieu_de)}" loading="lazy"></div>
        <div class="blog-card__body">
          <div class="blog-card__date">${formatDate(r.ngay)}</div>
          <h3>${escapeHTML(r.tieu_de)}</h3>
          <p>${escapeHTML(r.tom_tat)}</p>
          <span class="blog-card__more">Đọc tiếp →</span>
        </div>
      </a>`).join('\n');

  // Schema.org JSON-LD
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        '@id': `${SITE_URL}/blog/${post.slug}.html#post`,
        headline: post.tieu_de,
        description: post.tom_tat,
        image: [toAbsoluteUrl(post.anh_bia)],
        datePublished: `${post.ngay}T00:00:00+07:00`,
        dateModified: `${post.ngay}T00:00:00+07:00`,
        author: {
          '@type': 'Organization',
          name: post.tac_gia || SITE_NAME,
          url: SITE_URL,
        },
        publisher: {
          '@type': 'Organization',
          name: SITE_NAME,
          logo: {
            '@type': 'ImageObject',
            url: `${SITE_URL}/logo.png`,
          },
        },
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': `${SITE_URL}/blog/${post.slug}.html`,
        },
        keywords: post.tu_khoa,
        articleSection: 'Blog',
        inLanguage: 'vi',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Trang chủ', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/blog/` },
          { '@type': 'ListItem', position: 3, name: post.tieu_de, item: `${SITE_URL}/blog/${post.slug}.html` },
        ],
      },
    ],
  };

  const replacements = {
    TITLE: escapeHTML(post.tieu_de),
    SLUG: post.slug,
    EXCERPT: escapeHTML(post.tom_tat),
    KEYWORDS: escapeHTML(post.tu_khoa || ''),
    THUMBNAIL: post.anh_bia || '',
    THUMBNAIL_ABS: toAbsoluteUrl(post.anh_bia),
    DATE: post.ngay,
    DATE_FORMATTED: formatDate(post.ngay),
    AUTHOR: escapeHTML(post.tac_gia || SITE_NAME),
    READING_TIME: String(readingTime(post.noi_dung)),
    CONTENT_HTML: contentHtml,
    RELATED_POSTS_HTML: relatedHtml,
    JSON_LD: JSON.stringify(jsonLd, null, 2),
  };

  let html = template;
  for (const [key, value] of Object.entries(replacements)) {
    html = html.replaceAll(`{{${key}}}`, value);
  }
  return html;
}

async function renderListing(posts) {
  const template = await readFile(join(BLOG_DIR, '_listing-template.html'), 'utf-8');
  const cardsHtml = posts.map(p => `
      <a href="${p.slug}.html" class="blog-card">
        <div class="blog-card__image"><img src="${p.anh_bia}" alt="${escapeHTML(p.tieu_de)}" loading="lazy"></div>
        <div class="blog-card__body">
          <div class="blog-card__date">${formatDate(p.ngay)}</div>
          <h3>${escapeHTML(p.tieu_de)}</h3>
          <p>${escapeHTML(p.tom_tat)}</p>
          <span class="blog-card__more">Đọc tiếp →</span>
        </div>
      </a>`).join('\n');
  return template.replaceAll('{{POSTS_HTML}}', cardsHtml);
}

function renderSitemap(posts) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = [
    { loc: `${SITE_URL}/`, priority: '1.0', changefreq: 'weekly' },
    { loc: `${SITE_URL}/blog/`, priority: '0.8', changefreq: 'daily' },
    ...posts.map(p => ({
      loc: `${SITE_URL}/blog/${p.slug}.html`,
      priority: '0.7',
      changefreq: 'monthly',
      lastmod: p.ngay || today,
    })),
  ];

  const body = urls.map(u => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod || today}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`;
}

// ============================================================
// BUILD
// ============================================================
async function main() {
  console.log('🏗  Building Moon Villa C27 blog...\n');

  const rawPosts = await fetchPosts();
  const posts = rawPosts
    .filter(p => (p.trang_thai || '').toLowerCase() === 'published')
    .filter(p => p.slug && p.tieu_de)
    .sort((a, b) => (b.ngay || '').localeCompare(a.ngay || ''));

  console.log(`📚 ${posts.length} post(s) sẽ được render\n`);

  await mkdir(BLOG_DIR, { recursive: true });

  // Render each post
  for (const post of posts) {
    try {
      const html = await renderPost(post, posts);
      const outPath = join(BLOG_DIR, `${post.slug}.html`);
      await writeFile(outPath, html, 'utf-8');
      console.log(`  ✓ blog/${post.slug}.html`);
    } catch (e) {
      console.error(`  ✗ ${post.slug}: ${e.message}`);
    }
  }

  // Listing page
  const indexHtml = await renderListing(posts);
  await writeFile(join(BLOG_DIR, 'index.html'), indexHtml, 'utf-8');
  console.log(`  ✓ blog/index.html`);

  // Sitemap
  const sitemap = renderSitemap(posts);
  await writeFile(join(ROOT, 'sitemap.xml'), sitemap, 'utf-8');
  console.log(`  ✓ sitemap.xml\n`);

  console.log('✅ Build xong!');
  console.log(`\nXem thử: http://localhost:8765/blog/index.html`);
}

main().catch(e => {
  console.error('❌ Build failed:', e);
  process.exit(1);
});
