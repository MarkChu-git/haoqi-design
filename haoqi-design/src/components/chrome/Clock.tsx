"use client";

import { useEffect, useState } from "react";

// Header clock. Time = local device time HH:MM (24h), updated every 60s.
// "GMT+8 CN" is a hardcoded label (matches production). Temperature from /api/weather.
function localTime(): string {
  const d = new Date();
  const h = d.getHours().toString().padStart(2, "0");
  const m = d.getMinutes().toString().padStart(2, "0");
  return `${h}:${m}`;
}

export function Clock() {
  const [time, setTime] = useState<string>("--:--");
  const [temp, setTemp] = useState<number | null>(null);

  useEffect(() => {
    setTime(localTime());
    const id = setInterval(() => setTime(localTime()), 60000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    let alive = true;
    fetch("/api/weather")
      .then((r) => r.json())
      .then((d) => {
        if (alive && d?.temp != null) setTemp(d.temp);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const tempStr = temp != null ? ` ${temp}°C` : "";

  return (
    <>
      <span className="lg:hidden p-2 uppercase transition-colors duration-300 ease-out motion-reduce:transition-none">
        <span>
          {time}
          {tempStr}
        </span>
      </span>
      <span className="hidden lg:inline p-2 uppercase">
        <span>
          GMT+8 CN {time}
          {tempStr}
        </span>
      </span>
    </>
  );
}
