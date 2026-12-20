"use client"

import { SkillObject } from '@/content/types'
import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { useLenis } from 'lenis/react'
import Icon from '../ui/Icon';

export interface SkillCategory {
  label: string;
  skills: SkillObject[];
}

interface SkillsWheelProps {
  categories: SkillCategory[];
  /** Small heading above the category menu */
  menuTitle?: string;
}

// Skills, one category after another, all driven by normal page scroll:
//
//   wheel   each category has its own ring, pinned to the screen (sticky) while you
//           scroll through it; the ring turns one skill at a time, the skill in focus
//           big on the right, the far side tiny
//   snake   between two categories the page scrolls on, and the NEXT category's skills
//           slither down to their ring as a chain, swinging left and right in an S
//           (follow-the-leader: each skill trails the one before it, so they bunch up
//           in the turns). Each skill ends exactly on its own slot of the next ring.
//
// Everything is computed from the scroll position, so scrolling back up replays it
// in reverse.

const SCROLL_PER_SKILL_VH = 60; // page scroll (vh) to turn a ring by one skill
const HOLD_VH = 40;             // page scroll (vh) a ring stays still on its first and on its last skill
const ARRIVAL_SPIN_VH = 120;     // page scroll (vh) for the chain's turn around the ring after the S
const EXIT_SPIN_VH = 120;        // page scroll (vh) for the full turn a ring makes, fading out, before the next S
const TRANSITION_VH = 100;      // extra page scroll (vh) for the snake between two rings
const SMOOTHING_MS = 90;        // follow-lag behind the scroll position
const RADIUS = 0.36;            // ring radius as a share of the stage's smaller side
const ICON_SIZE = 20;           // base Icon size (Tailwind units, 24 = 6rem)
const MIN_SCALE = 0.14;         // ring: scale on the far side
const MAX_SCALE = 1.25;         // ring: scale at the focus point
const FALLOFF = 3;              // ring: higher = size drops faster away from the focus
const MIN_SLOTS = 6;            // small categories still spread as if the ring had this many

const SNAKE_TURNS = 2;          // half-swings of the S between two rings (even = ends on the side it started)
const SNAKE_SWING = 0.34;       // how far the S swings left/right, as a share of the width
const SNAKE_GAP = 110;          // px of vertical travel between two skills in the chain
const SNAKE_SCALE = 0.55;       // size of the chain's leading skill (the others taper)

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => { const c = clamp01(t); return c * c * (3 - 2 * c); };
const ringScale = (angle: number) =>
  MIN_SCALE + (MAX_SCALE - MIN_SCALE) * Math.pow((1 + Math.cos(angle)) / 2, FALLOFF);

