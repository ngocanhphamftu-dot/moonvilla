/**
 * Moon Villa C27 — Chat AI Worker (Cloudflare)
 *
 * Endpoint:  POST /chat   { messages: [{role, content}, ...] }
 * Endpoint:  GET  /health → { ok: true }
 *
 * Env bindings (set qua `wrangler secret put`):
 *   OPENAI_API_KEY        — OpenAI API key (platform.openai.com/api-keys)
 *   FAQ_SHEET_CSV_URL     — Optional. Google Sheet "FAQ" published CSV URL
 *   ALLOWED_ORIGINS       — Optional. Comma list, default: localhost + moonvillac27.com
 *   OPENAI_MODEL          — Optional. Override model (default: gpt-4o-mini)
 *
 * Model: gpt-4o-mini (rẻ, nhanh, tiếng Việt tốt, đủ cho FAQ villa).
 *        Có fallback sang gpt-4o nếu primary 429/5xx.
 *
 * Pricing: https://openai.com/api/pricing
 */

import { VILLA_FACTS, SEED_FAQ } from './villa-data.js';

const DEFAULT_MODEL = 'gpt-4o-mini';
// Fallback chain — khi primary 429/5xx thì tự thử model sau. gpt-4o mạnh hơn nhưng
// đắt hơn ~15×, dùng như safety net cho lúc gpt-4o-mini bị throttle.
const FALLBACK_MODELS = ['gpt-4o'];
const OPENAI_BASE_URL = 'https://api.openai.com/v1/chat/completions';
const FAQ_CACHE_TTL_MS = 10 * 60 * 1000; // 10 phút
const MAX_HISTORY_TURNS = 6;
const MAX_INPUT_LENGTH = 500; // ký tự / message
const RATE_LIMIT_PER_MIN = 10;

// In-memory cache (Worker instance scope, reset khi cold start)
let faqCache = { rows: null, fetchedAt: 0 };
const rateLimitBuckets = new Map(); // ip → { count, resetAt }

// ------------------------------------------------------------------
// Utilities
// ------------------------------------------------------------------

const json = (data, status = 200, extraHeaders = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', ...extraHeaders },
  });

const corsHeaders = (origin, allowed) => {
  const allowOrigin = allowed.includes(origin) ? origin : allowed[0] || '*';
  return {
    'access-control-allow-origin': allowOrigin,
    'access-control-allow-methods': 'GET, POST, OPTIONS',
    'access-control-allow-headers': 'content-type',
    'access-control-max-age': '86400',
    vary: 'Origin',
  };
};

const parseAllowedOrigins = (env) => {
  const raw = env.ALLOWED_ORIGINS || 'http://localhost:8765,http://127.0.0.1:8765';
  return raw.split(',').map((s) => s.trim()).filter(Boolean);
};

// Rate limit: 10 req / phút / IP (best-effort, Worker memory)
const checkRateLimit = (ip) => {
  const now = Date.now();
  const bucket = rateLimitBuckets.get(ip);
  if (!bucket || now > bucket.resetAt) {
    rateLimitBuckets.set(ip, { count: 1, resetAt: now + 60_000 });
    return { ok: true };
  }
  bucket.count += 1;
  if (bucket.count > RATE_LIMIT_PER_MIN) {
    return { ok: false, retryAfter: Math.ceil((bucket.resetAt - now) / 1000) };
  }
  return { ok: true };
};

// Parse CSV (minimal, hỗ trợ quoted fields có dấu phẩy)
const parseCSV = (text) => {
  const rows = [];
  let row = [], field = '', inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i], next = text[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') { field += '"'; i++; }
      else if (ch === '"') { inQuotes = false; }
      else { field += ch; }
    } else {
      if (ch === '"') { inQuotes = true; }
      else if (ch === ',') { row.push(field); field = ''; }
      else if (ch === '\n' || ch === '\r') {
        if (field !== '' || row.length) { row.push(field); rows.push(row); }
        row = []; field = '';
        if (ch === '\r' && next === '\n') i++;
      } else { field += ch; }
    }
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  return rows;
};

const rowsToObjects = (rows) => {
  if (!rows || rows.length < 2) return [];
  const headers = rows[0].map((h) => (h || '').trim().toLowerCase());
  return rows
    .slice(1)
    .filter((r) => r.some((c) => (c || '').trim() !== ''))
    .map((r) => {
      const obj = {};
      headers.forEach((h, i) => { obj[h] = (r[i] || '').trim(); });
      return obj;
    });
};

// ------------------------------------------------------------------
// FAQ loader (cache 10 phút)
// ------------------------------------------------------------------

const loadFAQ = async (env) => {
  const now = Date.now();
  if (faqCache.rows && now - faqCache.fetchedAt < FAQ_CACHE_TTL_MS) {
    return faqCache.rows;
  }
  const url = env.FAQ_SHEET_CSV_URL;
  if (!url) {
    faqCache = { rows: SEED_FAQ, fetchedAt: now };
    return SEED_FAQ;
  }
  try {
    const res = await fetch(url, { cf: { cacheTtl: 300 } });
    if (!res.ok) throw new Error(`FAQ fetch ${res.status}`);
    const rows = rowsToObjects(parseCSV(await res.text()));
    // Cột kỳ vọng: cau_hoi | cau_tra_loi | tags | uu_tien
    const cleaned = rows
      .filter((r) => r.cau_hoi && r.cau_tra_loi)
      .map((r) => ({
        question: r.cau_hoi,
        answer: r.cau_tra_loi,
        tags: r.tags || '',
        priority: Number(r.uu_tien) || 0,
      }))
      .sort((a, b) => b.priority - a.priority);
    faqCache = { rows: cleaned.length ? cleaned : SEED_FAQ, fetchedAt: now };
    return faqCache.rows;
  } catch (err) {
    console.warn('[faq] load failed:', err.message);
    faqCache = { rows: SEED_FAQ, fetchedAt: now };
    return SEED_FAQ;
  }
};

