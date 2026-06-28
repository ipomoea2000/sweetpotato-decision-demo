import varieties from '../data/varieties.json' assert { type: 'json' };

const levelMap = { low: 'low', medium: 'medium', high: 'high' };

export function rankVarieties({ nLevel, pLevel, kLevel }) {
  const n = levelMap[nLevel] || 'medium';
  const p = levelMap[pLevel] || 'medium';
  const k = levelMap[kLevel] || 'medium';

  const ranked = varieties.map((v) => {
    const nScore = v.scores.N[n] ?? 0;
    const pScore = v.scores.P[p] ?? 0;
    const kScore = v.scores.K[k] ?? 0;
    const total = nScore + pScore + kScore;
    const cautions = [];

    if (p === 'low' && v.flags.lowP) cautions.push(v.flags.lowP);
    if (n === 'high' && v.flags.highN) cautions.push(v.flags.highN);
    if (k === 'low') cautions.push('Low K may affect yield, quality, and skin-related traits. Validate with soil and tissue testing.');

    return {
      name: v.name,
      total,
      details: { N: nScore, P: pScore, K: kScore },
      notes: v.notes,
      cautions
    };
  }).sort((a, b) => b.total - a.total);

  const max = ranked[0]?.total || 1;
  return ranked.map((r) => ({
    ...r,
    fit: Math.round((r.total / max) * 100),
    confidence: getConfidence(r.total, { n, p, k })
  }));
}

function getConfidence(total, { n, p, k }) {
  let confidence = total >= 7 ? 'moderate' : 'low';
  if ([n, p, k].filter((x) => x === 'medium').length >= 2 && total >= 7) confidence = 'moderate-high';
  if (p === 'low' || k === 'low' || n === 'high') confidence = confidence === 'moderate-high' ? 'moderate' : confidence;
  return confidence;
}
