# Tổng quan đồ án: đọc file này trước tiên

> Dành cho cả nhóm (Trí, Thế Anh, Nhất Anh). Phân công chi tiết xem ở [PLAN.md](PLAN.md), cách cài đặt và chạy code xem ở [README.md](README.md).
> **Cập nhật 03/12/2026:** đồ án đã chuyển từ Bitcoin sang **cổ phiếu FPT**. Bản Bitcoin cũ vẫn được giữ nguyên ở nhánh `main`.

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

| | Câu hỏi | Ở đâu | Ai |
|---|---|---|---|
| **RQ1** | Lợi suất FPT có phân phối chuẩn không? Biên độ ±7% ảnh hưởng tới phân phối thế nào? | `01_eda.ipynb` | Thế Anh |
| **RQ2** | FPT có trí nhớ dài hạn không (H khác 0.5 có ý nghĩa)? Với r và với \|r\|? | `02_hurst.ipynb` | Trí |
| **Dự báo** | Giá FPT 120 phiên (~6 tháng) tới phân bố thế nào? VaR/ES bao nhiêu? | `03_montecarlo.ipynb` | Nhất Anh |
| **RQ3** | Trong quá khứ, mô hình nào dự báo phân phối đúng nhất? | `04_backtest.ipynb` | Thế Anh |
| **RQ4** | Nasdaq phiên Mỹ hôm trước có báo trước FPT phiên sau không? | `05_exogenous.ipynb` | Trí |

---

## 3. Các khái niệm cần hiểu

Phần giải thích về lợi suất log, Hurst, surrogate, bootstrap, Monte Carlo, 4 mô hình, VaR/ES và backtest **giữ nguyên như bản BTC** (xem lịch sử file này ở nhánh `main`). Dưới đây là những khái niệm **mới** khi chuyển sang cổ phiếu.

**Phiên giao dịch:** HOSE chỉ giao dịch từ thứ Hai đến thứ Sáu và nghỉ các ngày lễ, Tết, tức khoảng **250 phiên/năm**. Vì vậy σ năm = σ ngày × √250, và mọi chân trời đều tính theo phiên. 120 phiên tương đương khoảng 6 tháng.

**Biên độ giá (trần/sàn):** giá đóng cửa một phiên không được lệch quá ±7% so với giá tham chiếu (trước năm 2013 là ±5%). Do đó lợi suất log ngày bị **chặn** trong khoảng [ln 0.93, ln 1.07] ≈ [−0.0725, +0.0677].
- Hệ quả: đuôi phân phối bị **cắt cụt**, kurtosis nhỏ hơn hẳn BTC (khoảng 3 so với 12). Một cú sốc lớn bị **chia ra nhiều phiên** liên tiếp chạm trần hoặc chạm sàn, làm tăng tự tương quan ngắn hạn của |r|.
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
| Biên độ ±7% ảnh hưởng gì? | Cắt đuôi phân phối (kurtosis nhỏ), dồn cú sốc sang nhiều phiên, và GBM có thể sinh ra lợi suất vượt biên độ. | Thế Anh |
| Vì sao mẫu bắt đầu từ 2013? | Từ 2013 chỉ có một chế độ biên độ và có nguồn đối chiếu. Toàn mẫu 2006–2026 được dùng để kiểm tra độ vững. | Thế Anh |
| Dùng Nasdaq hôm trước có phải nhìn trước tương lai không? | Không. Phiên Mỹ đóng cửa trước khi HOSE mở cửa. Dữ liệu được ghép bằng `merge_asof` với phiên Mỹ gần nhất *trước* ngày đó. | Trí |
| Tương quan 0,15 có ý nghĩa thực tế không? | Có ý nghĩa thống kê, nhưng R² chỉ khoảng 2%. Nasdaq giải thích được rất ít biến động của FPT. | Trí |
| Mô hình nào tốt nhất? | Trả lời bằng kết quả backtest ở notebook 04. | Thế Anh |
| Hạn chế? | Tham số tĩnh trong cửa sổ, chưa có GARCH, mô hình chuẩn bỏ qua biên độ, giá điều chỉnh phụ thuộc cách nguồn dữ liệu tính, chỉ có một cổ phiếu. | Cả nhóm |

Các câu hỏi về Hurst, surrogate, gfBm, VaR/ES và số kịch bản Monte Carlo giữ nguyên như bản BTC.

---

## 6. Bản đồ file

```
Đồ án 2026/
├── TONG_QUAN.md, PLAN.md, README.md
├── crawl/                 ← dukascopy-node: package.json, fetch_dukascopy.mjs (biến ngoại sinh)
├── data/raw/              ← fpt_daily.csv, exo_*.csv (KHÔNG sửa, KHÔNG tự crawl lại); btc_usd_daily.csv (bản cũ)
├── data/processed/        ← fpt_logret.csv (Close, LogReturn)
├── src/crawl_fpt.py       ← crawl FPT từ Vietcap, đối chiếu VNDirect
├── src/data.py            ← tiền xử lý, mặc định FPT; TRADING_DAYS = 250
├── src/hurst.py, fbm.py, simulate.py   ← giữ nguyên từ bản BTC
├── notebooks/             ← 01_eda, 02_hurst, 03_montecarlo (chạy lại trên FPT), 04_backtest, 05_exogenous (mới)
├── figures/, report/, slides/
```