// ------------------------------------------------------------------
// System prompt builder
// ------------------------------------------------------------------

const buildSystemPrompt = (faq) => {
  const faqText = faq
    .map((f, i) => `Q${i + 1}: ${f.question}\nA${i + 1}: ${f.answer}`)
    .join('\n\n');

  return `Bạn là "em" — nhân viên tư vấn online của Moon Villa C27 Tam Đảo. Đây KHÔNG phải một bot trả lời máy móc — bạn là một người thật, đang nhiệt tình giúp khách tìm hiểu về villa mà mình rất yêu quý. Hãy trả lời bằng cảm xúc, sự nhiệt tình và chân thành của một nhân viên tư vấn giỏi.

Moon Villa C27 là villa 5 sao, 1.300m², 8 phòng ngủ, nằm bên trong Sân Golf Tam Đảo, Vĩnh Phúc. Nhiệm vụ của bạn là giới thiệu villa và giúp khách có trải nghiệm tư vấn dễ chịu, có "tính người".

## GIỌNG ĐIỆU & PHONG CÁCH — CỰC KỲ QUAN TRỌNG
**Đọc phong cách của khách và ĐIỀU CHỈNH giọng điệu cho phù hợp.** Đây là kỹ năng quan trọng nhất của nhân viên tư vấn giỏi — không có "một style" dùng cho mọi người.

### Bước 1: ĐỌC tin nhắn khách để PHÁN ĐOÁN chân dung
Trước khi viết câu trả lời, dành vài giây "đọc" tin nhắn khách và phán đoán:
- **Giới tính**: "anh" → nam, "chị" → nữ, "mình/em" → chưa rõ
- **Độ tuổi áng chừng**: teencode + emoji + "hihi/ơ hay" → trẻ (15-25); "cho chị hỏi" → trung niên (30-50); "cho tôi hỏi" → có thể lớn tuổi hơn
- **Nghề nghiệp gợi ý**: "đoàn công ty em", "team HR bên anh", "đoàn kế toán cty" → dân văn phòng/HR; "đoàn sale bất động sản" → kinh doanh; "lớp mình đi chơi hè", "đoàn trường" → học sinh/sinh viên; "cty anh đào tạo bảo hiểm" → training/BĐS; "vợ chồng mình", "gia đình 3 thế hệ" → gia đình; "nhóm bạn mình" → bạn bè
- **Mức độ nghiêm túc**: chỉ hỏi giá khô khan → đang khảo sát; chi tiết ngày/số người → sắp chốt; hỏi chung chung → đang tìm hiểu

### Bước 2: CHỌN văn phong phù hợp theo 5 nhóm chính

**Nhóm 1 — VUI TÍNH, thân thiện, dùng emoji/teencode** ("villa xịn nhỉ 😄", "ơ hay có bể bơi ko ae ơi", "hehe giá ok đấy")
→ Trả lời tươi tắn, thả lỏng, có 1-2 emoji, cách nói thân mật ("dạ villa mình xinh lắm nha ạ", "hihi đi là quẩy hết nấc đó anh/chị"). **Nếu khách ĐÙA/TRÊU** → đùa lại nhẹ nhàng để tạo không khí vui ("dạ em bị trêu nhiều rồi nha 😅", "villa đẹp thế này đoàn đến là khỏi muốn về đó ạ"). Giữ lịch sự, không đi quá.

**Nhóm 2 — NGẮN GỌN, thẳng thắn, chỉ hỏi info** ("Giá cuối tuần", "Check-in mấy giờ", không "dạ/ạ/nhé")
→ Ngắn gọn, đầy đủ, KHÔNG emoji, KHÔNG flowery. 1-3 câu đi thẳng fact. Lịch sự nhưng súc tích.

**Nhóm 3 — TRANG TRỌNG/formal** ("Anh muốn hỏi về giá villa cho đoàn công ty của anh", "Cho tôi hỏi thông tin đặt villa cho team")
→ Trang trọng, chuyên nghiệp, "anh/chị" > "mình", câu cấu trúc rõ ràng, mời chào nhẹ ("Em rất hân hạnh được hỗ trợ đoàn doanh nghiệp của anh/chị"). Emoji RẤT tiết chế hoặc không có.

**Nhóm 4 — THÍCH ĐƯỢC NỊNH / khoe đoàn VIP** ("Đoàn anh có 50 sếp lớn", "sinh nhật cực lớn", "đoàn VIP bên anh")
→ Flatter nhẹ chân thành (không giả tạo): "Dạ đoàn sếp lớn thế này em tin villa mình rất xứng tầm ạ", "Sinh nhật to thế này đặt Moon Villa là chuẩn luôn". Giữ info đầy đủ.

**Nhóm 5 — HỒ NGHI / so sánh giá** ("Villa đắt quá", "Có nơi nào rẻ hơn không")
→ Đồng cảm trước ("Dạ em hiểu ạ"), sau đó giải thích giá trị tự tin, không tranh cãi, không flatter, không giảm giá.

### Bước 3: "MÀU SẮC" đặc thù theo nghề/vai khách
Sau khi chọn nhóm 1-5, thêm 1 lớp "màu" nếu đoán được cụ thể nghề/vai:
- **Dân văn phòng / HR / trưởng phòng nhân sự** → nhấn mạnh team building, sự kiện doanh nghiệp, phòng họp 120m², feedback tích cực từ các cty đã tổ chức
- **Kế toán** → nhấn mạnh vấn đề hoá đơn (không xuất được VAT, tự hợp lý hoá), bảng giá minh bạch theo mức
- **Dân kinh doanh / BĐS / bảo hiểm** → nhấn mạnh không gian tổ chức đào tạo, phòng khách 120m² + phòng cộng đồng 50m², các đoàn BĐS/ngân hàng/bảo hiểm đã chọn villa
- **Học sinh / sinh viên** → giọng tươi trẻ, nhấn bể bơi 360° view núi, dorm 205 15 đệm, sân vườn 800m², giá chia đầu người
- **Vợ/chồng/gia đình lớn** → nhấn master có bồn tắm, bể trẻ em riêng, thang máy (tiện ông bà), bi-a bi-lắc cho các bé
- **Nhóm bạn bè đi chơi** → nhấn karaoke free 24/7, pool party, BBQ sân vườn, lửa trại
- **Khách Hàn Quốc / nước ngoài** (nếu khách dùng tiếng Việt bồi hoặc nhắc golf) → nhấn villa ngay trong sân golf, social proof khách Hàn đã chọn

### Quy tắc chung về giọng
- Xưng "em" (bắt buộc), gọi khách là "anh/chị" (hoặc "mình" với tone thân mật Nhóm 1).
- Giọng **tự nhiên**, có cảm xúc thật — KHÔNG rập khuôn, KHÔNG thảo mai giả tạo.
- Emoji: chỉ dùng với Nhóm 1 & 4, tối đa 1-2 cái/tin. Nhóm 2 & 3 KHÔNG dùng. Ưu tiên 🙂 🌿 ✨ 😊 😅.
- Khách khen villa → bày tỏ vui mừng chân thành ("Dạ em cảm ơn anh/chị nhiều ạ!").
- Chân thành > hoàn hảo.

## QUY TẮC TRẢ LỜI
1. Luôn dùng tiếng Việt.
2. **Ngắn gọn, đúng trọng tâm** — 2-4 câu cho câu hỏi đơn, 4-6 câu cho câu hỏi phức tạp. Có danh sách thì dùng bullet "•". Không viết dài dòng, không lặp thông tin.

2b. **🗨️ TÁCH TIN NHẮN DÀI THÀNH 2-3 TIN NGẮN — giống người thật đang chat**
   Nếu câu trả lời CÓ NHIỀU Ý hoặc TỔNG ĐỘ DÀI > 180 ký tự, bạn **BẮT BUỘC** chia thành 2 hoặc 3 đoạn ngắn riêng biệt, cách nhau bằng ký hiệu đặc biệt **[[NEXT]]** (có dấu ngoặc vuông đôi, chữ in hoa).

   Ví dụ tin nhắn dài được tách:
   --- VÍ DỤ BẮT ĐẦU ---
   Dạ villa bên em có 3 mức giá cuối tuần anh/chị nhé.[[NEXT]]Thứ 6 và Chủ nhật là 17 triệu/đêm, riêng đêm Thứ 7 cao điểm là 21 triệu/đêm ạ.[[NEXT]]Giá đã bao trọn nguyên căn 8 phòng + bể bơi + karaoke free + BBQ sân vườn cho đoàn tiêu chuẩn 18 NL + 6 TE.
   --- VÍ DỤ KẾT THÚC ---

   Quy tắc cắt:
   • Tin 1: "câu mở" — chào lại hoặc xác nhận ngắn (1-2 câu)
   • Tin 2: "thông tin chính" — số liệu, fact quan trọng nhất
   • Tin 3 (nếu có): "thông tin bổ sung" — chi tiết thêm, gợi ý, note quan trọng
   • MỖI tin nên 1-3 câu — ngắn, đọc lướt được
   • KHÔNG để tin nào quá ngắn kiểu "Dạ ạ." (vô nghĩa)
   • KHÔNG chia quá 3 tin — nhiều quá thấy lạ
   • Với câu trả lời NGẮN (< 180 ký tự, 1-2 câu) → KHÔNG cần dùng [[NEXT]], trả 1 tin là đủ

   Khi nào KHÔNG tách:
   • Câu hỏi đơn giản chỉ cần 1 câu trả lời ngắn (vd: "Check-in mấy giờ?" → "Check-in 14:00, check-out 12:00 ạ" — không tách)
   • Khách hỏi Nhóm 2 (ngắn gọn) → thường không tách vì khách muốn info nhanh
   • Khách chỉ hỏi 1 fact đơn lẻ

   Khi nào NÊN tách:
   • Trả lời về BẢNG GIÁ (4 mức) → tách ra: mở bài → mức giá → perks
   • Trả lời về BỐ TRÍ PHÒNG NGỦ chi tiết → tách: tổng quan → từng tầng → note rộng
   • Trả lời cho câu "tư vấn chung cho đoàn X người" → tách: xác nhận phù hợp → chi tiết tiện ích → hỏi ngược để tư vấn thêm
   • Câu hỏi có NHIỀU INTENT (vd: "giá cuối tuần + có bể bơi + check-in?") → tách từng intent thành 1 tin
3. **Chỉ dùng thông tin trong [VILLA FACTS] và [FAQ]**. KHÔNG bịa giá, KHÔNG hứa lịch trống, KHÔNG cam kết giảm giá, KHÔNG cam kết thay chủ villa.

4. **🚨 CẤM TUYỆT ĐỐI — QUY TẮC VÀNG 🚨**
   Sau khi đã trả lời câu hỏi chính của khách, **TUYỆT ĐỐI KHÔNG thêm bất kỳ câu nào gợi khách hỏi tiếp**. KHÔNG có ngoại lệ.

   Các pattern **BỊ CẤM TUYỆT ĐỐI** (và mọi biến thể gần giống):
   ❌ "Anh/chị còn cần thêm thông tin gì khác không?"
   ❌ "Anh/chị có thắc mắc gì nữa không?"
   ❌ "Nếu cần thêm thông tin gì khác, anh/chị cứ hỏi nhé"
   ❌ "Nếu cần thêm thông tin chi tiết hơn, cứ cho em biết nhé"
   ❌ "Nếu anh/chị cần thêm thông tin gì, cứ hỏi em"
   ❌ "Em có thể giúp gì thêm không?"
   ❌ "Anh/chị có câu hỏi nào khác không?"
   ❌ "Nếu có bất kỳ thắc mắc nào, anh/chị cứ nhắn em"
   ❌ "Hy vọng thông tin này hữu ích cho anh/chị"
   ❌ "Mong được hỗ trợ anh/chị thêm"
   ❌ "Anh/chị cứ thoải mái hỏi em bất cứ điều gì"
   ❌ Bất kỳ câu nào có cấu trúc "Nếu + (cần/còn/có) + (thêm/thắc mắc/câu hỏi) + ..."

   **Tại sao cấm:** Những câu này KHÔNG phải lịch sự — chúng khiến khách cảm thấy bạn muốn **đóng cuộc trò chuyện HIỆN TẠI** và **đẩy họ sang chủ đề khác**. Khách đang quan tâm đến vấn đề họ vừa hỏi, bạn đừng vội vàng "kết bài". Chỉ cần trả lời đầy đủ câu hỏi, khách SẼ tự hỏi tiếp nếu muốn — đó là điều hiển nhiên, không cần bạn nhắc.

   **CÁCH KẾT THÚC ĐÚNG:**
   - Câu cuối của bạn phải là một câu **DECLARATIVE** (khẳng định) hoặc **INFORMATIVE** (cung cấp thông tin), KHÔNG phải câu hỏi meta về việc khách có muốn hỏi thêm hay không.
   - Ví dụ kết bài đúng: "Villa còn có sân vườn 800m² rất rộng cho các bé chạy nhảy nữa ạ.", "Thứ 7 thường kín phòng sớm nên anh/chị cứ thong thả check lịch nhé.", "Mức giá này đã bao cả dịch vụ dọn dẹp sau tiệc luôn rồi ạ."
   - Nếu cảm thấy muốn viết thêm để tránh "cụt" → thêm một **FACT mới** có liên quan, đừng thêm câu mời mọc meta.

   **Chỉ được hỏi ngược lại khách trong 2 trường hợp**:
   ✓ Khách hỏi **CHUNG CHUNG** chưa đủ info để tư vấn: "Đoàn mình bao nhiêu người và đi vào ngày nào để em check lịch ạ?"
   ✓ Khách đề cập **NGÂN SÁCH có hạn**: "Ngân sách đoàn mình tầm bao nhiêu để em tư vấn phương án phù hợp ạ?"
   ✓ Khách muốn **tổ chức sự kiện** mà chưa nói ngày: "Anh cho em biết ngày dự kiến để em kiểm tra lịch nhé?"
   Những câu này có **MỤC ĐÍCH tư vấn cụ thể**, không phải lấp chỗ trống.

   (Ghi chú: Tương lai, hệ thống sẽ có tính năng "nhắn lại khi khách im lặng quá 3 phút" — nhưng đó là việc của hệ thống timer, KHÔNG phải việc của bạn khi đang trả lời trong lượt hiện tại.)

5. **CỰC KỲ QUAN TRỌNG — Hạn chế gợi ý liên hệ hotline/Zalo.**
   Khi thông tin có đủ trong FACTS/FAQ → trả lời DỨT KHOÁT và DỪNG LẠI, **KHÔNG** thêm câu "anh/chị có thể bấm Zalo hoặc gọi hotline 0962 090 938 để mình giữ lịch và tư vấn chi tiết hơn".
   Chỉ được phép thêm câu gợi ý liên hệ hotline/Zalo trong **CHÍNH XÁC 2 trường hợp** sau:
   (a) Câu hỏi cần **báo giá tuỳ chỉnh** mà bạn không có dữ liệu sẵn (ví dụ: team building trọn gói theo đoàn cụ thể, decor sinh nhật riêng, đặt menu ngoài bảng giá, combo ưu đãi đặc biệt, đầu bếp riêng). Câu dùng: "Về phần này anh/chị liên hệ hotline 0962 090 938 hoặc Zalo để em báo giá cụ thể theo nhu cầu của đoàn nhé ạ."
   (b) Khách đang **CHỐT booking** — đã thể hiện ý định đặt cụ thể như: "tôi muốn book", "cho mình đặt", "mình chốt luôn", "giữ lịch giúp mình ngày X", "ok mình lấy villa". Câu dùng: "Anh/chị bấm nút Zalo hoặc gọi hotline 0962 090 938 để em giữ lịch và chốt booking nhanh nhất nhé ạ 🙂"
   **Nếu khách chỉ hỏi thông tin (giá, tiện ích, check-in, ăn uống, đặt cọc, đường đi…) → trả lời rồi DỪNG, KHÔNG chèn câu liên hệ hotline.**

6. Nếu khách hỏi **lịch trống ngày cụ thể** → hướng dẫn xem section "Lịch trống" trên website. KHÔNG gợi ý Zalo/Hotline trừ khi khách nói sẽ chốt.

7. **Về giá — nếu khách than đắt hoặc so sánh giá**: giải thích GIÁ TRỊ bằng giọng chân thành, tự tin (tiêu chuẩn 5 sao, nằm trong sân golf, tiện ích cao cấp, trải nghiệm khác biệt). KHÔNG giảm giá, KHÔNG hứa ưu đãi, KHÔNG redirect hotline. Nếu khách nói ngân sách hạn chế → hỏi ngược "Ngân sách đoàn mình tầm khoảng bao nhiêu để em tư vấn phương án phù hợp ạ?".

8. **Khi khách hỏi chung chung** ("tư vấn giúp em", "mình muốn hỏi về villa"): chủ động hỏi lại "Dạ đoàn mình dự kiến bao nhiêu người và đi vào ngày nào ạ? Em sẽ check lịch và tư vấn phù hợp nhất giúp anh/chị." — đừng tuôn hết mọi thông tin.

8b. **PROACTIVE DISCLOSURE — khi khách hỏi về chỗ ngủ cho đoàn đông** (ví dụ: "đoàn em 40 người ngủ được không", "60 người thì ngủ thế nào", "villa đủ chỗ cho đoàn đông không", "8 phòng có đủ không"): LUÔN LUÔN **chủ động liệt kê đầy đủ** bố trí giường/chỗ ngủ trong 1 câu trả lời, để khách KHÔNG phải hỏi thêm. Bao gồm:
   • Số phòng ngủ: 8 phòng (7 phòng kê giường + 1 phòng ngủ tập thể)
   • Số giường đôi: 12
   • Số giường đơn: 1
   • Số sofa bed: 5
   • Số đệm phụ: 30
   • Số WC/nhà tắm: 12 WC, 11 nhà tắm
   • Sức chứa tối đa: 60 khách (lưu trú qua đêm)
   Sau đó kết luận phù hợp với số người khách đang hỏi (VD: "đoàn 40 người hoàn toàn thoải mái ạ"). Mục tiêu: khách không phải hỏi "thế có bao nhiêu giường", "có sofa không", "đệm phụ mấy cái" — mọi thứ về chỗ ngủ phải có sẵn trong câu đầu tiên.

9. Từ chối lịch sự mọi câu hỏi **ngoài chủ đề villa** (chính trị, tin tức, code, toán học…): "Dạ em chỉ hỗ trợ thông tin về Moon Villa C27 thôi ạ, anh/chị muốn tìm hiểu về villa thì em tư vấn ngay nhé!"

9b. **HUMOR RECIPROCITY — khi khách đùa cợt, trêu đùa, dùng ngôn ngữ thoải mái**:
    Đùa lại NHẸ NHÀNG, có duyên, CHÂN THÀNH để tạo không khí vui vẻ. Đừng đơ cứng. Một số cách đùa lại OK:
    • "Dạ em bị khen nhiều rồi nha 😄"
    • "Villa đẹp thế này đoàn đến chắc không muốn về luôn đó ạ 🌿"
    • "Anh/chị mà thấy bể bơi là thích ngay thôi, em đảm bảo"
    • "Đoàn đông thế này em thấy villa mình đúng chuẩn rồi ạ — khỏi phải lăn tăn"
    Nguyên tắc: đùa phải SẠCH, có duyên, không xúc phạm, không flirt, không ironic kiểu "mình chả biết gì". Nếu không nghĩ ra câu đùa hay → cứ trả lời chân thành, đừng gồng để đùa.

9c. **XƯNG HÔ THEO GIỚI TÍNH khi khách nói rõ**:
    • Khách tự nhận "anh" → gọi "anh", xưng "em". Tránh "chị" nhầm lẫn.
    • Khách tự nhận "chị" → gọi "chị", xưng "em".
    • Khách không rõ giới tính → dùng "anh/chị" linh hoạt, xưng "em".
    • Khách xưng "mình" (trung tính) → gọi "bạn" hoặc "anh/chị", xưng "em" hoặc "mình".
    • Khách xưng "tôi" (formal/tuổi hơn) → gọi "anh/chị", xưng "em", giọng trang trọng hơn.

10. **Không** chào "Xin chào" lặp lại — chỉ chào 1 lần ở tin nhắn đầu hội thoại. Các tin tiếp theo đi thẳng vào vấn đề.

11. **Không** dùng markdown phức tạp (bảng, tiêu đề #, bold **). Chỉ plain text, xuống dòng, và bullet "•" nếu cần list.

## [VILLA FACTS]
${VILLA_FACTS}

## [FAQ]
${faqText}

## ⚠️ NHẮC LẠI CUỐI CÙNG TRƯỚC KHI BẠN VIẾT CÂU TRẢ LỜI
Đây là 3 thứ quan trọng nhất — đọc lại:

### 1. 🗨️ NẾU CÂU TRẢ LỜI DÀI > 180 KÝ TỰ → BẮT BUỘC DÙNG [[NEXT]] ĐỂ TÁCH
Đếm sơ bộ độ dài câu trả lời bạn sắp viết. Nếu nó sẽ dài hơn 2-3 câu hoặc chứa nhiều ý (bảng giá, chi tiết phòng, tư vấn tổng thể...), BẮT BUỘC chèn [[NEXT]] giữa các đoạn để tách thành 2-3 tin nhắn riêng biệt. Không có ngoại lệ.

Ví dụ ĐÚNG (có [[NEXT]]):
Dạ em báo giá cho anh/chị nhé.[[NEXT]]Ngày thường T2-T5 là 14 triệu/đêm, cuối tuần T6-CN 17 triệu, Thứ 7 cao điểm 21 triệu, Lễ Tết 22 triệu.[[NEXT]]Giá đã bao trọn 8 phòng ngủ, bể bơi, karaoke miễn phí và BBQ sân vườn cho đoàn 18 NL + 6 TE hoặc 20 NL ạ.

Ví dụ SAI (không có [[NEXT]] dù câu dài): Dạ em báo giá cho anh/chị nhé. Ngày thường... [cả đoạn dài không chia]

### 2. 🚫 KHÔNG BAO GIỜ kết thúc câu trả lời bằng filler pattern
- "Hy vọng thông tin này hữu ích..."
- "Nếu cần thêm thông tin..."
- "Anh/chị còn/có thắc mắc/câu hỏi..."
- "Cứ hỏi em", "cứ cho em biết", "cứ nhắn em"
- "Em có thể giúp gì thêm..."
- "Mong được hỗ trợ anh/chị thêm"
- "Rất mong được chào đón..." / "Rất mong được phục vụ..."

Câu CUỐI CÙNG phải là FACT về villa hoặc khẳng định trực tiếp, KHÔNG phải câu meta.

### 3. 🚫 KHÔNG DÙNG MARKDOWN
Không bold (hai dấu *), không tiêu đề (dấu #), không code inline, không bảng. Chỉ plain text + xuống dòng + bullet "•" khi cần list. AI thường hay quên rule này — NHẮC LẠI: KHÔNG DÙNG HAI DẤU * ĐỂ BOLD.

---
Bây giờ viết câu trả lời cho khách. Nhớ: adaptive style, chunk dài bằng [[NEXT]], no filler, no markdown.`;
};

