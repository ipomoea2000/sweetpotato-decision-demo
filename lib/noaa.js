const DEFAULT_UA = process.env.NWS_USER_AGENT || 'sweetpotato-decision-demo/0.1 (replace-with-contact-email)';

export async function fetchJson(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      'User-Agent': DEFAULT_UA,
      Accept: 'application/geo+json, application/json',
      ...(options.headers || {})
    },
    next: { revalidate: 1800 }
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Request failed ${res.status}: ${text.slice(0, 250)}`);
  }
  return res.json();
}

export async function getNwsHourlyForecast(lat, lon) {
  const point = await fetchJson(`https://api.weather.gov/points/${lat},${lon}`);
  const hourlyUrl = point.properties?.forecastHourly;
  if (!hourlyUrl) throw new Error('NWS point lookup did not return forecastHourly URL.');
  const hourly = await fetchJson(hourlyUrl);
  return {
    point: point.properties,
    periods: hourly.properties?.periods || []
  };
}

export function hourlyToDailyForecast(periods) {
  const byDate = new Map();
  for (const p of periods) {
    const date = new Date(p.startTime).toISOString().slice(0, 10);
    const temp = Number(p.temperature);
    const pop = p.probabilityOfPrecipitation?.value ?? 0;
    if (!Number.isFinite(temp)) continue;
    if (!byDate.has(date)) byDate.set(date, { date, temps: [], pops: [] });
    byDate.get(date).temps.push(temp);
    byDate.get(date).pops.push(Number(pop) || 0);
  }
  return [...byDate.values()].map((d) => ({
    date: d.date,
    tmaxF: Math.max(...d.temps),
    tminF: Math.min(...d.temps),
    prcpIn: 0,
    precipProbabilityAvg: Math.round(d.pops.reduce((a, b) => a + b, 0) / Math.max(d.pops.length, 1)),
    source: 'NWS forecast'
  }));
}

export async function getNceiDailySummaries({ station, start, end }) {
  const params = new URLSearchParams({
    dataset: 'daily-summaries',
    stations: station,
    startDate: start,
    endDate: end,
    dataTypes: 'TMAX,TMIN,PRCP',
    units: 'standard',
    format: 'json',
    includeStationName: 'true'
  });

  const url = `https://www.ncei.noaa.gov/access/services/data/v1?${params.toString()}`;
  const data = await fetchJson(url, { headers: { Accept: 'application/json' } });
  return (Array.isArray(data) ? data : []).map((r) => ({
    date: r.DATE,
    station: r.STATION,
    stationName: r.NAME,
    tmaxF: parseNumber(r.TMAX),
    tminF: parseNumber(r.TMIN),
    prcpIn: parseNumber(r.PRCP) || 0,
    source: 'NCEI daily summaries'
  })).filter((r) => r.date && Number.isFinite(r.tmaxF) && Number.isFinite(r.tminF));
}

function parseNumber(x) {
  const n = Number(x);
  return Number.isFinite(n) ? n : null;
}
