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
    children: [aLine(n, 22), aLine("Trường Đại học Công nghệ Thông tin", 20, true), aLine("ĐHQG-HCM, TP. Hồ Chí Minh", 20, true),
      aLine(`MSSV: ${ms}`, 20)],
  })) })],
});
const TITLE = "Trí nhớ dài hạn và dự báo phân phối giá cổ phiếu FPT: Tiếp cận bằng chỉ số Hurst, mô phỏng Monte Carlo và liên kết với thị trường Mỹ";
const titleBlock = [
  new Paragraph({ children: [new TextRun({ text: TITLE, font: FONT, size: 44 })], alignment: AlignmentType.CENTER, spacing: { after: 200 } }),
  authorTable,
  new Paragraph({ children: [new TextRun({ text: "Tiểu luận môn Thống kê và Xác suất chuyên sâu (DS101) – Nhóm 02", font: FONT, size: 18, italics: true })],
    alignment: AlignmentType.CENTER, spacing: { before: 160, after: 0 } }),
  new Paragraph({ children: [new TextRun({ text: "Thực hiện theo Hướng 3: tự đặt bài toán, tự thu thập dữ liệu và giải quyết bài toán", font: FONT, size: 18, italics: true })],
    alignment: AlignmentType.CENTER, spacing: { after: 200 } }),
];

// ---------- Tóm tắt ----------
const abstract = [
  new Paragraph({
    children: [new TextRun({ text: "Tóm tắt", font: FONT, size: 18, bold: true, italics: true }),
      ...runs("—Nghiên cứu này đánh giá khả năng dự báo giá cổ phiếu FPT trên HOSE dưới góc độ xác suất, với trọng tâm là câu hỏi chuỗi giá có trí nhớ dài hạn hay không. Dữ liệu gồm 3.471 phiên giao dịch giai đoạn 2013–2026 do nhóm tự thu thập từ API Vietcap và đối chiếu với VNDirect, cùng chỉ số Nasdaq-100, S&P 500 và tỷ giá USD/JPY từ Dukascopy. Chúng tôi kiểm định phân phối của lợi suất, ước lượng chỉ số Hurst bằng ba phương pháp kết hợp kiểm định hoán vị, dự báo phân phối giá 120 phiên bằng bốn mô hình Monte Carlo (GBM, chuyển động Brown phân đoạn hình học gfBm, bootstrap iid và bootstrap khối), đánh giá các mô hình bằng backtest trên 136 gốc dự báo, và kiểm định ảnh hưởng của thị trường Mỹ. Kết quả cho thấy lợi suất FPT không tuân theo phân phối chuẩn và bị biên độ ±7% chặn đuôi; hướng biến động giá không có trí nhớ dài hạn (p hoán vị từ 0,05 đến 0,65), trong khi độ lớn biến động có trí nhớ dài hạn rõ rệt (Ĥ ≈ 0,71–0,79; p < 0,001); các mô hình đơn giản (GBM, bootstrap iid) dự báo tốt tương đương hoặc hơn gfBm; và lợi suất Nasdaq-100 phiên trước có giá trị dự báo nhỏ nhưng có ý nghĩa thống kê đối với FPT phiên kế tiếp (R²_{OS} = 2,9%).", { size: 18, bold: true })],
    alignment: AlignmentType.JUSTIFIED, spacing: { after: 60 },
  }),
  new Paragraph({
    children: [new TextRun({ text: "Từ khoá", font: FONT, size: 18, bold: true, italics: true }),
      new TextRun({ text: "—chỉ số Hurst, kiểm định hoán vị, mô phỏng Monte Carlo, chuyển động Brown phân đoạn, dự báo phân phối, CRPS, backtest.", font: FONT, size: 18, bold: true })],
    alignment: AlignmentType.JUSTIFIED, spacing: { after: 120 },
  }),
];

