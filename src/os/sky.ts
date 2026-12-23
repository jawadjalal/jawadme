// The weather over London, for the rain and the number in the menu bar. Weather data by Open-Meteo.com (CC BY 4.0).

import type { Sky } from "./Desktop";

export async function getSky(): Promise<Sky> {
  try {
    const r = await fetch("https://api.open-meteo.com/v1/forecast?latitude=51.54&longitude=-0.16&current=temperature_2m,precipitation", { next: { revalidate: 1800 }, signal: AbortSignal.timeout(4000) });
    const c = (await r.json())?.current;
    return typeof c?.temperature_2m === "number" ? { temp: Math.round(c.temperature_2m), rain: c.precipitation > 0.1 } : { rain: false };
  } catch {
    return { rain: false };
  }
}
