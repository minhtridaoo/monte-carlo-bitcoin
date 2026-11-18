# Tổng quan đồ án: đọc file này trước tiên

> Dành cho cả nhóm (Trí, Thế Anh, Nhất Anh). Mục tiêu: sau khoảng 20 phút đọc, ai cũng nắm được đồ án làm gì, vì sao làm như vậy và kết quả đến đâu.
> Phân công chi tiết xem ở [PLAN.md](PLAN.md). Cách cài đặt và chạy code xem ở [README.md](README.md).

---

## 1. Đồ án này là gì?

**Tên đề tài (dự kiến):**
> *Bitcoin có trí nhớ dài hạn không? Kiểm định chỉ số Hurst và đánh giá dự báo xác suất bằng mô phỏng Monte Carlo: so sánh GBM, gfBm và Bootstrap (2014–2026)*

**Tóm tắt trong một đoạn:**

Nhóm đi lên từ đồ án mẫu của nhóm anh chị (dự báo giá Bitcoin bằng chuyển động Brown phân đoạn và Monte Carlo). Bản mẫu đó thực chất dịch lại bài báo Tarnopolski (2017). Nhóm **tái lập** phương pháp này trên dữ liệu mới (2014–2026) bằng code Python tự viết, sau đó **kiểm định lại một cách chặt chẽ** những điều bản mẫu chỉ khẳng định mà không chứng minh:
1. Bitcoin có thật sự có trí nhớ dài hạn (H > 0.5) không?
2. Mô hình của bản mẫu (gfBm) có dự báo tốt hơn các mô hình đơn giản hơn không?

### Vì sao không nộp lại y chang bản mẫu?
- Bản mẫu gần như dịch nguyên bài Tarnopolski (2017, arXiv:1707.03746), các con số đều trùng. Nộp lại là đạo văn.
- Bài cùng trường, mới nộp tháng 12/2025, nên dễ bị phát hiện.
- Bản mẫu không có code. Kết luận "bác bỏ hoàn toàn bước đi ngẫu nhiên" là sai về thống kê.

→ Trong báo cáo, nhóm **trích dẫn công khai** Tarnopolski (2017) làm nền tảng. Tái lập và mở rộng một bài báo có trích dẫn là cách làm hợp lệ.

---

## 2. Bốn câu hỏi nghiên cứu

| | Câu hỏi | Ở đâu | Trạng thái |
|---|---|---|---|
| **RQ1** | Lợi suất BTC có phân phối chuẩn không? | `notebooks/01_eda.ipynb` | ✅ Xong |
| **RQ2** | BTC có trí nhớ dài hạn không (H có khác 0.5 một cách có ý nghĩa)? | `notebooks/02_hurst.ipynb` | ✅ Xong |
| **Dự báo** | Giá BTC 180 ngày tới phân bố thế nào? Rủi ro bao nhiêu? | `notebooks/03_montecarlo.ipynb` | ✅ Xong |
| **RQ3** | Trong quá khứ, mô hình nào dự báo đúng nhất? | `notebooks/04_backtest.ipynb` | ⏳ **Chưa làm (Thế Anh)** |

---

## 3. Các khái niệm cần hiểu (giải thích dễ hiểu)

**Lợi suất log** $r_t = \ln(P_t / P_{t-1})$: mức tăng hoặc giảm giá trong ngày, tính theo log. Có thể cộng dồn: lợi suất 30 ngày bằng tổng 30 lợi suất ngày. Mọi mô hình đều làm việc trên $r_t$ chứ không làm trực tiếp trên giá, vì giá không dừng còn lợi suất thì dừng (notebook 01, kiểm định ADF/KPSS).

**Phân phối chuẩn và đuôi dày:** GBM giả định $r_t$ có phân phối chuẩn. Thực tế BTC có **đuôi dày**: những ngày biến động cực mạnh xảy ra nhiều hơn phân phối chuẩn dự đoán hàng trăm lần. Phân phối Student-t mô tả dữ liệu tốt hơn.

**Chỉ số Hurst H** đo "trí nhớ" của chuỗi:
- H = 0.5: không có trí nhớ, hôm qua tăng không cho biết gì về ngày mai (bước đi ngẫu nhiên).
- H > 0.5: có xu hướng bền vững, đã tăng thì dễ tăng tiếp.
- H < 0.5: hay đảo chiều.

