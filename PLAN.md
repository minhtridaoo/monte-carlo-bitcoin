# Kế hoạch và phân công: chuyển đề tài sang cổ phiếu FPT (03/12 → ~16/12/2026)

> Đọc [TONG_QUAN.md](TONG_QUAN.md) trước để hiểu đồ án. File này ghi **ai làm gì, khi nào xong và thế nào là xong**.
> ⚠️ Hướng dẫn môn ghi hạn nộp là **"tuần 10"**. Ngày 16/12 vẫn là **giả định**. Trí phải hỏi giảng viên ngày thật ngay trong tuần này, và kiểm tra [bảng đăng ký đề tài](https://docs.google.com/spreadsheets/d/1HuLd4dxT23Vang9McJJZbC4AT6G2dvjD3r5t8mJ0PDk/edit) để chắc không trùng với nhóm khác, rồi **đăng ký lại tên đề tài mới**.

## 0. Vì sao đổi đề tài, và đổi những gì

| | Bản cũ (BTC) | Bản mới (FPT) |
|---|---|---|
| Tài sản | Bitcoin, BTC-USD | Cổ phiếu FPT (HOSE) |
| Hướng đề tài (theo hướng dẫn môn) | Hướng 2: trình bày lại bài Tarnopolski (2017), **tối đa 9 điểm** | **Hướng 3**: tự đặt bài toán và **tự thu thập dữ liệu**, **tối đa 10 điểm** |
| Dữ liệu | Yahoo Finance, có sẵn | **Nhóm tự crawl**: FPT từ API Vietcap (đối chiếu VNDirect), biến ngoại sinh từ Dukascopy bằng `dukascopy-node` |
| Đơn vị thời gian | ngày lịch, 365 ngày/năm | **phiên giao dịch**, 250 phiên/năm |
| Mô hình, kiểm định | GBM, gfBm, Bootstrap; Hurst; backtest | **Giữ nguyên toàn bộ**, chỉ đổi dữ liệu và hằng số |
| Câu hỏi mới | | RQ1 thêm ảnh hưởng của **biên độ ±7%**; **RQ4**: Nasdaq phiên trước có báo trước FPT không |

**Giữ nguyên:** cách làm (4 notebook + `src/`), mô hình, thước đo, dàn ý báo cáo IEEE, vai trò mỗi người.
**Bỏ:** phần "đối chiếu với bản mẫu và Tarnopolski" không còn là trọng tâm. Chỉ nhắc ngắn ở Giới thiệu là phương pháp Hurst + fBm lấy cảm hứng từ Tarnopolski (2017).

## 1. Tình trạng hiện tại (cập nhật 03/12)

| Hạng mục | Trạng thái |
|---|---|
| Crawl FPT 2006–2026 (`src/crawl_fpt.py`), đối chiếu 2 nguồn | ✅ Xong. 4.977 phiên, lệch giữa 2 nguồn ≤ 0,44% |
| Crawl Nasdaq-100, S&P 500, USD/JPY (`crawl/fetch_dukascopy.mjs`) | ✅ Xong. Khoảng 3.500 nến mỗi chuỗi, 2013–2026 |
| `src/data.py` chuyển sang FPT, mẫu chính 2013–2026 | ✅ Xong. 3.471 lợi suất log |
| Notebook 01, 02, 03 | 🔁 **Phải chạy lại trên FPT và sửa hằng số** (mục 2) |
| Notebook 04 (backtest, RQ3) | ❌ Chưa làm (**Thế Anh**) |
| Notebook 05 (Nasdaq → FPT, RQ4) | ❌ Chưa làm (**Trí**) |
| Báo cáo IEEE, slide, video | ❌ Chưa làm |

Kết quả chạy thử để định hướng (chưa phải kết quả chính thức):
- σ năm ≈ 26%, kurtosis dư ≈ 3,2 (BTC là 12). Biên độ ±7% cắt bớt đuôi. Có 24 phiên chạm trần hoặc sàn.
- Hurst của r: 0,51–0,57. Hurst của |r|: 0,71–0,79. Cùng kiểu kết quả "trí nhớ nằm ở biến động" như BTC.
- Tương quan giữa lợi suất Nasdaq phiên Mỹ hôm trước và FPT phiên sau ≈ 0,15 (n ≈ 2.700). USD/JPY ≈ 0.

---

## 2. Những chỗ phải sửa trong notebook khi chuyển sang FPT

`preprocess(download())` giờ trả về FPT, cùng cột `Close` và `LogReturn`, nên **code đọc dữ liệu không phải sửa**. Chỉ cần sửa các hằng số sau (dùng `from src.data import TRADING_DAYS`):

| Notebook | Sửa |
|---|---|
| 01 | `np.sqrt(365)` → `np.sqrt(TRADING_DAYS)`. Rolling 90 ngày → 63 phiên (1 quý). Đổi tiêu đề hình "BTC-USD" → "FPT (HOSE)". **Thêm:** histogram có vạch ±7%, đếm số phiên chạm trần/sàn, so sánh mẫu 2013–2026 với toàn mẫu 2006–2026 (`preprocess(raw, start="2006-12-13")`). |
| 02 | Gần như giữ nguyên. Rolling Hurst `W, STEP = 1024, 30` → giữ W = 1024 phiên (~4 năm), STEP = 20 phiên. |
| 03 | `HORIZON = 180` → **120 phiên** (~6 tháng). `WINDOW = 1095` → **750 phiên** (3 năm). Các vòng thử cửa sổ 365 → 250. `np.sqrt(365)` → `np.sqrt(TRADING_DAYS)`. Trục ngày dự báo: `pd.bdate_range` thay cho `pd.date_range`. Đơn vị **VND** thay USD. Các ngưỡng xác suất (kiểu P(> 100k USD)) đổi sang mức giá FPT có ý nghĩa, ví dụ P(< giá hiện tại), P(> đỉnh cũ). |
| 04 | Xem đặc tả ở mục 3: gốc cách nhau 20 phiên, W = 250 và 750, h = 20, 60, 120 phiên. |

Toàn bộ hình trong `figures/` phải được xuất lại từ notebook. Hình BTC cũ sẽ bị ghi đè, điều đó là bình thường (bản BTC vẫn nằm ở nhánh `main`).

---

## 3. Phân công theo người

### 👤 Trí: trưởng nhóm, dữ liệu, notebook 02 (Hurst) và 05 (Nasdaq → FPT), Giới thiệu + Phương pháp, ghép báo cáo
- [ ] **03–05/12:** hỏi giảng viên hạn nộp thật. Đăng ký lại tên đề tài mới, kiểm tra không trùng nhóm khác.
- [ ] **03–05/12:** gửi nhóm nhánh `fpt-pivot`, hướng dẫn cài (`pip install -r requirements.txt`, `cd crawl && npm install`). Giải thích ngắn cách crawl (mục 5 của TONG_QUAN).
- [ ] **04–07/12:** chạy lại `02_hurst.ipynb` trên FPT. Ghi bảng H và p-value cho r và |r|. Thử 2 seed khác.
- [ ] **06–09/12:** làm `notebooks/05_exogenous.ipynb` (RQ4), xem đặc tả ở mục 4.
- [ ] **06–09/12:** viết **mục I (Giới thiệu)**, gồm tình hình nghiên cứu trong nước và quốc tế (hướng dẫn môn bắt buộc phần này), và **mục II (Dữ liệu và Phương pháp)**, gồm cả cách crawl và đối chiếu nguồn.
- [ ] **10/12:** viết **III.B (Hurst)** và **III.E (RQ4)**.
- [ ] **11–13/12:** ghép báo cáo theo template IEEE (**5–6 trang, kể cả tài liệu tham khảo**). Thêm **bảng phân công công việc** (môn bắt buộc). Viết tóm tắt.

### 👤 Thế Anh: notebook 01 (EDA) và **notebook 04 (Backtest)**
- [ ] **03–05/12:** chạy lại `01_eda.ipynb` trên FPT với các sửa ở mục 2. Thêm phần biên độ ±7%. Trả lời được: "biên độ giá làm phân phối thay đổi thế nào? Vì sao kurtosis của FPT nhỏ hơn BTC nhiều?"
- [ ] **05–10/12:** làm `notebooks/04_backtest.ipynb` theo đặc tả bên dưới. Đây là phần việc lớn nhất.
- [ ] **10–11/12:** viết **III.A (RQ1)** và **III.D (Backtest, RQ3)**, cùng đoạn thiết kế backtest trong mục II.
- [ ] **13/12:** chạy lại toàn bộ notebook từ đầu trên máy mình để chắc kết quả tái lập được. Cập nhật README.

**Đặc tả notebook 04 (RQ3: mô hình nào dự báo phân phối đúng nhất?)**
1. **Gốc dự báo:** cứ 20 phiên một gốc, từ đầu năm 2016 đến (phiên cuối − h). Tại mỗi gốc chỉ dùng dữ liệu **trước** gốc.
2. **Cửa sổ ước lượng:** W = 250 và W = 750 phiên.
3. **Mô hình:** `simulate_all(returns_window, horizon, n_paths=2000, H, rng=...)` trong `src/simulate.py`. H tính bằng `dfa_hurst` trên dữ liệu trước gốc.
4. **Chân trời:** h = 20, 60, 120 phiên. Lưu $\ln(P_{t+h}/P_t)$ thực tế và các quỹ đạo mô phỏng tại bước h.
5. **Thước đo:** độ phủ khoảng 50% và 90% kèm kiểm định Kupiec (`scipy.stats.binomtest`); CRPS $= E|X-y| - \tfrac12 E|X-X'|$; pinball loss ở các phân vị 5%, 50%, 95%; kiểm định Diebold–Mariano trên chênh lệch CRPS (gfBm so với GBM, Bootstrap khối so với GBM), dùng phương sai Newey–West với lag = ⌈h/20⌉ − 1.
6. Code thước đo để ở `src/metrics.py`. Kết quả gồm bảng (4 mô hình × 2 cửa sổ × 3 chân trời), bảng DM, hình PIT hoặc CRPS theo thời gian, và một ô tóm tắt.
7. Ghi vào phần hạn chế: khi h > 20 thì các dự báo chồng lấn nhau nên không độc lập.
8. *(Nếu còn thời gian)* Kiểm tra GBM và gfBm có sinh ra lợi suất ngày vượt ±7% không, và cắt về biên độ thì kết quả có đổi không.

### 👤 Nhất Anh: notebook 03 (Monte Carlo), Thảo luận, slide và video
- [ ] **03–06/12:** chạy lại `03_montecarlo.ipynb` trên FPT với các sửa ở mục 2. Hiểu fan chart, PDF/CDF, VaR/ES, sai số Monte Carlo.
- [ ] **06–08/12:** thử `WINDOW` = 250 và 750, `mean_block` = 10, 20, 40. Ghi trung vị và khoảng 90% vào một ô markdown cuối notebook.
- [ ] **06–08/12:** tìm 2–3 tài liệu cho phần Thảo luận: biên độ giá và hiệu ứng "magnet" ở thị trường có giới hạn giá, các nghiên cứu Hurst/Monte Carlo cho VN-Index hoặc cổ phiếu Việt Nam (đây cũng là phần "tình hình nghiên cứu trong nước"; gửi cho Trí), và bối cảnh FPT (mảng xuất khẩu phần mềm sang Mỹ và Nhật).
- [ ] **10/12:** viết **III.C (Dự báo 120 phiên)**, **IV (Thảo luận)** và **V (Kết luận, Hạn chế)**.
- [ ] **09–13/12:** làm slide. **Tối đa 12 slide** (kể cả slide tiêu đề và kết luận), mỗi dòng chữ không quá 3 line, cỡ chữ ≥ 14.
- [ ] **14–15/12:** soạn câu hỏi vấn đáp, tổ chức tập thuyết trình. Nếu thuyết trình bằng video thì **tối đa 6 phút, cả 3 người cùng nói**.

---

## 4. Đặc tả notebook 05: Nasdaq → FPT (RQ4, Trí)

**Câu hỏi:** lợi suất Nasdaq-100 của phiên Mỹ vừa đóng cửa có giúp dự báo lợi suất FPT phiên kế tiếp không?

**Vì sao không bị nhìn trước tương lai:** HOSE đóng cửa lúc 14:45 giờ VN, phiên Mỹ đóng cửa lúc 3:00–4:00 sáng hôm sau theo giờ VN (tuỳ giờ mùa hè). Nến ngày của Dukascopy được đánh dấu theo ngày UTC, trùng với ngày giao dịch ở Mỹ. Vì vậy phiên Mỹ ngày t−1 đã kết thúc trước khi phiên FPT ngày t mở cửa.

1. Ghép dữ liệu bằng `pd.merge_asof(fpt, ndx, left_index=True, right_index=True, allow_exact_matches=False)`. Như vậy mỗi phiên FPT được ghép với phiên Mỹ **gần nhất trước đó**, kể cả trường hợp thứ Sáu ở Mỹ ghép với thứ Hai ở VN. Không dùng cách cộng 1 ngày lịch, vì cách đó làm mất các phiên thứ Hai.
2. Tính tương quan Pearson và Spearman, kèm khoảng tin cậy (biến đổi Fisher, hoặc bootstrap khối vì |r| có trí nhớ).
3. Hồi quy $r^{FPT}_t = a + b\, r^{NDX}_{t-1} + e_t$ với sai số chuẩn HAC (Newey–West, `statsmodels`). Kiểm định H0: b = 0.
4. Làm tương tự với S&P 500 và USD/JPY để đối chứng. Có 3 kiểm định nên dùng hiệu chỉnh Bonferroni.
5. Tính tương quan trượt theo cửa sổ 250 phiên để xem quan hệ có ổn định theo thời gian không.
6. *(Nếu còn thời gian)* Kiểm tra thêm mô hình GBM có điều kiện theo Nasdaq phiên trước có làm CRPS 1 phiên tốt hơn không. Nếu không kịp thì chỉ cần trình bày bước 1–5.

Trong báo cáo 5–6 trang, RQ4 chỉ chiếm khoảng 1 đoạn và 1 hình hoặc bảng.

---

## 5. Dàn ý báo cáo (IEEE, 5–6 trang) và người viết

| Mục | Nội dung | Người viết |
|---|---|---|
| Tóm tắt | 150 từ, viết sau cùng | Trí |
| I. Giới thiệu | FPT và thị trường VN, nghiên cứu về Hurst/Monte Carlo trong nước và quốc tế, các câu hỏi nghiên cứu | Trí |
| II. Dữ liệu và Phương pháp | Crawl (Vietcap, VNDirect, Dukascopy), đối chiếu nguồn, giá điều chỉnh, biên độ. Lợi suất log, Hurst, surrogate, 4 mô hình Monte Carlo, backtest, hồi quy HAC | Trí (Thế Anh viết đoạn backtest) |
| III.A RQ1 | Phân phối, đuôi, biên độ ±7%, tính dừng | Thế Anh |
| III.B RQ2 | Bảng H, p-value, H trượt | Trí |
| III.C Dự báo 120 phiên | Fan chart, các xác suất, VaR/ES | Nhất Anh |
| III.D RQ3 | Độ phủ, CRPS, Diebold–Mariano | Thế Anh |
| III.E RQ4 | Nasdaq → FPT | Trí |
| IV. Thảo luận | | Nhất Anh |
| V. Kết luận, Hạn chế | | Nhất Anh |
| Bảng phân công | Môn bắt buộc | Trí |
| Tài liệu tham khảo | Chỉ ghi tài liệu nhóm **thực sự đọc và dùng** (quy định của môn) | Trí kiểm tra |

---

## 6. Lịch

| Mốc | Phải đạt |
|---|---|
| **05/12 (T6)** | Cả 3 người đã kéo nhánh `fpt-pivot` và chạy được notebook mình phụ trách trên FPT. Đã biết hạn nộp thật, đã đăng ký đề tài mới. |
| **08/12 (T2)** | Notebook 01, 02, 03 đã chạy xong trên FPT, hình mới đã xuất. Notebook 04 chạy được với ít gốc. Họp giải thích chéo các notebook. |
| **10/12 (T4)** | Notebook 04 và 05 hoàn chỉnh. Có bản nháp mục I và II. |
| **12/12 (T6)** | Nháp đủ các mục III, IV, V. Slide bản đầu. |
| **13/12 (T7)** | Ghép xong bản nháp báo cáo hoàn chỉnh. Cả nhóm đọc chéo. Kiểm tra đúng 5–6 trang. |
| **14–15/12** | Sửa, chạy lại toàn bộ notebook, tập thuyết trình hoặc quay video. |
| **16/12** | Nộp 3 file trên Moodle, đặt tên `Nhóm xx.*`: báo cáo, slide, source code. |

**Họp nhóm:** 3 buổi/tuần, mỗi buổi khoảng 20 phút (lịch dồn hơn trước). Mỗi người báo 3 ý: đã làm gì, sẽ làm gì, đang bí ở đâu.

## 7. Quy tắc chung
- **Không sửa** `data/raw/`. **Không tự crawl lại** (`--refresh`), để cả nhóm dùng cùng một snapshot (FPT đến phiên 03/12/2026).
- Mọi đơn vị thời gian là **phiên**. Khi viết báo cáo, ghi rõ "120 phiên (~6 tháng)" chứ không viết "180 ngày".
- Mọi khẳng định trong báo cáo phải kèm p-value hoặc khoảng tin cậy.
- Hình lấy từ `figures/`, sửa trong notebook rồi chạy lại, không chỉnh tay.
- Về dùng AI: code crawl và phần chuyển đổi có sự hỗ trợ của AI. Nếu môn yêu cầu, ghi rõ trong báo cáo. Mỗi người phải **tự giải thích được** phần mình phụ trách.