// ---------- I. Giới thiệu ----------
const secI = [
  H1("I. Giới thiệu"),
  H2("A. Bối cảnh và động cơ nghiên cứu"),
  body("Dự báo giá cổ phiếu là một bài toán khó vì giá chịu tác động đồng thời của nhiều yếu tố ngẫu nhiên. Theo giả thuyết thị trường hiệu quả dạng yếu, giá cổ phiếu tuân theo bước ngẫu nhiên, do đó thông tin trong chuỗi giá quá khứ không giúp dự báo hướng biến động tương lai. Từ góc nhìn xác suất, một dự báo hữu ích không chỉ là một con số mà là phân phối của giá tương lai; từ phân phối này có thể suy ra khoảng dự báo, xác suất vượt ngưỡng và các thước đo rủi ro như VaR và ES. Cách tiếp cận này vận dụng trực tiếp các nội dung của môn học, gồm quá trình ngẫu nhiên và tính dừng, mô phỏng Monte Carlo, kiểm định phi tham số và thống kê suy diễn [1], [2]."),
  H2("B. Tình hình nghiên cứu"),
  body("Trên thế giới, chỉ số Hurst *H* được Hurst [3] đề xuất nhằm đo lường trí nhớ dài hạn của chuỗi thời gian: *H* = 0,5 tương ứng với bước ngẫu nhiên, còn *H* > 0,5 phản ánh tính bền vững của xu hướng. Lo [4] chỉ ra rằng thống kê R/S cổ điển có thể nhầm lẫn tự tương quan ngắn hạn với trí nhớ dài hạn và đề xuất phiên bản hiệu chỉnh; bên cạnh đó, phân tích dao động khử xu thế (DFA) [5] và phương pháp wavelet [6] là hai bộ ước lượng phổ biến khác. Tarnopolski [7] sử dụng chuyển động Brown phân đoạn hình học (gfBm) với *H* ước lượng từ dữ liệu để mô phỏng giá Bitcoin, song chỉ báo cáo ước lượng điểm của *H* mà không tiến hành kiểm định. Về đánh giá dự báo phân phối, Gneiting và Raftery [8] đề xuất các quy tắc chấm điểm thích hợp như CRPS, còn Diebold và Mariano [9] xây dựng kiểm định so sánh độ chính xác giữa hai mô hình dự báo."),
  body("Tại Việt Nam, Phan và Zhou [10] kiểm định giả thuyết bước ngẫu nhiên trên thị trường chứng khoán giai đoạn 2000–2013 và bác bỏ tính hiệu quả dạng yếu cho phần lớn giai đoạn, ngoại trừ VN-Index sau năm 2009. Phan Tran Trung và Pham Quang [11] áp dụng các kiểm định tự tương quan trên cửa sổ trượt cho VN-Index và HNX-Index (2005–2019), cho thấy mức độ hiệu quả biến đổi theo thời gian, thấp nhất trong giai đoạn 2006–2008 và được cải thiện sau năm 2011, phù hợp với giả thuyết thị trường thích nghi. Mateus và Hoang [12] sử dụng chỉ số Hurst biến thiên theo thời gian để đánh giá tác động của quá trình tự do hoá thị trường giai đoạn 2009–2015 đối với hiệu quả thông tin. Nhìn chung, các nghiên cứu trong nước chủ yếu tập trung vào chỉ số thị trường và kiểm định tính hiệu quả; việc xây dựng dự báo phân phối cho từng cổ phiếu và đánh giá dự báo đó bằng backtest vẫn còn ít được quan tâm."),
  H2("C. Câu hỏi nghiên cứu và đóng góp"),
  body("Nghiên cứu này lựa chọn FPT, một cổ phiếu công nghệ có vốn hoá lớn trên HOSE với tỷ trọng doanh thu xuất khẩu phần mềm đáng kể từ Mỹ và Nhật Bản, và hướng tới bốn câu hỏi nghiên cứu: (RQ1) lợi suất FPT có tuân theo phân phối chuẩn không, và biên độ dao động giá ±7% ảnh hưởng thế nào đến phân phối; (RQ2) chuỗi giá FPT có trí nhớ dài hạn không; (RQ3) trong các mô hình Monte Carlo được xét, mô hình nào cho dự báo phân phối chính xác nhất khi kiểm chứng trên dữ liệu quá khứ; (RQ4) biến động của thị trường Mỹ trong phiên trước có giá trị dự báo đối với FPT phiên kế tiếp không. Bên cạnh đó, nghiên cứu đưa ra dự báo phân phối giá FPT cho 120 phiên tới. Đóng góp chính gồm: (i) một bộ dữ liệu tự thu thập và được đối chiếu giữa hai nguồn độc lập; (ii) các kết luận đều được hỗ trợ bởi p-value hoặc khoảng tin cậy thay vì chỉ dựa trên ước lượng điểm; và (iii) quy trình đánh giá mô hình bằng backtest có kiểm định thống kê thay vì so sánh một giá trị dự báo đơn lẻ với giá thực tế."),
];

