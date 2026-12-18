# Tổng hợp kiến thức đồ án – Nhóm 02 (DS101)

> **Đề tài:** *Cổ phiếu FPT có trí nhớ dài hạn không? Kiểm định chỉ số Hurst, dự báo xác suất bằng mô phỏng Monte Carlo và tác động của thị trường Mỹ (HOSE, 2013–2026)*. Tiểu luận theo **Hướng 3** (tự đặt bài toán, tự thu thập dữ liệu), tối đa 10 điểm.
>
> **Mục đích file này:** mỗi thành viên đọc xong phải (1) kể lại được toàn bộ đồ án trong 2 phút, (2) giải thích được từng phương pháp: ý tưởng, công thức, cách code tính, cách đọc kết quả, và (3) trả lời được câu hỏi vấn đáp về phần mình phụ trách.
>
> **Ai đọc phần nào:** cả nhóm đọc mục 0, 1, 2, 3, 9, 10. Sau đó mỗi người đọc kỹ phần mình "thuộc":
> - **Trí:** mục 2 (dữ liệu), 5 (RQ2 Hurst), 8 (RQ4 Nasdaq).
> - **Thế Anh:** mục 4 (RQ1 phân phối), 7 (RQ3 backtest).
> - **Nhất Anh:** mục 6 (Monte Carlo và dự báo).
>
> Số liệu trong file lấy từ ô tóm tắt cuối mỗi notebook (snapshot dữ liệu ngày 03/12/2026, seed 2026).

---

