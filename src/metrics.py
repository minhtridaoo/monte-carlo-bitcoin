"""Thước đo đánh giá dự báo phân phối, dùng cho backtest (notebook 04).

Mỗi dự báo là một mẫu mô phỏng X (các quỹ đạo Monte Carlo tại chân trời h),
còn y là giá trị thực tế (lợi suất log tích luỹ h phiên).

- coverage / kupiec: khoảng dự báo trung tâm mức p có chứa y đúng p% số lần không
- crps: điểm số cho cả phân phối, càng nhỏ càng tốt (Gneiting & Raftery 2007)
- pinball: sai số phân vị, đánh giá từng phân vị riêng lẻ
- pit: giá trị F(y); nếu dự báo hiệu chỉnh tốt thì PIT ~ Uniform(0, 1)
- diebold_mariano: so sánh 2 mô hình trên chuỗi chênh lệch điểm số, sai số chuẩn
  Newey–West vì các dự báo chồng lấn (h > khoảng cách giữa 2 gốc) nên tự tương quan
"""

import numpy as np
from scipy import stats


def interval_hit(samples, y, level):
    """1 nếu y nằm trong khoảng dự báo trung tâm mức `level` (ví dụ 0.9 → phân vị 5% và 95%)."""
    a = (1 - level) / 2
    lo, hi = np.quantile(samples, [a, 1 - a])
    return float(lo <= y <= hi)


def kupiec(hits, level):
    """Kiểm định tỷ lệ nhị thức. H0: xác suất chứa y đúng bằng `level`.

    Trả về (độ phủ thực tế, p-value hai phía). Lưu ý: kiểm định giả định các lần độc
    lập, điều không đúng khi các dự báo chồng lấn, nên p-value chỉ mang tính tham khảo.
    """
    hits = np.asarray(hits, int)
    res = stats.binomtest(int(hits.sum()), len(hits), level)
    return hits.mean(), res.pvalue


def crps(samples, y):
    """CRPS từ mẫu: E|X - y| - 0.5 E|X - X'|.

    E|X - X'| tính bằng công thức trên mẫu đã sắp xếp, O(m log m) thay vì O(m²):
    E|X - X'| = 2 / m² · Σ_i (2i - m - 1) x_(i).
    """
    x = np.sort(np.asarray(samples, float))
    m = len(x)
    term1 = np.mean(np.abs(x - y))
    term2 = 2.0 / m**2 * np.sum((2 * np.arange(1, m + 1) - m - 1) * x)
    return term1 - 0.5 * term2


def pinball(samples, y, q):
    """Pinball loss của phân vị q: (y - Q)·q nếu y ≥ Q, ngược lại (Q - y)·(1 - q)."""
    Q = np.quantile(samples, q)
    return max(q * (y - Q), (q - 1) * (y - Q))


def pit(samples, y):
    return float(np.mean(np.asarray(samples) <= y))


def newey_west_var(d, lag):
    """Phương sai dài hạn của chuỗi d với trọng số Bartlett."""
    d = np.asarray(d, float) - np.mean(d)
    n = len(d)
    v = np.dot(d, d) / n
    for k in range(1, lag + 1):
        w = 1 - k / (lag + 1)
        v += 2 * w * np.dot(d[k:], d[:-k]) / n
    return v


def diebold_mariano(loss_a, loss_b, lag):
    """Kiểm định Diebold–Mariano (1995). H0: hai mô hình có điểm số kỳ vọng bằng nhau.

    d = loss_a - loss_b. Thống kê DM < 0 nghĩa là mô hình a tốt hơn (điểm số nhỏ hơn).
    Trả về (trung bình d, thống kê DM, p-value hai phía theo phân phối chuẩn).
    """
    d = np.asarray(loss_a, float) - np.asarray(loss_b, float)
    n = len(d)
    var = newey_west_var(d, lag)
    dm = d.mean() / np.sqrt(var / n)
    return d.mean(), dm, 2 * stats.norm.sf(abs(dm))
