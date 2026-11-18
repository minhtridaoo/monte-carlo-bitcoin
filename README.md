# Đồ án XSTK nâng cao: Hurst, Monte Carlo và dự báo xác suất giá Bitcoin

Đọc trước: [TONG_QUAN.md](TONG_QUAN.md) (đồ án là gì, kết quả đến đâu). Phân công: [PLAN.md](PLAN.md).

## Cài đặt
```bash
pip install -r requirements.txt
```

## Dữ liệu
- Nguồn: Yahoo Finance (`BTC-USD`, nến ngày), tải bằng `yfinance`.
- Snapshot cố định được lưu ở `data/raw/btc_usd_daily.csv` (tải ngày 18/11/2026). **Cả nhóm dùng chung file này, không tự tải lại riêng.**
- Mẫu phân tích: 17/09/2014 → 16/11/2026, tức 4.443 lợi suất log, không thiếu ngày nào. Ngày cắt được đặt trong `src/data.py` (`END`).
- Tạo lại file processed: `python src/data.py`. Tải lại từ Yahoo: `python src/data.py --refresh` (sẽ ghi đè snapshot cũ).

## Cấu trúc
```
data/raw, data/processed   dữ liệu gốc và đã xử lý
src/data.py                tải và tiền xử lý dữ liệu, tính lợi suất log
src/fbm.py                 mô phỏng fGn/fBm (Davies–Harte), dùng lại cho notebook 03
src/hurst.py               ước lượng H (R/S, DFA, Wavelet Haar) và kiểm định Lo (1991)
src/simulate.py            mô phỏng Monte Carlo: GBM, gfBm, Bootstrap iid, Bootstrap khối (dùng lại cho notebook 04)
notebooks/01_eda.ipynb     EDA và RQ1 (kiểm định phân phối chuẩn, tính dừng, ACF)
notebooks/02_hurst.ipynb   RQ2: kiểm chứng bộ ước lượng, kiểm định surrogate, bootstrap CI, H trượt
notebooks/03_montecarlo.ipynb  dự báo phân phối giá 180 ngày, VaR/ES, sai số Monte Carlo, độ nhạy
figures/                   hình xuất ra từ notebook (dùng cho báo cáo và slide)
report/, slides/           báo cáo IEEE và slide
```

## Chạy lại notebook từ đầu
```bash
cd notebooks && python -m nbconvert --to notebook --execute --inplace 01_eda.ipynb 02_hurst.ipynb 03_montecarlo.ipynb
```