## Mục lục
0. [Đồ án trong 2 phút](#0-đồ-án-trong-2-phút)
1. [Bốn câu hỏi và câu chuyện chung](#1-bốn-câu-hỏi-và-câu-chuyện-chung)
2. [Dữ liệu: thu thập, đối chiếu, tiền xử lý](#2-dữ-liệu-thu-thập-đối-chiếu-tiền-xử-lý)
3. [Kiến thức nền và liên hệ với môn học](#3-kiến-thức-nền-và-liên-hệ-với-môn-học)
4. [RQ1: phân phối lợi suất và biên độ ±7%](#4-rq1-phân-phối-lợi-suất-và-biên-độ-7)
5. [RQ2: chỉ số Hurst và kiểm định trí nhớ dài hạn](#5-rq2-chỉ-số-hurst-và-kiểm-định-trí-nhớ-dài-hạn)
6. [Mô phỏng Monte Carlo và dự báo 120 phiên](#6-mô-phỏng-monte-carlo-và-dự-báo-120-phiên)
7. [RQ3: backtest – đánh giá dự báo phân phối](#7-rq3-backtest--đánh-giá-dự-báo-phân-phối)
8. [RQ4: thị trường Mỹ và FPT](#8-rq4-thị-trường-mỹ-và-fpt)
9. [Hạn chế và hướng phát triển](#9-hạn-chế-và-hướng-phát-triển)
10. [Bảng số liệu phải thuộc](#10-bảng-số-liệu-phải-thuộc)
11. [Ngân hàng câu hỏi vấn đáp](#11-ngân-hàng-câu-hỏi-vấn-đáp)
12. [Thuật ngữ Việt – Anh](#12-thuật-ngữ-việt--anh)
13. [Bản đồ code](#13-bản-đồ-code)

---

## 0. Đồ án trong 2 phút

Nhóm tự viết chương trình thu thập giá cổ phiếu FPT trên HOSE từ API của Vietcap, rồi đối chiếu với VNDirect: hai nguồn lệch nhau không quá 0,44%. Nhóm cũng tải chỉ số Nasdaq-100, S&P 500 và tỷ giá USD/JPY bằng thư viện `dukascopy-node`. Mẫu chính gồm **3.471 lợi suất log ngày**, từ 01/2013 đến 12/2026.

Nhóm **không đoán một con số giá**, mà dùng xác suất thống kê để trả lời bốn câu hỏi:

1. **Lợi suất có phân phối chuẩn không?** Không. Đuôi dày hơn chuẩn, nhưng bị biên độ ±7% của HOSE cắt cụt: không có phiên nào lệch quá 5σ.
2. **Giá có "trí nhớ dài hạn" không?** Hướng giá thì **không**: chỉ số Hurst H ≈ 0,5, kiểm định hoán vị không có ý nghĩa. Độ lớn biến động thì **có**: H ≈ 0,78, p < 0,001.
3. **Mô hình Monte Carlo nào dự báo đúng nhất?** Backtest trên 136 thời điểm quá khứ cho thấy mô hình đơn giản (GBM, bootstrap iid) là đủ tốt. Mô hình có trí nhớ (gfBm) còn **tệ hơn có ý nghĩa**. Ở chân trời 6 tháng, mọi mô hình cho khoảng dự báo quá hẹp.
4. **Thị trường Mỹ có báo trước FPT không?** Có, nhưng ít. Nasdaq đêm trước tăng 1% thì FPT hôm sau trung bình tăng khoảng 0,2% (t = 7). Kiểm tra ngoài mẫu vẫn giữ, nhưng chỉ giải thích khoảng 2,5% biến động.

Ngoài ra nhóm đưa ra **dự báo phân phối** giá FPT sau 120 phiên (khoảng 6 tháng) kể từ 45.600 đ (03/12/2026): trung vị ≈ 44.000 đ, khoảng 90% là 30.400–62.700 đ, xác suất thấp hơn giá hiện tại ≈ 57%.

---

## 1. Bốn câu hỏi và câu chuyện chung

| | Câu hỏi | Phương pháp chính | Kết luận một câu | Notebook | Người thuộc |
|---|---|---|---|---|---|
| RQ1 | Lợi suất có chuẩn không? Biên độ ±7% ảnh hưởng gì? | JB, Shapiro–Wilk, AD, D'Agostino; AIC chuẩn và Student-t; ADF/KPSS; Ljung–Box | Không chuẩn; đuôi dày nhưng bị cắt ở ±7% | `01_eda` | Thế Anh |
| RQ2 | FPT có trí nhớ dài hạn không? | R/S, DFA, Wavelet; kiểm định hoán vị; bootstrap tham số; Lo (1991); H trượt | Hướng giá: không. Biến động: có | `02_hurst` | Trí |
| Dự báo | Giá sau 120 phiên phân bố thế nào? | Monte Carlo 4 mô hình; VaR/ES | Trung vị ≈ 44.000 đ, khoảng 90% rất rộng | `03_montecarlo` | Nhất Anh |
| RQ3 | Mô hình nào dự báo đúng nhất? | Backtest cửa sổ trượt; độ phủ + Kupiec; CRPS; PIT; Diebold–Mariano | GBM ≈ bootstrap iid; gfBm tệ hơn | `04_backtest` | Thế Anh |
| RQ4 | Nasdaq đêm trước có báo trước FPT? | Tương quan; hồi quy HAC; giả dược "cùng ngày"; R²_OS ngoài mẫu | Có, nhỏ nhưng có thật | `05_exogenous` | Trí |

**Câu chuyện chung (nói ở phần kết luận):** giá FPT gần như không đoán được **từ chính quá khứ của nó** (RQ2, RQ3), nhưng **độ lớn biến động** thì có trí nhớ, và **thông tin từ bên ngoài**, cụ thể là thị trường công nghệ Mỹ, có giá trị dự báo nhỏ nhưng có thật (RQ4). Vì vậy cách trình bày đúng là **dự báo phân phối** (khoảng dự báo, xác suất, VaR) chứ không phải một con số.

**Vì sao đề tài thuộc Hướng 3:**
- Nhóm **tự đặt** 4 câu hỏi cho FPT.
- Nhóm **tự thu thập** dữ liệu (viết code crawl và đối chiếu nguồn).
- Nhóm **tự giải quyết** bằng code Python.

Bài báo Tarnopolski (2017) về Bitcoin chỉ là nguồn cảm hứng cho mô hình gfBm và được trích dẫn công khai; nhóm không trình bày lại bài đó.

---

## 2. Dữ liệu: thu thập, đối chiếu, tiền xử lý

### 2.1 Nguồn dữ liệu
| Chuỗi | Nguồn | Cách lấy | Kích thước |
|---|---|---|---|
| FPT (HOSE), giá ngày đã điều chỉnh | API công khai của Vietcap (`trading.vietcap.com.vn/api/chart/OHLCChart/gap-chart`, gửi POST) | `src/crawl_fpt.py` | 4.977 phiên, 13/12/2006 – 03/12/2026 |
| FPT để đối chiếu | API VNDirect dchart (GET) | cùng script | từ 2013 |
| Nasdaq-100, S&P 500, USD/JPY | Dukascopy (giá BID, nến ngày theo UTC) | `crawl/fetch_dukascopy.mjs` (thư viện `dukascopy-node`) | khoảng 3.500 nến mỗi chuỗi, 2013–2026 |

**Vì sao không lấy FPT bằng dukascopy-node?** Dukascopy chỉ có cổ phiếu của Mỹ, châu Âu, Nhật, Hồng Kông…. Nhóm đã kiểm tra toàn bộ khoảng 1.500 mã: không có sàn Việt Nam, không có cả cặp tiền VND. Vì vậy nhóm tự viết crawler cho FPT theo cùng kiểu dòng lệnh (`-i`, `-from`, `-to`, `-dir`, tự thử lại khi lỗi).

### 2.2 Kiểm tra chất lượng
- **Đối chiếu 2 nguồn:** 3.470 phiên chung, giá đóng cửa lệch nhau tối đa **0,44%**, không phiên nào lệch quá 0,5%.
- **Không thiếu phiên bất thường:** khoảng nghỉ dài nhất là 10–11 ngày lịch, rơi vào dịp Tết. `src/data.py` báo lỗi nếu có khoảng trống dài hơn 14 ngày.
- **Không có ô trống, không có ngày trùng.**
- **3 dòng OHLC lỗi** (17/08/2007, 10/06/2009, 07/12/2009): giá mở, cao, thấp không khớp với giá đóng cửa. Cả 3 dòng nằm ngoài mẫu chính, và nhóm chỉ dùng giá đóng cửa nên không ảnh hưởng.

### 2.3 Các khái niệm dữ liệu cần nắm
- **Giá điều chỉnh (adjusted price):** khi FPT chia cổ tức bằng tiền hoặc bằng cổ phiếu, giá tham chiếu giảm nhưng nhà đầu tư không mất tiền. Nguồn dữ liệu nhân toàn bộ giá quá khứ với một hệ số để xoá các bước nhảy giả này. Vì vậy giá năm 2006 trong file chỉ khoảng 8.500 đ. Lợi suất tính từ giá điều chỉnh xấp xỉ **lợi suất tổng**, tức đã gồm cả cổ tức.
- **Phiên giao dịch:** HOSE giao dịch từ thứ Hai đến thứ Sáu, nghỉ lễ và Tết, khoảng **250 phiên/năm**. Mọi đơn vị thời gian tính theo phiên:
  - σ năm = σ ngày × √250;
  - cửa sổ 1 năm là 250 phiên, 3 năm là 750 phiên;
  - chân trời 120 phiên ≈ 6 tháng.
- **Biên độ dao động giá:** giá đóng cửa không được lệch quá ±7% so với giá tham chiếu (từ năm 2013; trước đó là ±5%). Vì vậy lợi suất log ngày bị chặn trong khoảng [ln 0,93; ln 1,07] ≈ [−0,0725; +0,0677].
- **Vì sao mẫu chính bắt đầu từ 2013:** từ 2013 chỉ có một chế độ biên độ (±7%), và có nguồn VNDirect để đối chiếu. Toàn mẫu 2006–2026 chỉ dùng để kiểm tra độ vững.
- **Lợi suất log** $r_t = \ln(P_t/P_{t-1})$. Dùng log vì hai lý do:
  1. Cộng dồn được: lợi suất của *h* phiên bằng tổng của *h* lợi suất ngày, $\ln(P_{t+h}/P_t) = \sum r$.
  2. Lợi suất **dừng** còn giá thì không (mục 4.4).

### 2.4 Ghép dữ liệu Mỹ với FPT (dùng cho RQ4)
- HOSE đóng cửa lúc 14:45 giờ Việt Nam. Phiên Mỹ ngày *t*−1 đóng cửa lúc 3:00–4:00 sáng ngày *t* theo giờ Việt Nam, tức **trước** khi HOSE mở cửa lúc 9:00. Vì vậy dùng lợi suất Mỹ ngày *t*−1 để dự báo FPT ngày *t* **không nhìn trước tương lai**.
- Dùng `pd.merge_asof(..., allow_exact_matches=False, tolerance=4 ngày)`: mỗi phiên FPT được ghép với phiên Mỹ **gần nhất trước nó**, ví dụ thứ Hai ở Việt Nam ghép với thứ Sáu ở Mỹ. Ghép được 3.409 cặp.
- Không dùng cách "cộng 1 ngày lịch", vì làm vậy sẽ mất các phiên thứ Hai.

---

## 3. Kiến thức nền và liên hệ với môn học

| Kiến thức của môn (đề cương DS101) | Dùng ở đâu trong đồ án |
|---|---|
| Chương 1: biến ngẫu nhiên, PDF, CDF, kỳ vọng, phương sai, phân phối chuẩn | Phân phối lợi suất (RQ1), CDF của giá dự báo (notebook 03) |
| Chương 2: quá trình ngẫu nhiên, quỹ đạo, **tính dừng**, hàm tương quan | Lợi suất là QTNN dừng; ACF; chuyển động Brown và Brown phân đoạn; chỉ số Hurst |
| Chương 4: **mô phỏng Monte Carlo**, sinh biến ngẫu nhiên, đánh giá lợi nhuận | 4 mô hình sinh 10.000 kịch bản; xác suất, VaR/ES; sai số Monte Carlo |
| Chương 5: **kiểm định phi tham số** | Kiểm định hoán vị (surrogate), Spearman, kiểm định nhị thức (Kupiec), bootstrap |
| Thống kê suy diễn: khoảng tin cậy, kiểm định giả thuyết | Mọi kết luận đều kèm p-value hoặc khoảng tin cậy |

### 3.1 Kiểm định giả thuyết (dùng ở mọi RQ)
- **H₀ (giả thuyết không):** "không có gì đặc biệt", ví dụ dữ liệu chuẩn, không có trí nhớ, hai mô hình tốt như nhau. **H₁:** điều ngược lại.
- **p-value:** xác suất quan sát được kết quả cực đoan bằng hoặc hơn kết quả thực tế **nếu H₀ đúng**.
  - p < α (thường 0,05) thì **bác bỏ H₀**.
  - p ≥ α thì **không bác bỏ** H₀. Đây **không phải** là "chứng minh H₀ đúng", mà chỉ là "chưa đủ bằng chứng để bác bỏ".
- **Sai lầm loại I:** bác bỏ H₀ khi H₀ đúng, xác suất bằng α. **Sai lầm loại II:** không bác bỏ khi H₀ sai.
- **Hiệu chỉnh Bonferroni:** làm *m* kiểm định cùng lúc thì dùng ngưỡng α/*m* để tổng xác suất mắc sai lầm loại I không vượt α.
  - RQ2: 6 kiểm định (3 bộ ước lượng × 2 chuỗi), ngưỡng 0,05/6 ≈ 0,0083.
  - RQ4: 3 biến, ngưỡng 0,05/3 ≈ 0,0167.
- **Cỡ mẫu lớn làm kiểm định rất nhạy:** với n ≈ 3.500, một sai lệch rất nhỏ khỏi chuẩn cũng bị bác bỏ. Vì vậy luôn đọc thêm **độ lớn hiệu ứng** (kurtosis, tỷ lệ |z| > 4, R²…), không chỉ nhìn p-value.

### 3.2 Quá trình ngẫu nhiên và tính dừng
- **Dừng theo nghĩa rộng (WSS):** kỳ vọng không đổi theo thời gian và hiệp phương sai chỉ phụ thuộc độ trễ. Giá không dừng vì có xu hướng và phương sai tăng theo thời gian; lợi suất thì dừng.
- **Hàm tự tương quan ACF** $\rho(k) = \text{corr}(r_t, r_{t-k})$.
- **Bước ngẫu nhiên:** $\ln P_t = \ln P_{t-1} + r_t$ với $r_t$ độc lập. Khi đó quá khứ không giúp dự báo hướng đi.
- **Chuyển động Brown (quá trình Wiener) $W_t$:** $W_0 = 0$, gia số độc lập, $W_t - W_s \sim N(0, t - s)$.
- **Chuyển động Brown phân đoạn (fBm) $B^H_t$:** Gauss, có hiệp phương sai $\text{cov}(B^H_s, B^H_t) = \tfrac12(s^{2H} + t^{2H} - |t-s|^{2H})$. Khi H = 0,5 thì trở về chuyển động Brown.
- **Nhiễu Gauss phân đoạn (fGn):** gia số của fBm, có tự hiệp phương sai $\gamma(k) = \tfrac12(|k+1|^{2H} - 2|k|^{2H} + |k-1|^{2H})$.
  - H > 0,5 thì γ(k) > 0: các gia số tương quan dương, xu hướng bền vững.
  - H < 0,5 thì tương quan âm: hay đảo chiều.
  - Với fBm, $\text{Var}(B^H_T) = T^{2H}$: phương sai tăng nhanh hơn tuyến tính khi H > 0,5.

### 3.3 Monte Carlo trong một đoạn
Muốn tính $P(A)$ hoặc $E[g(X)]$ mà không có công thức, ta **mô phỏng** N mẫu độc lập rồi lấy tỷ lệ hoặc trung bình. Theo luật số lớn, kết quả hội tụ về giá trị thật. Sai số chuẩn của một xác suất ước lượng là $\sqrt{\hat p(1-\hat p)/N} \le 0{,}5/\sqrt N$, nên N = 10.000 cho SE ≤ 0,005, tức sai số khoảng ±1 điểm phần trăm ở độ tin cậy 95%.

---

## 4. RQ1: phân phối lợi suất và biên độ ±7%

*Người thuộc: Thế Anh · Notebook `01_eda.ipynb`*

### 4.1 Thống kê mô tả (mẫu chính, n = 3.471)
| Đại lượng | Giá trị | Ý nghĩa |
|---|---|---|
| Trung bình μ | 0,000733/phiên | khoảng +0,07%/phiên |
| Độ lệch chuẩn σ | 0,01657/phiên | 1,66%/phiên; **26,2%/năm** (× √250) |
| Độ lệch (skewness) | ≈ 0,00 | cân xứng |
| Độ nhọn vượt chuẩn (excess kurtosis) | **3,16** | phân phối chuẩn là 0; BTC khoảng 12 |
| Min / max | −0,0725 / +0,0676 | trùng đúng biên ±7% |

σ thay đổi theo năm, từ 0,0107 (2016) đến 0,0211 (2022). μ đổi dấu giữa các năm (âm vào 2018, 2025, 2026). Vì vậy **tham số không cố định**, và backtest phải dùng cửa sổ trượt.

### 4.2 Bốn kiểm định chuẩn (H₀: lợi suất có phân phối chuẩn)
| Kiểm định | Ý tưởng | Kết quả |
|---|---|---|
| **Jarque–Bera** | $JB = \frac{n}{6}\left(S^2 + \frac{K^2}{4}\right)$ với S là độ lệch và K là độ nhọn vượt chuẩn; dưới H₀, JB ~ χ²(2) | JB = 1446, p < 10⁻³⁰ |
| **D'Agostino K²** | Kết hợp kiểm định riêng cho độ lệch và độ nhọn | K² = 262, p ≈ 10⁻⁵⁷ |
| **Shapiro–Wilk** | Thống kê W đo mức khớp giữa các giá trị sắp xếp và kỳ vọng của thứ tự chuẩn (W gần 1 là chuẩn) | W = 0,950, p ≈ 9·10⁻³³ |
| **Anderson–Darling** | Khoảng cách giữa CDF thực nghiệm và CDF chuẩn, nhấn mạnh phần đuôi | A² = 42,6, p ≤ 0,01 (thư viện chỉ báo p trong [0,01; 0,15]) |

→ Cả bốn **bác bỏ H₀**. QQ-plot uốn cong ở hai đầu: đuôi dày hơn chuẩn.

### 4.3 Chuẩn hay Student-t? (AIC)
- $AIC = 2k - 2\ln L$, với k là số tham số; AIC càng nhỏ càng tốt. Phân phối chuẩn có k = 2 (μ, σ), Student-t có k = 3 (ν, loc, scale).
- Kết quả: AIC của chuẩn là −18.608, của Student-t là **−19.171**, nên Student-t tốt hơn, với ν ≈ 3,05. Bậc tự do ν càng nhỏ thì đuôi càng dày.
- **Nhưng Student-t sai ở đuôi xa:** mô hình này dự đoán khoảng **0,71% số phiên vượt biên ±7%**, trong khi điều đó không thể xảy ra trên HOSE.

### 4.4 Tính dừng
- **ADF (Augmented Dickey–Fuller):** H₀ là chuỗi có nghiệm đơn vị, tức **không dừng**.
- **KPSS:** H₀ là chuỗi **dừng**. Hai kiểm định có H₀ ngược nhau, nên dùng cả hai để kiểm tra chéo.
- **Kết quả:**
  - Log giá: ADF p = 0,43, không bác bỏ, tức không dừng; KPSS p ≤ 0,01, bác bỏ dừng. → **Log giá không dừng.**
  - Lợi suất: ADF p < 0,001, bác bỏ, tức dừng; KPSS p ≈ 0,10, không bác bỏ dừng. → **Lợi suất dừng.**
- Vì vậy mọi mô hình đều làm việc trên lợi suất, không làm việc trực tiếp trên giá.

### 4.5 Tự tương quan và biến động dồn cụm
- **Ljung–Box:** $Q = n(n+2)\sum_{k=1}^{h}\frac{\hat\rho_k^2}{n-k} \sim \chi^2(h)$ dưới H₀ (không có tự tương quan đến độ trễ h).
- **Với $r_t$:** p = 0,13–0,16 ở lag 10, 20, 30, không bác bỏ. **Hướng giá không có tự tương quan.**
- **Với $r_t^2$:** p < 10⁻¹⁰⁰, bác bỏ rất mạnh. **Độ lớn biến động có tự tương quan**, tức "biến động dồn cụm" (volatility clustering): ngày biến động mạnh thường đi cùng nhau.

### 4.6 Biên độ ±7%: đặc trưng riêng của cổ phiếu Việt Nam
- **24 phiên chạm biên** (12 phiên chạm trần, 12 phiên chạm sàn), chiếm 0,69% số phiên.
- **Không có phiên nào |z| > 5**, vì biên ±7% chỉ khoảng 0,0725 / 0,01657 ≈ **4,4σ**. Ở |z| > 4, số phiên thực tế nhiều gấp khoảng **82 lần** so với phân phối chuẩn, tức đuôi dày nhưng bị cắt cụt.
- **Biên càng hẹp thì đuôi càng bị cắt mạnh:** giai đoạn 2006–2012 (biên ±5%) có excess kurtosis ≈ **−0,23** (đuôi còn mỏng hơn chuẩn), dù σ năm cao hơn (39% so với 26%).
- **Không thấy cú sốc bị chia ra nhiều phiên:** trong 24 lần chạm biên, không lần nào phiên kế tiếp chạm biên cùng chiều. Nhóm từng dự đoán điều ngược lại, nhưng dữ liệu không ủng hộ. FPT là cổ phiếu thanh khoản cao nên hiếm khi chạm biên.

---

## 5. RQ2: chỉ số Hurst và kiểm định trí nhớ dài hạn

*Người thuộc: Trí · Notebook `02_hurst.ipynb` · Code `src/hurst.py`, `src/fbm.py`*

### 5.1 Chỉ số Hurst là gì
H đo **trí nhớ dài hạn** của một chuỗi gia số:
- **H = 0,5:** không có trí nhớ (bước ngẫu nhiên);
- **H > 0,5:** bền vững, đã tăng thì dễ tăng tiếp;
- **H < 0,5:** hay đảo chiều.

Cả ba bộ ước lượng đều dựa trên cùng ý tưởng: xem **độ dao động tăng nhanh thế nào khi nhìn ở thang thời gian dài hơn**, rồi lấy **hệ số góc trên đồ thị log-log**.

### 5.2 Ba bộ ước lượng (đã đọc trong code)
| Bộ | Cách tính trong `src/hurst.py` | Quy luật | Đặc điểm (kiểm chứng ở mục 5.3) |
|---|---|---|---|
| **R/S** (Hurst 1951) | Chia chuỗi thành các đoạn độ dài *s* (khoảng 20 thang, từ 16 đến n/4). Trong mỗi đoạn lấy tổng tích luỹ của độ lệch so với trung bình; R là khoảng (max − min) của tổng đó, S là độ lệch chuẩn của đoạn; lấy trung bình R/S | E[R/S] ∝ *s*^H | Lệch lên khi H nhỏ (+0,04 ở H = 0,5) |
| **DFA** (Peng 1994) | Profile Y = tổng tích luỹ của (x − x̄). Chia thành đoạn độ dài *s*, khử xu thế **tuyến tính** trong từng đoạn, F(*s*) là căn trung bình bình phương phần dư. Dùng cả các đoạn tính từ đầu lẫn từ cuối chuỗi | F(*s*) ∝ *s*^H | **Gần như không lệch** (\|lệch\| ≤ 0,007), nên DFA là bộ chính |
| **Wavelet Haar** (Abry & Veitch 1998) | Biến đổi Haar trên profile, tính phương sai hệ số chi tiết $d_j$ ở từng octave *j*, hiệu chỉnh lệch Jensen | $\log_2 \text{Var}(d_j) = (2H+1)j + C$, nên **H = (S − 1)/2** | Lệch xuống khoảng 0,03–0,06 |

### 5.3 Kiểm chứng bộ ước lượng (vì sao không dùng "Ĥ ± SE hồi quy")
- **Cách làm:** mô phỏng 300 chuỗi fGn có H biết trước (0,3; 0,5; 0,6; 0,7; 0,8), mỗi chuỗi dài đúng n = 3.471, rồi ước lượng lại.
- **Kết quả:** sai số chuẩn (SE) của hồi quy log-log **nhỏ hơn độ phân tán thật** của ước lượng khoảng 4,5 lần với DFA (0,008 so với 0,036 ở H = 0,5), khoảng 3 lần với R/S và khoảng 2 lần với Wavelet.
- **Lý do:** các điểm trên đồ thị log-log tính từ **cùng một chuỗi** nên không độc lập, vi phạm giả định của hồi quy. Vì vậy nhóm suy luận bằng **mô phỏng** (kiểm định hoán vị, bootstrap) thay vì dùng SE hồi quy.

### 5.4 Kiểm định hoán vị (surrogate test), bằng chứng chính
- **H₀:** chuỗi không có phụ thuộc theo thời gian, tức các quan sát **hoán đổi được** (exchangeable).
- **Cách làm:** xáo trộn ngẫu nhiên thứ tự các phiên B = 1.000 lần (`rng.permutation`), mỗi lần ước lượng lại Ĥ. Ta được **phân phối của Ĥ dưới H₀**.
- **Vì sao hay:**
  - Xáo trộn **phá mọi trí nhớ** nhưng **giữ nguyên phân phối biên**, gồm cả đuôi dày và biên độ ±7%.
  - Phép so sánh vì vậy công bằng, và tự động tính luôn độ lệch của từng bộ ước lượng. Ví dụ null của R/S có trung bình 0,547, không phải 0,5.
- **p-value hai phía:** $p = \dfrac{1 + \#\{|\hat H^*_b - \bar H^*| \ge |\hat H - \bar H^*|\}}{B+1}$. p nhỏ nhất có thể là 1/1001 ≈ 0,001, nên "p = 0,001" phải đọc là p < 0,001.
- Đây là một **kiểm định phi tham số** (chương 5 của môn).

### 5.5 Kết quả chính
| Chuỗi, bộ | Ĥ | TB null | p hoán vị | KTC 95% (bootstrap) |
|---|---|---|---|---|
| r, R/S | 0,567 | 0,547 | 0,420 | [0,491; 0,587] |
| r, DFA | 0,512 | 0,496 | 0,654 | [0,451; 0,585] |
| r, Wavelet | 0,548 | 0,463 | 0,050 | [0,505; 0,672] |
| \|r\|, R/S | 0,794 | 0,543 | < 0,001 | [0,751; 0,872] |
| \|r\|, DFA | 0,783 | 0,495 | < 0,001 | [0,702; 0,871] |
| \|r\|, Wavelet | 0,706 | 0,466 | < 0,001 | [0,654; 0,829] |

- **Lợi suất r:** không bộ nào qua ngưỡng Bonferroni 0,0083. **Không có trí nhớ dài hạn ở hướng giá.**
- **Độ lớn biến động |r|:** p < 0,001 ở cả ba bộ, khoảng tin cậy không chứa 0,5. **Có trí nhớ dài hạn rõ ràng.**

### 5.6 Các kiểm tra bổ sung
- **Bootstrap tham số (khoảng tin cậy):**
  - Giả sử dữ liệu là fGn với H = Ĥ, mô phỏng 500 chuỗi (thuật toán **Davies–Harte**: nhúng ma trận hiệp phương sai vào ma trận tuần hoàn rồi dùng FFT, mô phỏng **chính xác** fGn, độ phức tạp O(n log n)).
  - Ước lượng lại trên 500 chuỗi đó, rồi lấy KTC "basic" $[2\hat H - q_{0{,}975};\ 2\hat H - q_{0{,}025}]$.
  - Hạn chế: fGn là Gauss trong khi dữ liệu có đuôi dày, nên đây chỉ là khoảng tin cậy xấp xỉ.
- **Kiểm định R/S hiệu chỉnh của Lo (1991):**
  - R/S cổ điển dễ nhầm **tự tương quan ngắn hạn** thành trí nhớ dài hạn. Lo chuẩn hoá bằng phương sai dài hạn Newey–West với q độ trễ (q chọn theo Andrews):
    $V_n = R_n / (\hat\sigma_q\sqrt n)$.
  - Bác bỏ H₀ ở mức 5% nếu $V_n \notin [0{,}809;\ 1{,}862]$.
  - Kết quả: với r, $V_n$ = 1,34, **không bác bỏ**; với |r|, $V_n$ = 2,38, **bác bỏ**.
- **Chuẩn hoá theo biến động (EWMA, λ = 0,94):**
  - Lo ngại: biến động thay đổi chậm có thể làm Ĥ của r lệch lên. Nhóm chia r cho σ ước lượng **chỉ bằng thông tin đến phiên t−1** rồi làm lại kiểm định.
  - Kết quả: Ĥ = 0,56–0,58, chỉ Wavelet có p = 0,016 (vẫn không qua ngưỡng Bonferroni), và kiểm định Lo vẫn không bác bỏ. Kết luận giữ nguyên.
- **H trượt:**
  - DFA trên cửa sổ 1.024 phiên (khoảng 4 năm), bước 20 phiên.
  - Với r: H trượt nằm trong [0,40; 0,54] và **100% số cửa sổ nằm trong** dải 95% dưới H₀.
  - Với |r|: H trượt nằm trong [0,67; 0,91] và **100% số cửa sổ nằm ngoài** dải. Trí nhớ của biến động ổn định suốt 2013–2026.

---

## 6. Mô phỏng Monte Carlo và dự báo 120 phiên

*Người thuộc: Nhất Anh · Notebook `03_montecarlo.ipynb` · Code `src/simulate.py`, `src/fbm.py`*

### 6.1 Bốn mô hình (cùng ước lượng trên cửa sổ 750 phiên gần nhất)
Mọi hàm trong `simulate.py` trả về ma trận **lợi suất log tích luỹ** L có kích thước (N quỹ đạo × số phiên). Giá mô phỏng là $X_0 \cdot e^{L}$.

| Mô hình | Cách sinh lợi suất mỗi phiên (trong code) | Giả định |
|---|---|---|
| **GBM** | $\mu + \sigma Z_t$, $Z_t \sim N(0,1)$ độc lập; cộng dồn: $\ln X_t = \ln X_0 + \mu t + \sigma W_t$ | chuẩn, không trí nhớ |
| **gfBm** | $\mu + \sigma\cdot$fGn(H), fGn sinh bằng Davies–Harte; $\ln X_t = \ln X_0 + \mu t + \sigma B^H_t$ | chuẩn, **có trí nhớ** theo H |
| **Bootstrap iid** | rút **có hoàn lại** từng lợi suất trong cửa sổ | không giả định phân phối, độc lập |
| **Bootstrap khối (dừng)** (Politis & Romano 1994) | ở mỗi bước, với xác suất 1/20 bắt đầu một khối mới tại vị trí ngẫu nhiên, ngược lại đi tiếp sang phiên kế tiếp. Độ dài khối ~ Hình học, trung bình **20 phiên** | không giả định phân phối, **giữ cụm biến động** |

**Các điểm cần nắm:**
- **μ ở đây là trung bình của lợi suất log**, nên công thức không có số hạng −σ²/2 như cách viết GBM cổ điển $dS = \mu' S\,dt + \sigma S\,dW$. Hai cách tương đương: $\mu = \mu' - \sigma^2/2$.
- **GBM và gfBm có cùng μ, σ, chỉ khác H.** Phương sai của $\ln(X_T/X_0)$ là σ²T (GBM) và **σ²T^{2H}** (gfBm), nên H > 0,5 làm phân phối rộng ra nhanh hơn.
- **Chọn H:** dùng Ĥ của DFA trên **toàn bộ** chuỗi, = **0,512**. DFA trên cửa sổ ngắn quá nhiễu để dùng.
- **Bootstrap tự động tôn trọng biên độ ±7%**, vì chỉ rút lại các lợi suất đã xảy ra.

### 6.2 Đọc kết quả dự báo
- **Fan chart (biểu đồ quạt):** dải đậm là khoảng 50% (phân vị 25–75%), dải nhạt là khoảng 90% (phân vị 5–95%), đường giữa là trung vị. Dải càng rộng thì càng bất định.
- **CDF thực nghiệm:** $F(x) = P(X_T \le x)$ = tỷ lệ quỹ đạo có giá ≤ x.
- **Trung vị và kỳ vọng:** với GBM, trung vị là $X_0 e^{\mu T}$, kỳ vọng là $X_0 e^{\mu T + \sigma^2 T/2}$. Kỳ vọng lớn hơn trung vị vì phân phối log-chuẩn lệch phải.

### 6.3 Kết quả (X₀ = 45.600 đ ngày 03/12/2026; 120 phiên, đến khoảng 20/05/2027; N = 10.000)
| Mô hình | Trung vị | Khoảng 90% | P(< X₀) | P(< 40k) | P(> 55k) |
|---|---|---|---|---|---|
| GBM | 43.855 | 31.633–61.155 | 57,7% | 32,5% | 13,0% |
| gfBm | 43.787 | 30.826–62.673 | 57,3% | 33,2% | 14,8% |
| Bootstrap iid | 43.909 | 31.438–61.221 | 57,8% | 32,4% | 12,8% |
| Bootstrap khối | 44.208 | 30.393–61.624 | 55,8% | 33,2% | 14,3% |

P(vượt đỉnh lịch sử 115.415 đ, ngày 23/01/2025) ≈ 0%.

- **Vì sao 4 mô hình gần như trùng nhau?**
  1. Lợi suất 120 phiên là **tổng của 120 lợi suất ngày**, nên theo **định lý giới hạn trung tâm** gần chuẩn; đuôi dày của lợi suất ngày gần như biến mất khi cộng dồn.
  2. H = 0,512 ≈ 0,5 nên gfBm ≈ GBM: độ rộng chỉ tăng khoảng 1,06 lần. Nếu H = 0,6 thì khoảng dự báo rộng gấp 1,61 lần, nếu H = 0,7 thì gấp 2,61 lần.
- **Vì sao trung vị thấp hơn giá hiện tại?** μ của cửa sổ 3 năm âm (−0,00032/phiên), do FPT đã giảm từ đỉnh 115.415 đ xuống 45.600 đ. Nhưng **khoảng tin cậy 95% của μ là [−0,00165; 0,00100], chứa 0**: dữ liệu không xác định được xu hướng.
- **Nguồn bất định lớn nhất là μ, không phải mô hình:**
  - Chỉ riêng khoảng tin cậy của μ đã kéo trung vị trong khoảng 37.400–51.400 đ.
  - Đổi cửa sổ thì trung vị là khoảng 34.000 đ (1 năm), khoảng 43.900 đ (3 năm), khoảng 49.800 đ (toàn mẫu).

### 6.4 Kiểm chứng mô phỏng
- **So với lý thuyết:** với GBM và gfBm có công thức giải tích (phân phối chuẩn của $\ln(X_T/X_0)$). Phân vị mô phỏng lệch dưới 0,7% so với lý thuyết.
- **Hội tụ:** P(X_T < X₀) của GBM ước lượng được là 0,5771 ± 0,0097, khớp giá trị lý thuyết 0,5764.
- **Kết luận:** sai số Monte Carlo khoảng ±1 điểm phần trăm, **nhỏ hơn rất nhiều** so với độ bất định của μ, nên tăng N không làm dự báo tốt hơn. Hai mô hình bootstrap **không có công thức đóng**, đó chính là lý do cần Monte Carlo.

### 6.5 Rủi ro: VaR và ES
- **Mức lỗ** $\text{Loss} = 1 - X_h/X_0$.
- **VaR_α** là phân vị α của Loss: mức lỗ chỉ bị vượt với xác suất 1 − α.
- **ES_α** $= E[\text{Loss} \mid \text{Loss} \ge \text{VaR}_\alpha]$: mức lỗ **trung bình** trong những trường hợp xấu nhất. ES khắt khe hơn VaR vì xét cả độ sâu của đuôi.

| Mô hình | VaR 99% 1 phiên | ES 99% 1 phiên | VaR 95% 120 phiên | ES 95% 120 phiên |
|---|---|---|---|---|
| GBM | 4,2% | 4,8% | 30,6% | 36,1% |
| gfBm | 4,2% | 4,8% | 32,4% | 37,8% |
| Bootstrap iid | 4,7% | 5,7% | 31,1% | 36,4% |
| Bootstrap khối | 4,8% | 6,2% | 33,3% | 39,2% |
| Lịch sử (3 năm) | 4,7% | 5,9% | 27,5% | 32,5% |

- **Chân trời 1 phiên:** GBM đánh giá thấp rủi ro cực đoan, khớp với đuôi dày ở RQ1.
- **Chân trời 120 phiên:** bootstrap khối rủi ro nhất, vì giữ lại cụm biến động. VaR lịch sử ở chân trời này không đáng tin, vì 3 năm chỉ chứa khoảng 6 giai đoạn 120 phiên không chồng lấn.
- **Vi phạm biên độ:** khoảng **1,9% quỹ đạo GBM và gfBm** có ít nhất một phiên vượt biên ±7%, điều không thể xảy ra trên thực tế. Bootstrap thì 0%.

---

## 7. RQ3: backtest – đánh giá dự báo phân phối

*Người thuộc: Thế Anh · Notebook `04_backtest.ipynb` · Code `src/metrics.py`*

### 7.1 Thiết kế
- **Gốc dự báo:** cứ 20 phiên chọn một gốc, từ 01/2016 đến 11/2026, tổng cộng **136 gốc**. Gốc đầu tiên phải có đủ 750 phiên lịch sử.
- **Không nhìn trước tương lai:** tại gốc *o*, mô hình chỉ thấy các lợi suất **trước** *o*. Giá trị thực tế là $y = r_o + \dots + r_{o+h-1}$.
- **Cửa sổ ước lượng:** W = 250 hoặc 750 phiên, để **chọn cửa sổ bằng dữ liệu** thay vì chọn tuỳ ý.
- **H cho gfBm:** DFA trên toàn bộ dữ liệu trước gốc (cửa sổ mở rộng). Qua các gốc, H dao động trong khoảng 0,45–0,55.
- **Chân trời:** h = 20, 60, 120 phiên. Mỗi lần dự báo dùng N = 2.000 quỹ đạo.

### 7.2 Thước đo
| Thước đo | Công thức hoặc cách tính | Tốt khi |
|---|---|---|
| **Độ phủ** khoảng 50%, 90% | Tỷ lệ số lần y nằm trong khoảng trung tâm (phân vị 25–75%; 5–95%) | Gần 50% và 90% |
| **Kiểm định Kupiec** | Số lần trúng k ~ Bin(n, p) dưới H₀, kiểm định nhị thức chính xác (`scipy.stats.binomtest`) | p lớn |
| **CRPS** | $\text{CRPS}(F,y) = E\lvert X-y\rvert - \tfrac12 E\lvert X-X'\rvert$ | **Càng nhỏ càng tốt** |
| **Pinball loss** (phân vị q) | $q(y-Q)$ nếu $y \ge Q$, ngược lại $(1-q)(Q-y)$ | Nhỏ |
| **PIT** | $\hat F(y)$ = tỷ lệ mẫu mô phỏng ≤ y | Phân phối đều trên [0,1] (TB 0,5; SD 0,289) |
| **Diebold–Mariano** | $d_j$ = CRPS mô hình A − CRPS mô hình B; $DM = \bar d / \sqrt{\hat V/n}$, với $\hat V$ là phương sai dài hạn Newey–West, lag = ⌈h/20⌉ − 1 | p < 0,05 thì khác biệt có ý nghĩa |

**Hiểu sâu CRPS:**
- CRPS **chấm điểm cả phân phối**: thưởng cho dự báo vừa **đúng vị trí** (số hạng thứ nhất nhỏ) vừa **sắc nét** (số hạng thứ hai trừ đi độ phân tán).
- Nếu dự báo chỉ là một con số thì CRPS trở thành sai số tuyệt đối |x − y|.
- Code tính E|X − X'| bằng công thức trên mẫu đã sắp xếp $\frac{2}{m^2}\sum_i (2i - m - 1)x_{(i)}$, độ phức tạp O(m log m) thay vì O(m²).
- Đã kiểm chứng với công thức giải tích cho phân phối chuẩn: 0,2686 so với 0,2693.

**Đọc histogram PIT:**
- **Phẳng:** hiệu chỉnh tốt (calibrated).
- **Hình chữ U:** khoảng dự báo **quá hẹp** (mô hình quá tự tin).
- **Hình chữ ∩:** quá rộng.
- **Lệch về một phía:** dự báo bị chệch.

**Vì sao cần Newey–West:** khi h > 20, các giai đoạn dự báo **chồng lấn** nhau (với h = 120, mỗi giai đoạn trùng với 5 giai đoạn khác), nên chênh lệch CRPS tự tương quan. Phương sai Newey–West tính đến tự tương quan đó. Kiểm định Kupiec giả định các lần độc lập, nên với h lớn chỉ mang tính tham khảo.

### 7.3 Kết quả (cửa sổ 750 phiên)
| Mô hình | Phủ 90%: h=20 | h=60 | h=120 | CRPS×100: h=20 | h=60 | h=120 |
|---|---|---|---|---|---|---|
| GBM | 86,0% | 86,6% | 78,6% | 4,28 | 7,77 | 12,31 |
| gfBm | 83,8% | 83,6% | 76,3% | 4,29 | 7,84 | 12,49 |
| Bootstrap iid | 86,0% | 87,3% | 77,9% | 4,26 | 7,77 | 12,29 |
| Bootstrap khối | 85,3% | 83,6% | 77,1% | 4,30 | 7,80 | 12,43 |

1. **Không mô hình nào thắng GBM có ý nghĩa.** Bootstrap iid có CRPS nhỏ nhất ở 5/6 tổ hợp chân trời × cửa sổ, nhưng chênh lệch rất nhỏ (DM p = 0,17–0,79).
2. **gfBm tệ hơn GBM có ý nghĩa** ở h = 60 (p = 0,031) và h = 120 (p = 0,049); với W = 250 chênh lệch càng rõ (p = 0,002 và 0,0001).
   - **Vì sao:** H ước lượng trước mỗi gốc chỉ là **nhiễu quanh 0,5** (0,45–0,55). Thêm H chỉ đưa nhiễu vào độ rộng dự báo mà không thêm thông tin. Điều này **khớp với RQ2**.
3. **Cửa sổ 750 phiên tốt hơn 250 phiên** ở mọi chân trời (CRPS của GBM: 4,28 so với 4,37; 7,77 so với 8,08; 12,31 so với 13,68), nhưng **chưa có ý nghĩa thống kê** (DM p = 0,30–0,48).
4. **Ở h = 120, mọi mô hình cho khoảng dự báo quá hẹp:** độ phủ 90% chỉ khoảng 76–79%, Kupiec p < 0,01, SD của PIT ≈ 0,33 > 0,289 (histogram hình chữ U).
   - **Vì sao:** các mô hình coi μ, σ ước lượng được là **chắc chắn** (bỏ qua bất định tham số), trong khi thị trường có những cú giảm 25–30% trong 60 phiên (04/2018, 01/2025, năm 2026).
5. **Ở h = 20 và 60,** độ phủ gần mức danh nghĩa: GBM và bootstrap iid ở h = 60 có Kupiec p = 0,19–0,31.

---

## 8. RQ4: thị trường Mỹ và FPT

*Người thuộc: Trí · Notebook `05_exogenous.ipynb`*

### 8.1 Phương pháp
1. **Tương quan Pearson** (tuyến tính) và **Spearman** (theo hạng, phi tham số, vững với ngoại lai). Khoảng tin cậy tính theo hai cách:
   - **Biến đổi Fisher:** $z = \text{atanh}(r)$, SE = $1/\sqrt{n-3}$. Cách này giả định các quan sát độc lập.
   - **Bootstrap khối** (B = 2.000, khối trung bình 20 phiên): vững hơn, vì biến động có trí nhớ.
2. **Hồi quy** $r^{FPT}_t = a + b\, r^{X}_{t-1} + e_t$ với **sai số chuẩn HAC** (Newey–West, 10 lag), vì phương sai của lợi suất thay đổi theo thời gian. Kiểm định H₀: b = 0, ngưỡng Bonferroni 0,05/3.
3. **Hồi quy cả 3 biến cùng lúc,** để tách tác động của Nasdaq khỏi S&P 500 (hai chỉ số này tương quan rất cao).
4. **"Giả dược" (placebo) cùng ngày:** phiên Mỹ **cùng ngày** diễn ra **sau** khi HOSE đóng cửa. Nếu đúng là thông tin truyền từ Mỹ sang Việt Nam thì tương quan cùng ngày phải yếu hơn nhiều.
5. **Chia 5 nhóm theo lợi suất Nasdaq** và **tương quan trượt 250 phiên**, để thấy trực quan và xem quan hệ có ổn định không.
6. **Đánh giá ngoài mẫu:**
   - Tại mỗi phiên từ 2016, ước lượng a, b **chỉ từ dữ liệu trước đó**, rồi dự báo FPT.
   - So với mô hình chỉ dùng trung bình lịch sử bằng $R^2_{OS} = 1 - \sum(r - \hat r)^2 / \sum(r - \bar r)^2$ (Campbell & Thompson 2008). $R^2_{OS}$ > 0 nghĩa là Nasdaq giúp dự báo tốt hơn.
   - Kèm kiểm định DM trên sai số bình phương.

### 8.2 Kết quả
| | Nasdaq-100 | S&P 500 | USD/JPY |
|---|---|---|---|
| Tương quan (t−1) | **0,159**, KTC bootstrap [0,115; 0,200] | 0,151 | 0,021 (p = 0,22) |
| Spearman (t−1) | 0,132 | 0,132 | 0,008 |
| Tương quan cùng ngày | 0,052 (Spearman 0,010, p = 0,55) | 0,062 | 0,019 |
| Hệ số b (HAC) | **0,200** (SE 0,028, t = 7,05) | 0,238 (t = 5,80) | 0,061 (p = 0,22) |
| R² | 2,5% | 2,3% | 0,04% |

- **Hồi quy cả 3 biến:** chỉ **Nasdaq** còn ý nghĩa (b = 0,17, p = 0,009); S&P 500 (p = 0,65) và USD/JPY (p = 0,71) thì không. Thông tin chủ yếu đến từ **nhóm cổ phiếu công nghệ Mỹ**, khớp với việc FPT là doanh nghiệp công nghệ có doanh thu lớn từ Mỹ.
- **Theo nhóm:**
  - Sau những đêm Nasdaq giảm mạnh nhất (trung bình −1,7%), FPT giảm trung bình 0,31% và chỉ tăng ở 39% số phiên.
  - Sau những đêm tăng mạnh nhất (+1,7%), FPT tăng 0,44% và tăng ở 57% số phiên.
- **Ổn định theo thời gian:** tương quan gần 0 trong 2013–2014, nhưng ở mức 0,16–0,23 suốt 2021–2026. 69% số cửa sổ 250 phiên có tương quan dương có ý nghĩa.
- **Ngoài mẫu** (2.727 phiên): $R^2_{OS}$ = **2,9%**, DM p = 0,0002. Tỷ lệ đoán đúng chiều chỉ tăng từ 48,5% lên 51,4%.
- **Kết luận:** ảnh hưởng **có thật, có ý nghĩa, ổn định, nhưng nhỏ**. Có ý nghĩa thống kê không có nghĩa là kiếm được lợi nhuận, nhất là khi tính phí giao dịch và biên độ.

---

## 9. Hạn chế và hướng phát triển
1. **Tham số tĩnh trong mỗi cửa sổ:** μ, σ được coi là chắc chắn, nên khoảng dự báo 120 phiên quá hẹp. Hướng sửa: đưa bất định tham số vào mô phỏng (bootstrap tham số), hoặc dùng mô hình σ thay đổi như **GARCH**.
2. **Dự báo chồng lấn:** p-value Kupiec ở h lớn quá lạc quan. Diebold–Mariano đã xử lý phần này bằng Newey–West.
3. **Mô hình chuẩn bỏ qua biên độ ±7%:** khoảng 1,9% quỹ đạo GBM và gfBm vi phạm biên độ.
4. **Giá Dukascopy là giá CFD/BID,** không phải giá chỉ số chính thức.
5. **Phạm vi hẹp:** chỉ một cổ phiếu; với Nasdaq chỉ xét quan hệ tuyến tính, độ trễ 1 phiên. Hướng mở rộng: nhiều cổ phiếu, VN-Index, mô hình phi tuyến.
6. **fBm cho phép kinh doanh chênh lệch giá** (arbitrage) về mặt lý thuyết khi H ≠ 0,5 (Cheridito 2003). Đây là thêm một lý do để thận trọng với gfBm.

---

## 10. Bảng số liệu phải thuộc
| Nội dung | Số |
|---|---|
| Mẫu chính | 3.471 lợi suất, 03/01/2013 – 03/12/2026 |
| Đối chiếu 2 nguồn | 3.470 phiên chung, lệch ≤ 0,44% |
| σ năm hoá | 26,2% (σ ngày 1,66%) |
| Excess kurtosis | 3,16 (2006–2012: −0,23) |
| Chạm biên ±7% | 24 phiên (0,69%); \|z\| > 5: 0 phiên; \|z\| > 4: gấp 82 lần chuẩn |
| H của r (DFA / R/S / Wavelet) | 0,512 / 0,567 / 0,548; p hoán vị 0,65 / 0,42 / 0,05 |
| H của \|r\| | 0,78 / 0,79 / 0,71; p < 0,001 |
| Lo (1991) | V = 1,34 (r, không bác bỏ); 2,38 (\|r\|, bác bỏ); miền chấp nhận [0,809; 1,862] |
| Dự báo 120 phiên | X₀ = 45.600; trung vị ≈ 44.000; khoảng 90% ≈ 30.400–62.700; P(giảm) ≈ 57% |
| VaR 99% 1 phiên | GBM 4,2% so với bootstrap 4,7–4,8% |
| Backtest | 136 gốc; gfBm tệ hơn GBM (p = 0,031 ở h = 60; 0,049 ở h = 120); phủ 90% ở h = 120 ≈ 77% |
| RQ4 | ρ = 0,159; b = 0,20 (t = 7); R² = 2,5%; R²_OS = 2,9% (DM p = 0,0002) |

---

## 11. Ngân hàng câu hỏi vấn đáp

### Câu hỏi chung (ai cũng phải trả lời được)
**Q: Tóm tắt đồ án trong 30 giây?**
A: Nhóm tự thu thập giá FPT 2013–2026, kiểm định phân phối và trí nhớ dài hạn, dự báo phân phối giá bằng 4 mô hình Monte Carlo, đánh giá các mô hình bằng backtest, và kiểm tra ảnh hưởng của Nasdaq. Kết quả: hướng giá gần như bước ngẫu nhiên, biến động có trí nhớ, mô hình đơn giản là đủ, và Nasdaq có ảnh hưởng nhỏ nhưng có thật.

**Q: Vì sao không đưa ra một con số dự báo giá?**
A: Vì độ bất định rất lớn. Khoảng 90% trải từ 30.400 đến 62.700 đ, và trung vị phụ thuộc mạnh vào cách chọn cửa sổ (34.000–49.800 đ). Một con số duy nhất không có giá trị ra quyết định. Dự báo phân phối cho biết cả khả năng xảy ra và rủi ro.

**Q: Đề tài liên quan nội dung môn học thế nào?**
A: Quá trình ngẫu nhiên và tính dừng (chuyển động Brown, Brown phân đoạn), mô phỏng Monte Carlo, kiểm định phi tham số (hoán vị, Spearman, nhị thức, bootstrap), khoảng tin cậy và kiểm định giả thuyết.

**Q: Nhóm có dùng AI không?**
A: Có, để hỗ trợ viết code và soạn thảo; nhóm đã khai báo trong báo cáo. Nhóm đã chạy lại toàn bộ code, mọi con số trong báo cáo lấy từ kết quả chạy, và mỗi người giải thích được phần mình phụ trách.

**Q: Hạn chế lớn nhất?**
A: Tham số được coi là cố định, nên khoảng dự báo 6 tháng quá hẹp (độ phủ 90% chỉ khoảng 77%). Hướng sửa là GARCH hoặc đưa bất định tham số vào mô phỏng.

### Trí: dữ liệu, RQ2, RQ4
**Q: Dữ liệu lấy ở đâu, có tin được không?**
A: Nhóm tự viết code gọi API Vietcap, đối chiếu với VNDirect trên 3.470 phiên chung, lệch tối đa 0,44%. Dữ liệu không có ô trống hay ngày trùng; khoảng nghỉ dài nhất là dịp Tết.

**Q: Giá điều chỉnh là gì, sao giá năm 2006 chỉ khoảng 8.500 đ?**
A: Giá quá khứ được nhân hệ số để loại bước nhảy giả do chia cổ tức hoặc phát hành thêm. Nhờ vậy lợi suất phản ánh đúng lời lỗ thực của nhà đầu tư.

**Q: Chỉ số Hurst là gì? H = 0,5 nghĩa là gì?**
A: H đo trí nhớ dài hạn qua tốc độ tăng của độ dao động theo thang thời gian. H = 0,5 là bước ngẫu nhiên, H > 0,5 là bền vững, H < 0,5 là đảo chiều.

**Q: Kiểm định hoán vị là gì, H₀ là gì?**
A: Xáo trộn chuỗi 1.000 lần để phá trí nhớ nhưng giữ nguyên phân phối, ước lượng lại H mỗi lần để có phân phối dưới H₀. H₀: các quan sát hoán đổi được, tức không có phụ thuộc thời gian. p-value là tỷ lệ số lần xáo trộn cho kết quả cực đoan bằng hoặc hơn thực tế.

**Q: Vì sao không báo cáo "H = 0,567 ± SE"?**
A: SE của hồi quy log-log nhỏ hơn độ bất định thật từ 2 đến 4,5 lần, vì các điểm trên đồ thị không độc lập. Nhóm đã chứng minh điều này bằng 300 chuỗi mô phỏng có H biết trước.

**Q: Vì sao H của r ≈ 0,5 mà H của |r| ≈ 0,78?**
A: Hướng giá (dấu của lợi suất) không có trí nhớ, nhưng độ lớn biến động thì có: giai đoạn biến động mạnh kéo dài. Đây là đặc trưng "biến động dồn cụm" quen thuộc của chuỗi tài chính, khớp với Ljung–Box trên r².

**Q: Kiểm định Lo khác R/S cổ điển ở đâu?**
A: Lo chuẩn hoá bằng phương sai dài hạn Newey–West, nên không nhầm tự tương quan ngắn hạn thành trí nhớ dài hạn. Miền chấp nhận 5% là [0,809; 1,862].

**Q: DFA khác R/S thế nào? Vì sao chọn DFA cho gfBm?**
A: DFA khử xu thế tuyến tính trong từng đoạn trước khi đo dao động. Kiểm chứng trên dữ liệu mô phỏng cho thấy DFA gần như không lệch, trong khi R/S lệch lên khoảng 0,04 ở H = 0,5.

**Q: Dùng Nasdaq hôm trước có phải nhìn trước tương lai không?**
A: Không. Phiên Mỹ đóng cửa lúc 3–4 giờ sáng giờ Việt Nam, trước khi HOSE mở cửa lúc 9:00. Dữ liệu được ghép bằng `merge_asof` với phiên Mỹ gần nhất **trước** ngày đó.

**Q: Tương quan 0,16 có ý nghĩa thực tế không?**
A: Có ý nghĩa thống kê (t = 7) và giữ được khi kiểm tra ngoài mẫu ($R^2_{OS}$ = 2,9%), nhưng chỉ giải thích khoảng 2,5% phương sai, và tỷ lệ đoán đúng chiều chỉ 51%. Chưa đủ để kiếm lời khi tính phí giao dịch.

**Q: Vì sao S&P 500 mất ý nghĩa khi đưa cùng Nasdaq vào hồi quy?**
A: Hai chỉ số tương quan rất cao. Khi có cả hai, phần thông tin riêng nằm ở Nasdaq, tức nhóm công nghệ, phù hợp với ngành của FPT.

**Q: Vì sao dùng sai số chuẩn HAC?**
A: Phương sai của lợi suất thay đổi theo thời gian (biến động dồn cụm), nên sai số chuẩn OLS thường bị sai. HAC (Newey–West) vững với phương sai thay đổi và tự tương quan.

### Thế Anh: RQ1, RQ3
**Q: H₀ của Jarque–Bera, Shapiro–Wilk, ADF, KPSS, Ljung–Box là gì?**
A:
- JB, Shapiro–Wilk: dữ liệu có phân phối chuẩn.
- ADF: chuỗi có nghiệm đơn vị (không dừng).
- KPSS: chuỗi dừng.
- Ljung–Box: không có tự tương quan đến độ trễ h.

**Q: Vì sao dùng lợi suất log mà không dùng giá?**
A: Giá không dừng (ADF p = 0,43), lợi suất dừng. Lợi suất log cộng dồn được qua nhiều phiên.

**Q: Vì sao √250 mà không phải √365?**
A: Cổ phiếu chỉ giao dịch khoảng 250 phiên/năm; ngày nghỉ không có lợi suất.

**Q: Biên độ ±7% ảnh hưởng gì?**
A: Cắt cụt đuôi phân phối: kurtosis chỉ 3,16 và không có phiên nào vượt 5σ. Student-t và GBM sinh ra lợi suất vượt biên, điều không thể xảy ra, còn bootstrap thì không. Biên ±5% trước 2013 còn làm kurtosis âm.

**Q: Kurtosis 3,16 nghĩa là gì?**
A: Đuôi dày hơn phân phối chuẩn (chuẩn có excess kurtosis = 0): biến động lớn xảy ra thường hơn. Ví dụ |z| > 4 nhiều gấp 82 lần so với chuẩn.

**Q: Backtest là gì, làm sao tránh nhìn trước tương lai?**
A: Đứng ở 136 thời điểm quá khứ, chỉ dùng dữ liệu trước thời điểm đó để dự báo, rồi so với giá thật xảy ra sau đó.

**Q: CRPS là gì, vì sao không dùng sai số bình phương?**
A: CRPS chấm điểm cả phân phối dự báo, thưởng dự báo vừa đúng vị trí vừa sắc nét. Sai số bình phương chỉ đánh giá một con số. Với dự báo điểm, CRPS trở thành sai số tuyệt đối.

**Q: PIT là gì?**
A: PIT = F̂(y), vị trí của giá trị thật trong phân phối dự báo. Nếu dự báo hiệu chỉnh tốt thì PIT có phân phối đều; hình chữ U nghĩa là khoảng dự báo quá hẹp.

**Q: Kiểm định Diebold–Mariano là gì, vì sao dùng Newey–West?**
A: DM kiểm định hai mô hình có cùng điểm số kỳ vọng không, dựa trên chuỗi chênh lệch CRPS. Vì các dự báo chồng lấn nên chênh lệch tự tương quan; Newey–West hiệu chỉnh phương sai cho điều đó.

**Q: Mô hình nào tốt nhất? Vì sao gfBm tệ hơn?**
A: GBM và bootstrap iid tốt nhất, chênh lệch giữa hai mô hình không có ý nghĩa. gfBm tệ hơn có ý nghĩa ở 60 và 120 phiên, vì H ước lượng chỉ là nhiễu quanh 0,5. Điều này khớp với RQ2.

**Q: Vì sao ở 120 phiên khoảng dự báo quá hẹp?**
A: Mô hình bỏ qua bất định của μ, σ, trong khi thị trường có những cú giảm 25–30% bất ngờ. Kết quả là độ phủ 90% chỉ khoảng 77%.

### Nhất Anh: Monte Carlo, dự báo
**Q: Monte Carlo là gì? 10.000 quỹ đạo đã đủ chưa?**
A: Mô phỏng nhiều kịch bản rồi đếm tỷ lệ để ước lượng xác suất. Sai số chuẩn ≤ 0,5/√N = 0,005, tức khoảng ±1 điểm phần trăm, nhỏ hơn nhiều so với độ bất định của μ. Kết quả mô phỏng cũng đã được kiểm tra khớp với công thức giải tích.

**Q: 4 mô hình khác nhau thế nào?**
A:
- GBM: lợi suất chuẩn, độc lập.
- gfBm: thêm trí nhớ theo H.
- Bootstrap iid: rút lại lợi suất lịch sử.
- Bootstrap khối: rút các khối khoảng 20 phiên để giữ cụm biến động.

**Q: Vì sao gfBm rộng hơn GBM khi H > 0,5?**
A: Phương sai của ln(X_T/X_0) là σ²T^{2H}, tăng nhanh hơn σ²T khi H > 0,5. Với H = 0,6 khoảng dự báo rộng gấp 1,6 lần; ở đây H = 0,51 nên chỉ rộng hơn khoảng 1,06 lần.

**Q: Vì sao 4 mô hình gần như cho cùng kết quả ở 120 phiên?**
A: Tổng 120 lợi suất gần chuẩn theo định lý giới hạn trung tâm, và H ≈ 0,5.

**Q: Đọc fan chart thế nào?**
A: Dải đậm là khoảng 50%, dải nhạt là khoảng 90%, đường giữa là trung vị. Dải càng rộng thì càng bất định.

**Q: VaR khác ES thế nào?**
A: VaR là ngưỡng lỗ chỉ bị vượt với xác suất 1 − α. ES là mức lỗ trung bình khi đã vượt ngưỡng đó, nên ES nhạy với đuôi hơn.

**Q: Vì sao GBM đánh giá thấp rủi ro ngắn hạn?**
A: GBM giả định chuẩn, trong khi lợi suất thật có đuôi dày. VaR 99% một phiên của GBM là 4,2%, so với 4,7–4,8% của bootstrap và số liệu lịch sử.

**Q: Bootstrap khối là gì, vì sao chọn độ dài 20?**
A: Rút các đoạn liên tiếp có độ dài ngẫu nhiên (phân phối hình học, trung bình 20 phiên) để giữ hiện tượng biến động dồn cụm ngắn hạn. 20 phiên ≈ 1 tháng giao dịch; đổi sang 10 hoặc 40 là bài kiểm tra độ nhạy.

**Q: μ trong code có giống μ trong GBM sách giáo khoa không?**
A: μ trong code là trung bình của lợi suất log, tương đương μ' − σ²/2 trong cách viết dS = μ'S dt + σS dW. Vì vậy công thức không cần thêm số hạng −σ²/2.

**Q: Nguồn bất định lớn nhất của dự báo là gì?**
A: Trung bình μ. Khoảng tin cậy 95% của μ chứa 0, và riêng nó đã kéo trung vị trong khoảng 37.400–51.400 đ.

---

## 12. Thuật ngữ Việt – Anh
| Tiếng Việt | Tiếng Anh |
|---|---|
| Lợi suất log | log return |
| Độ lệch, độ nhọn (vượt chuẩn) | skewness, (excess) kurtosis |
| Đuôi dày | heavy / fat tails |
| Tính dừng | stationarity |
| Tự tương quan | autocorrelation |
| Biến động dồn cụm | volatility clustering |
| Trí nhớ dài hạn | long memory / long-range dependence |
| Chỉ số Hurst | Hurst exponent |
| Phân tích dao động khử xu thế | Detrended Fluctuation Analysis (DFA) |
| Kiểm định hoán vị | permutation / surrogate test |
| Chuyển động Brown (phân đoạn) | (fractional) Brownian motion |
| Nhiễu Gauss phân đoạn | fractional Gaussian noise (fGn) |
| Chuyển động Brown hình học | geometric Brownian motion (GBM) |
| Bootstrap dừng / khối | stationary / block bootstrap |
| Khoảng dự báo | prediction interval |
| Độ phủ | coverage |
| Hiệu chỉnh (của dự báo) | calibration |
| Giá trị chịu rủi ro, tổn thất kỳ vọng | Value at Risk (VaR), Expected Shortfall (ES) |
| Sai số chuẩn vững | HAC / Newey–West standard errors |
| Kiểm định ngoài mẫu | out-of-sample evaluation |
| Biên độ dao động giá | daily price limit |

---

## 13. Bản đồ code
| File | Hàm chính | Dùng ở |
|---|---|---|
| `src/crawl_fpt.py` | `fetch_vci`, `fetch_vndirect`, `cross_check` | thu thập và đối chiếu FPT |
| `crawl/fetch_dukascopy.mjs` | `getHistoricalRates` (dukascopy-node) | Nasdaq, S&P 500, USD/JPY |
| `src/data.py` | `download`, `preprocess`, `TRADING_DAYS = 250` | mọi notebook |
| `src/hurst.py` | `rs_hurst`, `dfa_hurst`, `wavelet_hurst`, `estimate_all`, `lo_modified_rs` | 02, 03, 04 |
| `src/fbm.py` | `fgn_autocov`, `simulate_fgn` (Davies–Harte) | 02, 03 (qua gfBm) |
| `src/simulate.py` | `gbm`, `gfbm`, `bootstrap_iid`, `bootstrap_stationary`, `simulate_all` | 03, 04 |
| `src/metrics.py` | `interval_hit`, `kupiec`, `crps`, `pinball`, `pit`, `newey_west_var`, `diebold_mariano` | 04, 05 |

**Chạy lại toàn bộ** (khoảng 2 phút):
```powershell
cd notebooks; python -X utf8 -m nbconvert --to notebook --execute --inplace --ExecutePreprocessor.timeout=-1 01_eda.ipynb 02_hurst.ipynb 03_montecarlo.ipynb 04_backtest.ipynb 05_exogenous.ipynb
```
