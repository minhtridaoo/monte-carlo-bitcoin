// Dựng báo cáo IEEE (A4, 2 cột) – Đồ án DS101, Nhóm 02.
//
// Chạy từ thư mục gốc repo (cần thư viện npm "docx"):
//   node report/build/report.js "report/Nhóm 02.docx"
// Nếu docx cài ở nơi khác: đặt biến môi trường NODE_PATH trỏ tới thư mục node_modules đó.
// Sau khi dựng: mở bằng Word, xuất PDF, kiểm tra số trang (yêu cầu 5–6 trang).
//
// Thông số theo template IEEE A4: lề trên 19 mm, dưới 43 mm, trái/phải 14,32 mm,
// 2 cột cách 4,22 mm, Times New Roman 10pt. Hình và bảng được đánh số tự động theo
// thứ tự trong FIG_ORDER / TAB_ORDER; trong văn bản dùng F.ten, T.ten.
const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell,
  AlignmentType, WidthType, BorderStyle, SectionType, TabStopType, ShadingType, VerticalAlign,
} = require("docx");

const ROOT = path.resolve(__dirname, "..", "..");
const OUT = process.argv[2] || path.join(ROOT, "report", "Nhóm 02.docx");
const FIGDIR = path.join(ROOT, "figures");

const FONT = "Times New Roman";
const PAGE_W = 11906, MARGIN_LR = 812, COL_GAP = 239;
const TEXT_W = PAGE_W - 2 * MARGIN_LR;          // 10282
const COL_W = Math.floor((TEXT_W - COL_GAP) / 2); // 5021

// ---------- Đánh số hình, bảng ----------
const FIG_ORDER = ["pipeline", "dist", "price", "hurst", "mcconv", "fan", "pit", "rollcorr", "quint"];
const TAB_ORDER = ["models", "rq1", "hurst", "forecast", "var", "backtest", "reg", "pc"];
const F = Object.fromEntries(FIG_ORDER.map((k, i) => [k, i + 1]));
const T = Object.fromEntries(TAB_ORDER.map((k, i) => [k, ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"][i]]));
const seenFig = [], seenTab = [];

// ---------- Định dạng chữ ----------
// Markup: **đậm**, *nghiêng*, _{chỉ số dưới}, ^{chỉ số trên} (lồng được trong đậm/nghiêng).
function runs(text, base = {}) {
  const out = [];
  const re = /(\*\*[^*]+\*\*|\*[^*]+\*|_\{[^}]+\}|\^\{[^}]+\})/g;
  let last = 0, m;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) out.push(new TextRun({ text: text.slice(last, m.index), font: FONT, ...base }));
    const t = m[0];
    if (t.startsWith("**")) out.push(...runs(t.slice(2, -2), { ...base, bold: true }));
    else if (t.startsWith("*")) out.push(...runs(t.slice(1, -1), { ...base, italics: true }));
    else if (t.startsWith("_{")) out.push(new TextRun({ text: t.slice(2, -1), subScript: true, font: FONT, ...base }));
    else out.push(new TextRun({ text: t.slice(2, -1), superScript: true, font: FONT, ...base }));
    last = m.index + t.length;
  }
  if (last < text.length) out.push(new TextRun({ text: text.slice(last), font: FONT, ...base }));
  return out;
}

const body = (text) => new Paragraph({
  children: runs(text, { size: 20 }),
  alignment: AlignmentType.JUSTIFIED,
  indent: { firstLine: 202 },
  spacing: { after: 0, line: 240 },
});
const H1 = (text) => new Paragraph({
  children: [new TextRun({ text, font: FONT, size: 20, smallCaps: true })],
  alignment: AlignmentType.CENTER, spacing: { before: 160, after: 80 }, keepNext: true,
});
const H2 = (text) => new Paragraph({
  children: [new TextRun({ text, font: FONT, size: 20, italics: true })],
  spacing: { before: 100, after: 40 }, keepNext: true,
});

let eqNo = 0;
const eq = (text) => {
  eqNo += 1;
  return new Paragraph({
    children: [new TextRun({ text: "\t", font: FONT }), ...runs(text, { size: 20 }),
      new TextRun({ text: `\t(${eqNo})`, font: FONT, size: 20 })],
    tabStops: [{ type: TabStopType.CENTER, position: Math.round(COL_W / 2) },
               { type: TabStopType.RIGHT, position: COL_W }],
    spacing: { before: 60, after: 60 },
  });
};

function pngSize(file) {
  const b = fs.readFileSync(file);
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
}
function figure(key, file, caption, width = 330) {
  seenFig.push(key);
  if (FIG_ORDER[seenFig.length - 1] !== key) throw new Error(`Hình ${key} sai thứ tự so với FIG_ORDER`);
  const p = path.join(FIGDIR, file);
  const [w, h] = pngSize(p);
  return [
    new Paragraph({
      children: [new ImageRun({ type: "png", data: fs.readFileSync(p), transformation: { width, height: Math.round(width * h / w) } })],
      alignment: AlignmentType.CENTER, spacing: { before: 80, after: 20 }, keepNext: true,
    }),
    new Paragraph({ children: runs(`Hình ${F[key]}. ${caption}`, { size: 16 }), alignment: AlignmentType.JUSTIFIED, spacing: { after: 100 } }),
  ];
}

const thin = { style: BorderStyle.SINGLE, size: 4, color: "000000" };
const none = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
function table(key, caption, header, rows, widths, opts = {}) {
  seenTab.push(key);
  if (TAB_ORDER[seenTab.length - 1] !== key) throw new Error(`Bảng ${key} sai thứ tự so với TAB_ORDER`);
  const total = widths.reduce((a, b) => a + b, 0);
  const sz = opts.size || 15;
  const mk = (cells, isHead, isLast) => new TableRow({
    cantSplit: true,
    children: cells.map((c, i) => new TableCell({
      width: { size: widths[i], type: WidthType.DXA },
      verticalAlign: VerticalAlign.CENTER,
      borders: { top: isHead ? thin : none, bottom: isHead || isLast ? thin : none, left: none, right: none },
      margins: { top: 20, bottom: 20, left: 50, right: 50 },
      shading: isHead ? { type: ShadingType.CLEAR, color: "auto", fill: "F2F2F2" } : undefined,
      children: [new Paragraph({
        children: runs(String(c), { size: sz, bold: isHead }),
        alignment: i === 0 ? AlignmentType.LEFT : AlignmentType.CENTER,
        keepNext: !isLast, // giữ cả bảng trong một cột, không bị tách sang cột/trang sau
      })],
    })),
  });
  return [
    new Paragraph({ children: [new TextRun({ text: `BẢNG ${T[key]}`, font: FONT, size: 16 })], alignment: AlignmentType.CENTER, spacing: { before: 100, after: 0 }, keepNext: true }),
    new Paragraph({ children: [new TextRun({ text: caption.toUpperCase(), font: FONT, size: 16, smallCaps: true })], alignment: AlignmentType.CENTER, spacing: { after: 40 }, keepNext: true }),
    new Table({ width: { size: total, type: WidthType.DXA }, columnWidths: widths, alignment: AlignmentType.CENTER,
      rows: [mk(header, true, false), ...rows.map((r, k) => mk(r, false, k === rows.length - 1))] }),
    new Paragraph({ children: [], spacing: { after: 80 } }),
  ];
}

