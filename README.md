# Đồ án XSTK nâng cao: Hurst, Monte Carlo và dự báo xác suất giá cổ phiếu FPT

Đọc trước: [TONG_QUAN.md](TONG_QUAN.md) (đồ án là gì, vì sao đổi từ BTC sang FPT). Phân công: [PLAN.md](PLAN.md). **Lưu ý về dữ liệu: [LUU_Y_DATA.md](LUU_Y_DATA.md).**
Bản Bitcoin cũ vẫn ở nhánh `main`. Bản FPT ở nhánh `fpt-pivot`.

## Cài đặt
```bash
pip install -r requirements.txt
cd crawl && npm install        # chỉ cần nếu muốn tải lại biến ngoại sinh (Node.js >= 20)
```

## Dữ liệu (nhóm tự crawl, snapshot ngày 03/12/2026)
| File | Nội dung | Tạo bằng |
|---|---|---|
| `data/raw/fpt_daily.csv` | FPT (HOSE) OHLCV đã điều chỉnh, VND, 13/12/2006 → 03/12/2026 | `python src/crawl_fpt.py` (API Vietcap, đối chiếu VNDirect) |
| `data/raw/exo_usatechidxusd.csv`, `exo_usa500idxusd.csv`, `exo_usdjpy.csv` | Nasdaq-100, S&P 500, USD/JPY, nến ngày, 2013 → 2026 | `cd crawl && npm run fetch` (`dukascopy-node`) |
| `data/processed/fpt_logret.csv` | Close và LogReturn, mẫu chính 02/01/2013 → 03/12/2026 (3.471 lợi suất) | `python src/data.py` |

**Cả nhóm dùng chung các snapshot này, không tự crawl lại.** Crawl lại (sẽ ghi đè): `python src/data.py --refresh`.

## Cấu trúc
```
src/crawl_fpt.py           crawl FPT (Vietcap + đối chiếu VNDirect), CLI: -i -from -to -dir
crawl/fetch_dukascopy.mjs  tải Nasdaq-100, S&P 500, USD/JPY bằng dukascopy-node
src/data.py                tiền xử lý, lợi suất log; TRADING_DAYS = 250; --asset btc cho bản cũ
src/fbm.py, hurst.py, simulate.py   giữ nguyên từ bản BTC
notebooks/01..05           EDA, Hurst, Monte Carlo, backtest, Nasdaq → FPT
figures/, report/, slides/
```

## Chạy lại notebook từ đầu
```bash
cd notebooks && python -m nbconvert --to notebook --execute --inplace 01_eda.ipynb 02_hurst.ipynb 03_montecarlo.ipynb
```
