'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function RailControls({ railId, label, count }: { railId: string; label: string; count: number }) {
  const [edges, setEdges] = useState({ back: false, next: false });

  useEffect(() => {
    const rail = document.getElementById(railId);
    if (!rail) return;
    const update = () => setEdges({
      back: rail.scrollLeft > 2,
      next: rail.scrollWidth - rail.clientWidth - rail.scrollLeft > 2,
    });
    const resize = new ResizeObserver(update);
    resize.observe(rail);
    rail.addEventListener('scroll', update, { passive: true });
    update();
    return () => {
      resize.disconnect();
      rail.removeEventListener('scroll', update);
    };
  }, [railId, count]);

  const move = (direction: number) => {
    const rail = document.getElementById(railId);
    if (!rail) return;
    rail.scrollBy({
      left: direction * Math.max(1, rail.clientWidth * 0.88),
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  };

  return (
    <div role="group" className="cinex-rail-controls" aria-label={label + ' navigation'}
      hidden={!edges.back && !edges.next}>
      <button type="button" aria-controls={railId} aria-disabled={!edges.back}
        aria-label={'Previous ' + label} onClick={() => { if (edges.back) move(-1); }}>
        <ChevronLeft size={19} aria-hidden="true" />
      </button>
      <button type="button" aria-controls={railId} aria-disabled={!edges.next}
        aria-label={'Next ' + label} onClick={() => { if (edges.next) move(1); }}>
        <ChevronRight size={19} aria-hidden="true" />
      </button>
    </div>
  );
}
