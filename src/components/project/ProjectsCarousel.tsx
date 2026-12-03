"use client"

import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import type { ProjectContent } from '../../content/types'
import ProjectCard from './ProjectCard'

interface ProjectsCarouselProps {
  projects: ProjectContent[];
  onOpenDetails: (slug: string) => void;
  /** Full turns the ring makes during the intro (0.5 = half a turn, 2 = two turns). */
  introSpins?: number;
}

// From md up: scroll-driven, on normal page scroll (the stage is sticky). Only real project cards.
// On phones it is a plain horizontal scroller instead.
//   1. stack  the cards are piled in the centre, barely fanned
//   2. ring   they burst out into a small ring that turns a little
//   3. wheel  close-up of a very large circle whose centre is off-screen to the left:
//             the project in focus in the middle, the previous one leaving at the top,
//             the next one waiting at the bottom. Scrolling down turns the wheel, so
//             cards travel up along the arc, from bottom to top.

const INTRO_SPINS = 1;         // default full turns of the ring during the intro
const INTRO_VH = 400;             // scroll distance (vh) for stack -> ring -> wheel...
const INTRO_VH_PER_SPIN = 60;     // ...plus this much per full turn, so many spins don't feel rushed
const SCROLL_PER_PROJECT_VH = 50; // scroll distance (vh) to move to the next project
const SMOOTHING_MS = 40;         // follow-lag behind the scroll position

const STACK_SCALE = 0.55;         // card size while stacked
const WHEEL_RADIUS = 1.6;         // wheel radius, in stage heights
const NEIGHBOUR_SPACE = 32;       // px of empty space between the focused card and its neighbours
const NEIGHBOUR_SCALE = 0.72;     // size of the cards one step away from focus
const BLUR_PER_STEP = 0;        // px of blur per step away from focus

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2) // easeInOutCubic
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
// progress of `u` through the window [a, b], eased
const phase = (u: number, a: number, b: number) => ease(clamp01((u - a) / (b - a)))

