"use client";

/**
 * Foreground layer (z-30) — reserved for the route-transition mask (circular
 * hole wipe). In production this canvas is `pointer-events: none` so it never
 * intercepts scroll/clicks. Empty for now; must NOT block input.
 */
export function ForegroundCanvas() {
  return (
    <div
      className="z-30 fixed inset-0 pointer-events-none"
      style={{ pointerEvents: "none" }}
      aria-hidden="true"
    />
  );
}
