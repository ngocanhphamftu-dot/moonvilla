/**
 * Villa facts + seed FAQ cho Chat AI Worker.
 *
 * VILLA_FACTS: thông tin nền KHÔNG đổi theo thời gian (giá, quy mô, tiện ích...).
 *              Được inject thẳng vào system prompt mỗi request.
 *
 * SEED_FAQ:    bộ câu hỏi mặc định dùng khi Google Sheet FAQ chưa setup
 *              hoặc fetch fail. Chủ villa có thể override bằng Sheet.
 */

export const VILLA_FACTS = `
Tên villa: Moon Villa C27 Tam Đảo (Moon Villa C27 Tam Dao Golf & Resort)
Địa chỉ đầy đủ: Moon Villa — Lô C27 Sân Golf Tam Đảo, TT Hợp Châu, H. Tam Đảo, Vĩnh Phúc
Google Maps: https://maps.app.goo.gl/9J6GS2dhktVQSRMP9

VỊ TRÍ CỤ THỂ:
• Villa nằm BÊN TRONG khu Sân Golf Tam Đảo, diện tích khuôn viên 1.300m²
• DƯỚI CHÂN núi Tam Đảo (không phải trên đỉnh thị trấn)
• Cách thị trấn đỉnh Tam Đảo (khu chợ, nhà thờ, phố cổ) khoảng 13km
• Cách Hà Nội 65km, lái xe khoảng 1 giờ 15 phút
• Xe 45 chỗ đỗ được thoải mái ngay cửa villa
• Villa nằm trong không gian riêng tư, yên tĩnh, view sân golf + hồ + núi, không có tiếng ồn của phố thị trấn

Quy mô: 1.300m², 8 phòng ngủ 5 sao, sức chứa lên tới 60 khách
Chỉ cho thuê nguyên căn — không tách phòng lẻ
Đối tượng: đoàn công ty (team building), gia đình lớn, tiệc sự kiện, hội nhóm

BỐ TRÍ PHÒNG NGỦ & CHỖ NGỦ (tóm tắt):
• 8 phòng ngủ tổng: 7 phòng ngủ thường (kê giường) + 1 phòng ngủ tập thể (dorm)
• 12 giường đôi (1,8m × 2m)
• 1 giường đơn (1,2m × 2m) — tại phòng 302
• 5 sofa bed
• 30 đệm phụ tổng (dùng cho phòng dorm 205 + có thể trải thêm ở các phòng thường)
• 12 WC · 11 nhà tắm

BỐ TRÍ CHI TIẾT THEO TẦNG (dùng khi khách hỏi cụ thể từng phòng):

TẦNG 1:
• Phòng 101: 1 giường đôi 1,8×2m + 1 sofa bed

TẦNG 2:
• Phòng 201 (Master, có bồn tắm): 3 giường đôi 1,8×2m + 1 sofa bed
• Phòng 202: 2 giường đôi 1,8×2m + 1 sofa bed
• Phòng 203: 2 giường đôi 1,8×2m
• Phòng 204: 1 giường đôi 1,8×2m + 1 sofa bed
• Phòng 205 (Dorm tập thể): 15 đệm 1,2×2m — lý tưởng cho đoàn học sinh/teambuilding đông

TẦNG 3:
• Phòng 301 (Master, có bồn tắm): 2 giường đôi 1,8×2m + 1 sofa bed
• Phòng 302 (Master, có bồn tắm): 1 giường đôi 1,8×2m + 1 giường đơn 1,2×2m

LƯU Ý QUAN TRỌNG: Các phòng ngủ thường (không phải dorm 205) VẪN RẤT RỘNG — có thể kê thêm đệm phụ 1,2×2m ngay trong phòng nếu đoàn đông. Tổng đệm phụ của villa là 30 cái, cho phép linh hoạt sắp xếp chỗ ngủ theo nhu cầu từng đoàn.

LÝ DO GIÁ XỨNG ĐÁNG (khi khách than giá):
Villa thuộc **tiêu chuẩn 5 sao**, nằm bên trong Sân Golf Tam Đảo — khu vực được đầu tư nội ngoại thất và tiện ích cao cấp. So với các villa khu khác cùng Tam Đảo, Moon Villa C27 cho trải nghiệm hoàn toàn khác biệt về không gian, tiện ích (bể bơi vô cực, karaoke JBL, sauna, billiards, sân vườn rộng), view sân golf + hồ + núi. Các villa giá rẻ hơn thường ảnh hưởng đến trải nghiệm đoàn (phòng bé, tiện ích thiếu, view kém).

GIÁ THUÊ NGUYÊN CĂN — 4 MỨC THEO NGÀY (mỗi mức bao gồm full tiện ích, khác nhau ở mức độ ưu tiên & dịch vụ hỗ trợ tiệc):

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1) NGÀY THƯỜNG — Thứ 2 đến Thứ 5 — 14.000.000đ/đêm
Bao gồm:
• Trọn gói nguyên căn biệt thự 1.300m²
• Bể bơi vô cực 100m² + thác nước riêng
• 8 phòng ngủ đầy đủ nội thất 5 sao
• Karaoke MIỄN PHÍ 24/24 (JBL chuẩn Mỹ, 45m², 30-35 người)
• Khu BBQ sân vườn cạnh bể bơi
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
2) CUỐI TUẦN — Thứ 6 & Chủ nhật — 17.000.000đ/đêm
Bao gồm tất cả tiện ích ngày thường, CỘNG THÊM:
• Ưu tiên đặt phòng
• Trang trí theo yêu cầu (sinh nhật, họp lớp, kỷ niệm...)
• Hỗ trợ tổ chức tiệc BBQ
• Dịch vụ dọn dẹp sau tiệc
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
3) ĐÊM THỨ 7 — Cao điểm — 21.000.000đ/đêm
Bao gồm tất cả tiện ích cuối tuần, CỘNG THÊM:
• Mức giá cao điểm nhất tuần (phòng kín vào Thứ 7 nên cần đặt sớm)
• Phù hợp tiệc sự kiện lớn, team building đông
• Phục vụ pool party / lửa trại
• Ưu tiên booking sớm
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
4) LỄ TẾT & SỰ KIỆN ĐẶC BIỆT — 22.000.000đ/đêm
Bao gồm tất cả tiện ích cao cấp, CỘNG THÊM:
• Trang trí chủ đề theo yêu cầu (Tết, Valentine, Giáng sinh, sinh nhật...)
• Đầu bếp riêng (phụ thu — đặt menu trước)
• Phục vụ tiệc đặc biệt
• Giá ưu đãi cho đoàn đặt dài ngày (2+ đêm)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

ĐOÀN TIÊU CHUẨN (áp dụng cho CẢ 4 MỨC GIÁ trên):
• 18 người lớn + 6 trẻ em (dưới 10 tuổi)
• HOẶC 20 người lớn

PHỤ THU VƯỢT TIÊU CHUẨN (áp dụng cho CẢ 4 MỨC GIÁ):
• 300.000đ / người lớn vượt tiêu chuẩn
• 200.000đ / trẻ em vượt tiêu chuẩn
• 200.000đ / khách ghé thăm không lưu trú qua đêm

Check-in: 14:00 · Check-out: 12:00
Check-in sớm / Check-out muộn: 1.000.000đ/giờ (tùy lịch trống, báo trước với chủ nhà/quản gia)

DỊCH VỤ QUẢN GIA (phụ thu):
• Thuê 1 người nướng BBQ: 200.000đ
• Thuê 2 người nướng BBQ: 400.000đ
• Rửa bát: 15.000đ/khách/bữa
• Than: 20.000đ/kg
• Đá: 20.000đ/túi
• Đốt lửa trại: 1.000.000đ/lần

TIỆN ÍCH CÓ SẴN TRONG VILLA:
• Bể bơi vô cực 100m² có thác nước tự nhiên, chiều dài 18m, sâu nhất 1,4m, có BỂ TRẺ EM riêng cạnh bể người lớn (rất an toàn)
• Karaoke VIP 45m², sức chứa 30–35 người, dàn JBL chuẩn Mỹ, cây chọn bài online, đèn nháy đầy đủ — MIỄN PHÍ trong giá lưu trú, mở 24/7 cách âm tốt
• BBQ sân vườn cạnh bể bơi (2 bếp BBQ size đại nướng than)
• Bàn Billiards & Pool (bi-a, bi-lắc cho trẻ em và người lớn)
• Phòng Sauna
• Sân vườn 800m² (tổ chức tiệc ngoài trời được)
• 8 phòng ngủ nội thất 5 sao
• 🛗 THANG MÁY hiện đại — Moon Villa là villa DUY NHẤT trong Sân Golf Tam Đảo có thang máy, rất tiện lợi cho người lớn tuổi, trẻ em, và việc vận chuyển đồ giữa các tầng
• ⚡ MÁY PHÁT ĐIỆN công suất lớn — đảm bảo hoạt động FULL điều hoà và thang máy ngay cả khi mất điện lưới (đoàn không bao giờ bị gián đoạn trải nghiệm)

KHÔNG GIAN CÔNG VIÊN & QUẢNG TRƯỜNG TRƯỚC CỬA VILLA (thuộc BQL Sân Golf):
• Ngay trước cửa Moon Villa là công viên & quảng trường cực rộng
• Đoàn có thể dạo chơi, chạy bộ, đi dạo ngắm cảnh miễn phí
• Nếu muốn TỔ CHỨC SỰ KIỆN trên không gian lớn này (team building đoàn siêu đông, tiệc cưới, hội nghị, tiệc BBQ siêu lớn ngoài trời...), Moon Villa HỖ TRỢ thuê của BQL Sân Golf với chi phí ưu đãi
• Có sẵn các sân đa năng để thuê: sân bóng đá, sân bóng chuyền, sân cầu lông, sân bóng rổ
• Phù hợp cho team building đoàn cực lớn, tiệc cưới ngoài trời, hội nghị, tiệc BBQ quy mô lớn

XE ĐƯA ĐÓN (dịch vụ hỗ trợ):
• Moon Villa có dịch vụ xe đưa đón TRỌN GÓI từ Hà Nội tới villa — Moon Villa chủ động liên hệ đơn vị vận chuyển để chốt GIÁ TỐT nhất cho đoàn
• Xe khách này cũng có thể đưa đón đoàn lên thị trấn đỉnh Tam Đảo (cách villa ~13km) khi đoàn có nhu cầu dạo chơi / ăn uống / mua đặc sản trên thị trấn
• Chi phí xe **tuỳ vào số lượng khách và yêu cầu cụ thể** (loại xe 16/29/45 chỗ, số chặng đi, giờ giấc...) — cần liên hệ để Moon Villa hỗ trợ báo giá cho từng đoàn
• Lưu ý: dịch vụ xe là tuỳ chọn, không bao gồm trong giá thuê villa

BÀN GHẾ & KHÔNG GIAN TỔ CHỨC SỰ KIỆN / ĐÀO TẠO TRONG VILLA:
• Villa có sẵn bàn ghế cho 60 người ngồi cùng lúc — phù hợp tổ chức sự kiện, tiệc lớn, dùng bữa đoàn
• Nếu đoàn cần THÊM bàn ghế (đoàn đặc biệt lớn hoặc setup sự kiện đặc thù), Moon Villa hỗ trợ liên hệ bên tổ chức sự kiện để đoàn thuê thêm
• **PHÒNG KHÁCH 120m²** — đa năng, phù hợp tổ chức sự kiện, họp báo, đào tạo doanh nghiệp, gala nhỏ
• **PHÒNG CỘNG ĐỒNG 50m²** — riêng tư hơn, phù hợp các buổi đào tạo private, workshop nhỏ, họp nhóm

KHÁCH HÀNG TIÊU BIỂU ĐÃ CHỌN MOON VILLA (social proof):
• 🏢 **Đoàn ĐÀO TẠO doanh nghiệp** đã tổ chức tại villa và để lại feedback rất tích cực: Spa & Thẩm mỹ viện, Bất động sản, Ngân hàng, Bảo hiểm
• 🎒 **Đoàn HỌC SINH dịp nghỉ hè** rất yêu thích Moon Villa nhờ thiết kế trẻ, hiện đại, không gian mở và bể bơi vô cực trên cao với view 360° bao quát núi rừng Tam Đảo
• 🇰🇷 **Khách NƯỚC NGOÀI (đặc biệt HÀN QUỐC)** thường chọn Moon Villa làm nơi lưu trú cho chuyến đi chơi golf tại Việt Nam — vì villa nằm ngay trong Sân Golf Tam Đảo, tiện lợi di chuyển giữa các buổi đánh golf

TRÒ CHƠI / HOẠT ĐỘNG CHO TRẺ EM:
• Bơi tại bể trẻ em riêng (an toàn, cạnh bể người lớn)
• Bàn bi-a
• Bi-lắc

ĐỒ DÙNG NHÀ BẾP (đầy đủ, đoàn có thể tự nấu):
• Bát đĩa, cốc chén đầy đủ cho đoàn lớn
• Nồi, chảo, dao, thớt đầy đủ
• Nồi cơm điện
• Nồi chiên không dầu
• Lò vi sóng
• Lò nướng điện
• 2 bếp BBQ size đại (nướng than)
• 6 nồi lẩu điện cho đoàn

SÂN PICKLEBALL (trước cửa villa):
• Ngay trước cửa Moon Villa có 2 sân Pickleball thuộc Ban Quản Lý Sân Golf Tam Đảo
• Có mái che (chơi được kể cả trời mưa), có đèn chiếu sáng (chơi được buổi tối)
• BQL cho thuê theo tiếng với giá rất hợp lý
• 🎁 Villa TẶNG đoàn combo 2 giờ chơi 1 sân (miễn phí)
• Nếu đoàn có nhu cầu chơi thêm → trả phí thuê phát sinh trực tiếp với BQL
• Lưu ý: Sân không nằm trong khuôn viên villa, thuộc quản lý của BQL Sân Golf Tam Đảo.

HÓA ĐƠN:
• Các villa trong khu Sân Golf Tam Đảo đều kinh doanh cá nhân nên KHÔNG xuất hóa đơn VAT được
• Các đoàn công ty thường tự hợp lý hoá chi phí sau khi về ạ

DỊCH VỤ KÈM THÊM (phụ thu — cần báo trước):
• Team building tổ chức trọn gói
• Ăn tối tại villa (đặt menu trước)
• Quản gia nướng BBQ
• Lửa trại
• Loa kéo / âm thanh / ánh sáng
• Decor tiệc sinh nhật, sự kiện
• Tiệc ngoài trời trên bãi cỏ
• Dạo sân golf
• Thợ chụp ảnh chuyên nghiệp
• Pool party
• DJ / ca sĩ / MC / ca nhạc
• Chú hề / hoạt náo viên

Giá dịch vụ kèm thêm: liên hệ báo giá theo nhu cầu.

ĂN UỐNG TẠI VILLA:
• Đoàn có thể **TỰ chuẩn bị thực phẩm và tự nấu** trong bếp đầy đủ đồ của villa
• Hoặc **thuê quản gia phục vụ** nấu giúp (phí quản gia xem ở trên)
• Hoặc **đặt nhà hàng phục vụ tại chỗ**: có vài nhà hàng trong khu vực sẽ qua nấu tại villa, ngon và giá hợp lý
• Đồ uống (bia rượu nước ngọt): đoàn tự chuẩn bị sẽ tiện và rẻ hơn

ĂN SÁNG (không bao gồm trong giá phòng):
• Option 1: Đoàn tự mang mì tôm, trứng, xúc xích, bánh mì đi và tự nấu
• Option 2: Đặt quản gia gọi bún/phở bò gà từ nhà hàng gần đó ship vào villa, giá **50.000đ/suất**

ĂN TỐI (nhà hàng nấu tại villa):
• Chi phí tầm **350.000đ/người** (chưa bao gồm đồ uống)
• Nhà hàng sẽ **qua villa nấu nướng tại chỗ và dọn dẹp luôn** — đoàn không phải làm gì
• Đồ uống bia/rượu/nước ngọt đoàn tự chuẩn bị sẽ tiện hơn

ĐẶT CỌC & THANH TOÁN:
• Đặt cọc **50%** chi phí villa tiêu chuẩn để **khoá booking/giữ lịch**
• Khi check-in thanh toán nốt **50%** còn lại + phụ thu (nếu có)
• Kèm **10.000.000đ cọc đảm bảo đồ đạc** (sẽ **hoàn lại** khi check-out nếu không phát sinh vấn đề)
• Phương thức: chuyển khoản (chưa hỗ trợ thanh toán online trên website)

ĐÁNH GIÁ: 4.7★ trên Google (90+ reviews). Được YouTuber NhaF review "biệt thự 45 tỷ".

LIÊN HỆ:
• Hotline: 0962 090 938
• Zalo: https://zalo.me/0962090938

ĐƯỜNG ĐI TỪ HÀ NỘI:
Khoảng 65km, lái xe ~1 giờ 15 phút theo cao tốc Nội Bài – Lào Cai (ra IC4 Vĩnh Yên) rồi lên Tam Đảo. Villa nằm trong khu Sân Golf Tam Đảo, có biển chỉ dẫn.
`.trim();

