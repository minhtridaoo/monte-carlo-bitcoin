"""Tải và tiền xử lý dữ liệu giá BTC-USD hằng ngày từ Yahoo Finance.

Chạy từ thư mục gốc của dự án:
    python src/data.py            # tải lần đầu (bỏ qua nếu đã có file raw)
    python src/data.py --refresh  # tải lại, ghi đè snapshot cũ

Dữ liệu Yahoo có thể bị chỉnh sửa về sau, nên file raw được lưu lại làm
snapshot cố định. Cả nhóm dùng chung file này để kết quả tái lập được.
"""

import argparse
from pathlib import Path

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
RAW_PATH = ROOT / "data" / "raw" / "btc_usd_daily.csv"
PROCESSED_PATH = ROOT / "data" / "processed" / "btc_usd_logret.csv"

TICKER = "BTC-USD"
START = "2014-09-17"  # ngày đầu tiên Yahoo có dữ liệu BTC-USD
# Ngày cắt cố định để cả nhóm dùng cùng một mẫu. Khi tải dữ liệu (18/11/2026),
# Yahoo thiếu ngày 17/11 và nến 18/11 chưa đóng, nên lấy đến hết 16/11/2026.
END = "2026-11-16"


def download(refresh: bool = False) -> pd.DataFrame:
    """Tải OHLCV từ yfinance và lưu snapshot vào data/raw."""
    if RAW_PATH.exists() and not refresh:
        return load_raw()

    import yfinance as yf

    df = yf.download(TICKER, start=START, interval="1d",
                     auto_adjust=False, progress=False)
    if df.empty:
        raise RuntimeError("yfinance không trả về dữ liệu, kiểm tra kết nối mạng.")
    if isinstance(df.columns, pd.MultiIndex):  # yfinance >= 0.2 trả cột 2 tầng
        df.columns = df.columns.get_level_values(0)
    df.index = pd.to_datetime(df.index).tz_localize(None)
    df.index.name = "Date"
    df = df[["Open", "High", "Low", "Close", "Adj Close", "Volume"]]

    RAW_PATH.parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(RAW_PATH)
    return df


def load_raw() -> pd.DataFrame:
    return pd.read_csv(RAW_PATH, index_col="Date", parse_dates=True)


def preprocess(df: pd.DataFrame) -> pd.DataFrame:
    """Giữ giá đóng cửa, bỏ trùng lặp, tính lợi suất log r_t = ln(P_t / P_{t-1})."""
    out = df[["Close"]].copy()
    out = out[~out.index.duplicated(keep="last")].sort_index()
    out = out[out["Close"] > 0].dropna()
    out = out.loc[START:END]

    # Lợi suất qua một ngày bị thiếu sẽ thành lợi suất 2 ngày, nên báo lỗi thay vì bỏ qua.
    missing = pd.date_range(out.index.min(), out.index.max()).difference(out.index)
    if len(missing) > 0:
        raise ValueError(f"Thiếu {len(missing)} ngày trong dữ liệu: {list(missing.date)[:10]}")

    out["LogReturn"] = np.log(out["Close"]).diff()
    out = out.dropna()

    PROCESSED_PATH.parent.mkdir(parents=True, exist_ok=True)
    out.to_csv(PROCESSED_PATH)
    return out


def load_processed() -> pd.DataFrame:
    return pd.read_csv(PROCESSED_PATH, index_col="Date", parse_dates=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--refresh", action="store_true",
                        help="tải lại dữ liệu và ghi đè snapshot raw")
    args = parser.parse_args()

    raw = download(refresh=args.refresh)
    proc = preprocess(raw)
    print(f"Raw:       {len(raw)} dòng, {raw.index.min().date()} -> {raw.index.max().date()}")
    print(f"Processed: {len(proc)} lợi suất log -> {PROCESSED_PATH.relative_to(ROOT)}")
