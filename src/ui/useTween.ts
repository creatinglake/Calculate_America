/** Glide a list of numbers to new values when they change. */
import { useEffect, useRef, useState } from 'react';

const MS = 450;

export function useTween(target: readonly number[]): readonly number[] {
  const [shown, setShown] = useState(target);
  const current = useRef(target);
  const key = target.join();
  useEffect(() => {
    const from = current.current;
    const show = (v: readonly number[]) => { current.current = v; setShown(v); };
    // A different number of points can't be matched up one to one, so jump.
    if (from.length !== target.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      show(target);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / MS));
      const e = 1 - (1 - t) ** 3;
      show(t < 1 ? target.map((v, i) => from[i]! + (v - from[i]!) * e) : target);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- key stands for target's values
  }, [key]);
  // Never pair new rows with old values.
  return shown.length === target.length ? shown : target;
}