// ---------- II. Dữ liệu và phương pháp ----------
const secII = [
  H1("II. Dữ liệu và phương pháp nghiên cứu"),
  body(`Quy trình nghiên cứu được tóm tắt trong Hình ${F.pipeline}. Dữ liệu sau khi thu thập được tiền xử lý một lần và dùng chung cho cả bốn câu hỏi nghiên cứu; toàn bộ các bước được lập trình bằng Python và có thể tái lập từ đầu.`),
  ...figure("pipeline", "00_pipeline.png", "Quy trình nghiên cứu: thu thập và tiền xử lý dữ liệu, bốn câu hỏi nghiên cứu cùng phương pháp tương ứng, và kết quả đầu ra.", 300),
  H2("A. Thu thập và tiền xử lý dữ liệu"),
  body("Do thư viện dukascopy-node không cung cấp dữ liệu cổ phiếu Việt Nam, chúng tôi xây dựng chương trình Python truy xuất API công khai của Vietcap để thu thập giá ngày đã điều chỉnh cổ tức của FPT từ ngày niêm yết (13/12/2006) đến 03/12/2026, gồm 4.977 phiên. Dữ liệu được đối chiếu với API của VNDirect: trên 3.470 phiên trùng nhau, chênh lệch giá đóng cửa lớn nhất là 0,44%. Bộ dữ liệu không có giá trị khuyết hay ngày trùng lặp; khoảng nghỉ dài nhất là 11 ngày lịch, trùng với kỳ nghỉ Tết. Ba quan sát có giá mở cửa, cao nhất và thấp nhất không nhất quán với giá đóng cửa đều thuộc giai đoạn trước năm 2013 và không ảnh hưởng đến phân tích, vì nghiên cứu chỉ sử dụng giá đóng cửa. Các biến ngoại sinh (Nasdaq-100, S&P 500 và USD/JPY, giai đoạn 2013–2026) được thu thập từ Dukascopy thông qua thư viện dukascopy-node."),
  body("Lợi suất log được xác định theo (1) và có tính chất cộng dồn theo thời gian: lợi suất của nhiều phiên bằng tổng lợi suất của từng phiên. Mẫu chính bắt đầu từ ngày 02/01/2013 (3.471 lợi suất) do từ thời điểm này biên độ dao động giá trên HOSE được giữ cố định ở mức ±7% (trước đó là ±5%); theo đó, lợi suất ngày bị chặn trong khoảng [ln 0,93; ln 1,07] ≈ [−0,0725; 0,0677]. Mọi đơn vị thời gian trong nghiên cứu được tính theo phiên giao dịch (khoảng 250 phiên mỗi năm)."),
  eq("r_{t} = ln(P_{t} / P_{t−1})"),
  H2("B. Kiểm định phân phối và tính dừng (RQ1)"),
  body("Giả thuyết phân phối chuẩn được kiểm định bằng bốn phép kiểm định Jarque–Bera, D'Agostino K², Shapiro–Wilk và Anderson–Darling, kết hợp so sánh tiêu chí AIC giữa phân phối chuẩn và phân phối Student-*t*. Tính dừng được kiểm định bằng ADF (H_{0}: chuỗi có nghiệm đơn vị) và KPSS (H_{0}: chuỗi dừng); do hai kiểm định có giả thuyết không đối lập nhau, việc sử dụng đồng thời cho phép kiểm tra chéo kết luận. Tự tương quan của *r_{t}* và *r_{t}*^{2} được kiểm định bằng thống kê Ljung–Box."),
  H2("C. Ước lượng chỉ số Hurst và kiểm định hoán vị (RQ2)"),
  body("Chỉ số *H* được ước lượng bằng ba phương pháp R/S, DFA và wavelet Haar; mỗi phương pháp xác định *H* từ hệ số góc trên đồ thị log-log giữa độ dao động và thang thời gian. Chẳng hạn, với DFA, chuỗi tích luỹ *Y*(*k*) = Σ_{i≤k}(*r_{i}* − r̄) được chia thành các đoạn độ dài *s*, xu thế tuyến tính trong từng đoạn được loại bỏ, sau đó tính căn bậc hai trung bình bình phương phần dư *F*(*s*); khi đó *F*(*s*) ∝ *s*^{H}. Vì sai số chuẩn của hồi quy log-log đánh giá thấp độ bất định thực tế (các điểm trên đồ thị không độc lập), chúng tôi suy luận dựa trên mô phỏng. Kiểm định hoán vị (surrogate test) xáo trộn chuỗi *B* = 1000 lần nhằm phá vỡ mọi phụ thuộc theo thời gian nhưng vẫn giữ nguyên phân phối biên; p-value hai phía được tính theo (2), trong đó Ĥ^{∗}_{b} là ước lượng trên chuỗi xáo trộn thứ *b*. Ngoài ra, khoảng tin cậy được xây dựng bằng bootstrap tham số (mô phỏng nhiễu Gauss phân đoạn bằng thuật toán Davies–Harte [13]), kết hợp với kiểm định R/S hiệu chỉnh của Lo [4] và chỉ số Hurst trượt trên cửa sổ 1024 phiên. Chuỗi |*r_{t}*| được sử dụng làm đại diện cho độ lớn biến động."),
  eq("p = [1 + #{|Ĥ^{∗}_{b} − H̄^{∗}| ≥ |Ĥ − H̄^{∗}|}] / (B + 1)"),
  H2("D. Các mô hình mô phỏng Monte Carlo"),
  body(`Bốn mô hình trong Bảng ${T.models} đều ước lượng tham số trên cùng một cửa sổ gồm *W* phiên gần nhất. GBM và gfBm được biểu diễn lần lượt theo (3) và (4), với μ, σ là trung bình và độ lệch chuẩn của lợi suất log, *W_{t}* là chuyển động Brown (quá trình Wiener) và *B_{t}*^{H} là chuyển động Brown phân đoạn có hàm hiệp phương sai (5); khi *H* = 0,5, (5) trở về cov(*W_{s}*, *W_{t}*) = min(*s*, *t*). Hai mô hình có cùng μ và σ, chỉ khác nhau ở *H*: phương sai của ln(*X_{T}*/*X_{0}*) bằng σ^{2}*T* đối với GBM và σ^{2}*T*^{2H} đối với gfBm, do đó *H* > 0,5 làm phân phối dự báo mở rộng nhanh hơn theo thời gian. Hai mô hình bootstrap không đặt giả định về dạng phân phối và mặc nhiên tuân thủ biên độ giá; trong đó, bootstrap dừng của Politis và Romano [14] lấy mẫu các khối liên tiếp có độ dài trung bình 20 phiên nhằm bảo toàn hiện tượng cụm biến động (volatility clustering). Mỗi lần dự báo sử dụng *N* = 10.000 quỹ đạo, nên sai số chuẩn của một xác suất ước lượng không vượt quá 0,5/√N = 0,005.`),
  eq("GBM:   ln X_{t} = ln X_{0} + μt + σW_{t}"),
  eq("gfBm:   ln X_{t} = ln X_{0} + μt + σB_{t}^{H}"),
  eq("cov(B_{s}^{H}, B_{t}^{H}) = ½(s^{2H} + t^{2H} − |t − s|^{2H})"),
  ...table("models", "Bốn mô hình sinh kịch bản giá",
    ["Mô hình", "Cách sinh lợi suất log mỗi phiên", "Giả định chính"],
    [["GBM", "μ + σZ_{t}, Z_{t} ~ N(0,1) độc lập", "phân phối chuẩn, không có trí nhớ"],
     ["gfBm", "μ + σ·(nhiễu Gauss phân đoạn, chỉ số H)", "phân phối chuẩn, có trí nhớ"],
     ["Bootstrap iid", "lấy mẫu có hoàn lại từng lợi suất lịch sử", "phi tham số, độc lập"],
     ["Bootstrap khối", "lấy mẫu các khối liên tiếp (trung bình 20 phiên)", "phi tham số, bảo toàn cụm biến động"]],
    [1150, 2250, 1600]),
  H2("E. Thiết kế backtest và thước đo đánh giá (RQ3)"),
  body("Các gốc dự báo được chọn cách nhau 20 phiên, từ tháng 01/2016 đến tháng 11/2026 (136 gốc). Tại mỗi gốc, mô hình chỉ sử dụng dữ liệu trước thời điểm đó, với cửa sổ ước lượng *W* = 250 hoặc 750 phiên, để dự báo lợi suất tích luỹ ở các chân trời *h* = 20, 60 và 120 phiên; chỉ số *H* cho gfBm được ước lượng bằng DFA trên toàn bộ dữ liệu trước gốc. Chất lượng dự báo được đánh giá bằng: độ phủ của khoảng dự báo 50% và 90% kèm kiểm định tỷ lệ nhị thức Kupiec [15]; CRPS theo (6), trong đó *X*, *X'* là hai mẫu mô phỏng độc lập và *y* là giá trị thực tế [8]; giá trị PIT = *F̂*(*y*), có phân phối đều trên [0, 1] nếu dự báo được hiệu chỉnh tốt; và kiểm định Diebold–Mariano [9] trên chênh lệch CRPS giữa các mô hình."),
  eq("CRPS(F, y) = E|X − y| − ½E|X − X'|"),
  body("CRPS đánh giá toàn bộ phân phối dự báo: số hạng thứ nhất đo mức độ sai lệch so với giá trị thực tế, số hạng thứ hai phản ánh độ phân tán của dự báo; khi dự báo suy biến thành một điểm, CRPS trở thành sai số tuyệt đối. Trong kiểm định Kupiec, nếu khoảng dự báo mức *p* chứa giá trị thực tế *k* lần trên *n* gốc thì dưới H_{0}, *k* ~ Bin(*n*, *p*). Với kiểm định Diebold–Mariano, gọi *d_{j}* là chênh lệch CRPS của hai mô hình tại gốc *j*; thống kê DM = d̄/√(V̂/*n*) xấp xỉ phân phối N(0, 1) dưới H_{0} (hai mô hình có CRPS kỳ vọng bằng nhau), trong đó V̂ là phương sai dài hạn Newey–West [16] với độ trễ ⌈h/20⌉ − 1 nhằm xử lý tự tương quan do các dự báo chồng lấn."),
  H2("F. Ảnh hưởng của thị trường Mỹ (RQ4)"),
  body("Phiên giao dịch tại Mỹ ngày *t* − 1 kết thúc vào khoảng 3–4 giờ sáng theo giờ Việt Nam, tức trước khi HOSE mở cửa ngày *t*; vì vậy, việc dùng lợi suất thị trường Mỹ phiên trước để dự báo FPT không sử dụng thông tin tương lai. Mỗi phiên FPT được ghép với phiên Mỹ gần nhất trước đó, thu được 3.409 cặp quan sát. Chúng tôi tính hệ số tương quan Pearson và Spearman (khoảng tin cậy bằng bootstrap khối), ước lượng hồi quy *r_{t}*^{FPT} = *a* + *b*·*r_{t−1}*^{X} + *e_{t}* với sai số chuẩn vững HAC [16], sử dụng tương quan với phiên Mỹ cùng ngày làm phép đối chứng, và đánh giá năng lực dự báo ngoài mẫu bằng R²_{OS} của Campbell và Thompson [17]."),
];