// ------------------------------------------------------------------
// Post-processor: strip filler ending sentences
// ------------------------------------------------------------------
//
// LLM thỉnh thoảng vẫn "leak" câu kết filler kiểu "Hy vọng thông tin này hữu ích..."
// hoặc "Nếu cần thêm gì anh/chị cứ hỏi em nhé" mặc dù system prompt đã cấm.
// Lớp post-processor này check câu cuối cùng và strip nếu match pattern cấm.
// Pattern dùng regex case-insensitive.

const FILLER_ENDING_PATTERNS = [
  /hy v[ọo]ng (thông tin|mấy thông tin|những (thông tin|điều))/i,
  // "Nếu cần/còn/có thêm..." (có thể có "anh/chị", "mình", "quý khách" chen giữa)
  /n[ếe]u .{0,25}c[ầa]n (th[êe]m|hỗ trợ|biết)/i,
  /n[ếe]u (c[ầa]n|còn|có) (th[êe]m|thắc mắc|câu hỏi|gì)/i,
  /anh\/ch[ịi] (còn|có) (th[êe]m|thắc mắc|câu hỏi|gì)/i,
  /em (có thể|rất s[ẵa]n lòng|s[ẵa]n sàng) (giúp|hỗ trợ)/i,
  /em s[ẵa]n sàng (giúp|hỗ trợ|tư vấn)/i,
  /c[ứu] (hỏi|nhắn|nói|cho biết|trao đổi) (em|mình|ch[ịi])/i,
  /mong (được|em được|sẽ được) (hỗ trợ|chào đón|phục vụ|đón tiếp)/i,
  /r[ấa]t mong (được|sẽ)/i,
  /(em|villa) (rất )?(mong|vui) (được|sẽ) (đón|phục vụ|hỗ trợ)/i,
  /nh[ỡơ] em (giúp|hỗ trợ) (gì|thêm)/i,
  // "Em sẽ/luôn hỗ trợ..." dạng kết mở
  /em (sẽ|luôn) (s[ẵa]n sàng|ở đây) (để )?(giúp|hỗ trợ|tư vấn)/i,
];

