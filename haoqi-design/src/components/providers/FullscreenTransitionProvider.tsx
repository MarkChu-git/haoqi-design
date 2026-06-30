"use client";

import { createContext, useCallback, useContext, useMemo } from "react";
import { useRouter } from "next/navigation";

type TransitionCtx = {
  navigate: (href: string) => void;
};

const Ctx = createContext<TransitionCtx | null>(null);

// Fullscreen page-transition wipe is layered in module 09 (project navigation).
// For now this performs a normal client navigation while keeping the tree shape.
export function FullscreenTransitionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const navigate = useCallback(
    (href: string) => {
      router.push(href);
    },
    [router],
  );
  const value = useMemo(() => ({ navigate }), [navigate]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useFullscreenTransition() {
  const ctx = useContext(Ctx);
  if (!ctx)
    throw new Error(
      "useFullscreenTransition must be used within FullscreenTransitionProvider",
    );
  return ctx;
}
