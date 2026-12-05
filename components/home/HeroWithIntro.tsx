"use client";

import type { NavbarFeatureFlags } from "@/app/constants";
import { Hero } from "./Hero";

/**
 * Home entry block. Intro copy now lives inside the sticky hero and
 * crossfades in as the user scrolls through the hero stage.
 */
export function HeroWithIntro({ navFeatureFlags }: { navFeatureFlags: NavbarFeatureFlags }) {
  return <Hero navFeatureFlags={navFeatureFlags} />;
}