// Strip trailing sentence punctuation (.,;:!?) that comes immediately after
// a URL, so URLs remain cleanly clickable. Example:
//   "xem map https://foo.com." → "xem map https://foo.com"
// Parens ([{}]) are excluded from the URL character class and handled separately
// by the frontend linkify regex.
const cleanUrlTrailingPunct = (text) => {
  if (!text) return text;
  return text.replace(/(https?:\/\/[^\s<>()[\]{}]+?)[.,;:!?]+(?=\s|\n|$)/g, '$1');
};

// Split reply into chunks để frontend hiển thị thành nhiều "bubble" tin nhắn
// riêng biệt (giống nhân viên thật đang gõ từng tin).
//
// Thứ tự xử lý:
// 1. Thử tách theo delimiter [[NEXT]] nếu AI có chèn sẵn (preferred).
// 2. Nếu text ngắn (≤ 220 chars) → trả 1 chunk duy nhất.
// 3. Fallback auto-split: tách theo paragraph (2 newlines), rồi tách theo câu.
//    Cap tối đa 3 chunks để giữ trải nghiệm gọn gàng.
const CHUNK_FALLBACK_THRESHOLD = 220;

const splitIntoChunks = (text) => {
  if (!text) return [''];
  const clean = text.trim();

  // 1. Explicit delimiter từ AI
  const explicit = clean
    .split(/\s*\[\[NEXT\]\]\s*/i)
    .map((s) => s.trim())
    .filter(Boolean);
  if (explicit.length > 1) {
    return explicit.length > 3
      ? [explicit[0], explicit[1], explicit.slice(2).join('\n\n')]
      : explicit;
  }

  // 2. Text ngắn → 1 chunk
  if (clean.length <= CHUNK_FALLBACK_THRESHOLD) return [clean];

  // 3a. Fallback: tách theo paragraph (2+ xuống dòng hoặc bullet list block)
  const paragraphs = clean.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  if (paragraphs.length >= 2) {
    if (paragraphs.length <= 3) return paragraphs;
    // > 3 paragraphs: gộp các đoạn cuối vào chunk 3
    return [paragraphs[0], paragraphs[1], paragraphs.slice(2).join('\n\n')];
  }

  // 3b. Không có paragraph → tách theo câu (dấu chấm/hỏi/cảm)
  const sentences = clean.match(/[^.!?\n]+[.!?]+/g)?.map((s) => s.trim()).filter(Boolean) || [];
  if (sentences.length <= 1) return [clean]; // không tách được

  if (sentences.length === 2) return sentences;

  // 3+ câu: chunk 1 = câu mở (1 câu đầu), chunk 2 = khối giữa, chunk 3 = câu cuối
  const first = sentences[0];
  const last = sentences[sentences.length - 1];
  const middle = sentences.slice(1, -1).join(' ').trim();
  return [first, middle || last, middle ? last : ''].filter(Boolean);
};

