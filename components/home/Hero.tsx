"use client";

import { useEffect, useRef, useState } from "react";
import type { NavbarFeatureFlags } from "@/app/constants";
import { HERO_BLUES } from "@/app/constants";
import { Navbar, Container } from "@/components/shared/composite";
import ColorBends from "@/components/animations/ColorBends/ColorBends";
import ShapeGrid from "@/components/animations/ShapeGrid/ShapeGrid";

type HeroProps = {
  navFeatureFlags: NavbarFeatureFlags;
};

/** Scroll distance in viewport heights for the sticky hero stage. */
const HERO_SCROLL_VH = 2.75;

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

/**
 * Sticky hero: headline fades out, intro fades fully in, then a short hold
 * keeps the intro at full opacity before the stage releases to the next section.
 */
export function Hero({ navFeatureFlags }: HeroProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [viewportHeight, setViewportHeight] = useState(0);
  const [isHeroVisible, setIsHeroVisible] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const syncViewportHeight = () => {
      setViewportHeight(window.innerHeight);
    };

    syncViewportHeight();
    window.addEventListener("resize", syncViewportHeight);

    return () => {
      window.removeEventListener("resize", syncViewportHeight);
    };
  }, []);

  // Browsers restore mid-page scroll on reload — force the sticky hero to start at the top
  // unless the URL has an in-page hash (e.g. /#work).
  useEffect(() => {
    if ("scrollRestoration" in history) {
      history.scrollRestoration = "manual";
    }

    if (window.location.hash) return;

    const resetToStart = () => {
      window.scrollTo(0, 0);
      setScrollProgress(0);
    };

    resetToStart();
    // Run again after paint — some browsers restore scroll after the first effect.
    const frame = window.requestAnimationFrame(resetToStart);
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) resetToStart();
    };
    window.addEventListener("pageshow", onPageShow);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => {
      setReduceMotion(motionQuery.matches);
    };

    syncMotion();
    motionQuery.addEventListener("change", syncMotion);

    return () => {
      motionQuery.removeEventListener("change", syncMotion);
    };
  }, []);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setIsHeroVisible(true);
    });

    return () => {
      window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    if (reduceMotion) {
      setScrollProgress(0);
      return;
    }

    let ticking = false;

    const updateProgress = () => {
      ticking = false;
      const rect = section.getBoundingClientRect();
      const scrollable = Math.max(section.offsetHeight - window.innerHeight, 1);
      const scrolled = clamp01(-rect.top / scrollable);
      setScrollProgress(scrolled);
    };

    const onScrollOrResize = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize);

    return () => {
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [reduceMotion]);

  // Timeline (of sticky scroll progress):
  // 0.00–0.40  headline fades out
  // 0.25–0.70  intro fades in and reaches full opacity
  // 0.70–1.00  hold intro at full opacity before releasing to the next section
  const headlineOpacity = reduceMotion ? 1 : clamp01(1 - scrollProgress / 0.4);
  const introOpacity = reduceMotion ? 0 : clamp01((scrollProgress - 0.25) / 0.45);
  const headlineActive = headlineOpacity > 0.05;
  const introActive = introOpacity > 0.05;

  const stickyHeight = viewportHeight > 0 ? `${viewportHeight}px` : "100svh";
  const sectionHeight = reduceMotion
    ? stickyHeight
    : `calc(${stickyHeight} * ${HERO_SCROLL_VH})`;

  return (
    <section ref={sectionRef} className="relative w-full" style={{ height: sectionHeight }}>
      {/* Outside overflow-hidden sticky stage so it never clips. Stay pinned until intro is fully settled. */}
      <Navbar
        featureFlags={navFeatureFlags}
        overlay
        hideOnScroll={reduceMotion || scrollProgress >= 0.99}
      />

      <div
        className="sticky top-0 flex w-full flex-col overflow-hidden bg-black"
        style={{ height: stickyHeight }}
      >
        {/* Background Animation */}
        <div className="absolute inset-0">
          <ColorBends
            speed={0.15}
            scale={8}
            frequency={2}
            mouseInfluence={0}
            parallax={0}
            noise={0.01}
            colors={[HERO_BLUES.teal, HERO_BLUES.mid, HERO_BLUES.deep]}
            transparent={false}
          />
        </div>

        {/* Shape grid overlay — transparent so ColorBends shows through */}
        <div className="pointer-events-none absolute inset-0 z-[1]" aria-hidden>
          <ShapeGrid
            shape="square"
            cellSize={48}
            lineWidth={0.75}
            direction="diagonal"
            speed={0.25}
            lineColor="rgba(253,253,253,0.12)"
            hoverColor="rgba(253,253,253,0.85)"
            fillOpacity={0.08}
            backgroundColor="transparent"
            opacity={0.7}
            radius={1.75}
            trail={0.5}
            glow={0.25}
            fade={0.85}
            tiltX={0}
            tiltY={0}
            clickCascade
            intro
          />
        </div>

        {/* Shared content stage — both layers occupy the same centered slot */}
        <div
          className="relative z-10 box-border flex w-full flex-col justify-center pt-[calc(4.5rem+1px)] pb-[max(1rem,env(safe-area-inset-bottom))]"
          style={{ height: stickyHeight }}
        >
          <Container>
            <div className="relative w-full">
              {/* Primary hero copy */}
              <div
                className={`flex w-full flex-col gap-5 transition-[opacity,filter,transform] duration-300 ease-out sm:gap-6 md:gap-7 ${
                  headlineActive ? "" : "pointer-events-none"
                }`}
                style={{
                  opacity: isHeroVisible ? headlineOpacity : 0,
                  filter: headlineOpacity < 1 ? `blur(${(1 - headlineOpacity) * 6}px)` : "none",
                  transform: `translateY(${(1 - headlineOpacity) * -12}px) scale(${0.98 + headlineOpacity * 0.02})`,
                }}
                aria-hidden={!headlineActive}
              >
                <p
                  className={`w-full text-sm font-medium tracking-[0.2em] text-white/80 uppercase transition-all duration-1000 ease-out sm:text-base md:text-lg ${
                    isHeroVisible
                      ? "translate-y-0 scale-100 blur-0 opacity-100"
                      : "translate-y-6 scale-95 blur-sm opacity-0"
                  }`}
                  style={{
                    fontFamily: "var(--font-gabarito), var(--font-hanken), sans-serif",
                    transitionDelay: "40ms",
                    textShadow: "0 1px 2px rgb(0 0 0 / 0.35), 0 4px 16px rgb(0 0 0 / 0.25)",
                  }}
                >
                  Product designer · 5 years of experience
                </p>
                <h1
                  className={`hero-title w-full text-white/80 transition-all duration-1000 ease-out ${
                    isHeroVisible
                      ? "translate-y-0 scale-100 blur-0 opacity-100"
                      : "translate-y-10 scale-95 blur-sm opacity-0"
                  }`}
                  style={{ transitionDelay: "120ms" }}
                >
                  I design digital experiences with an
                  <br className="hidden sm:block" />
                  <span className="sm:hidden"> </span>
                  understanding of how they are built.
                </h1>
              </div>

              {/* Intro copy — fades in fully, then holds before the stage releases */}
              <div
                id="hero-intro"
                className={`absolute inset-0 flex items-center transition-[opacity,filter,transform] duration-300 ease-out ${
                  introActive ? "" : "pointer-events-none"
                }`}
                style={{
                  opacity: introOpacity,
                  filter: introOpacity < 1 ? `blur(${(1 - introOpacity) * 6}px)` : "none",
                  transform: `translateY(${(1 - introOpacity) * 16}px) scale(${0.98 + introOpacity * 0.02})`,
                }}
                aria-hidden={!introActive}
              >
                <p
                  className="w-full max-w-[90%] text-left text-xl leading-relaxed text-white/80 sm:text-2xl sm:leading-relaxed md:text-3xl md:leading-relaxed lg:w-9/10 lg:text-4xl lg:leading-snug"
                  style={{
                    fontFamily: "var(--font-gabarito)",
                    textShadow: "0 1px 2px rgb(0 0 0 / 0.35), 0 4px 16px rgb(0 0 0 / 0.25)",
                  }}
                >
                  Currently I work for Air India, Digital & Tech
                  <br />
                  where my role spans from <br />
                  designing in Figma & building frontend
                  <br />
                  for airindia.com.
                </p>
              </div>
            </div>
          </Container>
        </div>
      </div>
    </section>
  );
}
