"""Crawl giá cổ phiếu FPT (HOSE) theo ngày từ API công khai của Vietcap và VNDirect.

Vì sao không dùng dukascopy-node cho FPT: Dukascopy chỉ có cổ phiếu ở các sàn
Mỹ, châu Âu, Nhật, Hồng Kông... và không có sàn Việt Nam (đã kiểm tra toàn bộ
danh sách instrument của dukascopy-node 1.52.0, không có mã FPT hay VND). Vì
vậy nhóm crawl FPT từ nguồn trong nước, còn dukascopy-node dùng cho biến ngoại
sinh (Nasdaq-100, USD/JPY), xem crawl/fetch_dukascopy.mjs.

Cách gọi giống tinh thần CLI của dukascopy-node (mã, từ ngày, đến ngày):
    python src/crawl_fpt.py                         # FPT, từ ngày niêm yết đến hôm nay
    python src/crawl_fpt.py -i FPT -from 2010-01-01 -to 2026-12-03
    python src/crawl_fpt.py --no-check              # bỏ bước đối chiếu VNDirect

Nguồn chính: Vietcap (VCI) gap-chart, có dữ liệu từ ngày niêm yết 13/12/2006.
Nguồn đối chiếu: VNDirect dchart, có dữ liệu từ 01/2013.
Cả hai nguồn trả về GIÁ ĐÃ ĐIỀU CHỈNH (cổ tức tiền, cổ tức cổ phiếu, phát hành
thêm), nên lợi suất log tính từ đó xấp xỉ lợi suất tổng (total return).

Kết quả: data/raw/fpt_daily.csv với các cột Date, Open, High, Low, Close, Volume.
Giá tính bằng VND (VCI trả VND, VNDirect trả nghìn VND nên được nhân 1000).
"""

import argparse
import time
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
import pandas as pd
import requests

ROOT = Path(__file__).resolve().parents[1]
RAW_DIR = ROOT / "data" / "raw"

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
    "Accept": "application/json, text/plain, */*",
}
VCI_URL = "https://trading.vietcap.com.vn/api/chart/OHLCChart/gap-chart"
VND_URL = "https://dchart-api.vndirect.com.vn/dchart/history"


def _ts(date_str: str) -> int:
    return int(datetime.strptime(date_str, "%Y-%m-%d").replace(tzinfo=timezone.utc).timestamp())


def _to_frame(t, o, h, l, c, v, scale=1.0) -> pd.DataFrame:
    idx = pd.to_datetime(np.asarray(t, dtype="int64"), unit="s").normalize()
    df = pd.DataFrame({
        "Open": np.asarray(o, float) * scale,
        "High": np.asarray(h, float) * scale,
        "Low": np.asarray(l, float) * scale,
        "Close": np.asarray(c, float) * scale,
        "Volume": np.asarray(v, float),
    }, index=idx)
    df.index.name = "Date"
    return df[~df.index.duplicated(keep="last")].sort_index()


def _get(method, url, retries=3, **kw):
    """Gọi API có thử lại, giống tuỳ chọn --retries / --retry-pause của dukascopy-node."""
    for attempt in range(retries + 1):
        try:
            # json=... tự thêm Content-Type cho POST; GET không được gửi header này (VNDirect trả 406)
            resp = requests.request(method, url, headers=HEADERS, timeout=30, **kw)
            resp.raise_for_status()
            return resp.json()
        except (requests.RequestException, ValueError):
            if attempt == retries:
                raise
            time.sleep(1.0 * (attempt + 1))


def fetch_vci(symbol: str, date_from: str, date_to: str) -> pd.DataFrame:
    """Vietcap trả `countBack` nến tính lùi từ `to`. 20 năm ≈ 5000 phiên nên xin dư 8000."""
    payload = {"timeFrame": "ONE_DAY", "symbols": [symbol],
               "to": _ts(date_to) + 86_400, "countBack": 8000}
    data = _get("POST", VCI_URL, json=payload)
    if not data or not data[0].get("t"):
        raise RuntimeError(f"Vietcap không trả dữ liệu cho {symbol}")
    d = data[0]
    df = _to_frame(d["t"], d["o"], d["h"], d["l"], d["c"], d["v"])
    return df.loc[date_from:date_to]


def fetch_vndirect(symbol: str, date_from: str, date_to: str) -> pd.DataFrame:
    params = {"resolution": "D", "symbol": symbol,
              "from": _ts(date_from), "to": _ts(date_to) + 86_400}
    d = _get("GET", VND_URL, params=params)
    if d.get("s") != "ok":
        raise RuntimeError(f"VNDirect trả trạng thái {d.get('s')} cho {symbol}")
    df = _to_frame(d["t"], d["o"], d["h"], d["l"], d["c"], d["v"], scale=1000.0)
    return df.loc[date_from:date_to]


def cross_check(main: pd.DataFrame, ref: pd.DataFrame, tol=0.005) -> pd.Series:
    """So giá đóng cửa 2 nguồn trên các ngày chung, trả về các ngày lệch quá `tol` (0.5%)."""
    common = main.index.intersection(ref.index)
    rel = (main.loc[common, "Close"] / ref.loc[common, "Close"] - 1).abs()
    only_main = main.index.difference(ref.index)
    only_main = only_main[only_main >= ref.index.min()]
    only_ref = ref.index.difference(main.index)
    print(f"Đối chiếu VNDirect: {len(common)} phiên chung, lệch lớn nhất {rel.max():.4%}, "
          f"số phiên lệch > {tol:.1%}: {(rel > tol).sum()}")
    print(f"  Phiên chỉ có ở Vietcap (từ 2013): {len(only_main)}; chỉ có ở VNDirect: {len(only_ref)}")
    return rel[rel > tol]


def main():
    p = argparse.ArgumentParser(description="Crawl giá ngày cổ phiếu Việt Nam (HOSE/HNX)")
    p.add_argument("-i", "--instrument", default="FPT")
    p.add_argument("-from", "--date-from", default="2006-12-13")  # ngày FPT niêm yết HOSE
    p.add_argument("-to", "--date-to", default=datetime.now().strftime("%Y-%m-%d"))
    p.add_argument("-dir", "--directory", default=str(RAW_DIR))
    p.add_argument("--no-check", action="store_true", help="bỏ bước đối chiếu với VNDirect")
    a = p.parse_args()

    sym = a.instrument.upper()
    df = fetch_vci(sym, a.date_from, a.date_to)
    print(f"Vietcap: {len(df)} phiên {sym}, {df.index.min().date()} -> {df.index.max().date()}")

    if not a.no_check:
        try:
            ref = fetch_vndirect(sym, max(a.date_from, "2013-01-01"), a.date_to)
            bad = cross_check(df, ref)
            if len(bad):
                print("  Các phiên lệch:", {str(k.date()): round(v, 4) for k, v in bad.head(10).items()})
        except Exception as e:  # nguồn đối chiếu lỗi thì vẫn lưu nguồn chính
            print(f"  Không đối chiếu được với VNDirect: {e}")

    out = Path(a.directory) / f"{sym.lower()}_daily.csv"
    out.parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(out)
    print(f"Đã lưu {out}")


if __name__ == "__main__":
    main()