// ---------- Tiêu đề và khối tác giả (1 cột) ----------
const authors = [["Đào Xuân Minh Trí", "24521826"], ["Giảng Thế Anh", "24520092"], ["Nguyễn Nhất Anh", "24520113"]];
const cellW = Math.floor(TEXT_W / 3);
const aLine = (t, sz, it = false) => new Paragraph({ children: [new TextRun({ text: t, font: FONT, size: sz, italics: it })], alignment: AlignmentType.CENTER, spacing: { after: 0 } });
const authorTable = new Table({
  width: { size: cellW * 3, type: WidthType.DXA }, columnWidths: [cellW, cellW, cellW], alignment: AlignmentType.CENTER,
  borders: { top: none, bottom: none, left: none, right: none, insideHorizontal: none, insideVertical: none },
  rows: [new TableRow({ children: authors.map(([n, ms]) => new TableCell({
    width: { size: cellW, type: WidthType.DXA }, borders: { top: none, bottom: none, left: none, right: none },
    children: [aLine(n, 22), aLine("Khoa Khoa học Dữ liệu", 20, true), aLine("Trường ĐH Công nghệ Thông tin, ĐHQG-HCM", 20, true),
      aLine("TP. Hồ Chí Minh, Việt Nam", 20), aLine(`MSSV: ${ms}`, 20)],
  })) })],
});
const titleBlock = [
  new Paragraph({ children: [new TextRun({ text: "Cổ phiếu FPT có trí nhớ dài hạn không? Kiểm định chỉ số Hurst, dự báo xác suất bằng mô phỏng Monte Carlo và tác động của thị trường Mỹ (HOSE, 2013–2026)", font: FONT, size: 44 })],
    alignment: AlignmentType.CENTER, spacing: { after: 160 } }),
  authorTable,
  new Paragraph({ children: [new TextRun({ text: "Nhóm 02 · Môn DS101 Thống kê và Xác suất chuyên sâu · Tiểu luận theo Hướng 3: tự đặt bài toán, tự thu thập dữ liệu và giải quyết bài toán", font: FONT, size: 18, italics: true })],
    alignment: AlignmentType.CENTER, spacing: { before: 120, after: 200 } }),
];

// ---------- Tóm tắt ----------
const abstract = [
  new Paragraph({
    children: [new TextRun({ text: "Tóm tắt", font: FONT, size: 18, bold: true, italics: true }),
      ...runs("—Nhóm tự thu thập giá đóng cửa đã điều chỉnh của cổ phiếu FPT trên HOSE (3.471 phiên, 2013–2026) từ API Vietcap và đối chiếu với VNDirect, đồng thời tải chỉ số Nasdaq-100, S&P 500 và tỷ giá USD/JPY từ Dukascopy. Trên dữ liệu này, nhóm kiểm định phân phối của lợi suất, kiểm định trí nhớ dài hạn bằng chỉ số Hurst kết hợp kiểm định hoán vị, dự báo phân phối giá 120 phiên bằng bốn mô hình Monte Carlo (GBM, chuyển động Brown phân đoạn hình học gfBm, bootstrap iid và bootstrap khối), đánh giá các mô hình bằng backtest trên 136 gốc dự báo và kiểm định tác động của thị trường Mỹ. Kết quả cho thấy lợi suất FPT không có phân phối chuẩn và bị biên độ ±7% cắt đuôi; hướng giá không có trí nhớ dài hạn (p hoán vị 0,05–0,65) nhưng độ lớn biến động thì có (Ĥ ≈ 0,71–0,79, p < 0,001); mô hình đơn giản (GBM, bootstrap iid) dự báo tốt ngang hoặc hơn gfBm; và lợi suất Nasdaq-100 phiên trước có giá trị dự báo nhỏ nhưng có ý nghĩa thống kê cho FPT phiên sau (R²_{OS} = 2,9%).", { size: 18, bold: true })],
    alignment: AlignmentType.JUSTIFIED, spacing: { after: 60 },
  }),
  new Paragraph({
    children: [new TextRun({ text: "Từ khoá", font: FONT, size: 18, bold: true, italics: true }),
      new TextRun({ text: "—chỉ số Hurst, kiểm định hoán vị, mô phỏng Monte Carlo, chuyển động Brown phân đoạn, CRPS, backtest, cổ phiếu FPT.", font: FONT, size: 18, bold: true })],
    alignment: AlignmentType.JUSTIFIED, spacing: { after: 120 },
  }),
];