Ba cách ước lượng H được dùng trong đồ án là **R/S**, **DFA** và **Wavelet**. Cả ba đều dựa trên cùng một ý tưởng: xem độ dao động tăng nhanh thế nào khi nhìn ở thang thời gian dài hơn, rồi lấy hệ số góc trên đồ thị log-log.

**Kiểm định surrogate (xáo trộn):** để biết H = 0.56 có thật sự khác 0.5 không, ta **xáo trộn ngẫu nhiên** thứ tự các ngày. Việc xáo trộn phá mọi trí nhớ nhưng giữ nguyên phân phối. Lặp lại 1000 lần sẽ cho biết "nếu không có trí nhớ thì H ước lượng thường dao động trong khoảng nào". Nếu H thật nằm ngoài khoảng đó thì có ý nghĩa thống kê. Đây là một dạng **kiểm định hoán vị**.

**Parametric bootstrap:** mô phỏng nhiều chuỗi có H biết trước, rồi ước lượng lại để biết bộ ước lượng lệch bao nhiêu và dao động bao nhiêu. Từ đó dựng **khoảng tin cậy** cho H.

**Monte Carlo:** thay vì tính công thức, ta **mô phỏng 10 000 kịch bản giá** trong tương lai rồi đếm. Ví dụ: 1 540 trên 10 000 kịch bản vượt 100k USD thì P(> 100k) ≈ 15.4%.

**Bốn mô hình sinh kịch bản:**

| Mô hình | Ý tưởng | Giả định |
|---|---|---|
| GBM | lợi suất ngày ~ Chuẩn(μ, σ), các ngày độc lập | chuẩn, không trí nhớ |
| gfBm (mô hình của bản mẫu) | như GBM nhưng các ngày có tương quan theo H | chuẩn, có trí nhớ |
| Bootstrap iid | rút ngẫu nhiên các lợi suất đã xảy ra trong quá khứ | không giả định phân phối |
| Bootstrap khối | rút các *đoạn liên tiếp* khoảng 20 ngày | giữ được "biến động dồn cụm" |

**VaR (Value at Risk) 95%:** mức lỗ mà chỉ 5% trường hợp tệ hơn. **ES (Expected Shortfall):** mức lỗ *trung bình* trong 5% trường hợp tệ nhất đó.

**Backtest (notebook 04):** giả vờ đang đứng ở một thời điểm trong quá khứ, chỉ dùng dữ liệu trước thời điểm đó để dự báo, rồi so với giá thực tế sau đó. Lặp lại ở nhiều thời điểm.
- Ví dụ: nếu khoảng dự báo 90% thực sự chứa giá thật khoảng 90% số lần thì mô hình **hiệu chỉnh tốt** (calibrated).
- **CRPS** chấm điểm cả phân phối dự báo, càng nhỏ càng tốt.

---

## 4. Kết quả đã có (dùng được cho báo cáo)