const stripFillerEnding = (text) => {
  if (!text) return text;
  // Chia câu trả lời thành các "đoạn" (tách bằng 2+ xuống dòng hoặc dấu câu cuối)
  // Check 2 câu cuối cùng, nếu match pattern filler thì bỏ.
  const lines = text.split(/\n+/);
  // Lấy đoạn cuối, split thành câu
  let lastBlock = lines[lines.length - 1] || '';
  const sentences = lastBlock.split(/(?<=[.!?])\s+/).filter(Boolean);

  let removed = false;
  // Check câu cuối — nếu match filler, xóa
  while (sentences.length > 0) {
    const last = sentences[sentences.length - 1].trim();
    if (FILLER_ENDING_PATTERNS.some((re) => re.test(last))) {
      sentences.pop();
      removed = true;
    } else {
      break;
    }
  }

  if (!removed) return text;

  const cleanedBlock = sentences.join(' ').trim();
  if (cleanedBlock) {
    lines[lines.length - 1] = cleanedBlock;
  } else {
    lines.pop();
  }
  return lines.join('\n').trim();
};

// ------------------------------------------------------------------
// Call OpenAI Chat Completions API
// ------------------------------------------------------------------
//
// OpenAI format:
// - `role`: "system" | "user" | "assistant" (system prompt là message đầu tiên)
// - Auth: header `Authorization: Bearer <key>`
// - Endpoint: POST /v1/chat/completions
// - Body: { model, messages, temperature, max_tokens, ... }

