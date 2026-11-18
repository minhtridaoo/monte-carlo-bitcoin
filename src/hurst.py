"""Ước lượng chỉ số Hurst và các kiểm định trí nhớ dài hạn.

Mọi hàm nhận vào chuỗi *gia số* x (ví dụ lợi suất log r_t, hoặc |r_t|) và trả
về H theo quy ước của fGn: H = 0.5 nghĩa là không có trí nhớ dài hạn.

- rs_hurst:      phân tích R/S cổ điển (Hurst 1951, Mandelbrot & Wallis 1969)
- dfa_hurst:     Detrended Fluctuation Analysis bậc 1 (Peng et al. 1994)
- wavelet_hurst: phương sai hệ số wavelet Haar theo octave (Abry & Veitch 1998;
                 cách làm của Tarnopolski 2016/2017 mà bản mẫu dùng)
- lo_modified_rs: kiểm định R/S hiệu chỉnh của Lo (1991), vững với tự tương quan ngắn hạn
"""

from dataclasses import dataclass

import numpy as np
from scipy.special import digamma


@dataclass
class HurstResult:
    H: float
    se: float            # sai số chuẩn của hệ số góc hồi quy (đã quy về thang H)
    log_x: np.ndarray    # trục hoành của đồ thị log-log
    log_y: np.ndarray    # trục tung
    slope: float
    intercept: float


def _ols(x, y):
    """Hồi quy y = a + b x, trả (b, a, se(b))."""
    X = np.column_stack([np.ones_like(x), x])
    coef, *_ = np.linalg.lstsq(X, y, rcond=None)
    resid = y - X @ coef
    dof = len(x) - 2
    s2 = resid @ resid / dof if dof > 0 else np.nan
    se_b = np.sqrt(s2 / np.sum((x - x.mean()) ** 2))
    return coef[1], coef[0], se_b


def _scales(n, min_scale, max_frac, num):
    s = np.unique(np.floor(np.logspace(np.log10(min_scale), np.log10(n * max_frac), num)).astype(int))
    return s[s >= min_scale]


def rs_hurst(x, min_scale=16, max_frac=0.25, num=20) -> HurstResult:
    """R/S: E[R/S](s) ~ c · s^H. Chia chuỗi thành các đoạn không chồng lấn độ dài s."""
    x = np.asarray(x, float)
    n = len(x)
    scales = _scales(n, min_scale, max_frac, num)
    rs = []
    for s in scales:
        m = n // s
        seg = x[: m * s].reshape(m, s)
        dev = np.cumsum(seg - seg.mean(axis=1, keepdims=True), axis=1)
        R = dev.max(axis=1) - dev.min(axis=1)
        S = seg.std(axis=1)
        ok = S > 0
        rs.append(np.mean(R[ok] / S[ok]))
    lx, ly = np.log10(scales), np.log10(rs)
    b, a, se = _ols(lx, ly)
    return HurstResult(b, se, lx, ly, b, a)


def dfa_hurst(x, min_scale=16, max_frac=0.25, num=20) -> HurstResult:
    """DFA-1: F(s) ~ s^α, với chuỗi gia số dừng thì α = H.

    Profile Y = cumsum(x - mean); mỗi đoạn độ dài s được khử xu hướng tuyến
    tính. Dùng cả các đoạn tính từ đầu lẫn từ cuối chuỗi để không bỏ sót dữ liệu.
    """
    x = np.asarray(x, float)
    n = len(x)
    y = np.cumsum(x - x.mean())
    scales = _scales(n, min_scale, max_frac, num)
    F = []
    for s in scales:
        m = n // s
        seg = np.vstack([y[: m * s].reshape(m, s), y[n - m * s:].reshape(m, s)])
        t = np.arange(s, dtype=float)
        tc = t - t.mean()
        slope = (seg - seg.mean(axis=1, keepdims=True)) @ tc / (tc @ tc)
        fit = seg.mean(axis=1, keepdims=True) + slope[:, None] * tc
        F.append(np.sqrt(np.mean((seg - fit) ** 2)))
    lx, ly = np.log10(scales), np.log10(F)
    b, a, se = _ols(lx, ly)
    return HurstResult(b, se, lx, ly, b, a)


