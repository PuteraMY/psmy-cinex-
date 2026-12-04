'use client';

import { useEffect, useRef } from 'react';
import type { PointerEvent } from 'react';

const MOTION_QUERY = '(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine) and (min-width: 681px)';

export default function HeroStill({ image, title, credit }: { image: string; title: string; credit: string }) {
  const frame = useRef<HTMLElement>(null);
  const raf = useRef<number | null>(null);
  const motion = useRef<MediaQueryList | null>(null);
  const target = useRef({ x: 0, y: 0 });

  function reset() {
    if (raf.current !== null) {
      cancelAnimationFrame(raf.current);
      raf.current = null;
    }
    target.current = { x: 0, y: 0 };
    frame.current?.style.removeProperty('--still-x');
    frame.current?.style.removeProperty('--still-y');
  }

  useEffect(() => {
    const query = window.matchMedia(MOTION_QUERY);
    motion.current = query;
    query.addEventListener('change', reset);
    window.addEventListener('blur', reset);
    return () => {
      query.removeEventListener('change', reset);
      window.removeEventListener('blur', reset);
      reset();
      motion.current = null;
    };
  }, []);

  function move(event: PointerEvent<HTMLElement>) {
    if (!motion.current?.matches || event.pointerType !== 'mouse') return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const clamp = (t: number) => Math.min(1, Math.max(0, t));
    target.current = {
      x: (clamp((event.clientX - bounds.left) / bounds.width) - 0.5) * 14,
      y: (clamp((event.clientY - bounds.top) / bounds.height) - 0.5) * 10,
    };
    if (raf.current !== null) return;
    raf.current = requestAnimationFrame(() => {
      raf.current = null;
      if (!frame.current || !motion.current?.matches) return;
      frame.current.style.setProperty('--still-x', target.current.x.toFixed(2) + 'px');
      frame.current.style.setProperty('--still-y', target.current.y.toFixed(2) + 'px');
    });
  }

  return (
    <figure ref={frame} className="cinex-hero-still" onPointerMove={move} onPointerLeave={reset} onPointerCancel={reset}>
      <div className="cinex-still-window">
        <div className="hero-bg" style={{ backgroundImage: 'url("' + image + '")' }} aria-hidden="true" />
      </div>
      <figcaption><span>{title}</span><span>{credit}</span></figcaption>
    </figure>
  );
}
