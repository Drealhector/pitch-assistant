"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useState } from "react";

type Ripple = { id: number; x: number; y: number };

/**
 * useClickRipple — solid expanding ring at the click point. No gradient.
 */
export function useClickRipple() {
  const [ripples, setRipples] = useState<Ripple[]>([]);

  const onPointerDown = useCallback((e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = Date.now() + Math.random();
    setRipples((prev) => [...prev, { id, x, y }]);
    setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 700);
  }, []);

  return { ripples, onPointerDown };
}

export function RipplesLayer({ ripples }: { ripples: Ripple[] }) {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <AnimatePresence>
        {ripples.map((r) => (
          <motion.span
            key={r.id}
            initial={{ opacity: 0.7, scale: 0 }}
            animate={{ opacity: 0, scale: 3 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="absolute -ml-6 -mt-6 size-12 rounded-full border-2"
            style={{
              left: r.x,
              top: r.y,
              borderColor: "var(--color-accent)",
            }}
          />
        ))}
      </AnimatePresence>
    </span>
  );
}
