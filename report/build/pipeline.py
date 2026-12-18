"""Vẽ sơ đồ quy trình nghiên cứu cho báo cáo (Hình 1).

Chạy từ thư mục gốc repo:  python -X utf8 report/build/pipeline.py
Kết quả: figures/00_pipeline.png (vừa một cột IEEE, khoảng 3,45 x 3,5 inch).
"""
from pathlib import Path

import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "figures" / "00_pipeline.png"

plt.rcParams.update({"font.family": "Times New Roman", "font.size": 8})
NAVY, ORANGE, TEAL, LIGHT = "#14213D", "#F37021", "#0F7C8C", "#EEF1F6"

fig, ax = plt.subplots(figsize=(3.45, 3.5), dpi=300)
ax.set_xlim(0, 10)
ax.set_ylim(0, 12.4)
ax.axis("off")


def box(x, y, w, h, title, body, color, fs=6.4):
    ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.02,rounding_size=0.25",
                                fc=LIGHT, ec=color, lw=1.1))
    ax.text(x + w / 2, y + h - 0.3, title, ha="center", va="top", fontsize=7.8, fontweight="bold", color=color)
    ax.text(x + w / 2, y + h - 1.0, body, ha="center", va="top", fontsize=fs, color="#1F2933", linespacing=1.3)


def arrow(x1, y1, x2, y2):
    ax.annotate("", xy=(x2, y2), xytext=(x1, y1),
                arrowprops=dict(arrowstyle="-|>", color="#52606D", lw=0.9, shrinkA=0, shrinkB=0))


box(0.2, 10.15, 9.6, 2.15, "1. Thu thập dữ liệu (nhóm tự crawl)",
    "FPT: API Vietcap, đối chiếu VNDirect (lệch ≤ 0,44%)\nNasdaq-100, S&P 500, USD/JPY: Dukascopy", NAVY)
box(0.2, 7.35, 9.6, 2.15, "2. Tiền xử lý",
    "Giá điều chỉnh, lợi suất log, mẫu 2013–2026 (3.471 phiên)\nBiên độ ±7%; đơn vị thời gian là phiên giao dịch", NAVY)
arrow(5.0, 10.15, 5.0, 9.5)

W, Y, H = 2.25, 2.75, 3.75
xs = [0.2, 2.65, 5.1, 7.55]
items = [
    ("RQ1", "Phân phối\nJB, SW, AD\nADF, KPSS\nLjung–Box"),
    ("RQ2", "Trí nhớ\nR/S, DFA,\nWavelet\nhoán vị, Lo"),
    ("RQ3", "Monte Carlo\n4 mô hình\nbacktest\nCRPS, DM"),
    ("RQ4", "Thị trường Mỹ\ntương quan\nhồi quy HAC\nngoài mẫu"),
]
for x, (t, b) in zip(xs, items):
    box(x, Y, W, H, t, b, ORANGE, fs=6.2)
    arrow(5.0, 7.35, x + W / 2, Y + H)

box(0.2, 0.1, 9.6, 2.0, "3. Kết quả",
    "Dự báo phân phối giá 120 phiên (khoảng, xác suất, VaR/ES)\nSo sánh mô hình và kết luận cho 4 câu hỏi", TEAL)
for x in xs:
    arrow(x + W / 2, Y, x + W / 2, 2.1)

fig.savefig(OUT, bbox_inches="tight", pad_inches=0.02)
print("wrote", OUT)