// ---------- III. Kết quả ----------
const secIII = [
  H1("III. Kết quả nghiên cứu"),
  H2("A. RQ1: Phân phối của lợi suất"),
  body(`Cả bốn kiểm định đều bác bỏ giả thuyết phân phối chuẩn (Bảng ${T.rq1}). Lợi suất ngày có trung bình 0,073%, độ lệch chuẩn 1,66% (tương đương 26,2% mỗi năm), hệ số bất đối xứng xấp xỉ 0 và độ nhọn vượt chuẩn 3,16 (Hình ${F.dist}). Các biến động có |*z*| > 4 xuất hiện thường xuyên gấp khoảng 82 lần so với kỳ vọng dưới phân phối chuẩn; tuy nhiên, không có phiên nào đạt |*z*| > 5, do biên độ ±7% chỉ tương ứng khoảng 4,4σ. Có 24 phiên chạm giá trần hoặc giá sàn (0,69%). Phân phối Student-*t* (ν ≈ 3,05) mô tả phần thân tốt hơn phân phối chuẩn (AIC −19171 so với −18608), nhưng lại hàm ý 0,71% số phiên vượt biên độ, điều không thể xảy ra trên thực tế. Ảnh hưởng của biên độ càng rõ khi biên độ càng hẹp: giai đoạn 2006–2012 (biên độ ±5%) có độ nhọn vượt chuẩn âm (−0,23) mặc dù độ biến động năm cao hơn (39% so với 26%). Log giá không dừng trong khi lợi suất dừng; *r_{t}* không có tự tương quan đáng kể, còn *r_{t}*^{2} tự tương quan rất mạnh, cho thấy hướng biến động giá khó dự báo nhưng độ lớn biến động có xu hướng tập trung thành cụm (Hình ${F.price}). Độ lệch chuẩn theo năm dao động từ 1,07% (2016) đến 2,11% (2022), chứng tỏ các tham số không ổn định theo thời gian.`),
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
  ...figure("dist", "01_distribution.png", "Phân phối thực nghiệm của lợi suất log so với phân phối chuẩn và Student-t (trái), cùng biểu đồ với trục tung logarit để quan sát phần đuôi (giữa) và biểu đồ QQ (phải); vạch đỏ biểu thị biên độ ±7%."),
  ...figure("price", "01_price_returns.png", "Giá đóng cửa đã điều chỉnh của FPT theo thang logarit (trên) và lợi suất log theo phiên (dưới); đường nét đứt biểu thị biên độ ±7%."),
  H2("B. RQ2: Trí nhớ dài hạn"),
  body(`Bảng ${T.hurst} tổng hợp kết quả ước lượng. Đối với *r_{t}*, ba phương pháp cho Ĥ trong khoảng 0,51–0,57; tuy nhiên, khi so sánh với phân phối dưới H_{0} (vốn không tập trung đúng tại 0,5, ví dụ trung bình null của R/S là 0,547), không phương pháp nào đạt ý nghĩa thống kê ở ngưỡng Bonferroni 0,05/6 ≈ 0,0083, và kiểm định Lo cũng không bác bỏ H_{0} (*V_{n}* = 1,34 ∈ [0,809; 1,862]). Ngược lại, đối với |*r_{t}*|, Ĥ nằm trong khoảng 0,71–0,79 với p < 0,001 ở cả ba phương pháp, khoảng tin cậy không chứa 0,5 và kiểm định Lo bác bỏ H_{0} (*V_{n}* = 2,38). Chỉ số Hurst trượt (Hình ${F.hurst}) của *r_{t}* dao động trong [0,40; 0,54] và luôn nằm trong dải 95% dưới H_{0}, trong khi của |*r_{t}*| dao động trong [0,67; 0,91] và luôn nằm ngoài dải này. Kết luận không thay đổi khi lợi suất được chuẩn hoá theo độ biến động EWMA trước khi ước lượng. Thí nghiệm mô phỏng trên 300 chuỗi cho thấy sai số chuẩn hồi quy của DFA (0,008) nhỏ hơn khoảng 4,5 lần so với độ phân tán thực tế của ước lượng (0,036); do đó, cách báo cáo \"Ĥ ± sai số hồi quy\" đánh giá thấp đáng kể độ bất định.`),
  ...table("hurst", "Chỉ số Hurst của FPT (n = 3.471, B = 1000)",
    ["Chuỗi, phương pháp", "Ĥ", "TB null", "p hoán vị", "KTC 95% (bootstrap)"],
    [["r, R/S", "0,567", "0,547", "0,420", "[0,491; 0,587]"],
     ["r, DFA", "0,512", "0,496", "0,654", "[0,451; 0,585]"],
     ["r, Wavelet", "0,548", "0,463", "0,050", "[0,505; 0,672]"],
     ["|r|, R/S", "0,794", "0,543", "< 0,001", "[0,751; 0,872]"],
     ["|r|, DFA", "0,783", "0,495", "< 0,001", "[0,702; 0,871]"],
     ["|r|, Wavelet", "0,706", "0,466", "< 0,001", "[0,654; 0,829]"]],
    [1300, 650, 800, 900, 1350]),
  ...figure("hurst", "02_rolling_hurst.png", "Chỉ số Hurst trượt (DFA, cửa sổ 1024 phiên) của r (trên) và |r| (dưới); vùng xám là khoảng 95% dưới H_{0}, xây dựng từ các chuỗi xáo trộn."),
  H2("C. Dự báo phân phối giá 120 phiên"),
  body(`Xuất phát từ mức giá *X_{0}* = 45.600 đ (03/12/2026), với cửa sổ 750 phiên và Ĥ_{DFA} = 0,512, bốn mô hình cho kết quả gần như trùng khớp (Bảng ${T.forecast}, Hình ${F.fan}): trung vị khoảng 44.000 đ, khoảng dự báo 90% xấp xỉ 30.400–62.700 đ, xác suất giá thấp hơn hiện tại từ 56% đến 58%, và xác suất vượt đỉnh lịch sử 115.415 đ (23/01/2025) gần bằng 0. Sự tương đồng này xuất phát từ hai nguyên nhân: lợi suất 120 phiên là tổng của 120 lợi suất ngày nên xấp xỉ chuẩn theo định lý giới hạn trung tâm, và *H* ≈ 0,5 khiến gfBm gần như trùng với GBM. Nguồn bất định lớn nhất là tham số trung bình μ: μ = −0,00032 mỗi phiên với khoảng tin cậy 95% [−0,00165; 0,00100] chứa 0, và riêng khoảng tin cậy này đã làm trung vị dao động trong khoảng 37.400–51.400 đ; khi thay cửa sổ bằng 1 năm hoặc toàn mẫu, trung vị lần lượt là khoảng 34.000 đ và 49.800 đ. Ngoài ra, khoảng 1,9% quỹ đạo của GBM và gfBm có ít nhất một phiên vượt biên độ, trong khi các mô hình bootstrap không gặp vấn đề này.`),
  body(`Để kiểm chứng tính đúng đắn của mô phỏng, chúng tôi đối chiếu với lời giải giải tích: với GBM và gfBm, ln(*X_{T}*/*X_{0}*) có phân phối chuẩn, và các phân vị mô phỏng từ 5% đến 95% sai lệch dưới 0,7% (GBM) và dưới 0,4% (gfBm) so với lý thuyết. Xác suất *P*(*X_{T}* < *X_{0}*) của GBM ước lượng từ 10.000 quỹ đạo là 0,5771 ± 0,0097 (độ tin cậy 95%), phù hợp với giá trị lý thuyết 0,5764 (Hình ${F.mcconv}). Như vậy, sai số Monte Carlo (khoảng ±1 điểm phần trăm) nhỏ hơn nhiều so với độ bất định do μ gây ra. Đối với hai mô hình bootstrap vốn không có lời giải dạng đóng, mô phỏng Monte Carlo là công cụ cần thiết.`),
  body(`Bảng ${T.var} so sánh các thước đo rủi ro. Ở chân trời một phiên, GBM cho VaR và ES 99% thấp hơn bootstrap và số liệu lịch sử, tức đánh giá thấp rủi ro cực đoan ngắn hạn, phù hợp với đặc điểm đuôi dày đã nêu ở RQ1. Ở chân trời 120 phiên, bootstrap khối cho mức rủi ro cao nhất (VaR 95% là 33,3%) do bảo toàn các cụm biến động đã phát hiện ở RQ2; VaR lịch sử ở chân trời này kém tin cậy vì 3 năm dữ liệu chỉ chứa khoảng 6 giai đoạn 120 phiên không chồng lấn.`),
  ...table("forecast", "Dự báo giá FPT sau 120 phiên (N = 10.000, W = 750)",
    ["Mô hình", "Trung vị (đ)", "Khoảng 90% (đ)", "P(X_{T} < X_{0})", "P(X_{T} > 55k)"],
    [["GBM", "43.855", "31.633–61.155", "57,7%", "13,0%"],
     ["gfBm", "43.787", "30.826–62.673", "57,3%", "14,8%"],
     ["Bootstrap iid", "43.909", "31.438–61.221", "57,8%", "12,8%"],
     ["Bootstrap khối", "44.208", "30.393–61.624", "55,8%", "14,3%"]],
    [1150, 900, 1250, 900, 800]),
  ...table("var", "VaR và ES (% tổn thất so với giá hiện tại), W = 750",
    ["Mô hình", "VaR 99% 1 phiên", "ES 99% 1 phiên", "VaR 95% 120 phiên", "ES 95% 120 phiên"],
    [["GBM", "4,2", "4,8", "30,6", "36,1"],
     ["gfBm", "4,2", "4,8", "32,4", "37,8"],
     ["Bootstrap iid", "4,7", "5,7", "31,1", "36,4"],
     ["Bootstrap khối", "4,8", "6,2", "33,3", "39,2"],
     ["Lịch sử (3 năm)", "4,7", "5,9", "27,5", "32,5"]],
    [1250, 900, 900, 1000, 950]),
  ...figure("mcconv", "03_mc_convergence.png", "Sự hội tụ của ước lượng Monte Carlo cho P(X_{T} < X_{0}) theo số quỹ đạo N (mô hình GBM), kèm dải ±1,96 SE; đường nét đứt là giá trị lý thuyết."),
  ...figure("fan", "03_fan_charts.png", "Biểu đồ quạt dự báo 120 phiên của bốn mô hình: dải 50% và 90%, đường trung vị và năm quỹ đạo mẫu."),
  H2("D. RQ3: Kết quả backtest"),
  body(`Bảng ${T.backtest} trình bày kết quả với cửa sổ 750 phiên. Không có mô hình nào vượt trội GBM một cách có ý nghĩa thống kê: bootstrap iid đạt CRPS nhỏ nhất ở 5/6 tổ hợp chân trời và cửa sổ, song mức chênh lệch rất nhỏ (Diebold–Mariano p từ 0,17 đến 0,79). Đáng chú ý, gfBm không lần nào tốt hơn GBM và kém hơn có ý nghĩa ở *h* = 60 (p = 0,031) và *h* = 120 (p = 0,049); với *W* = 250, khác biệt còn rõ hơn (p = 0,002 và 0,0001). Nguyên nhân là chỉ số *H* ước lượng trước mỗi gốc chỉ dao động quanh 0,5 (từ 0,45 đến 0,55), nên việc bổ sung *H* chỉ đưa thêm nhiễu vào độ rộng dự báo; kết quả này nhất quán với RQ2. Cửa sổ 750 phiên cho CRPS thấp hơn cửa sổ 250 phiên ở mọi chân trời (với GBM: 4,28 so với 4,37; 7,77 so với 8,08; 12,31 so với 13,68), dù chênh lệch chưa có ý nghĩa thống kê (p từ 0,30 đến 0,48). Ở *h* = 20 và 60, độ phủ gần với mức danh nghĩa; nhưng ở *h* = 120, tất cả các mô hình đều cho khoảng dự báo quá hẹp (độ phủ 90% chỉ đạt 76–79%, Kupiec p < 0,01, độ lệch chuẩn PIT ≈ 0,33 > 0,289; Hình ${F.pit}). Nguyên nhân là các mô hình coi μ và σ ước lượng được là chắc chắn, trong khi thị trường từng ghi nhận các đợt giảm 25–30% trong vòng 60 phiên (04/2018, 01/2025 và năm 2026).`),
  ...table("backtest", "Backtest, W = 750 phiên (136 gốc): độ phủ 90% và CRPS×100",
    ["Mô hình", "Phủ 90% h=20", "h=60", "h=120", "CRPS h=20", "h=60", "h=120"],
    [["GBM", "86,0%", "86,6%", "78,6%", "4,28", "7,77", "12,31"],
     ["gfBm", "83,8%", "83,6%", "76,3%", "4,29", "7,84", "12,49"],
     ["Bootstrap iid", "86,0%", "87,3%", "77,9%", "4,26", "7,77", "12,29"],
     ["Bootstrap khối", "85,3%", "83,6%", "77,1%", "4,30", "7,80", "12,43"]],
    [1100, 700, 600, 600, 700, 600, 700]),
  ...figure("pit", "04_pit.png", "Histogram PIT của bốn mô hình (theo cột) ở ba chân trời dự báo (theo hàng), cửa sổ 750 phiên; đường nét đứt biểu thị phân phối đều. Dạng chữ U ở h = 120 cho thấy khoảng dự báo quá hẹp."),
  H2("E. RQ4: Ảnh hưởng của thị trường Mỹ"),
  body(`Hệ số tương quan Pearson giữa lợi suất Nasdaq-100 phiên trước và lợi suất FPT phiên sau là 0,159 (khoảng tin cậy 95% theo bootstrap khối: [0,115; 0,200]), hệ số Spearman là 0,132. Hồi quy với sai số chuẩn HAC cho *b* = 0,20 (SE = 0,028; *t* = 7,0), nghĩa là khi Nasdaq-100 tăng 1% trong phiên đêm, lợi suất FPT phiên kế tiếp tăng trung bình khoảng 0,2% (Bảng ${T.reg}). Khi đưa đồng thời ba biến vào mô hình, chỉ Nasdaq-100 còn ý nghĩa thống kê (p = 0,009), trong khi S&P 500 (p = 0,65) và USD/JPY (p = 0,71) thì không; điều này cho thấy thông tin dự báo chủ yếu đến từ nhóm cổ phiếu công nghệ Mỹ. Tương quan với phiên Mỹ cùng ngày, vốn diễn ra sau khi HOSE đóng cửa, yếu hơn đáng kể (0,05; hệ số Spearman không có ý nghĩa), củng cố giả thuyết về sự lan truyền thông tin từ thị trường Mỹ sang Việt Nam. Mối quan hệ gần như không tồn tại trong giai đoạn 2013–2014 nhưng duy trì ổn định trong giai đoạn 2021–2026 (tương quan theo năm từ 0,16 đến 0,23); 69% số cửa sổ 250 phiên có tương quan dương có ý nghĩa (Hình ${F.rollcorr}). Sau các phiên Nasdaq-100 giảm mạnh nhất (nhóm 20% thấp nhất, trung bình −1,7%), FPT giảm trung bình 0,31% và chỉ tăng ở 39% số phiên; ngược lại, sau các phiên tăng mạnh nhất, FPT tăng trung bình 0,44% và tăng ở 57% số phiên (Hình ${F.quint}). Đánh giá ngoài mẫu trên 2.727 phiên (2016–2026) cho R²_{OS} = 2,9% (Diebold–Mariano p = 0,0002), song tỷ lệ dự báo đúng chiều chỉ tăng từ 48,5% lên 51,4%.`),
  ...table("reg", "Hồi quy HAC: lợi suất FPT phiên t theo lợi suất phiên t − 1",
    ["Biến (t − 1)", "b", "SE (HAC)", "t", "p-value", "R²"],
    [["Nasdaq-100", "0,200", "0,028", "7,05", "< 0,001", "2,5%"],
     ["S&P 500", "0,238", "0,041", "5,80", "< 0,001", "2,3%"],
     ["USD/JPY", "0,061", "0,050", "1,22", "0,224", "0,04%"]],
    [1300, 700, 850, 650, 850, 650]),
  ...figure("rollcorr", "05_rolling_corr.png", "Tương quan trượt 250 phiên giữa lợi suất thị trường Mỹ phiên t − 1 và lợi suất FPT phiên t; vùng xám là ngưỡng không có ý nghĩa (±1,96/√250)."),
  ...figure("quint", "05_quintiles.png", "Lợi suất trung bình của FPT phiên kế tiếp theo năm nhóm lợi suất Nasdaq-100 phiên trước, kèm khoảng tin cậy 95%."),
];

