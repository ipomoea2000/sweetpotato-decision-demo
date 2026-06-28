import { daysSinceRain, sumRain } from './gdd';

export function assessSkinningRisk({
  variety,
  dailyRows = [],
  cropAgeDays,
  soilMoisture = 'unknown',
  kStatus = 'unknown',
  bStatus = 'unknown',
  caStatus = 'unknown'
}) {
  let score = 0;
  const drivers = [];
  const recentRain7 = sumRain(dailyRows, 7);
  const recentRain14 = sumRain(dailyRows, 14);
  const dryDays = daysSinceRain(dailyRows, 0.15);

  if (recentRain7 >= 1.5) {
    score += 2;
    drivers.push('Recent rainfall is relatively high; validate skin set before harvest.');
  } else if (recentRain7 < 0.35) {
    score -= 1;
    drivers.push('Recent rainfall is low; dry conditions may reduce immediate skinning risk but can increase other stress risks.');
  }

  if (dryDays !== null && dryDays <= 2) {
    score += 2;
    drivers.push('A recent rain event may increase handling/skinning risk.');
  }
  if (dryDays !== null && dryDays >= 7) {
    score -= 1;
    drivers.push('More days since rain may improve harvest handling conditions, but field sampling is still needed.');
  }

  if (Number(cropAgeDays) < 95) {
    score += 1;
    drivers.push('Crop age is relatively early for many harvest situations; skin set should be field-checked.');
  }
  if (Number(cropAgeDays) > 130) {
    score += 1;
    drivers.push('Longer field duration can increase exposure to stress and quality risks.');
  }

  if (soilMoisture === 'wet') {
    score += 2;
    drivers.push('Wet soil condition is a handling-risk flag.');
  }
  if (soilMoisture === 'dry') {
    score -= 1;
    drivers.push('Dry soil condition may reduce some skinning risk but can increase digging injury if soil is hard.');
  }

  if (kStatus === 'low') {
    score += 1;
    drivers.push('Low K status is a quality and skin-strength caution in this prototype.');
  }
  if (bStatus === 'low') {
    score += 1;
    drivers.push('Low B status is a periderm/skin-quality caution in this prototype.');
  }
  if (caStatus === 'low') {
    score += 1;
    drivers.push('Low Ca status is a tissue-integrity caution in this prototype.');
  }

  const risk = score >= 4 ? 'high' : score >= 2 ? 'moderate' : 'low-moderate';
  const action = risk === 'high'
    ? 'Delay harvest if possible, sample roots, check skin set, and validate with field conditions.'
    : risk === 'moderate'
      ? 'Field-sample before harvest and check recent rainfall, soil moisture, and skin set.'
      : 'Risk appears lower, but validate by sampling roots before harvest.';

  return {
    risk,
    score,
    recentRain7,
    recentRain14,
    daysSinceRain: dryDays,
    drivers,
    action,
    variety
  };
}
