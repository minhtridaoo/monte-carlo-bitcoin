# Lưu ý về dữ liệu FPT mới crawl (đọc trước khi chạy notebook)

> Snapshot crawl ngày **03/12/2026**. Người crawl: Trí. Nếu thắc mắc mà file này chưa trả lời được thì hỏi Trí và bổ sung vào đây.

## 1. Có những file nào

| File | Là gì | Số dòng | Khoảng thời gian |
|---|---|---|---|
| `data/raw/fpt_daily.csv` | Giá FPT (HOSE) theo phiên: Open, High, Low, Close, Volume | 4.977 | 13/12/2006 → 03/12/2026 |
| `data/processed/fpt_logret.csv` | **File notebook dùng**: Close và LogReturn, mẫu chính | 3.471 | 03/01/2013 → 03/12/2026 |
| `data/raw/exo_usatechidxusd.csv` | Nasdaq-100 (cho RQ4) | 3.543 | 01/01/2013 → 02/12/2026 |
| `data/raw/exo_usa500idxusd.csv` | S&P 500 (đối chứng RQ4) | 3.527 | 01/01/2013 → 02/12/2026 |
| `data/raw/exo_usdjpy.csv` | Tỷ giá USD/JPY (đối chứng RQ4) | 3.630 | 01/01/2013 → 02/12/2026 |
| `data/raw/btc_usd_daily.csv`, `data/processed/btc_usd_logret.csv` | Dữ liệu BTC của bản cũ, **không dùng nữa** | | |

Trong notebook chỉ cần gọi như cũ:
```python
from src.data import download, preprocess, TRADING_DAYS
df = preprocess(download())          # FPT, mẫu chính 2013–2026
r = df["LogReturn"]
```

## 2. Quy tắc bắt buộc
1. **Không tự crawl lại** (`python src/crawl_fpt.py`, `python src/data.py --refresh`, `npm run fetch`). Cả nhóm phải dùng **cùng một snapshot** thì kết quả mới khớp nhau. Lý do: khi FPT chia cổ tức, nguồn dữ liệu sẽ điều chỉnh lại **toàn bộ** giá quá khứ, nên crawl ở hai ngày khác nhau sẽ cho hai bộ số khác nhau.
2. **Không sửa tay** file trong `data/raw/`.
3. Muốn thử crawl để học thì lưu ra thư mục khác: `python -X utf8 src/crawl_fpt.py -dir thu_nghiem`. Không commit thư mục đó.

## 3. Những điều dễ thắc mắc

**"Sao giá FPT năm 2006 chỉ khoảng 8.500 đồng, trong khi hồi đó giá thật cao hơn nhiều?"**
Vì đây là **giá đã điều chỉnh**. Mỗi lần FPT chia cổ tức bằng tiền hoặc cổ phiếu, hay phát hành thêm, giá quá khứ được nhân với một hệ số để không tạo ra bước nhảy giả. Lợi suất tính từ giá này phản ánh đúng mức lời/lỗ thực của nhà đầu tư. **Không được** so giá trong file với giá trên báo cũ.

**"Đơn vị giá là gì?"**
**VND** (đồng), không phải nghìn đồng. Ví dụ 45.600 là 45.600 đ/cổ phiếu. Dữ liệu từ VNDirect trả về theo nghìn đồng, script đã nhân 1.000.

**"Sao có ít ngày hơn BTC? Có bị thiếu ngày không?"**
Không thiếu. Cổ phiếu chỉ giao dịch **thứ Hai đến thứ Sáu**, nghỉ lễ và Tết, nên khoảng **250 phiên/năm** (BTC là 365). Khoảng nghỉ dài nhất trong dữ liệu là 10–11 ngày lịch, rơi vào dịp Tết. `src/data.py` sẽ báo lỗi nếu có khoảng trống dài hơn 14 ngày.

→ Hệ quả quan trọng: **mọi chỗ có số 365 trong notebook phải đổi**:

| Bản BTC | Bản FPT |
|---|---|
| `np.sqrt(365)` | `np.sqrt(TRADING_DAYS)` (= √250) |
| cửa sổ 365 / 1095 ngày | 250 / 750 phiên |
| chân trời 180 ngày | 120 phiên (~6 tháng) |
| `pd.date_range(...)` cho trục ngày dự báo | `pd.bdate_range(...)` |

**"Sao mẫu chính bắt đầu từ 2013 mà không lấy từ 2006?"**
Có hai lý do:
- **Biên độ giá HOSE đổi năm 2013.** Trước 2013 biên độ là ±5%, từ 2013 là ±7%. Lấy từ 2013 thì toàn mẫu chỉ có một chế độ biên độ.
- **Có nguồn đối chiếu.** Từ 2013 có dữ liệu VNDirect để kiểm tra chéo.

