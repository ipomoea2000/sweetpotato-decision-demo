import { NextResponse } from 'next/server';
import { getNwsHourlyForecast, hourlyToDailyForecast } from '../../../../lib/noaa';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const lat = searchParams.get('lat') || '32.163';
    const lon = searchParams.get('lon') || '-91.720';
    const forecast = await getNwsHourlyForecast(lat, lon);
    const daily = hourlyToDailyForecast(forecast.periods);
    return NextResponse.json({ ok: true, lat, lon, daily, point: forecast.point });
  } catch (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }
}
