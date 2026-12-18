# Tổng quan đồ án: đọc file này trước tiên

> Dành cho cả nhóm (Trí, Thế Anh, Nhất Anh). **Bản chi tiết để ôn vấn đáp (công thức, cách code tính, ngân hàng câu hỏi theo người): [KIEN_THUC_DO_AN.md](KIEN_THUC_DO_AN.md).** Phân công chi tiết xem ở [PLAN.md](PLAN.md), cách cài đặt và chạy code xem ở [README.md](README.md).
> **Cập nhật 06/12/2026:** đồ án đã chuyển hẳn sang **cổ phiếu FPT**, và **cả 5 notebook đã chạy xong trên FPT** (kết quả ở mục 2b). Bản Bitcoin cũ được lưu trữ ở tag git `btc-version` (commit `a0496b6`), không dùng nữa.

---

## 1. Đồ án này là gì?

**Tên đề tài (dự kiến):**
> *Cổ phiếu FPT có trí nhớ dài hạn không? Kiểm định chỉ số Hurst, dự báo xác suất bằng mô phỏng Monte Carlo và tác động của thị trường Mỹ (HOSE, 2013–2026)*

**Tóm tắt:** nhóm **tự crawl** giá ngày của FPT (2006–2026) từ API công khai của Vietcap, rồi đối chiếu với VNDirect. Nhóm cũng tải chỉ số Nasdaq-100, S&P 500 và tỷ giá USD/JPY từ Dukascopy bằng thư viện `dukascopy-node`. Trên dữ liệu đó, nhóm áp dụng lại toàn bộ bộ công cụ của bản Bitcoin: kiểm định phân phối, chỉ số Hurst với kiểm định surrogate, 4 mô hình Monte Carlo (GBM, gfBm, Bootstrap iid, Bootstrap khối) và backtest. Nhóm bổ sung hai điểm riêng của cổ phiếu Việt Nam: **biên độ giá ±7%** và **mối liên hệ với thị trường Mỹ**.

### Vì sao đổi từ BTC sang FPT?
1. **Điểm tối đa cao hơn.** Theo hướng dẫn môn, trình bày lại bài báo (Hướng 2, bản BTC dựa trên Tarnopolski 2017) được tối đa 9 điểm. Tự đặt bài toán và tự thu thập dữ liệu (**Hướng 3**) được tối đa 10 điểm.
2. **Không còn dựa vào bản mẫu.** Bản mẫu của nhóm anh chị cũng làm BTC, nên làm FPT thì không thể bị xem là chép bản mẫu.
3. **Có điểm mới thật.** Biên độ giá và phiên giao dịch là những đặc trưng mà BTC không có. Phần "tình hình nghiên cứu trong nước" (môn bắt buộc) cũng tự nhiên hơn.
4. **Tốn ít công.** Code `src/` (Hurst, fBm, Monte Carlo) dùng lại được nguyên vẹn, chỉ phải đổi dữ liệu và hằng số.

---

## 2. Năm câu hỏi nghiên cứu

| | Câu hỏi | Ở đâu | Người phụ trách (giải thích khi vấn đáp) | Trạng thái |
|---|---|---|---|---|
| **RQ1** | Lợi suất FPT có phân phối chuẩn không? Biên độ ±7% ảnh hưởng tới phân phối thế nào? | `01_eda.ipynb` | Thế Anh | ✅ |
| **RQ2** | FPT có trí nhớ dài hạn không (H khác 0.5 có ý nghĩa)? Với r và với \|r\|? | `02_hurst.ipynb` | Trí | ✅ |
| **Dự báo** | Giá FPT 120 phiên (~6 tháng) tới phân bố thế nào? VaR/ES bao nhiêu? | `03_montecarlo.ipynb` | Nhất Anh | ✅ |
| **RQ3** | Trong quá khứ, mô hình nào dự báo phân phối đúng nhất? | `04_backtest.ipynb` | Thế Anh | ✅ |
| **RQ4** | Nasdaq phiên Mỹ hôm trước có báo trước FPT phiên sau không? | `05_exogenous.ipynb` | Trí | ✅ |

---

## 2b. Kết quả chính (dùng cho báo cáo; số chi tiết ở ô tóm tắt cuối mỗi notebook)