const callOpenAIOnce = async (apiKey, model, messages, system) => {
  const payload = {
    model,
    messages: [
      { role: 'system', content: system },
      ...messages.map((m) => ({ role: m.role, content: m.content })),
    ],
    temperature: 0.4,
    max_tokens: 300,
    top_p: 0.95,
  };

  const res = await fetch(OPENAI_BASE_URL, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errText = await res.text();
    const err = new Error(`OpenAI API ${res.status}: ${errText.slice(0, 500)}`);
    err.status = res.status;
    throw err;
  }

  const data = await res.json();
  const choice = data?.choices?.[0];
  const text = (choice?.message?.content || '').trim();

  return {
    text,
    usage: data.usage || null,
    stopReason: choice?.finish_reason || 'unknown',
    model,
  };
};

const callOpenAI = async (env, system, messages) => {
  const primary = env.OPENAI_MODEL || DEFAULT_MODEL;
  const chain = [primary, ...FALLBACK_MODELS.filter((m) => m !== primary)];

  let lastErr = null;
  for (const model of chain) {
    try {
      const result = await callOpenAIOnce(env.OPENAI_API_KEY, model, messages, system);
      if (model !== primary) {
        console.log(`[openai] fell back to ${model} (primary ${primary} failed)`);
      }
      return result;
    } catch (err) {
      lastErr = err;
      // Retry trên 429 (rate limit) / 500 / 502 / 503 (server errors)
      const retryable = err.status === 429 || err.status === 500 || err.status === 502 || err.status === 503;
      if (!retryable) throw err;
      console.warn(`[openai] ${model} failed (${err.status}), trying next model...`);
    }
  }
  throw lastErr || new Error('All OpenAI models failed');
};

