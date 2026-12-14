const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = __dirname;
const PORT = process.env.PORT || 3000;
const JSON_FILE = path.join(ROOT, 'data', 'cpcb_air_quality.json');
const CSV_FILE = path.join(ROOT, 'data', 'live_data.csv');
const EXE = path.join(ROOT, 'backend',
  process.platform === 'win32' ? 'air_quality.exe' : 'air_quality');

let cached = null;
let processedAt = null;

function cleanCsv(value) {
  return String(value ?? '').replace(/[,\r\n"]/g, ' ').trim();
}
function numeric(value) {
  if (value === null || value === undefined || value === '') return '';
  const n = Number(value);
  return Number.isFinite(n) ? String(n) : '';
}
function pollutantKey(value) {
  const p = String(value || '').toUpperCase().replace(/\s/g, '').replace(/_/g, '');
  if (p === 'PM2.5' || p === 'PM25' || p === 'PM2.5(UG/M3)') return 'pm25';
  if (p === 'PM10' || p === 'PM10(UG/M3)') return 'pm10';
  if (p === 'NO2') return 'no2';
  if (p === 'SO2') return 'so2';
  if (p === 'CO') return 'co';
  if (p === 'O3' || p === 'OZONE') return 'o3';
  return null;
}
function prepareCsv() {
  if (!fs.existsSync(JSON_FILE)) {
    throw new Error('Cannot find data/cpcb_air_quality.json. Keep the CPCB JSON file inside the data folder.');
  }
  const raw = JSON.parse(fs.readFileSync(JSON_FILE, 'utf8'));
  const records = Array.isArray(raw.records) ? raw.records : [];
  if (!records.length) throw new Error('The CPCB JSON file has no records array or the records array is empty.');

  const grouped = new Map();
  for (const r of records) {
    if (!r || !r.city || !r.station) continue;
    const key = `${r.state || ''}|${r.city}|${r.station}`;
    if (!grouped.has(key)) {
      grouped.set(key, {
        city: cleanCsv(r.city),
        station: cleanCsv(r.station),
        last_update: cleanCsv(r.last_update || ''),
        pm25: '', pm10: '', no2: '', so2: '', co: '', o3: ''
      });
    }
    const item = grouped.get(key);
    const field = pollutantKey(r.pollutant_id);
    if (field) {
      const value = numeric(r.avg_value);
      if (value !== '') item[field] = value;
    }
    if (r.last_update) item.last_update = cleanCsv(r.last_update);
  }

  const rows = [...grouped.values()].filter(x =>
    [x.pm25, x.pm10, x.no2, x.so2, x.co, x.o3].some(v => v !== '')
  );
  if (!rows.length) throw new Error('No supported pollutant readings (PM2.5, PM10, NO2, SO2, CO or O3) were found.');

  const header = 'city,station,last_update,pm25,pm10,no2,so2,co,o3';
  const lines = rows.map(r => [
    r.city, r.station, r.last_update,
    r.pm25, r.pm10, r.no2, r.so2, r.co, r.o3
  ].join(','));
  fs.writeFileSync(CSV_FILE, [header, ...lines].join('\n') + '\n', 'utf8');
  return { sourceRecordCount: records.length, preparedStationCount: rows.length };
}
function runCBackend() {
  const result = spawnSync(EXE, [CSV_FILE], { encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error((result.stderr || result.stdout || 'C backend failed').trim());
  try { return JSON.parse(result.stdout); }
  catch { throw new Error('The C backend returned data that could not be read. Please compile backend/main.c again.'); }
}
function refreshDashboard() {
  const prepared = prepareCsv();
  const summary = runCBackend();
  processedAt = new Date().toISOString();
  cached = {
    ...summary,
    sourceRecordCount: prepared.sourceRecordCount,
    processedAt,
    source: 'CPCB / data.gov.in — downloaded JSON snapshot',
    note: 'This dashboard processes the downloaded CPCB snapshot. It does not automatically fetch new readings from the internet.'
  };
  return cached;
}
const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8'
};

http.createServer((req, res) => {
      res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  try {
    if (url.pathname === '/api/data' || url.pathname === '/api/refresh') {
      const data = refreshDashboard();
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      return res.end(JSON.stringify(data));
    }
    if (url.pathname === '/api/last-data') {
      if (!cached) {
        res.writeHead(503, { 'Content-Type': 'application/json; charset=utf-8' });
        return res.end(JSON.stringify({ error: 'No data processed yet. Press Refresh Dashboard.' }));
      }
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      return res.end(JSON.stringify(cached));
    }

    let requestPath = url.pathname === '/' ? '/frontend/index.html' : url.pathname;
    if (requestPath === '/style.css' || requestPath === '/app.js') requestPath = '/frontend' + requestPath;
    const fullPath = path.resolve(ROOT, '.' + requestPath);
    if (!fullPath.startsWith(ROOT + path.sep) || !fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Not found');
    }
    res.writeHead(200, { 'Content-Type': contentTypes[path.extname(fullPath)] || 'application/octet-stream' });
    fs.createReadStream(fullPath).pipe(res);
  } catch (error) {
    res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: error.message || 'Unexpected server error' }));
  }
}).listen(PORT, '0.0.0.0', () => {
  console.log(`CPCB Air Quality Dashboard running at http://localhost:${PORT}`);
});