**RQ1, lợi suất không chuẩn, đuôi bị biên độ cắt (notebook 01).**
- 4 kiểm định chuẩn đều bác bỏ (p < 1e-30). Excess kurtosis ≈ 3.2 (BTC là 12), skewness ≈ 0.
- Biến động |z| > 4 nhiều gấp khoảng 82 lần phân phối chuẩn, nhưng **không có phiên nào |z| > 5** vì biên ±7% chỉ khoảng 4.4σ. Có 24 phiên chạm trần hoặc sàn (0.69%).
- Student-t (ν ≈ 3) khớp phần thân tốt hơn (AIC), nhưng lại dự đoán 0.7% số phiên vượt biên, điều không thể xảy ra.
- Giai đoạn 2006–2012 (biên ±5%) có kurtosis âm.
- Lợi suất dừng, $r_t$ không tự tương quan (Ljung–Box p ≈ 0.13–0.16), còn $r_t^2$ tự tương quan rất mạnh.

**RQ2, không có trí nhớ ở hướng giá, có trí nhớ ở biến động (notebook 02).**
- $r_t$: Ĥ = 0.51–0.57, nhưng p surrogate là 0.65 (DFA), 0.42 (R/S), 0.05 (Wavelet). Kiểm định Lo không bác bỏ. H trượt nằm 100% trong dải H0.
- $|r_t|$: Ĥ ≈ 0.71–0.79, p < 0.001, kiểm định Lo bác bỏ. H trượt nằm 100% ngoài dải H0.

**Dự báo 120 phiên từ 03/12/2026 (X0 = 45 600 đ, notebook 03).**
- Bốn mô hình gần như trùng nhau: trung vị ≈ 44 000 đ, khoảng 90% ≈ [30 400, 62 700] đ.
- P(giá thấp hơn hiện tại) ≈ 56–58%, P(< 40 000) ≈ 33%, P(> 55 000) ≈ 13–15%.
- Nguồn bất định lớn nhất là μ (chọn cửa sổ): trung vị là 34 000 đ với cửa sổ 1 năm, nhưng 49 800 đ với toàn mẫu.
- GBM đánh giá thấp VaR/ES 99% của 1 phiên. GBM và gfBm có khoảng 1.9% quỹ đạo vượt biên độ.

**RQ3, mô hình đơn giản là đủ (notebook 04, 136 gốc 2016–2026).**
- GBM và Bootstrap iid tốt nhất, chênh lệch giữa hai mô hình không có ý nghĩa.
- **gfBm tệ hơn GBM có ý nghĩa** ở chân trời 60 và 120 phiên.
- Cửa sổ 3 năm tốt hơn 1 năm.
- Ở 120 phiên, mọi mô hình cho khoảng dự báo **quá hẹp**: độ phủ 90% chỉ khoảng 77%, vì bỏ qua bất định của tham số.

**RQ4, Nasdaq báo trước FPT, ít nhưng có thật (notebook 05).**
- Tương quan Nasdaq(t−1) với FPT(t) là 0.159, CI bootstrap [0.115, 0.200]. Hồi quy HAC có b = 0.20 (t = 7).
- Khi đưa cả 3 biến vào cùng lúc, chỉ Nasdaq còn ý nghĩa (S&P 500 và USD/JPY thì không).
- Phiên Mỹ cùng ngày có tương quan yếu hơn nhiều.
- Ngoài mẫu: $R^2_{OS}$ = 2.9%, DM p = 0.0002. Tỷ lệ đoán đúng chiều 51.4%.

**Câu chuyện chung của đồ án:** giá FPT gần như không đoán được từ chính quá khứ của nó (RQ2, RQ3), nhưng **độ lớn biến động** thì có trí nhớ, và **thông tin từ thị trường công nghệ Mỹ** có giá trị dự báo nhỏ nhưng có thật (RQ4). Vì vậy cách trình bày đúng là dự báo **phân phối** (khoảng, xác suất, VaR) chứ không phải một con số.

---

## 3. Các khái niệm cần hiểu

Phần giải thích về lợi suất log, Hurst, surrogate, bootstrap, Monte Carlo, 4 mô hình, VaR/ES và backtest **giữ nguyên như bản BTC** (xem file này ở tag `btc-version`: `git show btc-version:TONG_QUAN.md`). Dưới đây là những khái niệm **mới** khi chuyển sang cổ phiếu.

**Phiên giao dịch:** HOSE chỉ giao dịch từ thứ Hai đến thứ Sáu và nghỉ các ngày lễ, Tết, tức khoảng **250 phiên/năm**. Vì vậy σ năm = σ ngày × √250, và mọi chân trời đều tính theo phiên. 120 phiên tương đương khoảng 6 tháng.