export default function ProjectsCarousel({ projects, onOpenDetails, introSpins = INTRO_SPINS }: ProjectsCarouselProps) {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const cardRefs = useRef<(HTMLDivElement | null)[]>([])
  const [active, setActive] = useState(0)
  const [onWheel, setOnWheel] = useState(false)

  const count = projects.length
  const introVh = INTRO_VH + Math.max(0, introSpins) * INTRO_VH_PER_SPIN
  const introShare = introVh / (introVh + Math.max(count - 1, 1) * SCROLL_PER_PROJECT_VH)

  useEffect(() => {
    const wrapper = wrapperRef.current
    const stage = stageRef.current
    if (!wrapper || !stage || count === 0) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let u = 0, target = 0
    let raf: number | null = null
    let last = performance.now()
    let lastActive = -1, lastOn = false

    const readScroll = () => {
      const rect = wrapper.getBoundingClientRect()
      const travel = rect.height - window.innerHeight
      target = travel > 0 ? clamp01(-rect.top / travel) : 0
    }

    const render = () => {
      const W = stage.clientWidth, H = stage.clientHeight
      const cardW = cardRefs.current[0]?.offsetWidth ?? 500
      const a = introShare

      const toRing = phase(u, a * 0.1, a * 0.45)   // stack -> ring
      const toWheel = phase(u, a * 0.6, a)          // ring -> close-up wheel
      const spin = introSpins * Math.PI * 2 * phase(u, a * 0.15, a * 0.65) // the ring's turns

      // small ring
      const ringR = Math.min(W, H) * (W < 640 ? 0.26 : 0.2)
      const ringItem = Math.min(ringR * 0.9, cardW * 0.4) // card width on the ring, px
      // close-up wheel
      const R = H * WHEEL_RADIUS
      // neighbours sit just below/above the focused card, so they peek in from the edges
      const cardH = cardRefs.current[0]?.offsetHeight ?? 450
      const gap = (cardH * (1 + NEIGHBOUR_SCALE)) / 2 + NEIGHBOUR_SPACE
      const step = Math.asin(Math.min(1, gap / R)) // angle between two cards
      // wheel position in projects; it holds still on each project before turning
      const raw = clamp01((u - a) / (1 - a)) * (count - 1)
      const whole = Math.min(Math.floor(raw), Math.max(count - 2, 0))
      const pos = whole + ease(clamp01((raw - whole - 0.2) / 0.6))
      const mid = (count - 1) / 2

      for (let i = 0; i < count; i++) {
        const el = cardRefs.current[i]
        if (!el) continue

        // stack
        let x = (i - mid) * 6, y = (i - mid) * -6
        const rot = lerp((i - mid) * 2, 0, toRing)
        let scale = STACK_SCALE
        // ring
        const ringAng = -Math.PI / 2 + (i / count) * Math.PI * 2 + spin
        x = lerp(x, Math.cos(ringAng) * ringR, toRing)
        y = lerp(y, Math.sin(ringAng) * ringR, toRing)
        scale = lerp(scale, ringItem / cardW, toRing)
        // wheel
        const d = i - pos // >0: below (coming up), <0: above (leaving)
        const dist = Math.abs(d)
        x = lerp(x, R * (Math.cos(d * step) - 1), toWheel) // the arc bends away to the left
        y = lerp(y, R * Math.sin(d * step), toWheel)
        scale = lerp(scale, 1 - (1 - NEIGHBOUR_SCALE) * Math.min(dist, 1.6), toWheel)
        const blur = dist * BLUR_PER_STEP * toWheel
        const opacity = lerp(1, clamp01(1.5 - dist * 0.55), toWheel)

        el.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`
        el.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : 'none'
        el.style.opacity = opacity.toFixed(3)
        el.style.zIndex = String(toWheel > 0.5 ? 100 - Math.round(dist * 10) : count - i)
      }

      const nowOn = toWheel > 0.98
      const nowActive = Math.min(count - 1, Math.max(0, Math.round(pos)))
      if (nowOn !== lastOn) { lastOn = nowOn; setOnWheel(nowOn) }
      if (nowActive !== lastActive) { lastActive = nowActive; setActive(nowActive) }
    }

    const frame = (now: number) => {
      const dt = Math.min(now - last, 50)
      last = now
      const k = reduceMotion ? 1 : 1 - Math.exp(-dt / SMOOTHING_MS)
      u += (target - u) * k
      const settled = Math.abs(target - u) < 0.00005
      if (settled) u = target
      render()
      raf = settled ? null : requestAnimationFrame(frame)
    }

    const wake = () => {
      readScroll()
      if (raf == null) {
        last = performance.now()
        raf = requestAnimationFrame(frame)
      }
    }
    const onResize = () => { render(); wake() }

    readScroll()
    u = target
    render()
    window.addEventListener('scroll', wake, { passive: true })
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('scroll', wake)
      window.removeEventListener('resize', onResize)
      if (raf != null) cancelAnimationFrame(raf)
    }
  }, [count, introShare, introSpins])

  // Scroll the page so a given project is in focus
  const goTo = (i: number) => {
    const wrapper = wrapperRef.current
    if (!wrapper) return
    const travel = wrapper.offsetHeight - window.innerHeight
    const u = introShare + (i / Math.max(count - 1, 1)) * (1 - introShare)
    const top = wrapper.getBoundingClientRect().top + window.scrollY + u * travel
    window.scrollTo({ top, behavior: 'smooth' })
  }

  return (
    <>
      {/* Phones: vertical page scroll slides the cards sideways */}
      <MobileTrack projects={projects} onOpenDetails={onOpenDetails} />

      {/* Tablets and up: the scroll-driven stack -> ring -> wheel */}
      <div
        ref={wrapperRef}
        data-projects-carousel
        className="relative hidden w-full md:block"
        style={{ height: `calc(100vh + ${introVh + Math.max(count - 1, 0) * SCROLL_PER_PROJECT_VH}vh)` }}
      >
        <div ref={stageRef} className="sticky top-0 h-screen w-full overflow-hidden">
          {projects.map((p, i) => (
            <div
              key={p.slug}
              ref={el => { cardRefs.current[i] = el }}
              className="absolute left-1/2 top-1/2 w-[min(34rem,88%)] will-change-[transform,filter,opacity]"
              style={{
                transform: `translate(-50%, -50%) scale(${STACK_SCALE})`,
                pointerEvents: onWheel && i === active ? 'auto' : 'none',
              }}
              aria-hidden={onWheel && i !== active}
            >
              <ProjectCard
                project={p}
                isContainerVisible
                onOpenDetails={() => onOpenDetails(p.slug)}
                onCloseDetails={() => {}}
              />
            </div>
          ))}

          {/* Position dots: visible once the wheel is in close-up */}
          <div
            className="absolute right-6 top-1/2 flex -translate-y-1/2 flex-col items-center gap-3 transition-opacity duration-300"
            style={{ opacity: onWheel ? 1 : 0, pointerEvents: onWheel ? 'auto' : 'none' }}
          >
            {projects.map((p, i) => (
              <button
                key={p.slug}
                onClick={() => goTo(i)}
                aria-label={`Show ${p.name}`}
                aria-current={i === active}
                className={`w-2.5 rounded-full transition-all duration-300 ${i === active ? 'h-8 bg-brand' : 'h-2.5 bg-brand-muted/50 hover:bg-brand-muted'}`}
              />
            ))}
          </div>
        </div>
      </div>
    </>
  )
}

// Phones: the stage is pinned (sticky) while its tall wrapper scrolls past, and the
// page's vertical scroll progress is turned into a horizontal slide of the card row.
// Widths are in vw on purpose: the page's centred flex layout sizes this section from
// its content, so % widths would let the row stretch the whole page.
const MOBILE_SCROLL_PER_CARD_VH = 70 // page scroll (vh) to slide one card across

function MobileTrack({ projects, onOpenDetails }: ProjectsCarouselProps) {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const [distance, setDistance] = useState(0) // px the row slides from first card to last

  // How far to slide: from the first card centred to the last card centred
  useEffect(() => {
    const measure = () => {
      const track = trackRef.current, stage = stageRef.current
      if (!track || !stage) return
      const cards = track.children
      if (cards.length < 2) { setDistance(0); return }
      const first = cards[0] as HTMLElement, last = cards[cards.length - 1] as HTMLElement
      setDistance(last.offsetLeft - first.offsetLeft)
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [projects.length])

  const { scrollYProgress } = useScroll({ target: wrapperRef, offset: ['start start', 'end end'] })
  const x = useTransform(scrollYProgress, [0, 1], [0, -distance])

  return (
    <div
      ref={wrapperRef}
      data-projects-mobile
      className="relative md:hidden"
      style={{ height: `calc(100vh + ${Math.max(projects.length - 1, 0) * MOBILE_SCROLL_PER_CARD_VH}vh)` }}
    >
      <div ref={stageRef} className="sticky top-0 flex h-screen w-[calc(100vw-2rem)] items-center overflow-hidden">
        <motion.div
          ref={trackRef}
          style={{ x }}
          className="flex gap-4 px-[calc((100vw-2rem-80vw)/2)] will-change-transform"
        >
          {projects.map((p) => (
            <div key={p.slug} className="w-[80vw] flex-none">
              <ProjectCard
                project={p}
                isContainerVisible
                onOpenDetails={() => onOpenDetails(p.slug)}
                onCloseDetails={() => {}}
              />
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  )
}
