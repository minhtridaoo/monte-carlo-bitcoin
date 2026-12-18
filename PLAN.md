# Kế hoạch hoàn thiện báo cáo và slide – Nhóm 02 (cập nhật 18/12/2026)

> Thành viên: **Đào Xuân Minh Trí** (24521826, nhóm trưởng) · **Giảng Thế Anh** (24520092) · **Nguyễn Nhất Anh** (24520113).
> Đọc trước: [TONG_QUAN.md](TONG_QUAN.md) (mục 2b: kết quả chính) và mục 1 dưới đây (yêu cầu của giảng viên).
> 📢 **Thông báo của giảng viên (16/12/2026), thay cho phần "sản phẩm cần nộp" trong file hướng dẫn cũ:**
> 1. **Học bù:** sáng thứ Ba **22/12/2026**, từ 8:15, phòng học cũ.
> 2. **Nộp tiểu luận: 3 file** gồm **báo cáo chính**, **file trình chiếu (không nén zip)** và **video trình chiếu (không tăng tốc)**.
> 3. **Hạn nộp:** **1 ngày sau lịch thi tự luận chính thức** (lúc thông báo chưa có lịch). Nếu thi ngày 05/01/2027 như dự kiến thì hạn là **06/01/2027**. Phải xác nhận lại khi có lịch thi chính thức.
> 4. **Thi cuối kỳ:** tự luận, 75 phút.
>
> Nhóm **thuyết trình online bằng video**: tối đa 6 phút, cả 3 người cùng nói (mục 6).

## 0. Tình trạng (18/12, sau thông báo của giảng viên)

| Sản phẩm phải nộp | File | Trạng thái |
|---|---|---|
| Báo cáo viết (IEEE, 5–6 trang) | `report/Nhóm 02.docx` + `.pdf` | ✅ **bản hoàn thiện, 6 trang** (19/12): 9 hình (có sơ đồ quy trình), 8 bảng, 6 công thức, 17 tài liệu trích theo đúng thứ tự. **Không giao ai sửa nữa** |
| Slide (≤ 12) | `slides/Nhóm 02.pptx` (+ bản PDF) | ✅ **bản nháp 12 slide, có ghi chú người nói**, chờ Nhất Anh duyệt |
| **Video trình chiếu** (≤ 6 phút, không tăng tốc, cả 3 cùng nói) | `Nộp bài/Nhóm 02.mp4` | ❌ **chưa quay** (mục 6) |
| *(Không phải nộp)* Source code | Link GitHub public ở cuối báo cáo | ✅ |

Thư mục nộp `DS101/Đồ án/Nộp bài/` hiện có `Nhóm 02.pdf` (báo cáo chính) và `Nhóm 02.pptx` (trình chiếu); còn thiếu `Nhóm 02.mp4`. Bản `.docx` để sửa nằm ở `report/`. **Khi sửa báo cáo hoặc slide, sửa bản trong repo rồi chép lại vào `Nộp bài/`.**

## 1. Yêu cầu của giảng viên (từ "Phần tổng hợp file teacher") và cách bản nháp đáp ứng

