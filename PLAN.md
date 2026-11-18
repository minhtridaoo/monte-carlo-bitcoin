# Kế hoạch và phân công chi tiết (18/11 → ~16/12/2026)

> Đọc [TONG_QUAN.md](TONG_QUAN.md) trước để hiểu đồ án. File này chỉ ghi **ai làm gì, khi nào xong và thế nào là xong**.
> ⚠️ Hạn nộp 16/12 là **giả định**. Trí cần hỏi giảng viên hạn thật, format (IEEE, số trang) và rubric chấm điểm ngay trong tuần 1, rồi sửa lại lịch bên dưới.

## 0. Tình trạng hiện tại (cập nhật 18/11)

| Hạng mục | Trạng thái |
|---|---|
| Dữ liệu và tiền xử lý (`src/data.py`) | ✅ Xong |
| Notebook 01: EDA, RQ1 | ✅ Xong, cần người phụ trách đọc hiểu và chạy lại |
| Notebook 02: Hurst, RQ2 | ✅ Xong, cần người phụ trách đọc hiểu và chạy lại |
| Notebook 03: Monte Carlo, dự báo | ✅ Xong, cần người phụ trách đọc hiểu và chạy lại |
| Notebook 04: Backtest, RQ3 | ❌ Chưa làm (**Thế Anh**) |
| Báo cáo IEEE | ❌ Chưa làm |
| Slide | ❌ Chưa làm |

Nhóm đang sớm hơn kế hoạch ban đầu khoảng 2 tuần. **Phần quyết định điểm còn lại là:** notebook 04, báo cáo, slide, và **cả nhóm hiểu được mọi thứ để trả lời vấn đáp**.

> **Lưu ý về dùng AI:** phần code của notebook 01–03 có sự hỗ trợ của AI. Hãy xem quy định của môn về việc dùng AI. Nếu môn yêu cầu, ghi rõ trong báo cáo (thường là một đoạn ngắn ở cuối bài). Dù thế nào, mỗi người phải **tự giải thích được** phần mình phụ trách.

---

## 1. Phân công theo người

### 👤 Trí: trưởng nhóm, phụ trách notebook 02 (Hurst), Giới thiệu và Phương pháp, ghép báo cáo
- [ ] **Tuần 1:** hỏi giảng viên hạn nộp, format và rubric. Gửi lại cho nhóm.
- [ ] **Tuần 1:** đọc bài Tarnopolski (2017, arXiv:1707.03746) và đối chiếu với bản mẫu để hiểu nhóm đang tái lập cái gì.
- [ ] **Tuần 1:** tự chạy lại `02_hurst.ipynb`. Đọc `src/hurst.py` và `src/fbm.py` để hiểu R/S, DFA, Wavelet, surrogate, Lo (1991).
- [ ] **Tuần 2:** kiểm tra độ vững của notebook 02. Đổi `rng = np.random.default_rng(2026)` sang 2 seed khác, ghi lại p-value có đổi kết luận không. Chép kết quả vào một ô markdown cuối notebook.
- [ ] **Tuần 2:** viết báo cáo **mục I (Giới thiệu)** và **mục II (Dữ liệu và Phương pháp)** (xem dàn ý ở mục 3).
- [ ] **Tuần 2:** tổ chức buổi họp, mỗi người giải thích notebook của mình cho 2 bạn kia (khoảng 30 phút mỗi người).
- [ ] **Tuần 3:** viết **mục III.B (Kết quả RQ2: Hurst)**.
- [ ] **Tuần 4:** ghép báo cáo theo template IEEE, thống nhất văn phong, kiểm tra trích dẫn và đánh số hình.

### 👤 Thế Anh: phụ trách notebook 01 (EDA) và **làm notebook 04 (Backtest)**
- [ ] **Tuần 1:** cài môi trường (`pip install -r requirements.txt`), tự chạy lại `01_eda.ipynb`. Hiểu các kiểm định Jarque–Bera, Shapiro, Anderson–Darling, ADF/KPSS, Ljung–Box: H0 của từng kiểm định là gì và đọc p-value thế nào.
- [ ] **Tuần 1:** đọc `src/simulate.py` (4 mô hình) vì notebook 04 dùng lại các hàm này.
- [ ] **Tuần 2–3:** làm `notebooks/04_backtest.ipynb` theo đặc tả ở **mục 2** bên dưới. Đây là phần việc lớn nhất còn lại.
- [ ] **Tuần 3:** viết **mục III.A (Kết quả RQ1)** và **mục III.D (Kết quả backtest, RQ3)**.
- [ ] **Tuần 4:** chạy lại toàn bộ 4 notebook từ đầu trên máy mình (lệnh trong README) để đảm bảo kết quả tái lập được. Cập nhật README.

