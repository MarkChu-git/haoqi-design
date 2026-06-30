import { NextResponse } from "next/server";

// Server-side proxy for the temperature shown in the header clock.
// Production called QWeather directly client-side with a leaked key; we proxy it
// (key configurable via env, defaults to the value that shipped in the bundle).
const KEY = process.env.QWEATHER_KEY ?? "c6e1eaf8bbac4c9f91b50e630e9ad750";
const LOCATION = process.env.QWEATHER_LOCATION ?? "101020100"; // Beijing

export const revalidate = 600;

export async function GET() {
  try {
    const r = await fetch(
      `https://devapi.qweather.com/v7/weather/now?location=${LOCATION}&key=${KEY}`,
      { next: { revalidate: 600 } },
    );
    const d = await r.json();
    const temp = d?.now?.temp != null ? Math.round(Number(d.now.temp)) : null;
    return NextResponse.json({ temp });
  } catch {
    return NextResponse.json({ temp: null });
  }
}