// ---------- I. Giới thiệu ----------
const secI = [
  H1("I. Giới thiệu"),
  body("Dự báo giá cổ phiếu là bài toán kinh điển nhưng khó, vì giá chịu tác động của nhiều yếu tố ngẫu nhiên. Theo giả thuyết thị trường hiệu quả dạng yếu, giá đi theo bước ngẫu nhiên, nên quá khứ của chính chuỗi giá không giúp dự báo hướng đi trong tương lai. Vì vậy, thay vì đưa ra một con số dự báo duy nhất, cách tiếp cận xác suất mô tả **phân phối** của giá tương lai: khoảng dự báo, xác suất vượt một ngưỡng và mức thua lỗ có thể xảy ra (VaR, ES). Cách tiếp cận này gắn trực tiếp với nội dung môn học: quá trình ngẫu nhiên và tính dừng, mô phỏng Monte Carlo, kiểm định phi tham số và thống kê suy diễn [1], [2]."),
  body("**Tình hình nghiên cứu quốc tế.** Chỉ số Hurst *H* do Hurst [3] đề xuất để đo trí nhớ dài hạn: *H* = 0,5 ứng với bước ngẫu nhiên, *H* > 0,5 ứng với chuỗi có xu hướng bền vững. Lo [4] chỉ ra thống kê R/S cổ điển dễ nhầm tự tương quan ngắn hạn thành trí nhớ dài hạn và đề xuất R/S hiệu chỉnh; các bộ ước lượng khác gồm DFA [5] và wavelet [6]. Tarnopolski [7] dùng chuyển động Brown phân đoạn hình học (gfBm) với *H* ước lượng từ dữ liệu để mô phỏng giá Bitcoin bằng Monte Carlo, nhưng chỉ báo cáo ước lượng điểm của *H* mà không kiểm định. Để đánh giá dự báo phân phối, Gneiting và Raftery [8] đề xuất các quy tắc chấm điểm thích hợp như CRPS, còn Diebold và Mariano [9] đưa ra kiểm định so sánh độ chính xác của hai mô hình dự báo."),
  body("**Tình hình nghiên cứu trong nước.** Phan và Zhou [10] kiểm định bước ngẫu nhiên trên thị trường chứng khoán Việt Nam giai đoạn 2000–2013 và bác bỏ giả thuyết hiệu quả dạng yếu cho phần lớn giai đoạn, trừ giai đoạn sau 2009 đối với VN-Index. Phan Tran Trung và Pham Quang [11] dùng các kiểm định tự tương quan trên cửa sổ trượt cho VN-Index và HNX-Index (2005–2019), cho thấy mức hiệu quả thay đổi theo thời gian, kém nhất giai đoạn 2006–2008 và cải thiện sau 2011, phù hợp giả thuyết thị trường thích nghi. Mateus và Hoang [12] dùng chỉ số Hurst biến thiên theo thời gian để đánh giá tác động của tự do hoá thị trường giai đoạn 2009–2015 lên tính hiệu quả thông tin của thị trường Việt Nam. Các nghiên cứu này chủ yếu xét **chỉ số thị trường** và **kiểm định tính hiệu quả**; ít nghiên cứu đi tiếp đến dự báo phân phối cho một cổ phiếu cụ thể và đánh giá dự báo đó bằng backtest."),
  body("**Câu hỏi nghiên cứu và đóng góp.** Nhóm chọn FPT, cổ phiếu công nghệ vốn hoá lớn trên HOSE có doanh thu xuất khẩu phần mềm lớn sang Mỹ và Nhật, và đặt bốn câu hỏi: (RQ1) lợi suất FPT có phân phối chuẩn không, biên độ giá ±7% ảnh hưởng ra sao; (RQ2) FPT có trí nhớ dài hạn không; (RQ3) trong quá khứ, mô hình Monte Carlo nào dự báo phân phối đúng nhất; (RQ4) thị trường Mỹ phiên trước có báo trước FPT phiên sau không. Ngoài ra nhóm đưa ra dự báo phân phối giá FPT 120 phiên tới. Đóng góp của nhóm gồm: bộ dữ liệu tự thu thập và đối chiếu hai nguồn; các kết luận đều kèm p-value hoặc khoảng tin cậy thay vì chỉ báo cáo ước lượng điểm; và việc đánh giá mô hình bằng backtest có kiểm định thay vì so một điểm dự báo với giá thực tế."),
];

