'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import Disclaimer from '../../components/Disclaimer';
import { rankVarieties } from '../../lib/varietyFit';

export default function VarietyFitPage() {
  const [nLevel, setNLevel] = useState('medium');
  const [pLevel, setPLevel] = useState('medium');
  const [kLevel, setKLevel] = useState('medium');

  const results = useMemo(() => rankVarieties({ nLevel, pLevel, kLevel }), [nLevel, pLevel, kLevel]);

  return (
    <>
      <Link className="back" href="/">← Main prompts</Link>
      <section className="hero">
        <p className="eyebrow">Prompt 1</p>
        <h1>Which variety best fits this field?</h1>
        <p>
          Select relative N, P, and K levels. This prototype ranks candidate varieties using transparent rules that can later be replaced with calibrated field, greenhouse, and gene-expression model outputs.
        </p>
      </section>
      <Disclaimer />
      <section className="panel">
        <div className="formGrid">
          <label>N level
            <select value={nLevel} onChange={(e) => setNLevel(e.target.value)}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </label>
          <label>P level
            <select value={pLevel} onChange={(e) => setPLevel(e.target.value)}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </label>
          <label>K level
            <select value={kLevel} onChange={(e) => setKLevel(e.target.value)}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </label>
        </div>
      </section>
      <section className="results">
        {results.map((r, idx) => (
          <div className="resultCard" key={r.name}>
            <div className="resultHead">
              <h2>{idx + 1}. {r.name}</h2>
              <span className="badge green">{r.fit}% fit</span>
            </div>
            <div className="scorebar"><span style={{ width: `${r.fit}%` }} /></div>
            <p>{r.notes}</p>
            <p className="small">Prototype component scores: N {r.details.N}, P {r.details.P}, K {r.details.K}. Confidence: {r.confidence}.</p>
            {r.cautions.length > 0 && (
              <ul>
                {r.cautions.map((c) => <li key={c}>{c}</li>)}
              </ul>
            )}
          </div>
        ))}
      </section>
    </>
  );
}
