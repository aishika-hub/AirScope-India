let cityChart = null;
const $ = id => document.getElementById(id);
let allStations = [];

function displayNumber(value) {
  return value === null || value === undefined || value === '' || !Number.isFinite(Number(value))
    ? '—' : Number(value).toFixed(1);
}
function setMetric(id, value) { $(id).textContent = value ?? '—'; }
function cityAverages(stations) {
  const groups = new Map();
  for (const s of stations) {
    if (!groups.has(s.city)) groups.set(s.city, { city: s.city, pm25: [], pm10: [] });
    const g = groups.get(s.city);
    if (s.pm25 !== null && Number.isFinite(Number(s.pm25))) g.pm25.push(Number(s.pm25));
    if (s.pm10 !== null && Number.isFinite(Number(s.pm10))) g.pm10.push(Number(s.pm10));
  }
  return [...groups.values()].map(g => ({
    city: g.city,
    pm25: g.pm25.length ? g.pm25.reduce((a,b)=>a+b,0)/g.pm25.length : null,
    pm10: g.pm10.length ? g.pm10.reduce((a,b)=>a+b,0)/g.pm10.length : null
  })).sort((a,b) => (b.pm25 ?? -1) - (a.pm25 ?? -1)).slice(0, 12);
}
function renderChart(stations) {
  const rows = cityAverages(stations);
  const empty = $('chartEmpty');
  if (!rows.length || !window.Chart) { empty.style.display = 'flex'; return; }
  empty.style.display = 'none';
  if (cityChart) cityChart.destroy();
  cityChart = new Chart($('cityChart'), {
    type: 'bar',
    data: {
      labels: rows.map(x => x.city),
      datasets: [
        { label: 'PM2.5', data: rows.map(x => x.pm25), backgroundColor: '#397cf4', borderRadius: 5, maxBarThickness: 22 },
        { label: 'PM10', data: rows.map(x => x.pm10), backgroundColor: '#29bfd4', borderRadius: 5, maxBarThickness: 22 }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: { legend: { display: false }, tooltip: { backgroundColor: '#10294c', padding: 11, titleFont: { family: 'DM Sans' }, bodyFont: { family: 'DM Sans' } } },
      scales: {
        x: { grid: { display: false }, ticks: { color: '#8796ad', font: { family: 'DM Sans', size: 9 }, maxRotation: 35, minRotation: 0 } },
        y: { beginAtZero: true, grid: { color: '#edf2f8' }, ticks: { color: '#9aa7b9', font: { family: 'DM Sans', size: 9 } }, title: { display: true, text: 'µg/m³', color: '#8998ae', font: { family: 'DM Sans', size: 9 } } }
      }
    }
  });
}
function renderTable(stations) {
  const query = $('stationSearch').value.trim().toLowerCase();
  const filtered = stations.filter(s => `${s.city} ${s.station}`.toLowerCase().includes(query));
  $('tableCount').textContent = `${filtered.length.toLocaleString('en-IN')} station records`;
  if (!filtered.length) {
    $('stationRows').innerHTML = '<tr><td colspan="8" class="empty-cell">No matching station found.</td></tr>';
    return;
  }
  $('stationRows').innerHTML = filtered.slice(0, 500).map(s => `
    <tr>
      <td><span class="station-name">${escapeHtml(s.station)}</span><span class="station-city">${escapeHtml(s.city)}</span></td>
      <td>${escapeHtml(s.lastUpdate || 'Not reported')}</td>
      <td class="value-cell">${displayNumber(s.pm25)}</td><td class="value-cell">${displayNumber(s.pm10)}</td>
      <td class="value-cell">${displayNumber(s.no2)}</td><td class="value-cell">${displayNumber(s.so2)}</td>
      <td class="value-cell">${displayNumber(s.co)}</td><td class="value-cell">${displayNumber(s.o3)}</td>
    </tr>`).join('');
  if (filtered.length > 500) $('tableCount').textContent += ' · first 500 shown; refine your search';
}
function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function show(data) {
  if (data.error) throw new Error(data.error);
  allStations = Array.isArray(data.stations) ? data.stations : [];
  setMetric('stationCount', Number(data.stationCount || 0).toLocaleString('en-IN'));
  setMetric('cityCount', Number(data.cityCount || 0).toLocaleString('en-IN'));
  $('averagePM25').innerHTML = `${displayNumber(data.averagePM25)}<small> µg/m³</small>`;
  $('averagePM10').innerHTML = `${displayNumber(data.averagePM10)}<small> µg/m³</small>`;
  $('updated').textContent = `Processed ${new Date(data.processedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}`;
  $('status').textContent = `${Number(data.sourceRecordCount || 0).toLocaleString('en-IN')} source records processed into ${allStations.length.toLocaleString('en-IN')} station summaries. Source: ${data.source}.`;
  renderChart(allStations);
  renderTable(allStations);
}
async function loadDashboard() {
  const button = $('refreshBtn');
  button.disabled = true;
  button.innerHTML = '<span>↻</span> Processing…';
  $('status').textContent = 'Reading the saved CPCB dataset and processing station readings…';
  try {
    const response = await fetch('https://airscope-india.onrender.com/api/refresh');
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Could not process the CPCB dataset.');
    show(data);
  } catch (error) {
    $('status').textContent = `Could not load the dataset: ${error.message}`;
    $('stationRows').innerHTML = `<tr><td colspan="8" class="empty-cell">${escapeHtml(error.message)}</td></tr>`;
    $('tableCount').textContent = 'No readings loaded';
  } finally {
    button.disabled = false;
    button.innerHTML = '<span>↻</span> Refresh dashboard';
  }
}
$('refreshBtn').addEventListener('click', loadDashboard);
$('stationSearch').addEventListener('input', () => renderTable(allStations));
loadDashboard();
