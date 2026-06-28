import { NextResponse } from 'next/server';
import { getNceiDailySummaries } from '../../../../lib/noaa';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const station = searchParams.get('station');
    const start = searchParams.get('start');
    const end = searchParams.get('end');
    if (!station || !start || !end) {
      return NextResponse.json({ ok: false, error: 'station, start, and end are required.' }, { status: 400 });
    }
    const daily = await getNceiDailySummaries({ station, start, end });
    return NextResponse.json({ ok: true, station, start, end, daily });
  } catch (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }
}