// ---------- II. Dữ liệu và phương pháp ----------
const secII = [
  H1("II. Dữ liệu và phương pháp"),
  body(`Hình ${F.pipeline} tóm tắt quy trình nghiên cứu: dữ liệu do nhóm tự thu thập được tiền xử lý một lần, rồi dùng chung cho bốn câu hỏi; mọi bước đều được lập trình bằng Python và chạy lại được từ đầu.`),
  ...figure("pipeline", "00_pipeline.png", "Quy trình nghiên cứu: thu thập và tiền xử lý dữ liệu, bốn câu hỏi nghiên cứu với các phương pháp tương ứng, và kết quả.", 300),
  H2("A. Thu thập và tiền xử lý dữ liệu"),
  body("Thư viện dukascopy-node, dự định dùng ban đầu, không có cổ phiếu Việt Nam, nên nhóm viết chương trình Python gọi API công khai của Vietcap để lấy giá ngày đã điều chỉnh cổ tức của FPT từ ngày niêm yết 13/12/2006 đến 03/12/2026 (4.977 phiên), rồi đối chiếu với API của VNDirect: trên 3.470 phiên chung, giá đóng cửa lệch nhau tối đa 0,44%. Dữ liệu không có ô trống hay ngày trùng; khoảng nghỉ dài nhất là 11 ngày lịch, rơi vào dịp Tết. Ba dòng có giá mở, cao, thấp không khớp với giá đóng cửa đều nằm trước 2013 và không ảnh hưởng vì nhóm chỉ dùng giá đóng cửa. Biến ngoại sinh (Nasdaq-100, S&P 500, USD/JPY, 2013–2026) được tải bằng dukascopy-node."),
  body("Lợi suất log được tính theo (1); lợi suất log của nhiều phiên bằng tổng lợi suất từng phiên. Mẫu chính bắt đầu từ 02/01/2013 (3.471 lợi suất) vì từ năm 2013 biên độ dao động giá trên HOSE cố định ở ±7% (trước đó là ±5%), nên lợi suất ngày bị chặn trong [ln 0,93; ln 1,07] ≈ [−0,0725; 0,0677]. Mọi đơn vị thời gian tính theo phiên giao dịch (khoảng 250 phiên/năm)."),
  eq("r_{t} = ln(P_{t} / P_{t−1})"),
  H2("B. Kiểm định phân phối và tính dừng (RQ1)"),
  body("Giả thuyết phân phối chuẩn được kiểm định bằng Jarque–Bera, D'Agostino K², Shapiro–Wilk và Anderson–Darling, kèm so sánh AIC giữa phân phối chuẩn và Student-*t*. Tính dừng được kiểm định bằng ADF (H_{0}: có nghiệm đơn vị) và KPSS (H_{0}: dừng); hai kiểm định có giả thuyết ngược nhau nên dùng để kiểm tra chéo. Tự tương quan của *r_{t}* và *r_{t}*^{2} được kiểm định bằng Ljung–Box."),
  H2("C. Chỉ số Hurst và kiểm định hoán vị (RQ2)"),
  body("*H* được ước lượng bằng ba cách: R/S, DFA và wavelet Haar; mỗi cách lấy hệ số góc trên đồ thị log-log của độ dao động theo thang thời gian. Ví dụ với DFA, chuỗi tích luỹ *Y*(*k*) = Σ_{i≤k}(*r_{i}* − r̄) được chia thành các đoạn độ dài *s*, khử xu thế tuyến tính trong từng đoạn, rồi tính căn trung bình bình phương phần dư *F*(*s*); khi đó *F*(*s*) ∝ *s*^{H}. Vì sai số chuẩn của hồi quy log-log đánh giá thấp độ bất định thật (các điểm trên đồ thị không độc lập), nhóm suy luận bằng mô phỏng. Kiểm định hoán vị xáo trộn chuỗi *B* = 1000 lần để phá mọi phụ thuộc thời gian nhưng giữ nguyên phân phối biên; p-value hai phía tính theo (2), với Ĥ^{∗}_{b} là ước lượng trên chuỗi xáo trộn thứ *b*. Nhóm bổ sung khoảng tin cậy bằng bootstrap tham số (mô phỏng nhiễu Gauss phân đoạn bằng thuật toán Davies–Harte [13]), kiểm định R/S hiệu chỉnh của Lo [4] và H trượt trên cửa sổ 1024 phiên. Chuỗi |*r_{t}*| được dùng làm đại diện cho độ lớn biến động."),
  eq("p = [1 + #{|Ĥ^{∗}_{b} − H̄^{∗}| ≥ |Ĥ − H̄^{∗}|}] / (B + 1)"),
  H2("D. Bốn mô hình Monte Carlo"),
  body(`Cả bốn mô hình (Bảng ${T.models}) ước lượng tham số trên cùng một cửa sổ *W* phiên gần nhất. GBM và gfBm được viết dưới dạng (3) và (4), trong đó μ, σ là trung bình và độ lệch chuẩn của lợi suất log, *W_{t}* là chuyển động Brown (quá trình Wiener) và *B_{t}*^{H} là chuyển động Brown phân đoạn có hàm hiệp phương sai (5); khi *H* = 0,5, (5) trở về cov(*W_{s}*, *W_{t}*) = min(*s*, *t*). Hai mô hình có cùng μ, σ và chỉ khác nhau ở *H*: phương sai của ln(*X_{T}*/*X_{0}*) bằng σ^{2}*T* với GBM và σ^{2}*T*^{2H} với gfBm, nên *H* > 0,5 làm phân phối rộng ra nhanh hơn. Hai mô hình bootstrap không giả định phân phối và tự động tôn trọng biên độ giá; bootstrap dừng của Politis và Romano [14] rút các khối liên tiếp có độ dài trung bình 20 phiên để giữ hiện tượng biến động dồn cụm. Mỗi lần dự báo dùng *N* = 10.000 quỹ đạo, nên sai số chuẩn của một xác suất ước lượng không quá 0,5/√N = 0,005.`),
  eq("GBM:   ln X_{t} = ln X_{0} + μt + σW_{t}"),
  eq("gfBm:   ln X_{t} = ln X_{0} + μt + σB_{t}^{H}"),
  eq("cov(B_{s}^{H}, B_{t}^{H}) = ½(s^{2H} + t^{2H} − |t − s|^{2H})"),
  ...table("models", "Bốn mô hình sinh kịch bản giá",
    ["Mô hình", "Cách sinh lợi suất log mỗi phiên", "Giả định chính"],
    [["GBM", "μ + σZ_{t}, Z_{t} ~ N(0,1) độc lập", "chuẩn, không trí nhớ"],
     ["gfBm", "μ + σ·(nhiễu Gauss phân đoạn, chỉ số H)", "chuẩn, có trí nhớ"],
     ["Bootstrap iid", "rút có hoàn lại từng lợi suất lịch sử", "phi tham số, độc lập"],
     ["Bootstrap khối", "rút các khối liên tiếp (TB 20 phiên)", "phi tham số, giữ cụm biến động"]],
    [1150, 2250, 1600]),
  H2("E. Backtest và thước đo (RQ3)"),
  body("Cứ 20 phiên chọn một gốc dự báo, từ 01/2016 đến 11/2026 (136 gốc). Tại mỗi gốc, mô hình chỉ dùng dữ liệu trước gốc, với cửa sổ *W* = 250 hoặc 750 phiên, để dự báo lợi suất tích luỹ *h* = 20, 60, 120 phiên; *H* cho gfBm được ước lượng bằng DFA trên toàn bộ dữ liệu trước gốc. Thước đo gồm độ phủ của khoảng dự báo 50% và 90% kèm kiểm định tỷ lệ nhị thức Kupiec [15], CRPS theo (6) với *X*, *X'* là hai mẫu mô phỏng độc lập và *y* là giá trị thực tế [8], giá trị PIT = *F̂*(*y*) (có phân phối đều trên [0, 1] nếu dự báo hiệu chỉnh tốt) và kiểm định Diebold–Mariano [9] trên chênh lệch CRPS."),
  eq("CRPS(F, y) = E|X − y| − ½E|X − X'|"),
  body("CRPS chấm điểm cả phân phối dự báo: số hạng đầu thưởng dự báo đúng vị trí, số hạng sau thưởng dự báo sắc nét; với dự báo điểm, CRPS trở thành sai số tuyệt đối. Với kiểm định Kupiec, nếu khoảng dự báo mức *p* chứa giá trị thực tế *k* lần trong *n* gốc thì dưới H_{0}, *k* ~ Bin(*n*, *p*). Với Diebold–Mariano, gọi *d_{j}* là chênh lệch CRPS của hai mô hình ở gốc *j*; thống kê DM = d̄/√(V̂/*n*) có phân phối xấp xỉ N(0, 1) dưới H_{0} (hai mô hình có CRPS kỳ vọng bằng nhau), với V̂ là phương sai dài hạn Newey–West [16] (lag = ⌈h/20⌉ − 1) vì các dự báo chồng lấn nhau."),
  H2("F. Tác động của thị trường Mỹ (RQ4)"),
  body("Phiên Mỹ ngày *t* − 1 đóng cửa lúc 3–4 giờ sáng giờ Việt Nam, trước khi HOSE mở cửa ngày *t*, nên dùng lợi suất Mỹ phiên trước để dự báo FPT không nhìn trước tương lai. Mỗi phiên FPT được ghép với phiên Mỹ gần nhất trước đó (3.409 cặp). Nhóm tính tương quan Pearson và Spearman (khoảng tin cậy bằng bootstrap khối), ước lượng hồi quy *r_{t}*^{FPT} = *a* + *b*·*r_{t−1}*^{X} + *e_{t}* với sai số chuẩn HAC [16], dùng tương quan với phiên Mỹ cùng ngày làm đối chứng, và đánh giá ngoài mẫu bằng R²_{OS} của Campbell và Thompson [17]."),
];

