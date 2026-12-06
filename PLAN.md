# Kế hoạch và phân công (cập nhật 07/12/2026 → nộp ~16/12/2026)

> Đọc [TONG_QUAN.md](TONG_QUAN.md) trước (mục 2b có toàn bộ kết quả chính). File này ghi **ai làm gì, khi nào xong và thế nào là xong**.
> ⚠️ Hướng dẫn môn ghi hạn nộp là **"tuần 10"**. Ngày 16/12 vẫn là **giả định**, Trí cần hỏi giảng viên ngày thật.

## 0. Tình trạng (07/12)

| Sản phẩm phải nộp | Trạng thái |
|---|---|
| Source code: dữ liệu tự crawl, `src/`, 5 notebook (RQ1–RQ4 + dự báo) | ✅ xong, mỗi notebook có ô tóm tắt kết quả ở cuối |
| **Báo cáo IEEE 5–6 trang** (50% điểm) | ❌ **Thế Anh** |
| **Slide ≤ 12 + thuyết trình/video** (40% điểm, gồm cả trả lời câu hỏi) | ❌ **Nhất Anh** |

Bản Bitcoin cũ được lưu trữ ở tag `btc-version`, không dùng nữa.

> **Về dùng AI:** phần code có sự hỗ trợ của AI. Nếu môn yêu cầu, ghi rõ trong báo cáo (một đoạn ngắn cuối bài). **Mỗi người phải tự giải thích được phần mình "thuộc" ở mục 1**, vì giảng viên sẽ hỏi.

---

## 1. Ai "thuộc" phần nào (để trình bày và trả lời vấn đáp)

Dù ai viết báo cáo hay làm slide, **khi thuyết trình và vấn đáp, mỗi người nói và trả lời phần của mình**. "Thuộc" nghĩa là: tự chạy lại notebook trên máy mình, giải thích được từng bước làm gì và vì sao, đọc được mọi con số trong ô tóm tắt, và trả lời được các câu hỏi tương ứng ở mục 5 của TONG_QUAN.

| Người | Thuộc phần | File phải đọc hiểu | Phải trả lời được (ví dụ) |
|---|---|---|---|
| **Trí** | Dữ liệu (crawl, đối chiếu nguồn), **RQ2 Hurst**, **RQ4 Nasdaq → FPT** | `src/crawl_fpt.py`, `crawl/fetch_dukascopy.mjs`, `src/data.py`, `src/hurst.py`, `notebooks/02_hurst.ipynb`, `notebooks/05_exogenous.ipynb`, `LUU_Y_DATA.md` | Dữ liệu lấy ở đâu, có tin được không? Vì sao không lấy FPT từ Dukascopy? Kiểm định surrogate là gì, H0 là gì? Vì sao H của r ≈ 0.5 mà H của \|r\| ≈ 0.78? Dùng Nasdaq hôm trước có phải nhìn trước tương lai không? Tương quan 0.16 có ý nghĩa thực tế không? |
| **Thế Anh** | **RQ1 phân phối và biên độ**, **RQ3 backtest** | `notebooks/01_eda.ipynb`, `notebooks/04_backtest.ipynb`, `src/metrics.py` | H0 của Jarque–Bera, Shapiro, ADF, KPSS, Ljung–Box là gì? Vì sao √250? Biên độ ±7% ảnh hưởng gì? CRPS, PIT, Kupiec, Diebold–Mariano là gì? Vì sao dùng Newey–West? Mô hình nào tốt nhất, vì sao gfBm tệ hơn? |
| **Nhất Anh** | **Mô phỏng Monte Carlo và dự báo 120 phiên** | `notebooks/03_montecarlo.ipynb`, `src/simulate.py`, `src/fbm.py` | 4 mô hình khác nhau thế nào? Đọc fan chart ra sao? VaR khác ES thế nào? 10 000 quỹ đạo đã đủ chưa? Vì sao 4 mô hình gần giống nhau ở 120 phiên? Vì sao gfBm rộng hơn khi H > 0.5? |

---

## 2. Phân công

### 👤 Thế Anh: viết **báo cáo IEEE** (và thuộc RQ1, RQ3)
| Mã | Việc | Hạn | Thế nào là xong |
|---|---|---|---|
| A1 | Pull `main`, chạy lại notebook 01 và 04 trên máy mình, đọc hiểu (mục 1) | 08/12 | Giải thích được RQ1, RQ3 trong buổi họp 08/12 |
| A2 | Viết nháp **mục I–III** theo dàn ý ở mục 3 | 10/12 | File nháp trong `report/` |
| A3 | Viết **mục IV, V**, tóm tắt, tài liệu tham khảo; chèn hình và bảng | 12/12 | Bản đủ 5–6 trang, đúng template IEEE A4 |
| A4 | Sửa theo góp ý của Trí và Nhất Anh, xuất file `Nhóm xx.docx` và `.pdf` | 14/12 | File cuối cùng |