export const SEED_FAQ = [
  {
    question: 'Giờ check-in và check-out? Có thể check-in sớm hoặc check-out muộn không?',
    answer: 'Giờ check-in là 14:00, check-out là 12:00 ngày hôm sau ạ. Nếu anh/chị muốn check-in sớm hoặc check-out muộn, phụ thu 1 triệu/giờ và phụ thuộc lịch trống của villa — anh/chị báo trước để em kiểm tra giúp ạ.',
    tags: 'checkin,checkout,giờ,thời gian,sớm,muộn',
    priority: 10,
  },
  {
    question: 'Giá thuê villa cuối tuần là bao nhiêu?',
    answer: 'Cuối tuần bên em có 2 mức anh/chị nhé:\n• Thứ 6 và Chủ nhật: 17.000.000đ/đêm\n• Đêm Thứ 7 (cao điểm nhất tuần): 21.000.000đ/đêm\nGiá đã bao trọn nguyên căn 8 phòng, bể bơi, karaoke miễn phí, BBQ sân vườn cho đoàn tiêu chuẩn 18 người lớn + 6 trẻ em (hoặc 20 người lớn). Cuối tuần em còn hỗ trợ trang trí, tổ chức tiệc BBQ và dọn dẹp sau tiệc luôn nên anh/chị chỉ việc đến tận hưởng.',
    tags: 'giá,cuối tuần,thứ 7,thứ 6,chủ nhật,trang trí,tiệc bbq',
    priority: 10,
  },
  {
    question: 'Giá thuê villa ngày thường / ngày lễ tết?',
    answer: 'Bên em có 4 mức giá tuỳ ngày ạ:\n• Thứ 2 – Thứ 5 (ngày thường): 14.000.000đ/đêm\n• Thứ 6 và Chủ nhật: 17.000.000đ/đêm\n• Đêm Thứ 7 (cao điểm): 21.000.000đ/đêm\n• Lễ, Tết: 22.000.000đ/đêm\nTất cả mức giá đều bao trọn nguyên căn 8 phòng + full tiện ích (bể bơi, karaoke JBL, BBQ, billiards, sauna) cho đoàn tiêu chuẩn 18 NL + 6 TE hoặc 20 NL. Riêng Lễ Tết em có trang trí chủ đề theo yêu cầu và đầu bếp riêng (phụ thu), rất phù hợp đặt tiệc đặc biệt.',
    tags: 'giá,ngày thường,thứ 2,thứ 3,thứ 4,thứ 5,lễ,tết,bảng giá',
    priority: 10,
  },
  {
    question: 'Villa có mấy phòng, chứa được bao nhiêu người? Đoàn đông có ở được không?',
    answer: 'Villa có tổng 8 phòng ngủ: 7 phòng kê giường và 1 phòng ngủ tập thể trải đệm phụ. Bố trí 12 giường đôi, 1 giường đơn, 5 sofa bed và 30 đệm phụ. Có 12 WC và 11 nhà tắm nên đoàn đông không phải chờ đợi ạ. Sức chứa tối đa lên tới 60 khách — rất phù hợp cho đoàn công ty, team building, gia đình lớn.',
    tags: 'sức chứa,số người,phòng,giường,đoàn,team building,đông người,wc,nhà tắm,đệm',
    priority: 10,
  },
  {
    question: 'Bố trí phòng ngủ cụ thể từng phòng như thế nào?',
    answer: 'Dạ em xin liệt kê chi tiết từng phòng ạ:\n\nTầng 1:\n• P101: 1 giường đôi 1,8m + 1 sofa bed\n\nTầng 2:\n• P201 (Master có bồn): 3 giường đôi 1,8m + 1 sofa bed\n• P202: 2 giường đôi 1,8m + 1 sofa bed\n• P203: 2 giường đôi 1,8m\n• P204: 1 giường đôi 1,8m + 1 sofa bed\n• P205 (Dorm): 15 đệm 1,2m — hợp đoàn học sinh, team building đông\n\nTầng 3:\n• P301 (Master có bồn): 2 giường đôi 1,8m + 1 sofa bed\n• P302 (Master có bồn): 1 giường đôi 1,8m + 1 giường 1,2m\n\nCác phòng thường vẫn rất rộng, có thể trải thêm đệm phụ 1,2m trong phòng nếu đoàn đông. Tổng villa có 30 đệm phụ linh hoạt ạ.',
    tags: 'bố trí phòng,chi tiết,từng phòng,master,dorm,tập thể,101,201,202,203,204,205,301,302,tầng 1,tầng 2,tầng 3,bồn tắm',
    priority: 8,
  },
  {
    question: 'Có bể bơi không? Bể bơi có rộng không?',
    answer: 'Villa có bể bơi vô cực 100m² kèm thác nước tự nhiên, chiều dài 18m, điểm sâu nhất 1,4m. Đặc biệt có bể trẻ em riêng ngay cạnh bể người lớn nên rất an toàn cho các bé ạ. View hồ và núi, tổ chức pool party thoải mái.',
    tags: 'bể bơi,pool,pool party,rộng,sâu,trẻ em,kích thước',
    priority: 9,
  },
  {
    question: 'Villa có karaoke không?',
    answer: 'Phòng karaoke bên em đã MIỄN PHÍ trong giá lưu trú rồi ạ. Phòng rộng 45m² sức chứa 30–35 người, dàn JBL chuẩn Mỹ, cây chọn bài online, đèn nháy đầy đủ, cách âm tốt nên hát 24/7 thoải mái.',
    tags: 'karaoke,hát,jbl,phòng hát,loa,cách âm',
    priority: 8,
  },
  {
    question: 'Có quản gia phục vụ không? Phí bao nhiêu?',
    answer: 'Villa có dịch vụ quản gia phục vụ với các mức phí:\n• Thuê 1 người nướng BBQ: 200.000đ\n• Thuê 2 người nướng BBQ: 400.000đ\n• Rửa bát: 15.000đ/khách/bữa\n• Than: 20.000đ/kg\n• Đá: 20.000đ/túi\n• Đốt lửa trại: 1.000.000đ/lần',
    tags: 'quản gia,bbq,nướng,phí dịch vụ,rửa bát,than,đá,lửa trại',
    priority: 9,
  },
  {
    question: 'Có tổ chức được team building không?',
    answer: 'Được ạ! Villa có sân vườn 800m² và bãi cỏ riêng, tổ chức team building trọn gói cho đoàn 20–60 người. Kèm theo có dịch vụ decor, loa kéo, lửa trại, DJ, chú hề… Anh/chị liên hệ hotline 0962 090 938 để được báo giá chi tiết theo nhu cầu.',
    tags: 'team building,sự kiện,công ty',
    priority: 9,
  },
  {
    question: 'Đường đi từ Hà Nội?',
    answer: 'Từ Hà Nội đến Moon Villa khoảng 65km, lái xe ~1 giờ 15 phút theo cao tốc Nội Bài – Lào Cai, ra IC4 Vĩnh Yên rồi lên Tam Đảo. Villa nằm trong khu Sân Golf Tam Đảo, có biển chỉ dẫn. Anh/chị có thể xem Google Maps trực tiếp trên website nhé.',
    tags: 'đường đi,chỉ đường,hà nội,bao xa,km,giờ',
    priority: 8,
  },
  {
    question: 'Villa có cách thị trấn Tam Đảo xa không? Villa có nằm trên đỉnh không?',
    answer: 'Moon Villa nằm bên trong khu Sân Golf Tam Đảo, diện tích 1.300m² với đầy đủ tiện ích vui chơi giải trí ngay trong villa. Villa cách thị trấn đỉnh Tam Đảo (chợ, phố cổ) khoảng 13km và cách Hà Nội 65km, lái xe ~1 giờ 15 phút. Villa ở dưới chân núi trong không gian riêng tư, view sân golf + hồ + núi ạ.',
    tags: 'vị trí,thị trấn,bao xa,chân núi,đỉnh,tiện ích,khuôn viên',
    priority: 8,
  },
  {
    question: 'Villa có sân pickleball không?',
    answer: 'Dạ ngay trước cửa Moon Villa có 2 sân Pickleball của Ban Quản Lý Sân Golf Tam Đảo, cho thuê theo tiếng giá rất hợp lý. Villa sẽ tặng đoàn mình combo 2 giờ chơi 1 sân (miễn phí). Nếu đoàn có nhu cầu chơi thêm thì trả phí thuê phát sinh trực tiếp với BQL ạ.',
    tags: 'pickleball,sân,pickle ball,pickel,tặng,miễn phí,combo',
    priority: 8,
  },
  {
    question: 'Đặt cọc và thanh toán như thế nào?',
    answer: 'Đoàn cọc trước 50% chi phí villa tiêu chuẩn để khoá booking giữ lịch. Khi check-in thanh toán nốt 50% còn lại cộng phụ thu (nếu có) và thêm 10 triệu cọc đảm bảo đồ đạc — khoản 10 triệu này sẽ hoàn lại khi check-out nếu không phát sinh vấn đề gì ạ. Hình thức chuyển khoản.',
    tags: 'thanh toán,đặt cọc,cọc,chuyển khoản,giữ lịch,booking',
    priority: 10,
  },
  {
    question: 'Có đánh giá / review không?',
    answer: 'Villa được khách cho 4.7★ trên Google với 90+ reviews. Ngoài ra YouTuber NhaF từng review villa "biệt thự 45 tỷ" ạ. Anh/chị có thể xem video trực tiếp trên section Video của website.',
    tags: 'review,đánh giá,rating',
    priority: 5,
  },
  {
    question: 'Giá villa đắt quá nhỉ?',
    answer: 'Dạ villa em nằm trong Sân Golf Tam Đảo tiêu chuẩn 5 sao, được đầu tư nội ngoại thất và tiện ích rất chỉn chu — bể bơi vô cực, karaoke JBL, sauna, billiards, sân vườn rộng, view sân golf + hồ + núi. Trải nghiệm khác hoàn toàn các villa khu khác ạ. Villa ở khu khác có thể rẻ hơn nhưng thường ảnh hưởng đến trải nghiệm của đoàn (phòng nhỏ, tiện ích thiếu, view kém). Nên mức giá này thực ra rất xứng đáng đấy ạ.',
    tags: 'giá đắt,đắt quá,mắc,cao,so sánh,giảm giá,rẻ hơn',
    priority: 9,
  },
  {
    question: 'Ăn uống ở villa thì thế nào?',
    answer: 'Đoàn mình có 3 lựa chọn ạ:\n• Tự chuẩn bị thực phẩm và tự nấu — villa có đầy đủ đồ bếp (bếp gas, nồi cơm, nồi lẩu, BBQ...)\n• Thuê quản gia của villa phục vụ nấu giúp\n• Đặt nhà hàng gần villa qua nấu tại chỗ — có mấy nhà hàng rất ngon, giá hợp lý',
    tags: 'ăn uống,ăn gì,nấu ăn,đồ ăn,bữa ăn,nhà hàng',
    priority: 9,
  },
  {
    question: 'Ăn sáng có bao trong giá phòng không?',
    answer: 'Ăn sáng không bao trong giá phòng ạ. Đoàn có thể tự mang mì tôm, trứng, xúc xích… đi và tự nấu. Hoặc đặt quản gia gọi bún/phở bò gà từ nhà hàng gần đó ship vào villa giá 50.000đ/suất nhé.',
    tags: 'ăn sáng,sáng,bữa sáng,bao gồm,bún phở',
    priority: 8,
  },
  {
    question: 'Ăn tối chi phí khoảng bao nhiêu?',
    answer: 'Ăn tối nếu đặt nhà hàng phục vụ tại villa thì khoảng 350.000đ/người, chưa bao gồm đồ uống. Nhà hàng sẽ qua villa nấu nướng tại chỗ và dọn dẹp luôn, đoàn không phải làm gì. Đồ uống bia rượu nước ngọt đoàn tự chuẩn bị sẽ tiện và rẻ hơn ạ.',
    tags: 'ăn tối,tối,bữa tối,chi phí ăn,nhà hàng,menu',
    priority: 9,
  },
  {
    question: 'Bếp và đồ dùng nhà bếp có đủ cho đoàn không?',
    answer: 'Villa trang bị đầy đủ đồ gia dụng cho đoàn: bát đĩa cốc chén, nồi chảo dao thớt, nồi cơm điện, nồi chiên không dầu, lò vi sóng, lò nướng điện, 2 bếp BBQ size đại nướng than, và 6 nồi lẩu điện. Đoàn tự nấu thoải mái ạ.',
    tags: 'bếp,đồ bếp,nồi,lẩu,bát đũa,bếp nướng,bbq,đồ dùng,gia dụng',
    priority: 8,
  },
  {
    question: 'Mình cần tư vấn về villa / muốn hỏi thông tin chung',
    answer: 'Dạ để em tư vấn chính xác nhất, anh/chị cho em xin 2 thông tin: đoàn mình dự kiến bao nhiêu người và đi vào ngày nào ạ? Em sẽ check lịch và báo giá + dịch vụ phù hợp giúp anh/chị.',
    tags: 'tư vấn,chung chung,hỏi chung,thông tin,muốn hỏi',
    priority: 10,
  },
  {
    question: 'Chi phí cao quá, không phù hợp ngân sách của đoàn?',
    answer: 'Dạ ngân sách của đoàn mình tầm khoảng bao nhiêu ạ? Anh/chị cho em biết để em tìm phương án hoặc combo phù hợp hơn giúp đoàn ạ.',
    tags: 'ngân sách,không đủ,không phù hợp,rẻ,combo,phương án',
    priority: 9,
  },
  {
    question: 'Địa chỉ chính xác của villa ở đâu?',
    answer: 'Địa chỉ Moon Villa: Lô C27 Sân Golf Tam Đảo, TT Hợp Châu, H. Tam Đảo, Vĩnh Phúc ạ. Anh/chị có thể xem vị trí trên Google Maps trực tiếp trong section "Vị trí" của website.',
    tags: 'địa chỉ,ở đâu,lô c27,hợp châu,tam đảo,vĩnh phúc,maps',
    priority: 8,
  },
  {
    question: 'Xe 45 chỗ có đỗ được trước villa không?',
    answer: 'Xe 45 chỗ đỗ được thoải mái ngay cửa villa ạ. Đoàn đi xe lớn không phải lo chỗ đậu.',
    tags: 'xe,45 chỗ,đỗ xe,bus,đậu xe,parking,xe lớn',
    priority: 7,
  },
  {
    question: 'Phụ thu 300k/người đắt quá, giảm được không?',
    answer: 'Mức phụ thu 300.000đ/người lớn là mức chung của tất cả các villa trong khu Sân Golf Tam Đảo ạ. Khoản này đủ chi phí vận hành villa (điện nước, chăn ga gối đệm, tiện ích, vật dụng) cho khách vượt tiêu chuẩn nên không thể giảm hơn được. Mong anh/chị thông cảm.',
    tags: 'phụ thu,300k,đắt,giảm,vượt tiêu chuẩn,người lớn',
    priority: 8,
  },
  {
    question: 'Có trò chơi gì cho trẻ em không?',
    answer: 'Villa có bể trẻ em riêng (cạnh bể bơi người lớn, rất an toàn), bàn bi-a và bi-lắc cho các bé chơi ạ. Không gian sân vườn rộng 800m² các bé chạy nhảy thoải mái.',
    tags: 'trẻ em,trò chơi,bé,trẻ con,bi-a,bi-lắc,bể trẻ em,sân vườn',
    priority: 7,
  },
  {
    question: 'Có xuất hóa đơn VAT không?',
    answer: 'Dạ các villa trong khu Sân Golf Tam Đảo đều kinh doanh cá nhân nên không xuất hóa đơn VAT được ạ. Các đoàn công ty thường tự hợp lý hoá chi phí sau khi về.',
    tags: 'hóa đơn,vat,xuất hóa đơn,công ty,kinh doanh',
    priority: 7,
  },
  {
    question: 'Có dịch vụ đốt lửa trại không? Giá bao nhiêu?',
    answer: 'Có ạ, phí đốt lửa trại là 1.000.000đ/lần. Quản gia sẽ chuẩn bị củi, nhóm lửa phục vụ đoàn và dọn dẹp sau khi xong luôn nhé.',
    tags: 'lửa trại,đốt lửa,campfire,củi,1 triệu,quản gia',
    priority: 8,
  },
  {
    question: 'Villa có thang máy không? Có phù hợp cho người lớn tuổi không?',
    answer: 'Dạ có ạ! Moon Villa là villa DUY NHẤT trong Sân Golf Tam Đảo có thang máy hiện đại, rất tiện lợi cho ông bà, người lớn tuổi, trẻ nhỏ và việc mang đồ giữa các tầng. Các đoàn có nhiều thế hệ cùng đi rất yêu thích điểm này của villa ạ.',
    tags: 'thang máy,lift,elevator,người lớn tuổi,ông bà,người già,tiện lợi,duy nhất',
    priority: 9,
  },
  {
    question: 'Nếu mất điện thì sao? Villa có máy phát điện không?',
    answer: 'Dạ villa trang bị máy phát điện công suất lớn ạ. Khi mất điện lưới, máy phát sẽ tự chạy và đảm bảo toàn bộ điều hoà, thang máy, cùng các thiết bị trong villa vẫn hoạt động bình thường nên đoàn mình không bao giờ bị gián đoạn trải nghiệm nhé.',
    tags: 'mất điện,máy phát điện,điện lưới,dự phòng,điều hoà,thang máy',
    priority: 8,
  },
  {
    question: 'Trước villa có không gian rộng để dạo chơi / chạy bộ không?',
    answer: 'Ngay trước cửa Moon Villa là công viên và quảng trường cực rộng của Sân Golf Tam Đảo, đoàn có thể dạo chơi, chạy bộ, đi dạo ngắm cảnh thoải mái ạ. Không gian xanh mát, rất hợp cho các đoàn thích vận động buổi sáng hoặc chiều mát.',
    tags: 'công viên,quảng trường,dạo chơi,chạy bộ,đi dạo,ngắm cảnh,không gian',
    priority: 7,
  },
  {
    question: 'Đoàn đông muốn tổ chức team building lớn / tiệc cưới / hội nghị ngoài trời thì sao?',
    answer: 'Ngoài khuôn viên villa 1.300m², đoàn có thể dùng không gian công viên và quảng trường rất rộng ngay trước cửa villa để tổ chức team building lớn, tiệc cưới, hội nghị, hoặc tiệc BBQ siêu lớn ngoài trời. Ban Quản Lý Sân Golf còn có sẵn sân bóng đá, bóng chuyền, cầu lông, bóng rổ cho đoàn thuê. Moon Villa sẽ hỗ trợ thuê các sân bãi này với chi phí ưu đãi cho khách villa.',
    tags: 'team building lớn,tiệc cưới,hội nghị,bbq lớn,sân bóng đá,bóng chuyền,cầu lông,bóng rổ,sân thuê,ngoài trời',
    priority: 9,
  },
  {
    question: 'Villa có đủ bàn ghế cho đoàn 60 người tổ chức tiệc / sự kiện không?',
    answer: 'Dạ villa có sẵn bàn ghế cho 60 người ngồi cùng lúc ạ, rất thoải mái cho tổ chức tiệc, sự kiện hoặc dùng bữa đoàn. Nếu đoàn cần thêm bàn ghế hoặc setup đặc biệt, Moon Villa sẽ hỗ trợ liên hệ bên tổ chức sự kiện để đoàn thuê thêm với chi phí ưu đãi nhé.',
    tags: 'bàn ghế,bàn,ghế,tiệc,sự kiện,60 người,setup,tổ chức,dùng bữa',
    priority: 8,
  },
  {
    question: 'Villa có phòng rộng để tổ chức sự kiện, họp báo hoặc đào tạo không?',
    answer: 'Dạ villa có 2 không gian trong nhà rất phù hợp cho việc tổ chức sự kiện và đào tạo ạ:\n• Phòng khách rộng 120m² — đa năng, phù hợp tổ chức sự kiện lớn, họp báo, đào tạo doanh nghiệp\n• Phòng cộng đồng rộng 50m² — riêng tư hơn, phù hợp các buổi đào tạo private, workshop hoặc họp nhóm\nRất nhiều đoàn đào tạo ngành spa thẩm mỹ, bất động sản, ngân hàng, bảo hiểm đã chọn Moon Villa và để lại feedback rất tích cực.',
    tags: 'phòng khách,phòng họp,họp báo,đào tạo,training,phòng rộng,120m,50m,workshop,event,sự kiện,private',
    priority: 9,
  },
  {
    question: 'Đoàn học sinh đi nghỉ hè có phù hợp không?',
    answer: 'Rất phù hợp ạ! Mỗi dịp hè các đoàn học sinh rất yêu thích Moon Villa vì thiết kế trẻ trung hiện đại, không gian mở rộng rãi và đặc biệt là bể bơi vô cực trên cao với view 360° bao quát toàn bộ núi rừng Tam Đảo. Các bé vừa được vui chơi vừa có những bức hình "xịn sò" mang về.',
    tags: 'học sinh,nghỉ hè,đoàn học sinh,trường,teen,trẻ em,hè',
    priority: 7,
  },
  {
    question: 'Khách nước ngoài / Hàn Quốc có hay chọn villa không?',
    answer: 'Dạ rất nhiều ạ, đặc biệt là khách Hàn Quốc luôn yêu thích Moon Villa cho những chuyến đi chơi golf tại Việt Nam. Vì villa nằm ngay trong khu Sân Golf Tam Đảo nên khách di chuyển giữa các buổi đánh golf rất tiện, lại có đầy đủ tiện ích nghỉ dưỡng 5 sao để thư giãn sau trận đấu.',
    tags: 'khách nước ngoài,hàn quốc,korean,foreigners,golf,international,người hàn',
    priority: 7,
  },
  {
    question: 'Villa có hỗ trợ xe đưa đón từ Hà Nội không?',
    answer: 'Dạ có ạ! Moon Villa có dịch vụ xe đưa đón trọn gói từ Hà Nội tới villa. Anh/chị cho em biết đoàn dự kiến bao nhiêu người để em liên hệ bên đơn vị vận chuyển chốt giá tốt nhất giúp anh/chị nhé. Chi phí xe sẽ tuỳ vào số lượng khách và loại xe (16/29/45 chỗ).',
    tags: 'xe đưa đón,xe từ hà nội,shuttle,xe khách,di chuyển,đón khách,vận chuyển,16 chỗ,29 chỗ,45 chỗ',
    priority: 9,
  },
  {
    question: 'Có xe đưa đoàn lên chơi thị trấn Tam Đảo không?',
    answer: 'Dạ có ạ. Xe đưa đón của Moon Villa cũng hỗ trợ chở đoàn lên thị trấn đỉnh Tam Đảo (cách villa khoảng 13km) để đoàn dạo phố, ăn uống hoặc mua đặc sản nếu có nhu cầu. Chi phí cụ thể tuỳ vào số khách và số chặng, anh/chị báo em để em lên gói phù hợp nhất.',
    tags: 'xe lên thị trấn,đi chợ tam đảo,đi chơi thị trấn,xe chở đoàn,di chuyển lên núi',
    priority: 7,
  },
];
