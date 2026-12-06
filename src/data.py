"""Tải và tiền xử lý dữ liệu giá hằng ngày. Mặc định là cổ phiếu FPT (HOSE).

Chạy từ thư mục gốc của dự án:
    python src/data.py                 # FPT: dùng snapshot raw sẵn có (crawl nếu chưa có)
    python src/data.py --refresh       # FPT: crawl lại, ghi đè snapshot cũ

Notebook vẫn gọi như cũ: `df = preprocess(download())`, kết quả có cột Close và LogReturn.

Lưu ý quan trọng khi chuyển từ BTC sang FPT:
- FPT chỉ giao dịch ngày làm việc (~250 phiên/năm), không phải 365 ngày. Mọi chỗ
  năm hoá (√365), cửa sổ (365, 1095 ngày) và chân trời (180 ngày) trong notebook
  phải đổi sang đơn vị PHIÊN: √250, 250, 750, 120 phiên. Dùng hằng số bên dưới.
- Giá đã điều chỉnh cổ tức/chia tách (nguồn Vietcap), nên không có bước nhảy giả.
- Biên độ giá HOSE: ±5% đến hết 2012, ±7% từ 2013. Lợi suất ngày bị CHẶN ở
  ln(0.93) ≈ -0.0725 và ln(1.07) ≈ 0.0677. Mẫu chính là từ 2013 để chỉ có một chế
  độ biên độ; toàn mẫu 2006–2026 dùng để kiểm tra độ vững.
"""

import argparse
import subprocess
import sys
from pathlib import Path

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]

# Số phiên giao dịch mỗi năm, dùng để năm hoá và quy đổi cửa sổ/chân trời.
TRADING_DAYS = 250
PRICE_LIMIT = {"2006-12-13": 0.05, "2013-01-01": 0.07}  # biên độ HOSE theo giai đoạn

ASSETS = {
    "fpt": {
        "raw": ROOT / "data" / "raw" / "fpt_daily.csv",
        "processed": ROOT / "data" / "processed" / "fpt_logret.csv",
        # Mẫu chính: từ 2013 (một chế độ biên độ ±7%, có nguồn đối chiếu VNDirect).
        # Đổi START = "2006-12-13" để chạy toàn mẫu khi kiểm tra độ vững.
        "start": "2013-01-02",
        # Ngày cắt cố định để cả nhóm dùng cùng một mẫu: phiên cuối khi crawl (03/12/2026).
        "end": "2026-12-03",
    },
}
DEFAULT_ASSET = "fpt"

# Hằng số tiện dùng trong notebook.
RAW_PATH = ASSETS[DEFAULT_ASSET]["raw"]
PROCESSED_PATH = ASSETS[DEFAULT_ASSET]["processed"]
START = ASSETS[DEFAULT_ASSET]["start"]
END = ASSETS[DEFAULT_ASSET]["end"]


def download(refresh: bool = False, asset: str = DEFAULT_ASSET) -> pd.DataFrame:
    """Đọc snapshot raw; nếu chưa có hoặc refresh=True thì crawl lại."""
    cfg = ASSETS[asset]
    if cfg["raw"].exists() and not refresh:
        return load_raw(asset)

    subprocess.run([sys.executable, str(ROOT / "src" / "crawl_fpt.py"), "-i", asset.upper()],
                   check=True)
    return load_raw(asset)



def load_raw(asset: str = DEFAULT_ASSET) -> pd.DataFrame:
    return pd.read_csv(ASSETS[asset]["raw"], index_col="Date", parse_dates=True)


def preprocess(df: pd.DataFrame, asset: str = DEFAULT_ASSET,
               start: str | None = None, end: str | None = None) -> pd.DataFrame:
    """Giữ giá đóng cửa, bỏ trùng lặp, tính lợi suất log r_t = ln(P_t / P_{t-1})."""
    cfg = ASSETS[asset]
    start, end = start or cfg["start"], end or cfg["end"]
    out = df[["Close"]].copy()
    out = out[~out.index.duplicated(keep="last")].sort_index()
    out = out[out["Close"] > 0].dropna()
    out = out.loc[start:end]

    # Cổ phiếu nghỉ cuối tuần, lễ, Tết (dài nhất ~11 ngày lịch). Khoảng trống dài hơn
    # 14 ngày lịch nghĩa là dữ liệu thiếu thật hoặc mã bị tạm ngừng giao dịch.
    gaps = out.index.to_series().diff().dt.days
    if (gaps > 14).any():
        raise ValueError(f"Khoảng trống bất thường: {gaps[gaps > 14].to_dict()}")

    out["LogReturn"] = np.log(out["Close"]).diff()
    out = out.dropna()

    # Chỉ lưu file khi dùng mẫu chính, để lần chạy kiểm tra độ vững (start/end khác)
    # không ghi đè data/processed của cả nhóm.
    if (start, end) == (cfg["start"], cfg["end"]):
        path = cfg["processed"]
        path.parent.mkdir(parents=True, exist_ok=True)
        out.to_csv(path)
    return out


def load_processed(asset: str = DEFAULT_ASSET) -> pd.DataFrame:
    return pd.read_csv(ASSETS[asset]["processed"], index_col="Date", parse_dates=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--asset", choices=list(ASSETS), default=DEFAULT_ASSET)
    parser.add_argument("--refresh", action="store_true",
                        help="crawl/tải lại dữ liệu và ghi đè snapshot raw")
    args = parser.parse_args()

    raw = download(refresh=args.refresh, asset=args.asset)
    proc = preprocess(raw, asset=args.asset)
    print(f"Raw:       {len(raw)} dòng, {raw.index.min().date()} -> {raw.index.max().date()}")
    print(f"Processed: {len(proc)} lợi suất log ({proc.index.min().date()} -> "
          f"{proc.index.max().date()}) -> {ASSETS[args.asset]['processed'].relative_to(ROOT)}")
