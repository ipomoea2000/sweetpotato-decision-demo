'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import Disclaimer from '../../components/Disclaimer';
import { assessSkinningRisk } from '../../lib/skinningRisk';

function isoToday() { return new Date().toISOString().slice(0, 10); }
function addDays(dateString, days) {
  const d = new Date(dateString + 'T00:00:00');
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}
function daysBetween(a, b) {
  return Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / (1000 * 60 * 60 * 24));
}

export default function SkinningRiskPage() {
  const [variety, setVariety] = useState('Beauregard');
  const [plantingDate, setPlantingDate] = useState(addDays(isoToday(), -100));
  const [targetHarvestDate, setTargetHarvestDate] = useState(isoToday());
  const [station, setStation] = useState('USC00166660');
  const [soilMoisture, setSoilMoisture] = useState('unknown');
  const [kStatus, setKStatus] = useState('unknown');
  const [bStatus, setBStatus] = useState('unknown');
  const [caStatus, setCaStatus] = useState('unknown');
  const [daily, setDaily] = useState([]);
  const [status, setStatus] = useState('');

  const cropAgeDays = useMemo(() => daysBetween(plantingDate, targetHarvestDate), [plantingDate, targetHarvestDate]);
  const risk = useMemo(() => assessSkinningRisk({ variety, dailyRows: daily, cropAgeDays, soilMoisture, kStatus, bStatus, caStatus }), [variety, daily, cropAgeDays, soilMoisture, kStatus, bStatus, caStatus]);

  async function loadWeather() {
    try {
      setStatus('Loading recent weather...');
      const start = addDays(targetHarvestDate, -21);
      const end = targetHarvestDate;
      const res = await fetch(`/api/ncei/daily?station=${encodeURIComponent(station)}&start=${start}&end=${end}`);
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || 'Recent weather request failed.');
      setDaily(data.daily);
      setStatus(`Loaded ${data.daily.length} recent weather days.`);
    } catch (err) {
      setStatus(`Error: ${err.message}`);
    }
  }

  const badgeClass = risk.risk === 'high' ? 'red' : risk.risk === 'moderate' ? 'warn' : 'green';

  return (
    <>
      <Link className="back" href="/">← Main prompts</Link>
      <section className="hero">
        <p className="eyebrow">Prompt 3</p>
        <h1>Estimate skinning-risk window</h1>
        <p>
          This page summarizes recent rainfall, crop age, soil moisture, and nutrient-risk flags to support discussion of harvest readiness and skinning risk. It is a prototype advisory, not a harvest command.
        </p>
      </section>
      <Disclaimer />
      <section className="panel">
        <div className="formGrid">
          <label>Variety
            <select value={variety} onChange={(e) => setVariety(e.target.value)}>
              <option>Beauregard</option>
              <option>Bayou Belle</option>
              <option>Evangeline</option>
            </select>
          </label>
          <label>Planting date
            <input type="date" value={plantingDate} onChange={(e) => setPlantingDate(e.target.value)} />
          </label>
          <label>Target harvest date
            <input type="date" value={targetHarvestDate} onChange={(e) => setTargetHarvestDate(e.target.value)} />
          </label>
          <label>NCEI station ID
            <input value={station} onChange={(e) => setStation(e.target.value)} />
          </label>
          <label>Soil moisture condition
            <select value={soilMoisture} onChange={(e) => setSoilMoisture(e.target.value)}>
              <option value="unknown">Unknown</option>
              <option value="dry">Dry</option>
              <option value="normal">Normal</option>
              <option value="wet">Wet</option>
            </select>
          </label>
          <label>K status
            <select value={kStatus} onChange={(e) => setKStatus(e.target.value)}>
              <option value="unknown">Unknown</option><option value="low">Low</option><option value="adequate">Adequate</option>
            </select>
          </label>
          <label>B status
            <select value={bStatus} onChange={(e) => setBStatus(e.target.value)}>
              <option value="unknown">Unknown</option><option value="low">Low</option><option value="adequate">Adequate</option>
            </select>
          </label>
          <label>Ca status
            <select value={caStatus} onChange={(e) => setCaStatus(e.target.value)}>
              <option value="unknown">Unknown</option><option value="low">Low</option><option value="adequate">Adequate</option>
            </select>
          </label>
        </div>
        <button onClick={loadWeather}>Load recent rainfall and estimate risk</button>
        {status && <p className="small">{status}</p>}
      </section>
      <section className="results">
        <div className="resultCard">
          <div className="resultHead">
            <h2>Skinning-risk summary</h2>
            <span className={`badge ${badgeClass}`}>{risk.risk}</span>
          </div>
          <p><strong>Crop age:</strong> {cropAgeDays} days</p>
          <p><strong>Recent rain:</strong> {risk.recentRain7} in in 7 days; {risk.recentRain14} in in 14 days</p>
          <p><strong>Days since ≥0.15 in rain:</strong> {risk.daysSinceRain ?? 'not found in loaded data'}</p>
          <p><strong>Action:</strong> {risk.action}</p>
          {risk.drivers.length > 0 && <ul>{risk.drivers.map((d) => <li key={d}>{d}</li>)}</ul>}
          <p className="small">Prototype logic: score-based advisory using weather and nutrient-risk flags. Replace with validated periderm/skinning model parameters when available.</p>
        </div>
      </section>
    </>
  );
}