// ---------- III. Kết quả ----------
const secIII = [
  H1("III. Kết quả"),
  H2("A. RQ1: lợi suất không chuẩn, đuôi bị biên độ cắt"),
  body(`Cả bốn kiểm định đều bác bỏ giả thuyết chuẩn (Bảng ${T.rq1}). Lợi suất ngày có trung bình 0,073%, độ lệch chuẩn 1,66% (26,2%/năm), độ lệch ≈ 0 và độ nhọn vượt chuẩn 3,16 (Hình ${F.dist}). Biến động |*z*| > 4 xảy ra nhiều gấp khoảng 82 lần so với phân phối chuẩn, nhưng **không có phiên nào |z| > 5** vì biên ±7% chỉ tương ứng khoảng 4,4σ; có 24 phiên chạm trần hoặc sàn (0,69%). Student-*t* (ν ≈ 3,05) khớp phần thân tốt hơn (AIC −19171 so với −18608) nhưng lại dự đoán 0,71% số phiên vượt biên, điều không thể xảy ra. Biên càng hẹp thì đuôi càng bị cắt mạnh: giai đoạn 2006–2012 (biên ±5%) có độ nhọn vượt chuẩn âm (−0,23) dù độ lệch chuẩn năm cao hơn (39% so với 26%). Log giá không dừng, lợi suất dừng; *r_{t}* không tự tương quan, trong khi *r_{t}*^{2} tự tương quan rất mạnh: hướng giá khó đoán nhưng biến động dồn thành cụm (Hình ${F.price}). Độ lệch chuẩn theo năm dao động từ 1,07% (2016) đến 2,11% (2022), nên tham số không cố định theo thời gian.`),
  ...table("rq1", "Kiểm định phân phối và tính dừng (2013–2026)",
    ["Kiểm định", "H_{0}", "Thống kê", "p-value", "Kết luận"],
    [["Jarque–Bera", "chuẩn", "1446,4", "< 10^{−30}", "bác bỏ"],
     ["D'Agostino K²", "chuẩn", "262,3", "1,1·10^{−57}", "bác bỏ"],
     ["Shapiro–Wilk", "chuẩn", "0,950", "8,6·10^{−33}", "bác bỏ"],
     ["Anderson–Darling", "chuẩn", "42,6", "≤ 0,01", "bác bỏ"],
     ["ADF, log giá", "có nghiệm đơn vị", "", "0,432", "không dừng"],
     ["ADF, lợi suất", "có nghiệm đơn vị", "", "< 0,001", "dừng"],
     ["Ljung–Box r, lag 20", "không tự tương quan", "26,1", "0,164", "không bác bỏ"],
     ["Ljung–Box r², lag 20", "không tự tương quan", "663,9", "< 10^{−100}", "bác bỏ"]],
    [1250, 1250, 800, 900, 800]),
  ...figure("dist", "01_distribution.png", "Phân phối lợi suất log so với phân phối chuẩn và Student-t (trái), histogram trên trục tung log để thấy đuôi (giữa) và QQ-plot (phải); vạch đỏ là biên ±7%."),
  ...figure("price", "01_price_returns.png", "Giá đóng cửa đã điều chỉnh của FPT (thang log, trên) và lợi suất log theo phiên (dưới); đường nét đứt là biên ±7%."),
  H2("B. RQ2: không có trí nhớ ở hướng giá, có trí nhớ ở biến động"),
  body(`Bảng ${T.hurst} tóm tắt kết quả. Với *r_{t}*, ba bộ ước lượng cho Ĥ = 0,51–0,57, nhưng khi so với phân phối dưới H_{0} (vốn không nằm đúng ở 0,5; ví dụ R/S có trung bình null 0,547), không bộ nào có ý nghĩa ở ngưỡng Bonferroni 0,05/6 ≈ 0,0083, và kiểm định Lo cũng không bác bỏ (*V_{n}* = 1,34 ∈ [0,809; 1,862]). Ngược lại, với |*r_{t}*|, Ĥ ≈ 0,71–0,79, p < 0,001 ở cả ba bộ, khoảng tin cậy không chứa 0,5 và kiểm định Lo bác bỏ (*V_{n}* = 2,38). H trượt (Hình ${F.hurst}) của *r_{t}* nằm trong [0,40; 0,54] và luôn ở trong dải 95% dưới H_{0}, còn của |*r_{t}*| nằm trong [0,67; 0,91] và luôn ở ngoài dải. Kết luận không đổi khi chuẩn hoá lợi suất theo biến động EWMA trước khi ước lượng. Kiểm chứng trên 300 chuỗi mô phỏng cho thấy sai số chuẩn hồi quy của DFA (0,008) nhỏ hơn độ phân tán thật (0,036) khoảng 4,5 lần, nên cách báo cáo \"Ĥ ± sai số hồi quy\" là quá lạc quan.`),
  ...table("hurst", "Chỉ số Hurst của FPT (n = 3.471, B = 1000)",
    ["Chuỗi, bộ", "Ĥ", "TB null", "p hoán vị", "KTC 95% (bootstrap)"],
    [["r, R/S", "0,567", "0,547", "0,420", "[0,491; 0,587]"],
     ["r, DFA", "0,512", "0,496", "0,654", "[0,451; 0,585]"],
     ["r, Wavelet", "0,548", "0,463", "0,050", "[0,505; 0,672]"],
     ["|r|, R/S", "0,794", "0,543", "< 0,001", "[0,751; 0,872]"],
     ["|r|, DFA", "0,783", "0,495", "< 0,001", "[0,702; 0,871]"],
     ["|r|, Wavelet", "0,706", "0,466", "< 0,001", "[0,654; 0,829]"]],
    [1200, 700, 800, 950, 1350]),
  ...figure("hurst", "02_rolling_hurst.png", "Chỉ số Hurst trượt (DFA, cửa sổ 1024 phiên) của r (trên) và |r| (dưới); dải xám là khoảng 95% dưới H_{0} (chuỗi xáo trộn)."),
  H2("C. Dự báo phân phối giá 120 phiên"),
  body(`Từ giá *X_{0}* = 45.600 đ (03/12/2026), với cửa sổ 750 phiên và Ĥ_{DFA} = 0,512, bốn mô hình cho kết quả gần như trùng nhau (Bảng ${T.forecast}, Hình ${F.fan}): trung vị khoảng 44.000 đ, khoảng dự báo 90% khoảng 30.400–62.700 đ, xác suất giá thấp hơn hiện tại 56–58%, xác suất vượt đỉnh lịch sử 115.415 đ (23/01/2025) gần bằng 0. Lý do là lợi suất 120 phiên là tổng của 120 lợi suất ngày nên gần chuẩn theo định lý giới hạn trung tâm, và *H* ≈ 0,5 nên gfBm gần như trùng GBM. Nguồn bất định lớn nhất là trung bình μ: μ = −0,00032/phiên với khoảng tin cậy 95% [−0,00165; 0,00100] chứa 0, và chỉ riêng khoảng này đã kéo trung vị trong khoảng 37.400–51.400 đ; đổi cửa sổ sang 1 năm hay toàn mẫu cho trung vị khoảng 34.000 đ hay 49.800 đ. Khoảng 1,9% quỹ đạo GBM và gfBm có ít nhất một phiên vượt biên độ, điều mà bootstrap không bao giờ gặp.`),
  body(`**Kiểm chứng mô phỏng.** Với GBM và gfBm, ln(*X_{T}*/*X_{0}*) có phân phối chuẩn, nên có thể so phân vị mô phỏng với phân vị lý thuyết: ở các phân vị 5%–95%, sai lệch dưới 0,7% với GBM và dưới 0,4% với gfBm. Xác suất *P*(*X_{T}* < *X_{0}*) của GBM ước lượng từ 10.000 quỹ đạo là 0,5771 ± 0,0097 (95%), khớp giá trị lý thuyết 0,5764 (Hình ${F.mcconv}). Như vậy sai số Monte Carlo (khoảng ±1 điểm phần trăm) nhỏ hơn nhiều so với độ bất định do μ. Hai mô hình bootstrap không có công thức đóng, đây chính là lý do cần mô phỏng Monte Carlo.`),
  body(`Bảng ${T.var} so sánh rủi ro. Ở chân trời một phiên, GBM cho VaR và ES 99% thấp hơn bootstrap và số liệu lịch sử, tức **đánh giá thấp rủi ro cực đoan ngắn hạn**, khớp với đuôi dày ở RQ1. Ở chân trời 120 phiên, bootstrap khối cho rủi ro cao nhất (VaR 95% là 33,3%) vì giữ lại các cụm biến động mà RQ2 phát hiện; VaR lịch sử ở chân trời này không đáng tin vì 3 năm chỉ chứa khoảng 6 giai đoạn 120 phiên không chồng lấn.`),
  ...table("forecast", "Dự báo giá FPT sau 120 phiên (N = 10.000, W = 750)",
    ["Mô hình", "Trung vị (đ)", "Khoảng 90% (đ)", "P(X_{T} < X_{0})", "P(X_{T} > 55k)"],
    [["GBM", "43.855", "31.633–61.155", "57,7%", "13,0%"],
     ["gfBm", "43.787", "30.826–62.673", "57,3%", "14,8%"],
     ["Bootstrap iid", "43.909", "31.438–61.221", "57,8%", "12,8%"],
     ["Bootstrap khối", "44.208", "30.393–61.624", "55,8%", "14,3%"]],
    [1150, 900, 1250, 900, 800]),
  ...table("var", "VaR và ES (% lỗ so với giá hiện tại), W = 750",
    ["Mô hình", "VaR 99% 1 phiên", "ES 99% 1 phiên", "VaR 95% 120 phiên", "ES 95% 120 phiên"],
    [["GBM", "4,2", "4,8", "30,6", "36,1"],
     ["gfBm", "4,2", "4,8", "32,4", "37,8"],
     ["Bootstrap iid", "4,7", "5,7", "31,1", "36,4"],
     ["Bootstrap khối", "4,8", "6,2", "33,3", "39,2"],
     ["Lịch sử (3 năm)", "4,7", "5,9", "27,5", "32,5"]],
    [1250, 900, 900, 1000, 950]),
  ...figure("mcconv", "03_mc_convergence.png", "Hội tụ của ước lượng Monte Carlo cho P(X_{T} < X_{0}) theo số quỹ đạo N (GBM), kèm dải ±1,96 SE; đường nét đứt là giá trị lý thuyết."),
  ...figure("fan", "03_fan_charts.png", "Biểu đồ quạt dự báo 120 phiên của bốn mô hình: dải 50% và 90%, đường trung vị và 5 quỹ đạo mẫu."),
  H2("D. RQ3: backtest"),
  body(`Bảng ${T.backtest} trình bày kết quả với cửa sổ 750 phiên. Không mô hình nào thắng GBM có ý nghĩa: bootstrap iid có CRPS nhỏ nhất ở 5/6 tổ hợp chân trời × cửa sổ nhưng chênh lệch rất nhỏ (Diebold–Mariano p = 0,17–0,79). **gfBm không bao giờ tốt hơn GBM và tệ hơn có ý nghĩa** ở *h* = 60 (p = 0,031) và *h* = 120 (p = 0,049); với *W* = 250 chênh lệch càng rõ (p = 0,002 và 0,0001). Nguyên nhân là *H* ước lượng trước mỗi gốc chỉ dao động quanh 0,5 (0,45–0,55), nên thêm *H* chỉ đưa nhiễu vào độ rộng dự báo, khớp với RQ2. Cửa sổ 750 phiên cho CRPS thấp hơn 250 phiên ở mọi chân trời (với GBM: 4,28 so với 4,37; 7,77 so với 8,08; 12,31 so với 13,68), dù chưa có ý nghĩa thống kê (p = 0,30–0,48). Ở *h* = 20 và 60, độ phủ gần mức danh nghĩa; ở *h* = 120, mọi mô hình cho khoảng dự báo **quá hẹp** (độ phủ 90% chỉ 76–79%, Kupiec p < 0,01, độ lệch chuẩn PIT ≈ 0,33 > 0,289; Hình ${F.pit}), vì các mô hình coi μ, σ ước lượng được là chắc chắn trong khi thị trường có những cú giảm 25–30% trong 60 phiên (04/2018, 01/2025, 2026).`),
  ...table("backtest", "Backtest, W = 750 phiên (136 gốc): độ phủ 90% và CRPS×100",
    ["Mô hình", "Phủ 90% h=20", "h=60", "h=120", "CRPS h=20", "h=60", "h=120"],
    [["GBM", "86,0%", "86,6%", "78,6%", "4,28", "7,77", "12,31"],
     ["gfBm", "83,8%", "83,6%", "76,3%", "4,29", "7,84", "12,49"],
     ["Bootstrap iid", "86,0%", "87,3%", "77,9%", "4,26", "7,77", "12,29"],
     ["Bootstrap khối", "85,3%", "83,6%", "77,1%", "4,30", "7,80", "12,43"]],
    [1100, 700, 600, 600, 700, 600, 700]),
  ...figure("pit", "04_pit.png", "Histogram PIT của bốn mô hình (cột) ở ba chân trời (hàng), cửa sổ 750 phiên; đường nét đứt là phân phối đều. Ở h = 120, dạng chữ U cho thấy khoảng dự báo quá hẹp."),
  H2("E. RQ4: Nasdaq-100 phiên trước báo trước FPT"),
  body(`Tương quan Pearson giữa lợi suất Nasdaq-100 phiên trước và FPT phiên sau là 0,159 (khoảng tin cậy 95% bootstrap khối [0,115; 0,200]), Spearman 0,132. Hồi quy HAC cho *b* = 0,20 (SE 0,028, *t* = 7,0): khi Nasdaq tăng 1% trong đêm, FPT phiên sau trung bình tăng khoảng 0,2% (Bảng ${T.reg}). Khi đưa cả ba biến vào cùng một hồi quy, chỉ Nasdaq còn ý nghĩa (p = 0,009), còn S&P 500 (p = 0,65) và USD/JPY (p = 0,71) thì không: thông tin chủ yếu đến từ nhóm cổ phiếu công nghệ Mỹ. Phiên Mỹ cùng ngày, diễn ra sau khi HOSE đóng cửa, có tương quan yếu hơn nhiều (0,05; Spearman không có ý nghĩa), ủng hộ cách giải thích thông tin truyền từ Mỹ sang Việt Nam. Quan hệ gần như không có trong 2013–2014 nhưng ổn định trong giai đoạn 2021–2026 (tương quan theo năm 0,16–0,23); 69% số cửa sổ 250 phiên có tương quan dương có ý nghĩa (Hình ${F.rollcorr}). Sau những đêm Nasdaq giảm mạnh nhất (nhóm 20% thấp nhất, trung bình −1,7%), FPT giảm trung bình 0,31% và chỉ tăng ở 39% số phiên; sau những đêm tăng mạnh nhất, FPT tăng 0,44% và tăng ở 57% số phiên (Hình ${F.quint}). Đánh giá ngoài mẫu trên 2.727 phiên (2016–2026) cho R²_{OS} = 2,9% (Diebold–Mariano p = 0,0002), nhưng tỷ lệ đoán đúng chiều chỉ tăng từ 48,5% lên 51,4%.`),
  ...table("reg", "Hồi quy HAC: lợi suất FPT phiên t theo lợi suất phiên t − 1",
    ["Biến (t − 1)", "b", "SE (HAC)", "t", "p-value", "R²"],
    [["Nasdaq-100", "0,200", "0,028", "7,05", "< 0,001", "2,5%"],
     ["S&P 500", "0,238", "0,041", "5,80", "< 0,001", "2,3%"],
     ["USD/JPY", "0,061", "0,050", "1,22", "0,224", "0,04%"]],
    [1300, 700, 850, 650, 850, 650]),
  ...figure("rollcorr", "05_rolling_corr.png", "Tương quan trượt 250 phiên giữa lợi suất phiên Mỹ (t − 1) và lợi suất FPT (t); dải xám là vùng không có ý nghĩa (±1,96/√250)."),
  ...figure("quint", "05_quintiles.png", "Lợi suất FPT trung bình phiên sau theo 5 nhóm lợi suất Nasdaq-100 đêm trước, kèm khoảng tin cậy 95%."),
];

