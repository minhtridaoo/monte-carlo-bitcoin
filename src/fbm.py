"""Mô phỏng nhiễu Gauss phân đoạn (fGn) và chuyển động Brown phân đoạn (fBm).

Dùng phương pháp nhúng ma trận tuần hoàn của Davies–Harte (1987): chính xác
(không xấp xỉ) và nhanh nhờ FFT, O(n log n) cho mỗi quỹ đạo.

fGn là chuỗi gia số của fBm: X_k = B^H(k+1) - B^H(k), có tự hiệp phương sai
    γ(k) = ½ (|k+1|^{2H} - 2|k|^{2H} + |k-1|^{2H}),   Var = 1.
H = 0.5 cho nhiễu trắng (bước đi ngẫu nhiên), H > 0.5 tương quan dương (bền
vững), H < 0.5 tương quan âm (đảo chiều).
"""

import numpy as np


def fgn_autocov(H: float, n: int) -> np.ndarray:
    k = np.arange(n + 1, dtype=float)
    return 0.5 * (np.abs(k + 1) ** (2 * H) - 2 * k ** (2 * H) + np.abs(k - 1) ** (2 * H))


def simulate_fgn(H: float, n: int, size: int = 1, rng=None) -> np.ndarray:
    """Trả về mảng (size, n) gồm các quỹ đạo fGn chuẩn hoá (mean 0, var 1)."""
    if not 0 < H < 1:
        raise ValueError("H phải nằm trong (0, 1)")
    rng = np.random.default_rng(rng)

    gamma = fgn_autocov(H, n)
    row = np.concatenate([gamma, gamma[-2:0:-1]])      # hàng đầu ma trận tuần hoàn, dài 2n
    lam = np.fft.fft(row).real
    if lam.min() < -1e-8:
        raise RuntimeError("Davies–Harte: trị riêng âm, không nhúng được")
    lam = np.clip(lam, 0, None)

    m = len(row)
    w = rng.standard_normal((size, m)) + 1j * rng.standard_normal((size, m))
    z = np.fft.fft(np.sqrt(lam / m) * w, axis=1)
    return z[:, :n].real


def simulate_fbm(H: float, n: int, size: int = 1, rng=None) -> np.ndarray:
    """Quỹ đạo fBm tại t = 0, 1, ..., n (B(0) = 0), dạng (size, n + 1)."""
    x = simulate_fgn(H, n, size, rng)
    return np.concatenate([np.zeros((size, 1)), np.cumsum(x, axis=1)], axis=1)
