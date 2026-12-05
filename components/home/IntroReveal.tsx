"use client";

import { useEffect, useRef, useState } from "react";
import { Container } from "@/components/shared/composite";

type IntroRevealProps = {
  /** DOM id for landmark / deep-link targeting. */
  id?: string;
};

/**
 * Full-viewport intro section between the hero and projects.
 * Copy fades in smoothly when the section scrolls into view.
 */
export function IntroReveal({ id = "hero-intro" }: IntroRevealProps) {
  const textRef = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const element = textRef.current;
    if (!element) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.35,
        rootMargin: "0px 0px -8% 0px",
      },
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <section id={id} className="w-full bg-white text-black">
      <div className="flex min-h-[100svh] w-full flex-col justify-center py-16 sm:py-20 md:py-24">
        <Container>
          <div
            ref={textRef}
            className={`flex w-full max-w-[90%] flex-col gap-8 text-left text-xl leading-relaxed text-black/80 transition-all duration-1000 ease-out sm:text-2xl sm:leading-relaxed md:gap-10 md:text-3xl md:leading-relaxed lg:w-9/10 lg:text-4xl lg:leading-snug ${isVisible
              ? "translate-y-0 scale-100 blur-0 opacity-100"
              : "translate-y-8 scale-[0.98] blur-sm opacity-0"
              }`}
            style={{ fontFamily: "var(--font-gabarito)" }}
          >
            <p>
              Currently I work for Air India, Digital & Tech
              <br />
              where my role spans to <br />
              designing in Figma & building frontend<br />
              for airindia.com.
            </p>
          </div>
        </Container>
      </div>
    </section>
  );
}