// ---------- IV. Thảo luận ----------
const secIV = [
  H1("IV. Thảo luận"),
  body("Bốn kết quả ghép thành một câu chuyện nhất quán. Hướng giá FPT gần như không đoán được từ chính quá khứ của nó: lợi suất không tự tương quan, *H* của *r_{t}* không khác 0,5, và mô hình có thêm trí nhớ dài hạn (gfBm) dự báo tệ hơn GBM trong backtest. Điều này phù hợp với các nghiên cứu trong nước cho thấy thị trường Việt Nam ngày càng hiệu quả hơn sau năm 2011 [10], [11]. Kết quả cũng bổ sung cho Mateus và Hoang [12]: thay vì xét chỉ số thị trường trong giai đoạn tự do hoá 2009–2015, nhóm xét một cổ phiếu cụ thể giai đoạn 2013–2026 và thấy H trượt của lợi suất FPT luôn nằm trong vùng không có ý nghĩa. Ngược lại, độ lớn biến động có trí nhớ dài hạn rất rõ, tức giai đoạn biến động mạnh thường kéo dài, đúng với đặc trưng biến động dồn cụm của chuỗi tài chính. Thông tin có giá trị dự báo lại đến từ **bên ngoài**: thị trường công nghệ Mỹ, phù hợp với việc FPT có doanh thu lớn từ thị trường Mỹ."),
  body("So với cách làm chỉ báo cáo Ĥ kèm sai số chuẩn hồi quy rồi kết luận có trí nhớ (như [7]), kiểm định hoán vị cho thấy kết luận có thể đảo ngược khi so với đúng phân phối null của bộ ước lượng. Về ý nghĩa thực tế, dự báo nên được trình bày dưới dạng khoảng và xác suất: với FPT, xác suất giá sau khoảng 6 tháng thấp hơn hiện tại khoảng 57%, nhưng khoảng 90% trải rộng từ khoảng 30.000 đến 63.000 đ. Một con số dự báo duy nhất, như trung vị 44.000 đ, gần như không có giá trị ra quyết định nếu thiếu khoảng này. Tương tự, tương quan với Nasdaq có ý nghĩa thống kê nhưng chỉ giải thích khoảng 2,5% phương sai, chưa đủ để kiếm lợi nhuận khi tính phí giao dịch. Với nhà quản lý rủi ro, kết quả RQ1 và Bảng V gợi ý nên dùng bootstrap thay cho GBM khi tính VaR ngắn hạn cho cổ phiếu có biên độ giá."),
];