export const SkillsWheel = ({ categories, menuTitle = 'Categories' }: SkillsWheelProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const wheelRefs = useRef<(HTMLDivElement | null)[]>([]);    // tall wrapper of each ring
  const stageRefs = useRef<(HTMLDivElement | null)[]>([]);    // sticky stage of each ring
  const gapRefs = useRef<(HTMLDivElement | null)[]>([]);      // spacer after each ring (snake travel)
  const labelRefs = useRef<(HTMLDivElement | null)[]>([]);    // centre label of each ring
  const ringRefs = useRef<(HTMLDivElement | null)[][]>([]);   // [category][skill] on the rings
  const snakeRefs = useRef<(HTMLDivElement | null)[][]>([]);  // [category][skill] in the chains
  const menuRef = useRef<HTMLUListElement>(null);
  const lenis = useLenis();

  const [focus, setFocus] = useState<number[]>(() => categories.map(() => 0)); // skill in focus per ring
  const [activeCat, setActiveCat] = useState(0);
  const [menuVisible, setMenuVisible] = useState(false);

  const count = categories.length;
  const sizes = useMemo(() => categories.map(c => c.skills.length), [categories]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || count === 0) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let y = 0, target = 0;   // scroll position relative to the container's top (smoothed / wanted)
    let raf: number | null = null;
    let last = performance.now();
    const lastFocus = categories.map(() => -1);
    let lastActive = -1, lastMenu = false;

    // layout, re-measured on resize
    let vh = 0, W = 0, R = 0, cx = 0, H = 0;
    let tops: number[] = [], heights: number[] = [], gapH: number[] = [];
    const measure = () => {
      vh = window.innerHeight;
      W = container.clientWidth;
      H = container.offsetHeight;
      cx = W / 2;
      const stage = stageRefs.current[0];
      R = Math.min(stage?.clientWidth ?? W, stage?.clientHeight ?? vh) * RADIUS;
      tops = wheelRefs.current.map(el => el?.offsetTop ?? 0);
      heights = wheelRefs.current.map(el => el?.offsetHeight ?? 0);
      gapH = gapRefs.current.map(el => el?.offsetHeight ?? 0);
    };

    const readScroll = () => {
      target = window.scrollY - (container.getBoundingClientRect().top + window.scrollY);
    };

    // Snake between ring t and ring t+1. Its path, in container coordinates, runs from
    // the focus point of ring t (where that ring sits when it stops being pinned) down
    // to the focus point of ring t+1 (where it sits just before it gets pinned). That
    // vertical distance equals the scroll distance in between, so the head of the chain
    // stays around the middle of the screen while the page moves down.
    const snakePath = (t: number, s: number) => {
      const yA = tops[t] + heights[t] - vh / 2;
      const yB = tops[t + 1] + vh / 2;
      const swing = lerp(R, Math.max(R, W * SNAKE_SWING), Math.sin(Math.PI * s)); // ends at the ring radius
      return { x: cx + swing * Math.cos(Math.PI * SNAKE_TURNS * s), y: lerp(yA, yB, s) };
    };

    const render = () => {
      // which ring / transition we're in, for the menu
      let active = 0;
      for (let c = 1; c < count; c++) if (y >= tops[c] - (gapH[c - 1] + vh) / 2) active = c;
      if (active !== lastActive) { lastActive = active; setActiveCat(active); }
      const showMenu = y > -vh * 0.4 && y < H - vh * 0.6;
      if (showMenu !== lastMenu) { lastMenu = showMenu; setMenuVisible(showMenu); }

      // Each later category's skills ride one track: first the S down the page (track
      // 0..1, in page coordinates), then straight on around the next ring (track 1..2 is
      // one full turn, in the ring's own coordinates since the ring is pinned by then).
      // They ride it as a train, each a fixed gap behind the one before, and each stops
      // when it reaches its own slot: the head goes all the way round, the others stop
      // short in turn, which leaves them spread around the ring in order.
      type Arrival = { state: 'hidden' | 'moving' | 'settled'; angle: number; scale: number };
      const arrival: Arrival[][] = sizes.map(n =>
        Array.from({ length: n }, (): Arrival => ({ state: 'settled', angle: 0, scale: 1 })));
      const settledAll: boolean[] = categories.map(() => true);

      for (let t = 0; t < count - 1; t++) {
        const c = t + 1;
        const n = sizes[c];
        const D = gapH[t] + vh;                            // scroll (and vertical) length of the S
        const spinLen = (ARRIVAL_SPIN_VH / 100) * vh;      // scroll length of the turn around the ring
        const sc = y - (tops[t] + heights[t] - vh);        // scroll since ring t stopped being pinned

        const slots = Math.max(n, MIN_SLOTS);
        const g = SNAKE_GAP / D;                           // gap between two skills, in track units
        const finalU = (j: number) => 2 - j / slots;       // track position of skill j's slot
        let hEnd = 0;
        for (let j = 0; j < n; j++) hEnd = Math.max(hEnd, finalU(j) + j * g);

        // the head reaches the ring's focus point exactly when the ring gets pinned, then
        // the turn eases in and out: on screen the chain arrives gently (the page carries
        // the S, so it barely moves on screen at the end), speeds up round the ring,
        // then glides to a stop
        const q = clamp01((sc - D) / spinLen);
        const head = sc <= D ? clamp01(sc / D) : 1 + (hEnd - 1) * smooth(q);
        const shift = Math.max(0, sc - D);                 // the S's tail follows the pinned ring down
        settledAll[c] = q > 0.98;

        for (let j = 0; j < n; j++) {
          const el = snakeRefs.current[c]?.[j];
          const u = Math.min(finalU(j), head - j * g);
          const chainScale = SNAKE_SCALE * (1 - Math.min(j, 6) * 0.06);
          const a = arrival[c][j];

          if (u > 0 && u < 1) {
            // on the S, in page coordinates
            a.state = 'hidden';
            if (el) {
              const pt = snakePath(t, u);
              const scale = chainScale * smooth(u / 0.06);
              el.style.opacity = '1';
              el.style.transform = `translate(-50%, -50%) translate(${pt.x.toFixed(1)}px, ${(pt.y + shift).toFixed(1)}px) scale(${scale.toFixed(3)})`;
            }
            continue;
          }
          if (el) el.style.opacity = '0';
          if (u <= 0) { a.state = 'hidden'; continue; }

          // around the ring, in ring coordinates: clockwise, the same way the ring turns.
          // Angle 0 is the focus point; skill j stops at j*step - 2π, which is its slot.
          const turned = u - 1;
          a.state = settledAll[c] ? 'settled' : 'moving';
          a.angle = -Math.PI * 2 * turned;
          a.scale = lerp(chainScale, ringScale(a.angle), smooth(turned / 0.25));
        }
      }

      // Rings. Angle 0 is the focus point (right side); scrolling turns the ring so the
      // next skill comes into focus from above. The whole ring fades out as its own
      // snake leaves; the name in the centre shows once every skill has settled.
      for (let c = 0; c < count; c++) {
        const n = sizes[c];
        const step = (Math.PI * 2) / Math.max(n, MIN_SLOTS);
        // the ring turns in the middle of its pinned stretch; it holds still on the first
        // skill once settled and on the last one before its exit turn
        const hold = (HOLD_VH / 100) * vh;
        const spinLen = c > 0 ? (ARRIVAL_SPIN_VH / 100) * vh : 0;
        const exitLen = c < count - 1 ? (EXIT_SPIN_VH / 100) * vh : 0;
        const span = heights[c] - vh - 2 * hold - spinLen - exitLen;
        const pos = span > 0 ? clamp01((y - tops[c] - spinLen - hold) / span) * (n - 1) : 0;
        // exit: at the end of its pinned stretch the ring makes one more full turn, the same
        // way it turns, starting from rest (ease-in) and fading out over the second half
        const exitT = exitLen > 0 ? clamp01((y - (tops[c] + heights[c] - vh - exitLen)) / exitLen) : 0;
        const exitOffset = -Math.PI * 2 * (1 - Math.cos((exitT * Math.PI) / 2)); // easeInSine: no jolt, no whip
        const fade = 1 - smooth((exitT - 0.4) / 0.6);

        for (let i = 0; i < n; i++) {
          const el = ringRefs.current[c]?.[i];
          if (!el) continue;
          const a = arrival[c][i];
          if (a.state === 'hidden') { el.style.opacity = '0'; continue; }
          const angle = a.state === 'moving' ? a.angle : (i - pos) * step + exitOffset;
          const scale = (a.state === 'moving' ? a.scale : ringScale(angle)) * (0.6 + 0.4 * fade);
          el.style.transform = `translate(-50%, -50%) translate(${(Math.cos(angle) * R).toFixed(1)}px, ${(-Math.sin(angle) * R).toFixed(1)}px) scale(${scale.toFixed(3)})`;
          el.style.opacity = fade.toFixed(3);
          el.style.zIndex = String(Math.round(Math.pow((1 + Math.cos(angle)) / 2, FALLOFF) * 100));
        }

        const label = labelRefs.current[c];
        if (label) label.style.opacity = (settledAll[c] && exitT < 0.02 ? 1 : 0).toFixed(3);

        const f = Math.min(n - 1, Math.max(0, Math.round(pos)));
        if (f !== lastFocus[c]) {
          lastFocus[c] = f;
          setFocus(prev => { const next = prev.slice(); next[c] = f; return next; });
        }
      }
    };

    const frame = (now: number) => {
      const dt = Math.min(now - last, 50);
      last = now;
      const k = reduceMotion ? 1 : 1 - Math.exp(-dt / SMOOTHING_MS);
      y += (target - y) * k;
      const settled = Math.abs(target - y) < 0.5;
      if (settled) y = target;
      render();
      raf = settled ? null : requestAnimationFrame(frame);
    };

    const wake = () => {
      readScroll();
      if (raf == null) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    // Mobile browsers fire 'resize' when the address bar collapses/expands on scroll —
    // height-only changes under this threshold are that toolbar wobble, not a real resize,
    // and re-measuring for them is what was causing the reposition-on-scroll bug.
    const RESIZE_WOBBLE_PX = 150;
    let lastW = window.innerWidth, lastH = window.innerHeight;
    const onResize = () => {
      const w = window.innerWidth, h = window.innerHeight;
      if (w === lastW && Math.abs(h - lastH) < RESIZE_WOBBLE_PX) return;
      lastW = w; lastH = h;
      measure(); readScroll(); y = target; render();
    };

    measure();
    readScroll();
    y = target;
    render();
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('scroll', wake);
      window.removeEventListener('resize', onResize);
      if (raf != null) cancelAnimationFrame(raf);
    };
  }, [count, sizes, categories]);

  // On phones the menu is one scrollable row: keep the current category in view
  useEffect(() => {
    const row = menuRef.current;
    const item = row?.children[activeCat] as HTMLElement | undefined;
    if (!row || !item || row.scrollWidth <= row.clientWidth) return;
    row.scrollTo({ left: item.offsetLeft - (row.clientWidth - item.offsetWidth) / 2, behavior: 'smooth' });
  }, [activeCat]);

  // Scroll the page so a category's ring is pinned with its first skill in focus
  const goTo = (c: number) => {
    const container = containerRef.current, wheel = wheelRefs.current[c];
    if (!container || !wheel) return;
    const spin = c > 0 ? (ARRIVAL_SPIN_VH / 100) * window.innerHeight : 0; // land after the arrival turn
    const top = container.getBoundingClientRect().top + window.scrollY + wheel.offsetTop + spin;
    if (lenis) lenis.scrollTo(top);
    else window.scrollTo({ top, behavior: 'smooth' });
  };

  return (
    <div ref={containerRef} data-skills-ring className="relative w-full">
      {categories.map((cat, c) => {
        const current = cat.skills[focus[c] ?? 0];
        return (
          <Fragment key={cat.label}>
            {/* One ring: the wrapper's height is the scroll distance that turns it,
                the stage stays pinned to the screen for that whole distance */}
            <div
              ref={el => { wheelRefs.current[c] = el; }}
              className="relative w-full"
              style={{ height: `calc(100svh + ${Math.max(cat.skills.length - 1, 0) * SCROLL_PER_SKILL_VH + 2 * HOLD_VH + (c > 0 ? ARRIVAL_SPIN_VH : 0) + (c < count - 1 ? EXIT_SPIN_VH : 0)}svh)` }}
            >
              <div ref={el => { stageRefs.current[c] = el; }} className="sticky top-0 h-svh w-full overflow-hidden">
                {cat.skills.map((skill, i) => (
                  <div
                    key={skill.name}
                    ref={el => { (ringRefs.current[c] ??= [])[i] = el; }}
                    className="absolute left-1/2 top-1/2 will-change-[transform,opacity]"
                    style={{ transform: 'translate(-50%, -50%) scale(0)', opacity: 0 }}
                    aria-hidden={i !== (focus[c] ?? 0)}
                  >
                    <Icon size={ICON_SIZE} name={skill.name} />
                  </div>
                ))}

                {/* Centre label: the skill in focus */}
                <div
                  ref={el => { labelRefs.current[c] = el; }}
                  className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center transition-opacity duration-300"
                  style={{ opacity: c === 0 ? 1 : 0 }}
                >
                  <motion.p
                    key={current?.name}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, ease: 'easeOut' }}
                    className="text-3xl font-medium sm:text-5xl"
                  >
                    {current?.name}
                  </motion.p>
                  <p className="mt-2 text-sm tabular-nums opacity-60">
                    {String((focus[c] ?? 0) + 1).padStart(2, '0')} / {String(cat.skills.length).padStart(2, '0')}
                  </p>
                </div>
              </div>
            </div>

            {/* Room for the snake down to the next ring */}
            {c < count - 1 && (
              <div ref={el => { gapRefs.current[c] = el; }} style={{ height: `${TRANSITION_VH}svh` }} aria-hidden />
            )}
          </Fragment>
        );
      })}

      {/* The snakes: every category after the first travels down here, in container coordinates */}
      <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden" aria-hidden>
        {categories.slice(1).map((cat, k) =>
          cat.skills.map((skill, j) => (
            <div
              key={`${k + 1}-${skill.name}`}
              ref={el => { (snakeRefs.current[k + 1] ??= [])[j] = el; }}
              className="absolute left-0 top-0 will-change-[transform,opacity]"
              style={{ opacity: 0 }}
            >
              <Icon size={ICON_SIZE} name={skill.name} />
            </div>
          ))
        )}
      </div>

      {/* Category menu: shows where you are and jumps to a category on click. Fixed to the
          screen while the skills are in view: a vertical list on the left from md up,
          a single scrollable row at the bottom on phones. */}
      <nav
        aria-label={menuTitle}
        className="fixed inset-x-4 top-20 z-20 transition-opacity duration-300 md:inset-x-auto md:bottom-auto md:left-0 md:top-1/2 md:w-fit md:min-w-60 md:-translate-y-1/2"
        style={{ opacity: menuVisible ? 1 : 0, pointerEvents: menuVisible ? 'auto' : 'none' }}
      >
        {/* <p className="mb-2 hidden text-xs font-medium text-brand md:block md:pl-6">{menuTitle}</p> */}
        <ul ref={menuRef} className="flex overflow-x-auto no-scrollbar md:block md:overflow-visible">
          {categories.map((c, i) => {
            const isActive = i === activeCat;
            const tone = isActive ? 'text-brand' : 'text-ui-text/60 group-hover:text-ui-text';
            return (
              <li key={c.label} className="flex-none border-ui-border first:border-l-0 first:border-t-0 max-md:border-l md:border-t">
                <button
                  onClick={() => goTo(i)}
                  aria-current={isActive ? 'true' : undefined}
                  className="group flex w-full items-baseline gap-2 px-3 py-2 text-left md:gap-3 md:pl-6 md:pr-6"
                >
                  {/* <sup className={`text-[0.6rem] tabular-nums transition-colors duration-300 ${tone} opacity-70`}>{String(i).padStart(2, '0')}</sup> */}
                  <span className={`whitespace-nowrap text-base transition-colors duration-300 md:text-xl ${tone}`}>{c.label}</span>
                  <span className={`grid size-5 flex-none place-items-center self-center leading-none tabular-nums transition-colors duration-300 ${isActive ? 'border-brand text-brand' : 'border-current text-ui-text opacity-50'}`}>
                    {c.skills.length}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