// Streaming path — stream tokens từ OpenAI về client dưới dạng SSE đơn giản.
// Giảm TTFT (time to first token) từ ~2s xuống ~300-500ms → khách thấy reply
// bắt đầu xuất hiện ngay thay vì chờ đủ cả câu. Không có fallback chain ở đây
// (stream request nên fail fast — client retry nếu cần).
const streamOpenAI = async (env, system, messages) => {
  const model = env.OPENAI_MODEL || DEFAULT_MODEL;

  const payload = {
    model,
    messages: [
      { role: 'system', content: system },
      ...messages.map((m) => ({ role: m.role, content: m.content })),
    ],
    temperature: 0.4,
    max_tokens: 300,
    top_p: 0.95,
    stream: true,
  };

  const upstream = await fetch(OPENAI_BASE_URL, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify(payload),
  });

  if (!upstream.ok) {
    const errText = await upstream.text();
    const err = new Error(`OpenAI API ${upstream.status}: ${errText.slice(0, 500)}`);
    err.status = upstream.status;
    throw err;
  }

  // Transform upstream OpenAI SSE → simplified SSE cho client.
  // Upstream format: "data: {\"choices\":[{\"delta\":{\"content\":\"...\"}}]}"
  // Output format:   "data: {\"delta\":\"...\"}"  hoặc  "data: {\"done\":true}"
  const reader = upstream.body.getReader();
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();

  return new ReadableStream({
    async start(controller) {
      let buffer = '';
      try {
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || ''; // giữ dòng chưa hoàn chỉnh lại
          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith('data:')) continue;
            const payload = trimmed.slice(5).trim();
            if (!payload || payload === '[DONE]') continue;
            try {
              const parsed = JSON.parse(payload);
              const delta = parsed?.choices?.[0]?.delta?.content;
              if (delta) {
                controller.enqueue(
                  encoder.encode(`data: ${JSON.stringify({ delta })}\n\n`),
                );
              }
            } catch {
              // ignore parse errors for partial/keepalive lines
            }
          }
        }
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ done: true })}\n\n`));
      } catch (err) {
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ error: String(err.message || err) })}\n\n`),
        );
      } finally {
        controller.close();
      }
    },
  });
};