// ---------- V. Kết luận ----------
const secV = [
  H1("V. Kết luận và hạn chế"),
  body("Nhóm đã tự thu thập và đối chiếu dữ liệu FPT, rồi trả lời bốn câu hỏi: (1) lợi suất không chuẩn và bị biên độ ±7% cắt đuôi; (2) không có trí nhớ dài hạn ở hướng giá nhưng có ở độ lớn biến động; (3) mô hình đơn giản (GBM, bootstrap iid với cửa sổ 3 năm) dự báo tốt ngang hoặc hơn mô hình phức tạp, và gfBm làm dự báo tệ đi; (4) Nasdaq-100 phiên trước có giá trị dự báo nhỏ nhưng có ý nghĩa cho FPT phiên sau."),
  body("Đồ án có các hạn chế sau. Thứ nhất, tham số μ, σ được coi là cố định trong mỗi cửa sổ, khiến khoảng dự báo 120 phiên quá hẹp; hướng cải thiện là đưa bất định tham số vào mô phỏng hoặc dùng mô hình σ thay đổi như GARCH. Thứ hai, các dự báo trong backtest chồng lấn nhau nên p-value của kiểm định Kupiec quá lạc quan. Thứ ba, giá Dukascopy là giá CFD (giá chào mua), không phải giá chỉ số chính thức. Cuối cùng, nghiên cứu chỉ xét một cổ phiếu và quan hệ tuyến tính với độ trễ một phiên; mở rộng sang nhiều cổ phiếu và chân trời dài hơn là hướng phát triển tiếp theo."),
];