### 👤 Nhất Anh: phụ trách notebook 03 (Monte Carlo), Thảo luận và slide
- [ ] **Tuần 1:** cài môi trường, tự chạy lại `03_montecarlo.ipynb`. Hiểu 4 mô hình, cách đọc fan chart, PDF/CDF, VaR/ES, sai số Monte Carlo.
- [ ] **Tuần 2:** thử đổi `WINDOW` (365 so với 1095) và `mean_block` (10, 20, 40). Ghi lại trung vị và khoảng 90% thay đổi thế nào vào một ô markdown cuối notebook.
- [ ] **Tuần 2:** tìm và đọc thêm 2–3 tài liệu cho phần Thảo luận: ETF Bitcoin 2024, Halving 2024, Cheridito (2003) về arbitrage trong fBm.
- [ ] **Tuần 3:** viết **mục III.C (Dự báo 180 ngày)**, **mục IV (Thảo luận và đối chiếu với bản mẫu)** và **mục V (Kết luận, Hạn chế)**.
- [ ] **Tuần 3–4:** làm slide (khoảng 12–15 slide, dùng hình trong `figures/`). Mỗi người trình bày phần mình phụ trách.
- [ ] **Tuần 4:** soạn danh sách câu hỏi vấn đáp (bắt đầu từ mục 6 của TONG_QUAN.md), tổ chức tập thuyết trình.

---

## 2. Đặc tả notebook 04: Backtest (Thế Anh)

**Câu hỏi (RQ3):** nếu đứng ở các thời điểm trong quá khứ và dự báo bằng 4 mô hình, mô hình nào cho dự báo phân phối **đúng nhất**?

**Thiết kế:**
1. **Gốc dự báo (origin):** cứ 30 ngày một gốc, từ khoảng 01/2019 đến (ngày cuối − h). Tại mỗi gốc chỉ dùng dữ liệu **trước** ngày đó (không nhìn trước tương lai).
2. **Cửa sổ ước lượng:** thử cả `W = 365` và `W = 1095` ngày, để chọn cửa sổ bằng dữ liệu (notebook 03 đang chọn tuỳ ý là 1095).
3. **Mô hình:** dùng `simulate_all(returns_window, horizon, n_paths, H, rng=...)` trong `src/simulate.py`. Dùng N = 2000 quỹ đạo cho nhanh. H lấy bằng DFA trên dữ liệu **trước gốc** (`dfa_hurst` trong `src/hurst.py`) để không nhìn trước tương lai.
4. **Chân trời:** h = 30, 90, 180 ngày. Với mỗi gốc và mỗi h, lưu lợi suất log thực tế $\ln(P_{t+h}/P_t)$ và các quỹ đạo mô phỏng tại bước h.

**Thước đo (mỗi mô hình × cửa sổ × chân trời):**
- **Độ phủ** của khoảng dự báo 50% và 90%: tỷ lệ số lần giá thật nằm trong khoảng. Lý tưởng là 50% và 90%.
- **Kiểm định Kupiec** (kiểm định tỷ lệ nhị thức) cho độ phủ, với H0: độ phủ thật bằng mức danh nghĩa. Có thể dùng `scipy.stats.binomtest`. Lưu ý: các gốc cách nhau 30 ngày nhưng h = 90 hoặc 180 thì các dự báo chồng lấn nhau, nên các lần không độc lập. Cần ghi điều này trong phần hạn chế.
- **CRPS** tính từ mẫu mô phỏng: $\text{CRPS} = E|X - y| - \tfrac12 E|X - X'|$, với $X, X'$ là mẫu mô phỏng và $y$ là giá trị thật. Càng nhỏ càng tốt.
- **Pinball loss** ở các phân vị 5%, 50%, 95%.
- **So sánh cặp bằng kiểm định Diebold–Mariano** trên chuỗi chênh lệch CRPS (gfBm so với GBM, Bootstrap khối so với GBM). Dùng phương sai Newey–West với lag = ⌈h/30⌉ − 1 vì sai số dự báo chồng lấn.

**Kết quả cần có:**
- [ ] Bảng: độ phủ 50%/90% kèm p-value Kupiec, CRPS trung bình, pinball loss, cho 4 mô hình × 2 cửa sổ × 3 chân trời.
- [ ] Bảng Diebold–Mariano.
- [ ] Hình: CRPS theo thời gian, hoặc PIT histogram (nếu dự báo hiệu chỉnh tốt thì PIT có phân phối đều).
- [ ] Ô tóm tắt cuối notebook: mô hình nào tốt nhất, cửa sổ nào tốt hơn, gfBm có hơn GBM không.
- [ ] Code thước đo nên tách ra `src/metrics.py` (crps, pinball, coverage, kupiec, diebold_mariano).