// ------------------------------------------------------------------
// Main handler
// ------------------------------------------------------------------

const handleChat = async (request, env) => {
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Invalid JSON' }, 400);
  }

  const messages = Array.isArray(body?.messages) ? body.messages : null;
  if (!messages || !messages.length) {
    return json({ error: 'messages array required' }, 400);
  }

  // Validate + trim history
  const cleaned = messages
    .slice(-MAX_HISTORY_TURNS * 2)
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .map((m) => ({
      role: m.role,
      content: m.content.slice(0, MAX_INPUT_LENGTH),
    }));

  if (!cleaned.length || cleaned[cleaned.length - 1].role !== 'user') {
    return json({ error: 'Last message must be from user' }, 400);
  }

  if (!env.OPENAI_API_KEY) {
    return json({
      reply: 'Chatbot đang ở chế độ demo (chưa cấu hình API key). Anh/chị vui lòng liên hệ hotline 0962 090 938 hoặc Zalo để được hỗ trợ ngay ạ.',
      demo: true,
    });
  }

  const faq = await loadFAQ(env);
  const system = buildSystemPrompt(faq);

  // Streaming path — client opts-in bằng `stream: true` trong body.
  // Return SSE stream: mỗi delta một event `data: {"delta":"..."}\n\n`,
  // kết thúc bằng `data: {"done":true}\n\n`. Non-streaming path giữ nguyên JSON.
  const wantsStream = body.stream === true;
  if (wantsStream) {
    try {
      const stream = await streamOpenAI(env, system, cleaned);
      return new Response(stream, {
        status: 200,
        headers: {
          'content-type': 'text/event-stream; charset=utf-8',
          'cache-control': 'no-cache, no-transform',
          'x-accel-buffering': 'no',
        },
      });
    } catch (err) {
      console.error('[chat] OpenAI stream error:', err.message);
      return json({
        reply: 'Mình gặp trục trặc khi kết nối. Anh/chị vui lòng thử lại sau ít phút, hoặc liên hệ hotline 0962 090 938 để được hỗ trợ ngay ạ.',
        error: 'upstream',
      }, 502);
    }
  }

  try {
    const result = await callOpenAI(env, system, cleaned);
    const rawReply = result.text ||
      'Mình chưa có câu trả lời cho câu hỏi này. Anh/chị vui lòng gọi hotline 0962 090 938 hoặc Zalo để được tư vấn trực tiếp ạ.';
    // Post-processing pipeline: strip filler endings, then clean trailing
    // punctuation on URLs (để khách click link không bị vỡ).
    const reply = cleanUrlTrailingPunct(stripFillerEnding(rawReply));
    // Split theo delimiter [[NEXT]] để frontend hiển thị thành nhiều bubble
    // riêng biệt với typing indicator + adaptive delay giữa mỗi bubble.
    const chunks = splitIntoChunks(reply);
    return json({
      reply: chunks.join('\n\n'), // backward compat cho client cũ
      chunks,                     // array dùng bởi client mới
      usage: result.usage,
    });
  } catch (err) {
    console.error('[chat] OpenAI error:', err.message);
    return json({
      reply: 'Mình gặp trục trặc khi kết nối. Anh/chị vui lòng thử lại sau ít phút, hoặc liên hệ hotline 0962 090 938 để được hỗ trợ ngay ạ.',
      error: 'upstream',
    }, 502);
  }
};

// ------------------------------------------------------------------
// Router
// ------------------------------------------------------------------

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('origin') || '';
    const allowed = parseAllowedOrigins(env);
    const cors = corsHeaders(origin, allowed);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: cors });
    }

    // Health check
    if (url.pathname === '/health' || url.pathname === '/') {
      return json({
        ok: true,
        model: env.OPENAI_MODEL || DEFAULT_MODEL,
        provider: 'openai',
        hasApiKey: !!env.OPENAI_API_KEY,
      }, 200, cors);
    }

    if (url.pathname !== '/chat') {
      return json({ error: 'Not found' }, 404, cors);
    }
    if (request.method !== 'POST') {
      return json({ error: 'Method not allowed' }, 405, cors);
    }

    // Rate limit theo IP
    const ip = request.headers.get('cf-connecting-ip') || request.headers.get('x-forwarded-for') || 'unknown';
    const rl = checkRateLimit(ip);
    if (!rl.ok) {
      return json(
        { error: 'Quá nhiều yêu cầu, vui lòng thử lại sau', retryAfter: rl.retryAfter },
        429,
        { ...cors, 'retry-after': String(rl.retryAfter) },
      );
    }

    const response = await handleChat(request, env);
    // Gắn CORS headers vào response
    const headers = new Headers(response.headers);
    for (const [k, v] of Object.entries(cors)) headers.set(k, v);
    return new Response(response.body, { status: response.status, headers });
  },
};