// ---------- IV. Thảo luận ----------
const secIV = [
  H1("IV. Thảo luận"),
  body("Các kết quả trên tạo thành một bức tranh nhất quán. Hướng biến động giá FPT gần như không thể dự báo từ chính quá khứ của chuỗi: lợi suất không tự tương quan, *H* của *r_{t}* không khác 0,5 một cách có ý nghĩa, và mô hình tích hợp trí nhớ dài hạn (gfBm) cho dự báo kém hơn GBM trong backtest. Phát hiện này phù hợp với các nghiên cứu trong nước cho thấy thị trường chứng khoán Việt Nam ngày càng hiệu quả hơn sau năm 2011 [10], [11], đồng thời bổ sung cho Mateus và Hoang [12] ở cấp độ một cổ phiếu cụ thể trong giai đoạn 2013–2026, khi chỉ số Hurst trượt của lợi suất FPT luôn nằm trong vùng không có ý nghĩa. Ngược lại, độ lớn biến động thể hiện trí nhớ dài hạn rõ rệt, nghĩa là các giai đoạn biến động mạnh thường kéo dài, phù hợp với hiện tượng cụm biến động đã được ghi nhận rộng rãi trên các thị trường tài chính. Thông tin có giá trị dự báo lại đến từ bên ngoài, cụ thể là thị trường công nghệ Mỹ, phù hợp với cơ cấu doanh thu của FPT."),
  body(`Về phương pháp, so với cách làm chỉ báo cáo Ĥ kèm sai số chuẩn hồi quy rồi kết luận về trí nhớ dài hạn như trong [7], kiểm định hoán vị cho thấy kết luận có thể thay đổi khi so sánh với đúng phân phối null của bộ ước lượng. Về ý nghĩa thực tiễn, dự báo nên được trình bày dưới dạng khoảng và xác suất: với FPT, xác suất giá sau khoảng 6 tháng thấp hơn hiện tại xấp xỉ 57%, nhưng khoảng dự báo 90% trải rộng từ khoảng 30.000 đến 63.000 đ; một giá trị dự báo đơn lẻ như trung vị 44.000 đ hầu như không đủ cơ sở cho việc ra quyết định. Tương tự, tương quan với Nasdaq-100 tuy có ý nghĩa thống kê nhưng chỉ giải thích khoảng 2,5% phương sai, chưa đủ để tạo ra lợi nhuận khi tính đến chi phí giao dịch. Đối với công tác quản trị rủi ro, kết quả RQ1 và Bảng ${T.var} gợi ý nên ưu tiên phương pháp bootstrap thay cho GBM khi ước lượng VaR ngắn hạn đối với cổ phiếu chịu biên độ giá.`),
];