**Gợi ý:**
- Cố định seed. Chạy thử với ít gốc trước, khi đúng rồi mới chạy đầy đủ.
- Toàn bộ backtest có khoảng 90 gốc × 2 cửa sổ × 4 mô hình, chỉ mất vài phút.
- Khi bí có thể hỏi Trí hoặc AI, nhưng **phải tự hiểu từng dòng** vì phần này sẽ bị hỏi vấn đáp.

---

## 3. Dàn ý báo cáo (IEEE, theo format của bản mẫu) và người viết

| Mục | Nội dung | Nguồn | Người viết |
|---|---|---|---|
| Tóm tắt | 150–200 từ, viết sau cùng | toàn bài | Trí |
| I. Giới thiệu | Bitcoin, các nghiên cứu về chỉ số Hurst, Tarnopolski (2017), câu hỏi nghiên cứu, đóng góp so với bản mẫu | TONG_QUAN §1, §5 | Trí |
| II. Dữ liệu và Phương pháp | Dữ liệu Yahoo 2014–2026. Lợi suất log. Các bộ ước lượng H. Surrogate, Lo, bootstrap. 4 mô hình Monte Carlo. Thiết kế backtest và thước đo | src/, notebook 02–04 | Trí (Thế Anh viết phần backtest) |
| III.A Kết quả RQ1 | Thống kê mô tả, các kiểm định phân phối chuẩn, Student-t, tính dừng | notebook 01 | Thế Anh |
| III.B Kết quả RQ2 | Kiểm chứng bộ ước lượng, bảng H, p-value, khoảng tin cậy, H trượt | notebook 02 | Trí |
| III.C Dự báo 180 ngày | Fan chart, PDF/CDF, các xác suất, VaR/ES, độ nhạy | notebook 03 | Nhất Anh |
| III.D Backtest (RQ3) | Độ phủ, CRPS, Diebold–Mariano | notebook 04 | Thế Anh |
| IV. Thảo luận | Đối chiếu với bản mẫu và Tarnopolski, ý nghĩa của "trí nhớ nằm ở biến động", bối cảnh ETF 2024 | tất cả | Nhất Anh |
| V. Kết luận và Hạn chế | | tất cả | Nhất Anh |
| Tài liệu tham khảo | Tarnopolski 2017, Lo 1991, Peng 1994, Abry & Veitch 1998, Politis & Romano 1994, Davies & Harte 1987, Cheridito 2003, Gneiting & Raftery 2007 (CRPS), Diebold & Mariano 1995 | | Trí kiểm tra |

---

## 4. Lịch theo tuần và mốc kiểm tra

| Tuần | Mốc phải đạt (cuối tuần) |
|---|---|
| **1** (18–24/11) | Cả 3 người đã cài môi trường và chạy được notebook mình phụ trách. Đã biết hạn nộp và rubric. Thế Anh bắt đầu notebook 04. |
| **2** (25/11–1/12) | Đã họp giải thích chéo các notebook. Có bản nháp mục I và II. Notebook 04 chạy được với ít gốc. |
| **3** (2–8/12) | Notebook 04 hoàn chỉnh. Có bản nháp mục III, IV và V. Slide bản đầu. |
| **4** (9–16/12) | **13/12:** có bản nháp báo cáo hoàn chỉnh để cả nhóm đọc chéo. **14–15/12:** sửa, chạy lại toàn bộ notebook, tập thuyết trình. **16/12:** nộp. |

**Họp nhóm:** đề xuất 2 buổi mỗi tuần, khoảng 30 phút (một buổi giữa tuần, một buổi cuối tuần). Mỗi người báo cáo 3 ý: đã làm gì, sẽ làm gì, đang bí ở đâu.

## 5. Quy tắc chung
- **Không sửa** `data/raw/`. Không tự tải lại dữ liệu (`--refresh`), để cả nhóm dùng chung một mẫu dữ liệu.
- Mọi khẳng định trong báo cáo phải kèm **p-value hoặc khoảng tin cậy**. Không viết kiểu "bác bỏ hoàn toàn".
- Hình trong báo cáo lấy từ `figures/`. Nếu sửa hình thì sửa trong notebook rồi chạy lại, không chỉnh tay.
- Trích dẫn Tarnopolski (2017) rõ ràng ở phần Giới thiệu và Phương pháp.
