"""Mô phỏng Monte Carlo quỹ đạo giá theo 4 mô hình.

Mọi hàm trả về ma trận lợi suất log tích luỹ L có dạng (n_paths, horizon), với
L[:, t-1] = ln(X_t / X_0). Giá mô phỏng là X_0 · exp(L).

Ký hiệu chung: μ, σ là trung bình và độ lệch chuẩn của lợi suất log hằng ngày
trong cửa sổ ước lượng.

- gbm:                 ln X_t = ln X_0 + μ t + σ W_t           (Black–Scholes, H = 0.5)
- gfbm:                ln X_t = ln X_0 + μ t + σ B^H_t         (Tarnopolski 2017 / bản mẫu)
- bootstrap_iid:       rút lại có hoàn lại từng lợi suất lịch sử (giữ đuôi dày, bỏ phụ thuộc)
- bootstrap_stationary: bootstrap khối ngẫu nhiên Politis & Romano (1994), giữ cả
                        đuôi dày lẫn hiện tượng biến động dồn cụm trong ngắn hạn
"""

import numpy as np

from src.fbm import simulate_fgn


def gbm(mu, sigma, horizon, n_paths, rng=None):
    rng = np.random.default_rng(rng)
    steps = mu + sigma * rng.standard_normal((n_paths, horizon))
    return np.cumsum(steps, axis=1)


def gfbm(mu, sigma, H, horizon, n_paths, rng=None):
    """Gia số là fGn nên Var(ln X_t) = σ² t^{2H}: H > 0.5 làm phân phối rộng ra nhanh hơn GBM."""
    steps = mu + sigma * simulate_fgn(H, horizon, n_paths, rng)
    return np.cumsum(steps, axis=1)


def bootstrap_iid(returns, horizon, n_paths, rng=None):
    rng = np.random.default_rng(rng)
    r = np.asarray(returns, float)
    idx = rng.integers(0, len(r), size=(n_paths, horizon))
    return np.cumsum(r[idx], axis=1)


def bootstrap_stationary(returns, horizon, n_paths, mean_block=20, rng=None):
    """Bootstrap dừng: các khối liên tiếp có độ dài ~ Geometric(1/mean_block).

    Ở mỗi bước, với xác suất p = 1/mean_block bắt đầu một khối mới tại vị trí ngẫu
    nhiên, ngược lại đi tiếp sang ngày kế tiếp (vòng lại đầu chuỗi nếu hết).
    """
    rng = np.random.default_rng(rng)
    r = np.asarray(returns, float)
    n = len(r)
    p = 1.0 / mean_block
    idx = np.empty((n_paths, horizon), dtype=np.int64)
    idx[:, 0] = rng.integers(0, n, n_paths)
    new_block = rng.random((n_paths, horizon)) < p
    jumps = rng.integers(0, n, (n_paths, horizon))
    for t in range(1, horizon):
        idx[:, t] = np.where(new_block[:, t], jumps[:, t], (idx[:, t - 1] + 1) % n)
    return np.cumsum(r[idx], axis=1)


def simulate_all(returns, horizon, n_paths, H, mean_block=20, rng=None):
    """Chạy cả 4 mô hình với tham số ước lượng từ cùng một cửa sổ `returns`."""
    rng = np.random.default_rng(rng)
    r = np.asarray(returns, float)
    mu, sigma = r.mean(), r.std(ddof=1)
    return {
        "GBM": gbm(mu, sigma, horizon, n_paths, rng),
        "gfBm": gfbm(mu, sigma, H, horizon, n_paths, rng),
        "Bootstrap iid": bootstrap_iid(r, horizon, n_paths, rng),
        "Bootstrap khối": bootstrap_stationary(r, horizon, n_paths, mean_block, rng),
    }