### RQ1: lợi suất không có phân phối chuẩn (notebook 01)
- Cả 4 kiểm định (Jarque–Bera, D'Agostino, Shapiro–Wilk, Anderson–Darling) đều bác bỏ H0 với p ≈ 0.
- Excess kurtosis ≈ 12. Biến động lớn hơn 4σ xảy ra nhiều gấp khoảng 100 lần so với phân phối chuẩn.
- σ thay đổi mạnh theo năm (0.022 đến 0.049). Vì vậy tham số tĩnh như bản mẫu dùng là không hợp lý.

### RQ2: hướng giá không có trí nhớ rõ ràng, biến động thì có (notebook 02)
- Với lợi suất r: Ĥ = 0.54–0.59, p surrogate = 0.04–0.075. Kiểm định Lo (1991) không bác bỏ H0. **Chưa đủ bằng chứng** để nói có trí nhớ dài hạn.
- Với biến động |r|: Ĥ ≈ 0.8, p < 0.001. **Trí nhớ dài hạn rất rõ.** Trí nhớ này yếu dần sau năm 2023.
- Chính phương pháp Wavelet mà bản mẫu dùng cũng cho khoảng tin cậy chứa 0.5. Kết luận của bản mẫu vì vậy không đứng vững.

### Dự báo 180 ngày, đến 15/05/2027 (notebook 03)
- Ba mô hình GBM, Bootstrap iid và Bootstrap khối cho kết quả gần như nhau: trung vị khoảng 71k USD, khoảng 90% là 41k–123k USD, P(giá thấp hơn hiện tại) ≈ 39%.
- gfBm rộng hơn khoảng 1.4 lần (33k–147k) chỉ vì H = 0.56.
- Nguồn bất định lớn nhất là μ: chỉ riêng khoảng tin cậy của μ đã kéo trung vị trong khoảng 55k–93k USD.

---

## 5. Đồ án này hơn bản mẫu ở đâu? (nói khi thuyết trình)
1. Có **code Python tự viết**, chạy lại được từ đầu. Bản mẫu không có code.
2. Có **kiểm định giả thuyết** cho H (surrogate, Lo 1991, khoảng tin cậy bootstrap). Bản mẫu chỉ khẳng định.
3. **Kiểm chứng bộ ước lượng** trên dữ liệu mô phỏng. Kết quả cho thấy "± sai số" mà bản mẫu báo cáo thấp hơn độ bất định thật từ 2 đến 4 lần.
4. Có **mô hình đối chứng** (GBM, Bootstrap) và **backtest** để đánh giá dự báo. Bản mẫu chỉ so một điểm dự báo với giá thực tế.
5. Trình bày **dự báo phân phối** kèm VaR/ES, thay vì một con số duy nhất.

---

## 6. Câu hỏi vấn đáp có thể gặp (mỗi người cần trả lời được phần của mình)

| Câu hỏi | Gợi ý trả lời | Người trả lời |
|---|---|---|
| Vì sao dùng lợi suất log mà không dùng giá? | Giá không dừng (ADF p = 0.57), lợi suất thì dừng. Lợi suất log cộng dồn được. | Thế Anh |
| Làm sao biết dữ liệu không chuẩn? | 4 kiểm định, QQ-plot, kurtosis = 12, so sánh AIC với Student-t. | Thế Anh |
| H = 0.56 thì có trí nhớ dài hạn không? | Chưa chắc: p = 0.04–0.075, không vượt ngưỡng Bonferroni, kiểm định Lo không bác bỏ. | Trí |
| Vì sao không dùng "± 0.073" như bản mẫu? | Đó là SE của hồi quy log-log, các điểm không độc lập, nên thấp hơn độ bất định thật 2–4 lần (đã chứng minh bằng mô phỏng). | Trí |
| Kiểm định surrogate là gì, H0 là gì? | Xáo trộn để phá trí nhớ, giữ phân phối. H0: chuỗi không có phụ thuộc theo thời gian. | Trí |
| Vì sao gfBm rộng hơn GBM? | Var = σ²T^{2H}. Với H > 0.5, phương sai tăng nhanh hơn tuyến tính theo T. | Nhất Anh |
| 10 000 kịch bản đã đủ chưa? | Sai số chuẩn của xác suất ≤ 0.5/√N = 0.005. Đã kiểm tra hội tụ và so với công thức giải tích. | Nhất Anh |
| VaR khác ES thế nào? | VaR là ngưỡng lỗ, ES là mức lỗ trung bình khi đã vượt ngưỡng đó. | Nhất Anh |
| Mô hình nào tốt nhất? | Trả lời bằng kết quả backtest ở notebook 04. | Thế Anh |
| Hạn chế của đồ án? | Tham số tĩnh trong mỗi cửa sổ, chưa có GARCH, fBm cho phép arbitrage (Cheridito 2003), thị trường đổi chế độ (ETF 2024). | Cả nhóm |

---

## 7. Bản đồ file

```
Đồ án 2026/
├── TONG_QUAN.md            ← file này: đồ án là gì
├── PLAN.md                 ← ai làm gì, hạn chót
├── README.md               ← cài đặt, chạy code
├── data/raw/               ← dữ liệu gốc từ Yahoo (KHÔNG sửa, KHÔNG tự tải lại)
├── data/processed/         ← giá đóng cửa và lợi suất log
├── src/                    ← code dùng chung: data.py, hurst.py, fbm.py, simulate.py
├── notebooks/              ← 01_eda, 02_hurst, 03_montecarlo, (04_backtest)
├── figures/                ← hình cho báo cáo và slide
├── report/                 ← báo cáo IEEE
└── slides/                 ← slide thuyết trình
```

**Có cần chạy lại notebook không?** Không bắt buộc. Kết quả đã được lưu sẵn trong file, chỉ cần mở ra đọc. Mỗi người nên tự chạy notebook mình phụ trách một lần để chắc là hiểu và máy chạy được (xem README).
