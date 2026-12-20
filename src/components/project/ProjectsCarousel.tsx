"use client"

import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useScroll, useTransform, useMotionValueEvent, type MotionValue } from 'motion/react'
import { useLenis } from 'lenis/react'
import type { ProjectContent } from '../../content/types'
import ProjectCard from './ProjectCard'
import ProjectInfo from './ProjectInfo'
import ProjectImage from './ProjectImage'

interface ProjectsCarouselProps {
  projects: ProjectContent[];
  onOpenDetails: (slug: string) => void;
}

// From md up: a vertical carousel, scroll-driven. The images sit in one tall track that
// scrolls bottom-to-top — it's taller than the stage and overflows past it top and bottom,
// clipped by the viewport. Every row is the same landscape box; the focused one is at full
// scale and every other one is scaled down (not squashed) the further it is from focus. The
// description panel on the right is static: it doesn't move, it just swaps content for
// whichever project is currently centred.
// On phones it is a plain horizontal scroller instead (see MobileTrack).

const SCROLL_PER_PROJECT_VH = 100 // page scroll (vh) to move focus to the next project
const GAP = 24                     // px gap between rows in the track
const MIN_ROW_H = 300               // px floor for each row, in case the stage is short
const MAX_ROW_HEIGHT_FRACTION = 0.78 // row height never exceeds this fraction of the stage height
const MAX_IMAGE_WIDTH_FRACTION = 0.5 // image column width never exceeds this fraction of the stage
const IMAGE_ASPECT = 4 / 3          // width / height of each image — landscape, always wider than tall
const MIN_SCALE = 0.55              // how small an out-of-focus row shrinks to
const HOLD = 0                   // fraction of each project's scroll range spent dwelling in focus (each side)

// Reshapes a linear 0..maxIndex scroll position into one that dwells at each integer: the
// first/last HOLD share of every unit step stays flat at that step's value, and only the
// middle share actually eases toward the next project.
function withDwell(t: number, maxIndex: number): number {
  if (maxIndex <= 0) return 0
  if (t <= 0) return 0
  if (t >= maxIndex) return maxIndex
  const i = Math.floor(t)
  const f = t - i
  if (f <= HOLD) return i
  if (f >= 1 - HOLD) return i + 1
  const x = (f - HOLD) / (1 - 2 * HOLD)
  return i + x * x * (3 - 2 * x) // smoothstep ease through the transition window
}