// ---------- V. Kết luận ----------
const secV = [
  H1("V. Kết luận và hạn chế"),
  body("Nghiên cứu đã xây dựng một bộ dữ liệu tự thu thập cho cổ phiếu FPT và trả lời bốn câu hỏi nghiên cứu: (1) lợi suất không tuân theo phân phối chuẩn và bị biên độ ±7% chặn đuôi; (2) trí nhớ dài hạn không tồn tại ở hướng biến động giá nhưng hiện diện rõ ở độ lớn biến động; (3) các mô hình đơn giản (GBM, bootstrap iid với cửa sổ 3 năm) dự báo tốt tương đương hoặc hơn mô hình phức tạp, trong khi gfBm làm giảm chất lượng dự báo; (4) lợi suất Nasdaq-100 phiên trước có giá trị dự báo nhỏ nhưng có ý nghĩa thống kê đối với FPT phiên kế tiếp."),
  body("Nghiên cứu còn một số hạn chế. Thứ nhất, các tham số μ và σ được giả định cố định trong mỗi cửa sổ ước lượng, dẫn đến khoảng dự báo 120 phiên quá hẹp; hướng khắc phục là đưa bất định tham số vào mô phỏng hoặc sử dụng các mô hình có phương sai thay đổi như GARCH. Thứ hai, các dự báo trong backtest chồng lấn nhau nên p-value của kiểm định Kupiec có xu hướng lạc quan. Thứ ba, dữ liệu Dukascopy là giá CFD (giá chào mua), không phải giá chỉ số chính thức. Cuối cùng, nghiên cứu chỉ xem xét một cổ phiếu và quan hệ tuyến tính với độ trễ một phiên; việc mở rộng sang nhiều cổ phiếu, mô hình phi tuyến và chân trời dài hơn là hướng phát triển tiếp theo."),
];

