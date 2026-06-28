export function calculateDailyGdd(tmaxF, tminF, baseF = 60, upperF = 95) {
  const hi = Math.min(Number(tmaxF), upperF);
  const lo = Number(tminF);
  if (!Number.isFinite(hi) || !Number.isFinite(lo)) return 0;
  const avg = (hi + lo) / 2;
  return Math.max(0, avg - baseF);
}

export function summarizeGdd(dailyRows, baseF = 60, upperF = 95) {
  let cumulative = 0;
  const rows = dailyRows.map((d) => {
    const gdd = calculateDailyGdd(d.tmaxF, d.tminF, baseF, upperF);
    cumulative += gdd;
    return { ...d, gdd: round(gdd), cumulativeGdd: round(cumulative) };
  });
  return { cumulativeGdd: round(cumulative), rows };
}

export function estimateHarvestDate(rows, thresholdGdd = 2800) {
  const hit = rows.find((r) => r.cumulativeGdd >= Number(thresholdGdd));
  return hit ? hit.date : null;
}

export function sumRain(rows, days = 7) {
  const last = rows.slice(-Number(days));
  return round(last.reduce((acc, r) => acc + (Number(r.prcpIn) || 0), 0));
}

export function daysSinceRain(rows, thresholdIn = 0.15) {
  for (let i = rows.length - 1; i >= 0; i--) {
    if ((Number(rows[i].prcpIn) || 0) >= thresholdIn) {
      return rows.length - 1 - i;
    }
  }
  return null;
}

export function round(x, digits = 1) {
  const p = 10 ** digits;
  return Math.round(Number(x) * p) / p;
}