**Biên độ giá (trần/sàn):** giá đóng cửa một phiên không được lệch quá ±7% so với giá tham chiếu (trước năm 2013 là ±5%). Do đó lợi suất log ngày bị **chặn** trong khoảng [ln 0.93, ln 1.07] ≈ [−0.0725, +0.0677].
- Hệ quả: đuôi phân phối bị **cắt cụt**, kurtosis nhỏ hơn hẳn BTC (khoảng 3 so với 12). Lúc đầu nhóm dự đoán một cú sốc lớn sẽ bị chia ra nhiều phiên liên tiếp chạm biên. Nhưng dữ liệu FPT **không cho thấy điều đó**: không lần chạm biên nào được nối tiếp bằng phiên chạm biên cùng chiều (notebook 01).
- GBM và gfBm (phân phối chuẩn) về lý thuyết có thể sinh ra lợi suất vượt ±7%. Bootstrap thì không, vì chỉ rút lại lợi suất đã xảy ra.

**Giá điều chỉnh:** khi FPT chia cổ tức bằng tiền hoặc bằng cổ phiếu, giá tham chiếu giảm theo nhưng nhà đầu tư không mất tiền. Nguồn dữ liệu đã **điều chỉnh lùi** toàn bộ lịch sử giá để loại các bước nhảy giả này. Vì vậy giá năm 2006 trong file (khoảng 8.5 nghìn đồng) thấp hơn nhiều so với giá giao dịch thật lúc đó.

**Lệch múi giờ và RQ4:** phiên Mỹ ngày t−1 đóng cửa (3–4 giờ sáng giờ VN) **trước** khi phiên HOSE ngày t mở cửa (9:00). Vì vậy dùng lợi suất Nasdaq ngày t−1 để dự báo FPT ngày t là hợp lệ, không nhìn trước tương lai. Kiểm định bằng hồi quy với sai số chuẩn HAC (Newey–West), vì phương sai của lợi suất thay đổi theo thời gian.

---

## 4. Dữ liệu (nhóm tự thu thập)

> Giải đáp các thắc mắc về dữ liệu (giá điều chỉnh, đơn vị, phiên giao dịch, biên độ, dòng lỗi) xem ở [LUU_Y_DATA.md](LUU_Y_DATA.md).

| Chuỗi | Nguồn | Cách lấy | Khoảng | File |
|---|---|---|---|---|
| FPT (HOSE), OHLCV đã điều chỉnh | API Vietcap (nguồn chính) | `python src/crawl_fpt.py` | 13/12/2006 → 03/12/2026, 4.977 phiên | `data/raw/fpt_daily.csv` |
| FPT, để đối chiếu | API VNDirect dchart | trong cùng script | 2013 → 2026 | không lưu, chỉ in kết quả so sánh |
| Nasdaq-100, S&P 500, USD/JPY | Dukascopy (giá BID) | `cd crawl && npm run fetch` (`dukascopy-node`) | 2013 → 02/12/2026 | `data/raw/exo_*.csv` |

- **Mẫu chính:** 02/01/2013 → 03/12/2026, gồm 3.471 lợi suất log. Mẫu bắt đầu từ 2013 vì từ đó chỉ có một chế độ biên độ (±7%) và có nguồn VNDirect để đối chiếu.
- **Kiểm tra chất lượng:** 3.470 phiên chung giữa 2 nguồn, lệch giá đóng cửa lớn nhất là 0,44%. Khoảng nghỉ dài nhất là 11 ngày lịch (Tết). Trước 2009, OHLC chỉ có giá đóng cửa, nhưng nhóm chỉ dùng giá đóng cửa nên không ảnh hưởng.

