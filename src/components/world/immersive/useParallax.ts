"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface ParallaxState {
  nx: number;
  ny: number;
  tiltX: number;
  tiltY: number;
  lightX: number;
  lightY: number;
}

const DEFAULT: ParallaxState = {
  nx: 0.5,
  ny: 0.5,
  tiltX: 0,
  tiltY: 0,
  lightX: 50,
  lightY: 40,
};

export function useParallax(enabled = true) {
  const [state, setState] = useState<ParallaxState>(DEFAULT);
  const raf = useRef(0);
  const target = useRef({ x: 0.5, y: 0.5 });

  const onMove = useCallback(
    (clientX: number, clientY: number) => {
      if (!enabled) return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      target.current = {
        x: clientX / w,
        y: clientY / h,
      };
      cancelAnimationFrame(raf.current);
      raf.current = requestAnimationFrame(() => {
        const { x, y } = target.current;
        const nx = (x - 0.5) * 2;
        const ny = (y - 0.5) * 2;
        setState({
          nx: x,
          ny: y,
          tiltX: -ny * 4,
          tiltY: nx * 5,
          lightX: x * 100,
          lightY: y * 100,
        });
      });
    },
    [enabled]
  );

  useEffect(() => {
    if (!enabled) return;
    const move = (e: MouseEvent) => onMove(e.clientX, e.clientY);
    window.addEventListener("mousemove", move, { passive: true });
    return () => {
      window.removeEventListener("mousemove", move);
      cancelAnimationFrame(raf.current);
    };
  }, [enabled, onMove]);

  return state;
}