export default function ProjectsCarousel({ projects, onOpenDetails }: ProjectsCarouselProps) {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const [stageSize, setStageSize] = useState({ w: 0, h: 0 })
  const [active, setActive] = useState(0)
  const lenis = useLenis()

  const count = projects.length
  const maxIndex = Math.max(count - 1, 0)
  // Size the box from its width first, then derive height from IMAGE_ASPECT, so it's always
  // landscape — only fall back to the height cap (and shrink width to match) if that would be
  // too tall for the stage.
  let imageW = stageSize.w * MAX_IMAGE_WIDTH_FRACTION
  let rowH = imageW / IMAGE_ASPECT
  const maxRowH = stageSize.h * MAX_ROW_HEIGHT_FRACTION
  if (rowH > maxRowH) {
    rowH = maxRowH
    imageW = rowH * IMAGE_ASPECT
  }
  rowH = Math.max(rowH, MIN_ROW_H)
  const step = rowH + GAP // distance from one row's centre to the next

  useEffect(() => {
    const measure = () => {
      const stage = stageRef.current
      if (!stage) return
      setStageSize({ w: stage.clientWidth, h: stage.clientHeight })
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  const { scrollYProgress } = useScroll({ target: wrapperRef, offset: ['start start', 'end end'] })
  const rawP = useTransform(scrollYProgress, [0, 1], [0, maxIndex])
  const p = useTransform(rawP, (t) => withDwell(t, maxIndex))
  // Shift the track so position p's row centre lands on the stage's vertical centre.
  const trackY = useTransform(p, (v) => stageSize.h / 2 - (v * step + rowH / 2))
  useMotionValueEvent(p, 'change', (v) => setActive(Math.round(Math.min(maxIndex, Math.max(0, v)))))

  // Scroll the page so a given project is in focus
  const goTo = (i: number) => {
    const wrapper = wrapperRef.current
    if (!wrapper) return
    const travel = wrapper.offsetHeight - window.innerHeight
    const u = maxIndex > 0 ? i / maxIndex : 0
    const top = wrapper.getBoundingClientRect().top + window.scrollY + u * travel
    if (lenis) lenis.scrollTo(top)
    else window.scrollTo({ top, behavior: 'smooth' })
  }

  const focused = projects[active]

  return (
    <>
      {/* Phones: vertical page scroll slides the cards sideways */}
      <MobileTrack projects={projects} onOpenDetails={onOpenDetails} />

      {/* Tablets and up: the scroll-driven vertical carousel */}
      <div
        ref={wrapperRef}
        data-projects-carousel
        className="relative hidden w-full md:block"
        style={{ height: `calc(100vh + ${maxIndex * SCROLL_PER_PROJECT_VH}vh)` }}
      >
        <div ref={stageRef} className="sticky top-0 flex h-screen w-full items-stretch gap-8 overflow-hidden">
          {/* Image track: taller than the stage, scrolls bottom-to-top, clipped by this viewport */}
          <div className="relative h-full shrink-0 overflow-hidden" style={{ width: imageW }}>
            <motion.div style={{ y: trackY }} className="absolute inset-x-0 top-0 flex flex-col gap-6">
              {projects.map((project, i) => (
                <DesktopCarouselRow
                  key={project.slug}
                  project={project}
                  index={i}
                  p={p}
                  rowH={rowH}
                  onClick={() => goTo(i)}
                />
              ))}
            </motion.div>
          </div>

          {/* Description: static, doesn't move — just swaps for whichever project is focused */}
          <div className="min-w-0 flex-1 self-center">
            <AnimatePresence mode="wait">
              {focused && (
                <motion.div
                  key={focused.slug}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <ProjectInfo project={focused} onOpenDetails={() => onOpenDetails(focused.slug)} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Position dots */}
          <div className="absolute right-6 top-1/2 flex -translate-y-1/2 flex-col items-center gap-3">
            {projects.map((project, i) => (
              <button
                key={project.slug}
                onClick={() => goTo(i)}
                aria-label={`Show ${project.name}`}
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

function DesktopCarouselRow({
  project, index: i, p, rowH, onClick,
}: {
  project: ProjectContent
  index: number
  p: MotionValue<number>
  rowH: number
  onClick: () => void
}) {
  // 1 right at this project's own position, decaying to MIN_SCALE by the time focus has
  // moved a full step away — the box itself never resizes, only its scale changes.
  const scale = useTransform(p, (v) => {
    const closeness = Math.max(0, 1 - Math.abs(v - i))
    return MIN_SCALE + (1 - MIN_SCALE) * closeness
  })

  return (
    <motion.div
      style={{ height: rowH, scale }}
      className="relative w-full shrink-0 cursor-pointer overflow-hidden"
      onClick={onClick}
    >
      <ProjectImage project={project} sizes="(max-width: 767px) 100vw, 50vw" className="object-cover" />
    </motion.div>
  )
}

// Phones: the stage is pinned (sticky) while its tall wrapper scrolls past, and the
// page's vertical scroll progress is turned into a horizontal slide of the card row.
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
    >
      <div ref={stageRef} className="flex flex-col gap-10 top-0 w-full items-center overflow-hidden">
          {projects.map((p) => (
            <div key={p.slug} className="flex-none">
              <ProjectCard
                project={p}
                isContainerVisible
                onOpenDetails={() => onOpenDetails(p.slug)}
              />
            </div>
          ))}
      </div>
    </div>
  )
}
