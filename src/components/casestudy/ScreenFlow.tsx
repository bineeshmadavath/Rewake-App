import { useLayoutEffect, useRef, useState } from 'react';
import type { FlowScreen } from './PhoneScreens';

const INSET = 10;
const CORNER = 14;

/** Orthogonal path A → B through the row gap, with rounded corners. */
function wrapPath(x1: number, y1: number, x2: number, y2: number, midY: number) {
  if (Math.abs(x2 - x1) < 1) return `M ${x1} ${y1} V ${y2}`;
  const dir = Math.sign(x2 - x1);
  const r = Math.max(0, Math.min(CORNER, Math.abs(x2 - x1) / 2, midY - y1, y2 - midY));
  return [
    `M ${x1} ${y1}`,
    `V ${midY - r}`,
    `Q ${x1} ${midY} ${x1 + dir * r} ${midY}`,
    `H ${x2 - dir * r}`,
    `Q ${x2} ${midY} ${x2} ${midY + r}`,
    `V ${y2}`,
  ].join(' ');
}

export default function ScreenFlow({ items }: { items: FlowScreen[] }) {
  const containerRef = useRef<HTMLOListElement>(null);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const deviceRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [paths, setPaths] = useState<string[]>([]);
  const [box, setBox] = useState({ w: 0, h: 0 });

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const measure = () => {
      const c = container.getBoundingClientRect();
      const cells = itemRefs.current.map((el) => el?.getBoundingClientRect());
      const devices = deviceRefs.current.map((el) => el?.getBoundingClientRect());
      const next: string[] = [];

      for (let i = 0; i < items.length - 1; i++) {
        const a = cells[i], b = cells[i + 1], da = devices[i], db = devices[i + 1];
        if (!a || !b || !da || !db) continue;
        const sameRow = Math.abs(a.top - b.top) < 4;

        if (sameRow) {
          // Horizontal hop across the column gap, at the device's vertical centre
          const y = da.top + da.height / 2 - c.top;
          const x1 = da.right - c.left + INSET;
          const x2 = db.left - c.left - INSET;
          if (x2 - x1 > 12) next.push(`M ${x1} ${y} H ${x2}`);
        } else {
          // Wrap: leave below A's caption, run along the row gap, enter above B
          const x1 = da.left + da.width / 2 - c.left;
          const x2 = db.left + db.width / 2 - c.left;
          const y1 = a.bottom - c.top + INSET;
          const y2 = b.top - c.top - INSET;
          const midY = (a.bottom + b.top) / 2 - c.top;
          if (y2 > y1) next.push(wrapPath(x1, y1, x2, y2, midY));
        }
      }
      setPaths(next);
      setBox({ w: c.width, h: c.height });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(container);
    itemRefs.current.forEach((el) => el && ro.observe(el));
    window.addEventListener('resize', measure);
    document.fonts?.ready.then(measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [items.length]);

  return (
    <ol
      ref={containerRef}
      className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 justify-items-center gap-x-16 gap-y-20"
    >
      <svg
        className="pointer-events-none absolute inset-0 overflow-visible"
        width={box.w}
        height={box.h}
        aria-hidden="true"
      >
        <defs>
          <marker id="flow-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--color-primary-600)" />
          </marker>
        </defs>
        {paths.map((d, i) => (
          <path
            key={i}
            d={d}
            fill="none"
            stroke="var(--color-primary-600)"
            strokeWidth="2"
            strokeDasharray="6 6"
            strokeLinecap="round"
            markerEnd="url(#flow-arrow)"
          />
        ))}
      </svg>

      {items.map((item, i) => (
        <li
          key={item.id}
          ref={(el) => { itemRefs.current[i] = el; }}
          className="relative flex flex-col items-center text-center max-w-60"
        >
          <div ref={(el) => { deviceRefs.current[i] = el; }}>{item.node}</div>
          <p className="mt-5 text-xs font-bold uppercase tracking-widest text-primary-700">{item.label}</p>
          <p className="mt-1 text-sm text-ink-500 leading-relaxed">{item.caption}</p>
        </li>
      ))}
    </ol>
  );
}