### Vì sao không crawl FPT bằng dukascopy-node?
Repo [dukascopy-node](https://github.com/Leo4815162342/dukascopy-node) tải dữ liệu lịch sử từ máy chủ của ngân hàng Dukascopy (Thuỵ Sĩ). Thư viện chia khoảng ngày thành nhiều đoạn, tải từng file nén, giải nén rồi gộp thành nến theo khung thời gian (`tick`, `m1`, …, `d1`, `mn1`). Kết quả xuất ra csv hoặc json. Ví dụ:
```bash
npx dukascopy-node -i usdjpy -from 2013-01-01 -to 2026-12-04 -t d1 -f csv -p bid
```
Thư viện có khoảng 1.500 mã: forex, crypto, chỉ số, hàng hoá, và cổ phiếu của Mỹ, Anh, Đức, Pháp, Nhật, Hồng Kông, …. Nhóm đã kiểm tra toàn bộ danh sách mã: **không có sàn Việt Nam, không có FPT, không có cả cặp tiền VND**. Vì vậy:
- **FPT:** crawl từ API của công ty chứng khoán trong nước. `src/crawl_fpt.py` được viết theo cùng cách dùng (`-i`, `-from`, `-to`, `-dir`, thử lại khi lỗi).
- **dukascopy-node:** dùng để lấy biến ngoại sinh quốc tế phục vụ RQ4.

---

## 5. Câu hỏi vấn đáp có thể gặp (bổ sung cho bản FPT)

| Câu hỏi | Gợi ý trả lời | Người trả lời |
|---|---|---|
| Dữ liệu lấy ở đâu, có tin được không? | Tự crawl từ API Vietcap, đối chiếu với VNDirect: 3.470 phiên chung, lệch ≤ 0,44%. Giá đã điều chỉnh cổ tức. | Trí |
| Vì sao không lấy FPT từ Dukascopy? | Dukascopy không có sàn Việt Nam. Thư viện chỉ dùng để lấy Nasdaq, S&P 500, USD/JPY. | Trí |
| Vì sao √250 mà không phải √365? | Cổ phiếu chỉ giao dịch khoảng 250 phiên/năm. Ngày nghỉ không có lợi suất. | Thế Anh |
| Biên độ ±7% ảnh hưởng gì? | Cắt đuôi phân phối: kurtosis ≈ 3.2, không có phiên nào |z| > 5. Student-t và GBM sinh ra lợi suất vượt biên (không thể xảy ra), còn Bootstrap thì không. Không thấy hiện tượng chạm biên nhiều phiên liên tiếp. | Thế Anh |
| Vì sao mẫu bắt đầu từ 2013? | Từ 2013 chỉ có một chế độ biên độ và có nguồn đối chiếu. Toàn mẫu 2006–2026 được dùng để kiểm tra độ vững. | Thế Anh |
| Dùng Nasdaq hôm trước có phải nhìn trước tương lai không? | Không. Phiên Mỹ đóng cửa trước khi HOSE mở cửa. Dữ liệu được ghép bằng `merge_asof` với phiên Mỹ gần nhất *trước* ngày đó. | Trí |
| Tương quan 0,16 có ý nghĩa thực tế không? | Có ý nghĩa thống kê và giữ được khi đánh giá ngoài mẫu ($R^2_{OS}$ = 2.9%, DM p = 0.0002), nhưng R² chỉ khoảng 2.5% và tỷ lệ đoán đúng chiều chỉ 51%. Nasdaq giải thích được rất ít biến động của FPT. | Trí |
| Mô hình nào tốt nhất? | GBM ≈ Bootstrap iid (chênh lệch không có ý nghĩa). gfBm tệ hơn có ý nghĩa ở chân trời 60 và 120 phiên. Cửa sổ 3 năm tốt hơn 1 năm. Ở 6 tháng, mọi mô hình đều cho khoảng dự báo quá hẹp. | Thế Anh |
| Vì sao gfBm tệ hơn dù có thêm H? | H ước lượng trước mỗi gốc chỉ dao động 0.45–0.55, tức là nhiễu quanh 0.5. Thêm H chỉ đưa nhiễu vào độ rộng dự báo. Điều này khớp với RQ2. | Nhất Anh |
| Vì sao 4 mô hình cho dự báo 120 phiên gần như giống nhau? | Định lý giới hạn trung tâm: tổng 120 lợi suất ngày gần chuẩn. Thêm vào đó H ≈ 0.51 nên gfBm ≈ GBM. | Nhất Anh |
| Hạn chế? | Tham số tĩnh trong cửa sổ, chưa có GARCH, mô hình chuẩn bỏ qua biên độ, giá điều chỉnh phụ thuộc cách nguồn dữ liệu tính, chỉ có một cổ phiếu. | Cả nhóm |

Các câu hỏi về Hurst, surrogate, gfBm, VaR/ES và số kịch bản Monte Carlo giữ nguyên như bản BTC.

---

## 6. Bản đồ file

```
Đồ án 2026/
├── TONG_QUAN.md, PLAN.md, README.md
├── crawl/                 ← dukascopy-node: package.json, fetch_dukascopy.mjs (biến ngoại sinh)
├── data/raw/              ← fpt_daily.csv, exo_*.csv (KHÔNG sửa, KHÔNG tự crawl lại)
├── data/processed/        ← fpt_logret.csv (Close, LogReturn)
├── src/crawl_fpt.py       ← crawl FPT từ Vietcap, đối chiếu VNDirect
├── src/data.py            ← tiền xử lý, mặc định FPT; TRADING_DAYS = 250
├── src/hurst.py, fbm.py, simulate.py   ← giữ nguyên từ bản BTC
├── src/metrics.py         ← CRPS, pinball, độ phủ, Kupiec, PIT, Diebold–Mariano (dùng cho notebook 04, 05)
├── notebooks/             ← 01_eda, 02_hurst, 03_montecarlo, 04_backtest, 05_exogenous (đều đã chạy trên FPT)
├── figures/, report/, slides/
```
