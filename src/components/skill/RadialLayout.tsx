"use client"

import { SkillObject } from '@/content/types'
import { useCallback, useEffect, useMemo, useRef } from 'react'
import Icon from '../ui/Icon';

interface RadialLayoutProps {
    skills: SkillObject[];
}

// The wheel eases toward its wheel-driven target with frame-rate independent
// exponential smoothing (same idea as OptionWheel's runFrame).
const SMOOTHING = 200; // ms time-constant for the ease
const TILT_DEG = 100; // how tightly the column curls sideways into an arc
const STEP_PX = 500; // px between two neighboring icons at rest — independent of stage size
const WHEEL_SENSITIVITY = 200; // deltaY per one full index step
const ICON_SIZE = 22;

const FADE = 0.6; // opacity lost per unit of distance from center
const MIN_OPACITY = 0;
const BLUR_PER_DIST = 4.5; // px of blur per unit of distance from center
const BASE_SCALE = 0.7;
const SCALE_BOOST = 0.6; // added on top of BASE_SCALE at distance 0
const LABEL_WINDOW = 0.6; // distance beyond which the name label is fully hidden

export const RadialLayout = ({ skills }: RadialLayoutProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const labelRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const posRef = useRef(0);
  const targetRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastRef = useRef(0);

  const count = skills.length;

  const geometry = useMemo(() => {
    const tiltRad = (TILT_DEG * Math.PI) / 180;
    const R = tiltRad > 0.0005 ? STEP_PX / tiltRad : 0;
    return { tiltRad, R };
  }, []);

  // Single rAF loop: eases the continuous wheel position toward its wheel
  // target, then lays every icon out along the vertical arc based on its
  // distance from that position — closer icons sit bigger, sharper and more
  // opaque; farther ones drift sideways, shrink and blur.
  const runFrame = useCallback((now: number) => {
    const dt = Math.min((now - lastRef.current) / 1000, 0.05);
    lastRef.current = now;
    const tau = Math.max(SMOOTHING, 1) / 1000;
    const k = 1 - Math.exp(-dt / tau);

    const target = targetRef.current;
    const cur = posRef.current;
    let next = cur + (target - cur) * k;
    const settled = Math.abs(target - next) < 0.001;
    if (settled) next = target;
    posRef.current = next;

    const { tiltRad, R } = geometry;
    const els = itemRefs.current;
    const labels = labelRefs.current;

    for (let i = 0; i < count; i++) {
      const el = els[i];
      if (!el) continue;
      const d = i - next;
      const dist = Math.abs(d);

      const ang = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, d * tiltRad));
      const y = R * Math.sin(ang); // px offset from stage center
      const x = -R * (1 - Math.cos(ang)); // px offset from stage center
      const rot = (ang * 180) / Math.PI;

      const scale = BASE_SCALE + SCALE_BOOST * Math.max(0, 1 - dist);
      const opacity = Math.max(MIN_OPACITY, 1 - dist * FADE);
      const blur = dist * BLUR_PER_DIST;
      el.style.opacity = String(opacity);
      el.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : 'none';
      el.style.transform = `translate(-50%, -50%) translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`;

      const label = labels[i];
      if (label) {
        label.style.opacity = String(Math.max(0, 1 - dist / LABEL_WINDOW));
      }
    }

    rafRef.current = settled ? null : requestAnimationFrame(runFrame);
  }, [count, geometry]);

  const startLoop = useCallback(() => {
    if (rafRef.current != null) return;
    lastRef.current = performance.now();
    rafRef.current = requestAnimationFrame(runFrame);
  }, [runFrame]);

  // The stage is pinned (position: sticky) at the vertical center of the
  // viewport by the wrapping spacer below. Wheel scrolling only drives the
  // wheel — freezing the page via preventDefault — once the stage is
  // actually sitting at that centered, stuck position; while it's still
  // approaching or has finished, native scroll is left alone so the page
  // glides it into place / carries it away normally. Reaching either end of
  // the skill list also releases capture, letting the page scroll on.
  useEffect(() => {
    const el = containerRef.current;
    if (!el || count < 2) return;

    const isCentered = () => {
      const rect = el.getBoundingClientRect();
      const viewportCenter = window.innerHeight / 2;
      const stageCenter = rect.top + rect.height / 2;
      return Math.abs(stageCenter - viewportCenter) < window.innerHeight * 0.12;
    };

    const onWheel = (e: WheelEvent) => {
      if (!isCentered()) return;

      const target = targetRef.current;
      const atEnd = target >= count - 1 - 0.001;
      const atStart = target <= 0.001;
      if ((e.deltaY > 0 && atEnd) || (e.deltaY < 0 && atStart)) return;

      e.preventDefault();
      const step = Math.max(-1, Math.min(1, e.deltaY / WHEEL_SENSITIVITY));
      targetRef.current = Math.min(Math.max(target + step, 0), count - 1);
      startLoop();
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [count, startLoop]);

  useEffect(() => () => {
    if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
  }, []);

  return (
    // Spacer gives the sticky stage room to hold its centered position while
    // the wheel is being scrolled through; it isn't consumed by real scroll
    // until the wheel itself lets go (see the wheel handler above).
    <div className="relative" style={{ minHeight: '200vh' }}>
      <div ref={containerRef} className="sticky top-1/2 w-full h-100 -translate-y-1/2">
        {skills.map((skill, i) => (
          <div
            key={skill.name}
            ref={el => { itemRefs.current[i] = el; }}
            className="absolute left-1/2 top-1/2 will-change-[transform,opacity,filter]"
          >
            <Icon size={ICON_SIZE} name={skill.name} />
            <span
              ref={el => { labelRefs.current[i] = el; }}
              className="pointer-events-none absolute left-full top-1/2 ml-3 -translate-y-1/2 whitespace-nowrap text-sm font-medium opacity-0"
            >
              {skill.name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