### 👤 Nhất Anh: làm **slide và video** (và thuộc phần Monte Carlo)
| Mã | Việc | Hạn | Thế nào là xong |
|---|---|---|---|
| N1 | Pull `main`, chạy lại notebook 03 trên máy mình, đọc hiểu (mục 1) | 08/12 | Giải thích được phần Monte Carlo trong buổi họp 08/12 |
| N2 | Làm slide bản nháp theo khung ở mục 4 | 10/12 | File `.pptx` đủ 12 slide |
| N3 | Hoàn thiện slide: số liệu khớp với báo cáo, mỗi dòng ≤ 3 line, chữ ≥ 14 | 13/12 | File `Nhóm xx.pptx` |
| N4 | Soạn kịch bản nói (ai nói slide nào, khoảng 30 giây/slide), tổ chức tập; nếu quay video thì ≤ 6 phút, cả 3 cùng nói | 15/12 | Đã tập hoặc quay xong |

### 👤 Trí: trưởng nhóm, kiểm tra và nộp (và thuộc dữ liệu, RQ2, RQ4)
| Mã | Việc | Hạn | Thế nào là xong |
|---|---|---|---|
| T1 | Hỏi giảng viên hạn nộp thật, format, rubric, số nhóm | 08/12 | Gửi nhóm |
| T2 | Đăng ký lại tên đề tài FPT, kiểm tra không trùng | 08/12 | Có tên trong bảng đăng ký |
| T3 | Mời 2 bạn vào repo, gửi plan này | 07/12 | 2 bạn pull được |
| T4 | Đọc hiểu phần mình thuộc (mục 1). Thử seed 2027, 2028 ở notebook 02 | 09/12 | Giải thích được trong buổi họp 08/12 |
| T5 | Gửi Thế Anh 3–4 tài liệu cho phần Giới thiệu (nghiên cứu Hurst/Monte Carlo trên thị trường VN và quốc tế; môn bắt buộc có "tình hình trong nước và quốc tế") | 09/12 | Danh sách kèm 1–2 câu tóm tắt mỗi bài |
| T6 | **Kiểm tra số liệu**: mọi con số trong báo cáo và slide phải khớp với ô tóm tắt của notebook. Viết **bảng phân công** (môn bắt buộc) và đoạn khai báo dùng AI | 13/12 | Đã duyệt |
| T7 | Nộp 3 file `Nhóm xx.*` (báo cáo, slide, source code) lên Moodle | 16/12 | Đã nộp |

### 👥 Chung
| Mã | Việc | Hạn |
|---|---|---|
| C1 | **Họp 08/12:** mỗi người trình bày phần mình thuộc (mục 1), khoảng 15 phút/người. 2 bạn kia đặt câu hỏi như giảng viên | 08/12 |
| C2 | Đọc chéo báo cáo và slide | 13/12 |
| C3 | Tập thuyết trình hoặc quay video | 14–15/12 |

---

## 3. Dàn ý báo cáo (Thế Anh viết; IEEE, **5–6 trang kể cả tài liệu tham khảo**)

Mỗi RQ khoảng 1 đoạn + 1 hình hoặc bảng. Viết thành đoạn văn, tránh gạch đầu dòng không có dẫn nhập (quy định của môn). Số liệu lấy từ **TONG_QUAN mục 2b** và ô tóm tắt cuối mỗi notebook.

| Mục | Nội dung | Nguồn | Hình/bảng đề xuất |
|---|---|---|---|
| Tóm tắt | 150 từ: bài toán, dữ liệu, phương pháp, 4 kết quả chính | TONG_QUAN 2b | |
| I. Giới thiệu | FPT và thị trường VN; vì sao dự báo **phân phối** chứ không phải một con số; nghiên cứu trong nước và quốc tế; 4 câu hỏi nghiên cứu | T5 | |
| II. Dữ liệu và Phương pháp | Crawl (Vietcap, VNDirect, Dukascopy), đối chiếu nguồn, giá điều chỉnh, biên độ, lợi suất log; Hurst (R/S, DFA, Wavelet) + surrogate + Lo; 4 mô hình Monte Carlo; thiết kế backtest + CRPS/Kupiec/DM; hồi quy HAC | `LUU_Y_DATA.md`, đầu mỗi notebook | Bảng 4 mô hình |
| III.A RQ1 | Không chuẩn, kurtosis, biên độ ±7% | notebook 01 | `01_distribution.png` |
| III.B RQ2 | Bảng H và p-value cho r, \|r\| | notebook 02 | `02_rolling_hurst.png` |
| III.C Dự báo | Trung vị, khoảng 90%, các xác suất, VaR/ES | notebook 03 | `03_fan_charts.png` |
| III.D RQ3 | CRPS, độ phủ, DM; gfBm tệ hơn; khoảng quá hẹp ở 120 phiên | notebook 04 | Bảng CRPS + độ phủ, `04_pit.png` |
| III.E RQ4 | Tương quan, hồi quy HAC, ngoài mẫu | notebook 05 | `05_quintiles.png` |
| IV. Thảo luận | "Câu chuyện chung" ở cuối TONG_QUAN 2b; ý nghĩa với nhà đầu tư | | |
| V. Kết luận và Hạn chế | Tham số tĩnh, chưa có GARCH, khoảng dự báo quá hẹp ở 120 phiên, chỉ một cổ phiếu, giá Dukascopy là CFD | | |
| Bảng phân công | (Trí viết) | | |
| Tài liệu tham khảo | Chỉ tài liệu nhóm **thực sự đọc và dùng**: Lo 1991, Peng 1994, Politis & Romano 1994, Davies & Harte 1987, Gneiting & Raftery 2007, Diebold & Mariano 1995, Newey & West 1987, Campbell & Thompson 2008, Tarnopolski 2017, cùng tài liệu từ T5 | | |