// ---------- Phân công, khai báo AI ----------
const secPC = [
  H1("Bảng phân công công việc"),
  ...table("pc", "Phân công công việc của nhóm 02",
    ["Thành viên (MSSV)", "Công việc", "Mức độ hoàn thành"],
    [["Đào Xuân Minh Trí (24521826), nhóm trưởng", "Đặt bài toán; thu thập và đối chiếu dữ liệu; xây dựng mã nguồn phân tích; phụ trách RQ2 và RQ4; biên soạn báo cáo; trình bày phần dữ liệu, RQ2 và RQ4", "100%"],
     ["Giảng Thế Anh (24520092)", "Phụ trách RQ1 (phân phối, biên độ) và RQ3 (backtest): kiểm tra kết quả và trình bày trong video thuyết trình", "100%"],
     ["Nguyễn Nhất Anh (24520113)", "Phụ trách mô phỏng Monte Carlo và dự báo; thiết kế slide, xây dựng kịch bản và thực hiện video thuyết trình", "100%"]],
    [1500, 2600, 900]),
  H1("Khai báo sử dụng công cụ AI"),
  body("Nhóm sử dụng trợ lý AI (Claude) để hỗ trợ lập trình và soạn thảo bản nháp báo cáo, slide. Toàn bộ mã nguồn đã được nhóm chạy lại, mọi số liệu trong báo cáo được đối chiếu với kết quả thực nghiệm, và nhóm chịu hoàn toàn trách nhiệm về nội dung tiểu luận. Mã nguồn và dữ liệu được công bố tại github.com/minhtridaoo/monte-carlo-bitcoin."),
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
  title: TITLE,
  styles: { default: { document: { run: { font: FONT, size: 20 } } } },
  sections: [
    { properties: { page: { margin } }, children: titleBlock },
    { properties: { type: SectionType.CONTINUOUS, page: { margin }, column: { count: 2, space: COL_GAP } },
      children: [...abstract, ...secI, ...secII, ...secIII, ...secIV, ...secV, ...secPC, ...secRef] },
  ],
});
Packer.toBuffer(doc).then((buf) => { fs.writeFileSync(OUT, buf); console.log("wrote", OUT, `| ${seenFig.length} hình, ${seenTab.length} bảng, ${eqNo} công thức`); });