def haar_details(y):
    """Biến đổi wavelet Haar rời rạc (trực chuẩn). Trả list hệ số chi tiết d_j, j = 1..J."""
    a = np.asarray(y, float)
    details = []
    while len(a) >= 2:
        even, odd = a[0::2], a[1::2]
        details.append((even - odd) / np.sqrt(2))
        a = (even + odd) / np.sqrt(2)
    return details


def wavelet_hurst(x, j_min=1, min_coefs=8, bias_correct=True) -> HurstResult:
    """Phương pháp wavelet Haar theo Tarnopolski (2016).

    Với fBm Y chỉ số H, phương sai hệ số chi tiết tại octave j thoả
        log2 Var(d_j) = (2H + 1) j + C,
    nên H = (S - 1) / 2 với S là hệ số góc. Ở đây Y = cumsum(x - mean).

    Khác bản mẫu: không chèn số 0 cho đủ lũy thừa của 2 (chèn số 0 tạo ra một
    đoạn phẳng giả và làm lệch phương sai). Thay vào đó lấy 2^J điểm *gần nhất*.
    Chỉ dùng các octave có ít nhất `min_coefs` hệ số.
    bias_correct=False cho đúng hồi quy OLS thô như Tarnopolski/bản mẫu.
    """
    x = np.asarray(x, float)
    y = np.cumsum(x - x.mean())
    J = int(np.floor(np.log2(len(y))))
    y = y[-(2 ** J):]
    d = haar_details(y)
    js = np.array([j for j in range(j_min, len(d) + 1) if len(d[j - 1]) >= min_coefs])
    nj = np.array([len(d[j - 1]) for j in js], float)
    lv = np.array([np.log2(np.mean(d[j - 1] ** 2)) for j in js])
    if bias_correct:
        # Hiệu chỉnh Abry & Veitch (1998): ở octave thô chỉ có ít hệ số, nên
        # E[log2 mean(d²)] < log2 E[d²] (bất đẳng thức Jensen); trừ đi độ lệch g_j.
        # Không dùng hồi quy có trọng số: trọng số dồn vào octave mịn nhất, nơi Haar
        # trên dữ liệu rời rạc lệch khỏi quy luật tỷ lệ, làm H lệch nhiều hơn (đã thử
        # trên fGn mô phỏng).
        lv = lv - (digamma(nj / 2) / np.log(2) - np.log2(nj / 2))
    S, C, se_S = _ols(js.astype(float), lv)
    return HurstResult((S - 1) / 2, se_S / 2, js.astype(float), lv, S, C)


ESTIMATORS = {"R/S": rs_hurst, "DFA": dfa_hurst, "Wavelet": wavelet_hurst}


def estimate_all(x) -> dict:
    return {name: f(x).H for name, f in ESTIMATORS.items()}


# ---------------------------------------------------------------- Lo (1991)

def lo_modified_rs(x, q=None):
    """Kiểm định R/S hiệu chỉnh của Lo (1991).

    H0: không có trí nhớ dài hạn (cho phép tự tương quan ngắn hạn).
    V_n = R_n / (σ̂_q √n), trong đó σ̂_q² là phương sai dài hạn Newey–West với q độ trễ.
    Dưới H0, V_n hội tụ về phân phối có miền chấp nhận 95% là [0.809, 1.862].
    q = None: chọn theo Andrews (1991); q = 0: R/S cổ điển (không hiệu chỉnh).
    Trả (V, q, bác_bỏ_ở_5%).
    """
    x = np.asarray(x, float)
    n = len(x)
    xc = x - x.mean()
    if q is None:
        rho = np.corrcoef(xc[:-1], xc[1:])[0, 1]
        q = int(np.floor((1.5 * n) ** (1 / 3) * (2 * abs(rho) / (1 - rho ** 2)) ** (2 / 3)))
    dev = np.cumsum(xc)
    R = dev.max() - dev.min()
    s2 = xc @ xc / n
    for j in range(1, q + 1):
        s2 += 2 * (1 - j / (q + 1)) * (xc[j:] @ xc[:-j]) / n
    V = R / (np.sqrt(s2) * np.sqrt(n))
    return V, q, not (0.809 <= V <= 1.862)
