'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import Disclaimer from '../../components/Disclaimer';
import { estimateHarvestDate, summarizeGdd, sumRain } from '../../lib/gdd';

function isoToday() {
  return new Date().toISOString().slice(0, 10);
}

function addDays(dateString, days) {
  const d = new Date(dateString + 'T00:00:00');
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export default function HarvestPage() {
  const [plantingDate, setPlantingDate] = useState(addDays(isoToday(), -80));
  const [endDate, setEndDate] = useState(isoToday());
  const [station, setStation] = useState('USC00166660');
  const [lat, setLat] = useState('32.163');
  const [lon, setLon] = useState('-91.720');
  const [baseF, setBaseF] = useState(60);
  const [targetGdd, setTargetGdd] = useState(2800);
  const [daily, setDaily] = useState([]);
  const [forecastDaily, setForecastDaily] = useState([]);
  const [status, setStatus] = useState('');

  const combined = useMemo(() => [...daily, ...forecastDaily], [daily, forecastDaily]);
  const summary = useMemo(() => summarizeGdd(combined, Number(baseF)), [combined, baseF]);
  const predictedHarvest = useMemo(() => estimateHarvestDate(summary.rows, Number(targetGdd)), [summary, targetGdd]);
  const rain7 = useMemo(() => sumRain(summary.rows, 7), [summary]);
  const rain14 = useMemo(() => sumRain(summary.rows, 14), [summary]);

  async function loadWeather() {
    try {
      setStatus('Loading NOAA/NWS data...');
      const histRes = await fetch(`/api/ncei/daily?station=${encodeURIComponent(station)}&start=${plantingDate}&end=${endDate}`);
      const hist = await histRes.json();
      if (!hist.ok) throw new Error(hist.error || 'Historical weather request failed.');
      setDaily(hist.daily);

      const fcRes = await fetch(`/api/nws/forecast?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`);
      const fc = await fcRes.json();
      if (!fc.ok) throw new Error(fc.error || 'Forecast request failed.');
      setForecastDaily(fc.daily);
      setStatus(`Loaded ${hist.daily.length} historical days and ${fc.daily.length} forecast days.`);
    } catch (err) {
      setStatus(`Error: ${err.message}`);
    }
  }

  return (
    <>
      <Link className="back" href="/">← Main prompts</Link>
      <section className="hero">
        <p className="eyebrow">Prompt 2</p>
        <h1>Predict harvest timing and irrigation need</h1>
        <p>
          This page estimates accumulated growing degree days and summarizes recent rainfall. It uses NCEI daily summaries for historical data and the NWS forecast API for projected weather.
        </p>
      </section>
      <Disclaimer />
      <section className="panel">
        <div className="formGrid">
          <label>Planting date
            <input type="date" value={plantingDate} onChange={(e) => setPlantingDate(e.target.value)} />
          </label>
          <label>End date for historical weather
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          </label>
          <label>NCEI station ID
            <input value={station} onChange={(e) => setStation(e.target.value)} />
          </label>
          <label>Latitude
            <input value={lat} onChange={(e) => setLat(e.target.value)} />
          </label>
          <label>Longitude
            <input value={lon} onChange={(e) => setLon(e.target.value)} />
          </label>
          <label>GDD base °F
            <input type="number" value={baseF} onChange={(e) => setBaseF(e.target.value)} />
          </label>
          <label>Target GDD threshold
            <input type="number" value={targetGdd} onChange={(e) => setTargetGdd(e.target.value)} />
          </label>
        </div>
        <p className="small">Default coordinates are near the Sweet Potato Research Station area. Replace the NCEI station ID with the closest station for your field.</p>
        <button onClick={loadWeather}>Load weather and calculate</button>
        {status && <p className="small">{status}</p>}
      </section>

      {summary.rows.length > 0 && (
        <section className="results">
          <div className="resultCard">
            <div className="resultHead">
              <h2>Harvest timing summary</h2>
              <span className="badge green">{summary.cumulativeGdd} GDD</span>
            </div>
            <p><strong>Estimated threshold date:</strong> {predictedHarvest || 'Not yet reached within loaded data/forecast window.'}</p>
            <p><strong>Rainfall in last 7 loaded days:</strong> {rain7} in</p>
            <p><strong>Rainfall in last 14 loaded days:</strong> {rain14} in</p>
            <p className="small">Irrigation scheduler flag: use this rainfall summary as a prompt to check soil moisture. This demo does not calculate evapotranspiration or replace field sensors.</p>
          </div>
          <div className="panel">
            <h2>Recent rows</h2>
            <div className="tableWrap">
              <table>
                <thead><tr><th>Date</th><th>Tmax</th><th>Tmin</th><th>Rain</th><th>GDD</th><th>Cumulative</th><th>Source</th></tr></thead>
                <tbody>
                  {summary.rows.slice(-14).map((r) => (
                    <tr key={`${r.date}-${r.source}`}>
                      <td>{r.date}</td><td>{r.tmaxF}</td><td>{r.tminF}</td><td>{r.prcpIn}</td><td>{r.gdd}</td><td>{r.cumulativeGdd}</td><td>{r.source}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