// ---------- Phân công ----------
const secPC = [
  H1("Bảng phân công công việc"),
  ...table("pc", "Phân công công việc của nhóm 02",
    ["Thành viên (MSSV)", "Công việc", "Mức độ hoàn thành"],
    [["Đào Xuân Minh Trí (24521826), nhóm trưởng", "Đặt bài toán; thu thập và đối chiếu dữ liệu; mã nguồn phân tích; RQ2 (chỉ số Hurst), RQ4 (thị trường Mỹ); biên soạn báo cáo; trình bày phần dữ liệu, RQ2, RQ4", "100%"],
     ["Giảng Thế Anh (24520092)", "Phụ trách RQ1 (phân phối, biên độ) và RQ3 (backtest): kiểm tra kết quả, trình bày trong video thuyết trình", "100%"],
     ["Nguyễn Nhất Anh (24520113)", "Phụ trách mô phỏng Monte Carlo và dự báo; thiết kế slide, kịch bản và video thuyết trình", "100%"]],
    [1500, 2600, 900]),
  body("**Khai báo sử dụng công cụ AI.** Nhóm sử dụng trợ lý AI (Claude) để hỗ trợ viết mã nguồn và soạn bản nháp báo cáo, slide. Nhóm đã chạy lại toàn bộ mã nguồn, đối chiếu mọi con số trong báo cáo với kết quả chạy và chịu trách nhiệm về toàn bộ nội dung tiểu luận. Mã nguồn và dữ liệu: github.com/minhtridaoo/monte-carlo-bitcoin."),
];

// ---------- Tài liệu tham khảo ----------
const refs = [
  "S. H. Chan, *Introduction to Probability for Data Science*. Michigan Publishing, 2021.",
  "Dương Tôn Đảm, *Xác suất thống kê chuyên sâu*. NXB ĐHQG-HCM, 2022.",
  "H. E. Hurst, \"Long-term storage capacity of reservoirs,\" *Trans. Amer. Soc. Civil Eng.*, vol. 116, pp. 770–799, 1951.",
  "A. W. Lo, \"Long-term memory in stock market prices,\" *Econometrica*, vol. 59, no. 5, pp. 1279–1313, 1991.",
  "C.-K. Peng *et al.*, \"Mosaic organization of DNA nucleotides,\" *Phys. Rev. E*, vol. 49, no. 2, pp. 1685–1689, 1994.",
  "P. Abry and D. Veitch, \"Wavelet analysis of long-range-dependent traffic,\" *IEEE Trans. Inf. Theory*, vol. 44, no. 1, pp. 2–15, 1998.",
  "M. Tarnopolski, \"Modeling the price of Bitcoin with geometric fractional Brownian motion: a Monte Carlo approach,\" arXiv:1707.03746, 2017.",
  "T. Gneiting and A. E. Raftery, \"Strictly proper scoring rules, prediction, and estimation,\" *J. Amer. Statist. Assoc.*, vol. 102, no. 477, pp. 359–378, 2007.",
  "F. X. Diebold and R. S. Mariano, \"Comparing predictive accuracy,\" *J. Bus. Econ. Statist.*, vol. 13, no. 3, pp. 253–263, 1995.",
  "K. C. Phan and J. Zhou, \"Market efficiency in emerging stock markets: A case study of the Vietnamese stock market,\" *IOSR J. Bus. Manag.*, vol. 16, pp. 61–73, 2014.",
  "D. Phan Tran Trung and H. Pham Quang, \"Adaptive market hypothesis: Evidence from the Vietnamese stock market,\" *J. Risk Financial Manag.*, vol. 12, no. 2, art. 81, 2019.",
  "C. Mateus and B. T. Hoang, \"Frontier markets, liberalization and informational efficiency: Evidence from Vietnam,\" *Asia-Pac. Financ. Mark.*, vol. 28, no. 4, pp. 499–526, 2021.",
  "R. B. Davies and D. S. Harte, \"Tests for Hurst effect,\" *Biometrika*, vol. 74, no. 1, pp. 95–101, 1987.",
  "D. N. Politis and J. P. Romano, \"The stationary bootstrap,\" *J. Amer. Statist. Assoc.*, vol. 89, no. 428, pp. 1303–1313, 1994.",
  "P. H. Kupiec, \"Techniques for verifying the accuracy of risk measurement models,\" *J. Derivatives*, vol. 3, no. 2, pp. 73–84, 1995.",
  "W. K. Newey and K. D. West, \"A simple, positive semi-definite, heteroskedasticity and autocorrelation consistent covariance matrix,\" *Econometrica*, vol. 55, no. 3, pp. 703–708, 1987.",
  "J. Y. Campbell and S. B. Thompson, \"Predicting excess stock returns out of sample: Can anything beat the historical average?\" *Rev. Financ. Stud.*, vol. 21, no. 4, pp. 1509–1531, 2008.",
];
const secRef = [
  H1("Tài liệu tham khảo"),
  ...refs.map((r, i) => new Paragraph({
    children: [new TextRun({ text: `[${i + 1}]\t`, font: FONT, size: 16 }), ...runs(r, { size: 16 })],
    tabStops: [{ type: TabStopType.LEFT, position: 360 }],
    indent: { left: 360, hanging: 360 }, alignment: AlignmentType.JUSTIFIED, spacing: { after: 20 },
  })),
];

// ---------- Kiểm tra đủ hình, bảng ----------
if (seenFig.length !== FIG_ORDER.length) throw new Error(`Thiếu hình: ${FIG_ORDER.filter((k) => !seenFig.includes(k))}`);
if (seenTab.length !== TAB_ORDER.length) throw new Error(`Thiếu bảng: ${TAB_ORDER.filter((k) => !seenTab.includes(k))}`);

// ---------- Tài liệu ----------
const margin = { top: 1077, bottom: 2438, left: MARGIN_LR, right: MARGIN_LR };
const doc = new Document({
  creator: "Nhóm 02 – DS101",
  title: "Nhóm 02 – Cổ phiếu FPT: Hurst, Monte Carlo và thị trường Mỹ",
  styles: { default: { document: { run: { font: FONT, size: 20 } } } },
  sections: [
    { properties: { page: { margin } }, children: titleBlock },
    { properties: { type: SectionType.CONTINUOUS, page: { margin }, column: { count: 2, space: COL_GAP } },
      children: [...abstract, ...secI, ...secII, ...secIII, ...secIV, ...secV, ...secPC, ...secRef] },
  ],
});
Packer.toBuffer(doc).then((buf) => { fs.writeFileSync(OUT, buf); console.log("wrote", OUT, `| ${seenFig.length} hình, ${seenTab.length} bảng, ${eqNo} công thức`); });
