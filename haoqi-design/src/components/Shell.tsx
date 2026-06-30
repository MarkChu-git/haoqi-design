"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/chrome/Header";
import { GridOverlay } from "@/components/chrome/GridOverlay";
import { LoadingBar } from "@/components/chrome/LoadingBar";
import { BackgroundCanvas } from "@/components/canvas/BackgroundCanvas";
import { ForegroundCanvas } from "@/components/canvas/ForegroundCanvas";
import { LenisScroll } from "@/components/providers/LenisScroll";

/**
 * Persistent shell: canvases + loading + header + the fixed scroll container.
 * Intro: loading bar ramps, then the content fades in (opacity only).
 * WARNING: never put `transform`/`filter`/`perspective` on the reveal wrapper —
 * it creates a containing block and breaks the position:fixed Lenis scroller.
 */
export function Shell({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState(0);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    let p = 0;
    const id = setInterval(() => {
      p = Math.min(1, p + 0.06 + Math.random() * 0.04);
      setProgress(p);
      if (p >= 1) {
        clearInterval(id);
        setTimeout(() => setRevealed(true), 250);
      }
    }, 70);
    return () => clearInterval(id);
  }, []);

  return (
    <>
      <ForegroundCanvas />
      <LoadingBar progress={progress} done={revealed} />

      {/* NOTE: no `transform` here — it would create a containing block and break the
          position:fixed scroll container (Lenis) inside, killing scrolling. Opacity only. */}
      <div
        aria-hidden={!revealed}
        style={{
          opacity: revealed ? 1 : 0,
          transition: "opacity 900ms cubic-bezier(0.22,1,0.36,1)",
          pointerEvents: revealed ? undefined : "none",
        }}
        className={revealed ? "" : "select-none"}
      >
        <GridOverlay />
        <Header />
        <div className="fixed inset-0 w-full h-full">
          <LenisScroll>
            <div>{children}</div>
          </LenisScroll>
        </div>
      </div>

      <BackgroundCanvas />
    </>
  );
}