Template: IEEE Word A4 tại https://www.ieee.org/conferences/publishing/templates.html

---

## 4. Khung slide (Nhất Anh làm; **tối đa 12 slide**, chữ ≥ 14, mỗi dòng ≤ 3 line)

Mỗi slide một ý, một hình. Người nói là người "thuộc" phần đó.

| # | Slide | Nội dung chính | Hình | Người nói |
|---|---|---|---|---|
| 1 | Tiêu đề | Tên đề tài, nhóm, thành viên | | Trí |
| 2 | Bài toán và 4 câu hỏi | Vì sao FPT; dự báo phân phối chứ không phải một con số | | Trí |
| 3 | Dữ liệu tự thu thập | Vietcap + VNDirect (đối chiếu ≤ 0,44%), Dukascopy; 3.471 phiên 2013–2026 | `01_price_returns.png` | Trí |
| 4 | RQ1: lợi suất không chuẩn | Kurtosis 3,2, biên ±7% cắt đuôi | `01_distribution.png` | Thế Anh |
| 5 | RQ2: trí nhớ dài hạn? | H(r) ≈ 0,5 (không có), H(\|r\|) ≈ 0,78 (có) | `02_rolling_hurst.png` | Trí |
| 6 | 4 mô hình Monte Carlo | GBM, gfBm, Bootstrap iid, Bootstrap khối | bảng | Nhất Anh |
| 7 | Dự báo 120 phiên | Trung vị ≈ 44.000 đ, khoảng 90% là 30.400–62.700 đ, P(giảm) ≈ 57% | `03_fan_charts.png` | Nhất Anh |
| 8 | Rủi ro: VaR/ES | GBM đánh giá thấp rủi ro cực đoan ngắn hạn | bảng VaR | Nhất Anh |
| 9 | RQ3: backtest | GBM ≈ Bootstrap tốt nhất, gfBm tệ hơn có ý nghĩa, khoảng quá hẹp ở 120 phiên | `04_pit.png` | Thế Anh |
| 10 | RQ4: Nasdaq → FPT | Tương quan 0,16, b = 0,20, R²_OS = 2,9% | `05_quintiles.png` | Trí |
| 11 | Kết luận và hạn chế | Câu chuyện chung, 3 hạn chế chính | | Thế Anh |
| 12 | Cảm ơn và hỏi đáp | | | cả nhóm |

---

## 5. Lịch

| Mốc | Phải đạt |
|---|---|
| **07/12 (CN)** | Trí push code, mời 2 bạn vào repo, gửi plan này. |
| **08/12 (T2)** | **Họp C1**: mỗi người trình bày phần mình thuộc. Đã biết hạn nộp thật, đã đăng ký đề tài. |
| **10/12 (T4)** | Báo cáo nháp mục I–III. Slide nháp đủ 12 slide. |
| **12/12 (T6)** | Báo cáo đủ 5–6 trang. Slide hoàn chỉnh. |
| **13/12 (T7)** | Trí kiểm tra số liệu, cả nhóm đọc chéo. |
| **14–15/12** | Sửa, tập thuyết trình hoặc quay video. |
| **16/12** | Nộp 3 file. |

**Họp:** 3 buổi/tuần, mỗi buổi khoảng 20 phút. Mỗi người báo 3 ý: đã làm gì, sẽ làm gì, đang bí ở đâu.

## 6. Quy tắc chung
- **Không sửa** `data/raw/`, **không tự crawl lại**, không sửa notebook nếu chưa hỏi Trí. Phần code đã chốt.
- Mọi đơn vị thời gian là **phiên**. Viết "120 phiên (~6 tháng)", không viết "180 ngày".
- Mọi khẳng định trong báo cáo phải kèm p-value hoặc khoảng tin cậy. Không viết kiểu "chứng minh hoàn toàn".
- Hình lấy từ `figures/`.
- **Git:** báo cáo và slide để trong `report/` và `slides/`. Mỗi người làm trên nhánh riêng (`theanh`, `nhatanh`), xong thì mở Pull Request vào `main`.
