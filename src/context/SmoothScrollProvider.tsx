"use client"

import { useEffect } from "react";
import { ReactLenis, useLenis } from "lenis/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Drives Lenis's raf loop from GSAP's ticker instead of its own (GSAP's recommended Lenis
// integration) so both share one clock, and tells ScrollTrigger to recompute on every Lenis
// scroll tick instead of relying on native scroll events alone.
function LenisTicker() {
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;

    // Lenis caches the page's scrollable height (its "limit") and only recomputes it on
    // window resize — but several sections here grow the page well after mount (About's
    // body only mounts once scrolled near, etc.). A ResizeObserver on documentElement/body
    // doesn't catch this: their own box size stays pinned to the viewport even as
    // scrollHeight grows, so it never fires. Instead just compare scrollHeight every frame
    // (already running, via the ticker below) and resize Lenis when it actually changes.
    //
    // On mobile, scrollHeight also wobbles by the address-bar's height as it collapses/
    // expands during scroll (most sections size themselves with 100vh/h-screen) — calling
    // lenis.resize() on every such wobble was itself causing a visible reposition right when
    // you reverse direction (the moment the toolbar tends to toggle). Only resync Lenis once
    // the change is bigger than that wobble, i.e. an actual content height change.
    const TOOLBAR_WOBBLE_PX = 150;
    let lastHeight = document.documentElement.scrollHeight;

    const update = (time: number) => {
      // gsap.ticker reports seconds; Lenis expects milliseconds.
      lenis.raf(time * 1000);

      const height = document.documentElement.scrollHeight;
      if (Math.abs(height - lastHeight) > TOOLBAR_WOBBLE_PX) {
        lastHeight = height;
        lenis.resize();
      }
    };
    const onScroll = () => ScrollTrigger.update();

    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);
    lenis.on("scroll", onScroll);

    return () => {
      gsap.ticker.remove(update);
      lenis.off("scroll", onScroll);
    };
  }, [lenis]);

  return null;
}

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  return (
    <ReactLenis root options={{ autoRaf: false }}>
      <LenisTicker />
      {children}
    </ReactLenis>
  );
}