| Yêu cầu | Bản nháp |
|---|---|
| Ghi rõ thực hiện theo hướng nào | Trang 1: "Hướng 3: tự đặt bài toán, tự thu thập dữ liệu" (tối đa 10 điểm) |
| Giới thiệu có **tình hình nghiên cứu trong nước và quốc tế** | Mục I có 2 đoạn: quốc tế [3]–[9], trong nước [10]–[12] (đã kiểm tra là bài báo có thật) |
| Chỉ liệt kê tài liệu **nhóm có đọc và dùng** | 17 tài liệu, đều được trích trong bài. **Mỗi người phải đọc lướt ít nhất tóm tắt các tài liệu thuộc phần mình** |
| Báo cáo **5–6 trang** kể cả tài liệu tham khảo, ngắn hơn hoặc dài hơn là **không đạt** | 6 trang: trang 6 có cột trái đầy, cột phải khoảng một nửa (khoảng 5,7 trang). **Biên an toàn:** thêm tối đa khoảng 1/2 cột, cắt tối đa khoảng 1 cột. Nếu cần sửa thì sửa `report/build/report.js` rồi dựng lại (hướng dẫn ở đầu file), xuất PDF và xem lại số trang |
| Viết thành đoạn văn, tránh gạch đầu dòng không có dẫn nhập | Toàn bộ là đoạn văn |
| Format IEEE, template Word A4 | Theo đúng thông số template IEEE A4: lề trên 19 mm, **lề dưới 43 mm**, lề trái/phải 14,32 mm, 2 cột cách nhau 4,22 mm, Times New Roman 10pt, khối tác giả 3 cột (tên, khoa, trường, thành phố, MSSV), tóm tắt và từ khoá đậm 9pt, đề mục chữ in hoa nhỏ đánh số La Mã, chú thích bảng/hình 8pt, tài liệu tham khảo 8pt (sửa ngày 18/12). Nếu chép sang file template gốc (https://www.ieee.org/conferences/publishing/templates.html) thì số trang có thể đổi, phải kiểm tra lại |
| **Bảng phân công** trong báo cáo | Bảng VIII cuối bài |
| Slide **≤ 12** (kể cả tiêu đề và kết luận), mỗi dòng ≤ 3 line, chữ ≥ 14, tiêu đề đúng nội dung | 12 slide, chữ ≥ 14 (trừ chữ bên trong hình kết quả) |
| Video trình chiếu **≤ 6 phút, cả nhóm cùng nói, không tăng tốc** | Ghi chú người nói ở từng slide: tổng 766 từ, khoảng 5–5,5 phút nếu nói tốc độ bình thường |
| Nộp **3 file** (thông báo 16/12): báo cáo chính, trình chiếu (không zip), video (không tăng tốc); đặt tên `{Nhóm xx}.*`, 1 người nộp | `Nhóm 02.pdf`, `Nhóm 02.pptx`, `Nhóm 02.mp4` |
| Barem: nội dung báo cáo 30%, hình thức 20%, slide + thuyết trình + trả lời 40%, **đặt câu hỏi cho nhóm khác 10%** | Mỗi người chuẩn bị câu hỏi cho nhóm khác (việc C2) |

## 2. Ai "thuộc" phần nào (trình bày và trả lời vấn đáp)

| Người | Thuộc phần | Slide nói | Mục báo cáo | Notebook phải tự chạy lại và hiểu |
|---|---|---|---|---|
| **Trí** | Dữ liệu, RQ2 (Hurst), RQ4 (Nasdaq → FPT) | 1, 2, 3, 5, 10 | I, II.A, II.C, II.F, III.B, III.E | `02_hurst`, `05_exogenous`, `src/crawl_fpt.py` |
| **Thế Anh** | RQ1 (phân phối, biên độ), RQ3 (backtest) | 4, 9, 11 | II.B, II.E, III.A, III.D, V | `01_eda`, `04_backtest`, `src/metrics.py` |
| **Nhất Anh** | Monte Carlo, dự báo, VaR/ES | 6, 7, 8 | II.D, III.C, IV | `03_montecarlo`, `src/simulate.py` |

Câu hỏi vấn đáp mẫu cho từng người: mục 5 của TONG_QUAN.

## 3. Phân công

### 👤 Giảng Thế Anh: **thuộc RQ1, RQ3 và trình bày** (báo cáo đã hoàn thiện, không cần sửa)
| Mã | Việc | Hạn |
|---|---|---|
| A1 | Đọc mục II.B, II.E, III.A, III.D của báo cáo và mục 4, 7 của `KIEN_THUC_DO_AN.md`; giải thích được mọi con số | 24/12 |
| A2 | Tập phần nói của mình trong video (slide 4, 9, 11, khoảng 1 phút 30 giây) | 26/12 |
| A3 | Tự chạy lại notebook 01 và 04, hiểu phần RQ1, RQ3 (mục 2) | 22/12 |
| A4 | Chuẩn bị 2–3 câu hỏi cho nhóm khác (C2) | khi giảng viên tổ chức |

### 👤 Nguyễn Nhất Anh: **chịu trách nhiệm slide và thuyết trình**
| Mã | Việc | Hạn |
|---|---|---|
| N1 | Duyệt `slides/Nhóm 02.pptx`: chỉnh màu, bố cục theo ý nhóm, giữ ≤ 12 slide, chữ ≥ 14, mỗi khối chữ ≤ 3 dòng | 24/12 |
| N2 | Đọc ghi chú người nói (Notes) của từng slide, sửa cho tự nhiên; bấm giờ tổng ≤ 6 phút | 24/12 |
| N3 | Tự chạy lại notebook 03, hiểu phần Monte Carlo (mục 2) | 22/12 |
| N4 | Tổ chức tập và **quay video** theo mục 6, xuất `Nhóm 02.mp4` | 28/12 |

### 👤 Đào Xuân Minh Trí: **nhóm trưởng, kiểm tra và nộp**
| Mã | Việc | Hạn |
|---|---|---|
| T1 | ✅ Đã có thông báo 16/12 (3 file, hạn = sau lịch thi 1 ngày). Còn: theo dõi lịch thi chính thức để chốt ngày nộp | khi có lịch thi |
| T2 | Gửi 2 bạn bản nháp và plan này | 19/12 |
| T3 | Đối chiếu mọi con số trong báo cáo và slide với ô tóm tắt của notebook (báo cáo đã kiểm tra 19/12; còn kiểm tra slide nếu Nhất Anh sửa) | 30/12 |
| T4 | Tự chạy lại notebook 02, 05, hiểu phần mình (mục 2) | 22/12 |
| T5 | Nộp 3 file trong `Nộp bài/` lên Moodle ("Nộp đồ án") | ngày sau lịch thi (dự kiến 06/01/2027) |

### 👥 Chung
| Mã | Việc | Hạn |
|---|---|---|
| C1 | Họp 20–30 phút: mỗi người trình bày phần mình, 2 bạn kia hỏi như giảng viên | 22/12 (sau học bù) |
| C2 | Mỗi người chuẩn bị **2–3 câu hỏi cho nhóm khác** (barem "đặt câu hỏi" 10%; hỏi tại lớp hoặc theo cách giảng viên thông báo khi thuyết trình online): ngắn gọn, đúng trọng tâm, lịch sự | khi giảng viên tổ chức |
| C3 | Tập thuyết trình online đủ 12 slide, ≤ 6 phút | 26/12 |

## 4. Lịch (hạn nộp dự kiến 06/01/2027; xác nhận khi có lịch thi)

Hạn nộp còn xa, nhưng **06/01 trùng tuần thi cả 3 môn**, nên nhóm chốt mọi thứ **trước 31/12** để tuần đầu tháng 1 chỉ còn ôn thi.

| Ngày | Phải đạt |
|---|---|
| **22/12 (T3)** | Học bù sáng 8:15. Sau buổi học, họp C1: mỗi người trình bày phần mình thuộc |
| **24/12 (T5)** | Thế Anh duyệt xong báo cáo (A1–A2), Nhất Anh duyệt xong slide và kịch bản (N1–N2) |
| **26/12 (T7)** | Tập thuyết trình online ít nhất 1 lần, bấm giờ ≤ 6 phút (C3) |
| **28/12 (CN)** | **Quay video** (N4), xuất `Nhóm 02.mp4` |
| **30/12 (T4)** | Trí kiểm tra số liệu và cả 3 file (T3), chép vào `Nộp bài/` |
| **Ngày sau lịch thi** (dự kiến 06/01/2027) | Trí nộp 3 file lên Moodle (T5); nộp sớm hơn nếu Moodle đã mở |

## 5. Quy tắc
- Không sửa notebook và dữ liệu: phần code đã chốt. Mọi con số trong báo cáo và slide phải lấy từ notebook.
- Sửa báo cáo và slide trên nhánh riêng (`theanh`, `nhatanh`) hoặc gửi file cho Trí. Đừng hai người cùng sửa một file một lúc.
- Viết "120 phiên (khoảng 6 tháng)", không viết "180 ngày". Mọi khẳng định phải kèm p-value hoặc khoảng tin cậy.
- *Lưu ý riêng:* **Bài thực hành 2** (`Nhóm 02.ipynb`, nộp chậm nhất tuần 14) là sản phẩm **khác** với đồ án này, xem phần B của file hướng dẫn môn.

## 6. Quay video thuyết trình online

**Yêu cầu:** tối đa **6 phút**, **không tăng tốc** (quay và xuất ở tốc độ 1x), **cả 3 người cùng nói**, nội dung bám theo 12 slide. Tên file `Nhóm 02.mp4`.

**Cách quay đề xuất (đơn giản nhất): họp Google Meet hoặc Zoom rồi bấm ghi hình.**
1. Trí mở `Nhóm 02.pptx` ở chế độ trình chiếu (Slide Show) và chia sẻ màn hình. Mỗi người bật camera nếu được, để thấy cả 3 cùng tham gia.
2. Nói theo thứ tự trong ghi chú (Notes) của từng slide: **Trí** slide 1, 2, 3, 5, 10; **Thế Anh** slide 4, 9, 11; **Nhất Anh** slide 6, 7, 8; slide 12 cả nhóm. Người đang nói nhắc Trí chuyển slide, hoặc chuyển quyền điều khiển.
3. Bấm ghi hình (Record) từ đầu đến cuối, **không cắt ghép để rút ngắn**. Nếu nói vấp hoặc lố 6 phút thì quay lại cả lượt.
4. Xuất MP4 (720p hoặc 1080p là đủ, file nhẹ dễ nộp Moodle), kiểm tra lại độ dài ≤ 6:00 và có tiếng của cả 3 người.

**Cách khác:** dùng PowerPoint → Recording → **Record** (từng người lần lượt ghi giọng cho các slide của mình trên cùng một file `.pptx`), sau đó File → Export → **Create a Video**. Cách này không cần họp cùng lúc, nhưng phải chuyền file cho nhau và chỉ một người sửa file tại một thời điểm.

**Mẹo:** kịch bản trong Notes khoảng 766 từ, tương đương 5–5,5 phút nếu nói tốc độ bình thường, nên **đừng thêm nội dung**. Tập trước 1 lần và bấm giờ từng phần: Trí khoảng 2 phút 10 giây, Thế Anh khoảng 1 phút 30 giây, Nhất Anh khoảng 1 phút 20 giây.
