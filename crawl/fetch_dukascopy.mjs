// Tải nến ngày của các biến ngoại sinh từ Dukascopy bằng thư viện dukascopy-node.
//
// Dukascopy KHÔNG có cổ phiếu Việt Nam (không có FPT, không có VND), nên FPT được
// crawl bằng src/crawl_fpt.py. Ở đây chỉ lấy các chuỗi quốc tế liên quan tới FPT:
//   usatechidxusd  Nasdaq-100 (FPT có mảng xuất khẩu phần mềm lớn sang Mỹ)
//   usa500idxusd   S&P 500 (thị trường Mỹ nói chung, dùng đối chứng)
//   usdjpy         USD/JPY (Nhật là thị trường xuất khẩu phần mềm lớn nhất của FPT)
//
// Chạy:  cd crawl && npm install && npm run fetch
//        node fetch_dukascopy.mjs 2013-01-01 2026-12-04      (tuỳ chọn khoảng ngày)
// Tương đương CLI: npx dukascopy-node -i usdjpy -from 2013-01-01 -to 2026-12-04 -t d1 -f csv
//
// Kết quả: ../data/raw/exo_<instrument>.csv, cột Date (UTC), Open, High, Low, Close.
// Giá là giá BID (mặc định của dukascopy-node). Bỏ các nến "phẳng" cuối tuần.
import { getHistoricalRates } from 'dukascopy-node';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const INSTRUMENTS = ['usatechidxusd', 'usa500idxusd', 'usdjpy'];
const [from = '2013-01-01', to = new Date().toISOString().slice(0, 10)] = process.argv.slice(2);
const outDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'data', 'raw');
mkdirSync(outDir, { recursive: true });

for (const instrument of INSTRUMENTS) {
  const rows = await getHistoricalRates({
    instrument,
    dates: { from: new Date(from), to: new Date(to) },
    timeframe: 'd1',
    priceType: 'bid',
    format: 'array',          // [timestamp_ms, open, high, low, close]
    ignoreFlats: true,        // bỏ nến không có giao dịch (cuối tuần, lễ)
    batchSize: 10,
    pauseBetweenBatchesMs: 1000,
    retryCount: 3,
  });
  const lines = ['Date,Open,High,Low,Close'];
  for (const [ts, o, h, l, c] of rows) {
    const d = new Date(ts);
    if (d.getUTCDay() === 0 || d.getUTCDay() === 6) continue;   // nến cuối tuần
    lines.push([d.toISOString().slice(0, 10), o, h, l, c].join(','));
  }
  const file = join(outDir, `exo_${instrument}.csv`);
  writeFileSync(file, lines.join('\n') + '\n');
  console.log(`${instrument}: ${lines.length - 1} nến ${lines[1]?.slice(0, 10)} -> ${lines.at(-1).slice(0, 10)} -> ${file}`);
}