Toàn mẫu 2006–2026 vẫn dùng được để kiểm tra độ vững: `preprocess(download(), start="2006-12-13")`. Lệnh này **không ghi đè** file processed của cả nhóm.

**"Sao lợi suất không bao giờ vượt khoảng ±7%?"**
Do **biên độ trần/sàn**: giá một phiên không được lệch quá ±7% so với giá tham chiếu. Vì vậy lợi suất log bị chặn trong khoảng [ln 0.93, ln 1.07] ≈ [−0.0725, +0.0677]. Từ 2013 có khoảng 24 phiên chạm trần hoặc chạm sàn. Đây **không phải lỗi dữ liệu** mà là một kết quả nên đưa vào RQ1. Cũng vì biên độ này mà kurtosis của FPT (khoảng 3) nhỏ hơn BTC (khoảng 12) rất nhiều.

**"Trước 2009 sao Open = High = Low = Close?"**
Nguồn dữ liệu chỉ lưu giá đóng cửa cho giai đoạn đầu. Nhóm chỉ dùng **Close** nên không ảnh hưởng.

**"Có dòng nào bị lỗi không?"**
Có **3 dòng ngoài mẫu chính** mà Open/High/Low không khớp với Close: 17/08/2007, 10/06/2009 và 07/12/2009. Có vẻ nguồn quên điều chỉnh cổ tức cho mấy cột này. Giá **Close của các ngày này vẫn đúng**, lợi suất quanh đó chỉ khoảng ±2–3%. Nếu dùng Open/High/Low (ví dụ để tính biên độ trong phiên) thì phải bỏ 3 dòng này. Từ 2013 không có dòng lỗi nào.

**"Dữ liệu có đáng tin không?"**
Nhóm đã so giá đóng cửa của Vietcap với VNDirect trên **3.470 phiên chung** (2013–2026). Mức lệch lớn nhất là **0,44%** và không phiên nào lệch quá 0,5%. Ngoài ra dữ liệu không có ô trống và không có ngày trùng.

**"Sao không lấy FPT bằng dukascopy-node như đã bàn?"**
Dukascopy (và thư viện `dukascopy-node`) **không có cổ phiếu Việt Nam**. Nhóm đã kiểm tra toàn bộ khoảng 1.500 mã: không có FPT, không có cả cặp tiền VND. Vì vậy:
- **FPT** được crawl từ API công khai của Vietcap, đối chiếu với VNDirect (`src/crawl_fpt.py`).
- **dukascopy-node** chỉ dùng để lấy Nasdaq-100, S&P 500 và USD/JPY (`crawl/fetch_dukascopy.mjs`).

## 4. Lưu ý riêng cho RQ4 (Nasdaq, S&P 500, USD/JPY)
- **Ngày ghi trên file:** dữ liệu Dukascopy ghi ngày theo **UTC**, trùng với ngày giao dịch ở Mỹ. Giá là giá **BID**, chỉ có OHLC, không có khối lượng.
- **Lệch múi giờ:** phiên Mỹ ngày t−1 kết thúc lúc 3–4 giờ sáng giờ VN, tức **trước** khi HOSE mở cửa ngày t. Vì vậy lợi suất Nasdaq ngày t−1 được phép dùng để dự báo FPT ngày t.
- **Cách ghép:** dùng `pd.merge_asof(..., allow_exact_matches=False)` để ghép mỗi phiên FPT với phiên Mỹ **gần nhất trước nó**. **Không** cộng 1 ngày lịch, vì làm vậy sẽ mất các phiên thứ Hai (thứ Hai ở VN phải ghép với thứ Sáu ở Mỹ).
- **Ngày lệch nhau:** ngày nghỉ của Mỹ và của VN không trùng nhau, nên số dòng của các file không bằng nhau. Đó là bình thường.
- **Kết quả chạy thử** (chưa phải kết quả chính thức): tương quan Nasdaq(t−1) với FPT(t) khoảng 0,15. USD/JPY gần như bằng 0.

## 5. Cách crawl (chỉ để hiểu, xem lại quy tắc ở mục 2)
```powershell
pip install -r requirements.txt
python -X utf8 src/crawl_fpt.py -i FPT -from 2006-12-13 -to 2026-12-03   # FPT
python -X utf8 src/data.py                                                # tạo file processed
cd crawl; npm install; npm run fetch                                       # Nasdaq, S&P 500, USD/JPY
```
`-X utf8` để Windows in được tiếng Việt. Thiếu tuỳ chọn này có thể gặp `UnicodeEncodeError`.
