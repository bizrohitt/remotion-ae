'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

const CONFIG = {
  heroScaleEnd: 0.36,
  heroRadiusEnd: 16,
  heroTranslateXEnd: 0.28,
  heroShadowEnd: 24,

  gridFade: 0.5,
  bracketsFade: 0.4,
  timelineFade: 0.3,

  aeTextEndRem: 6.25,
};

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

// ease-out cubic
function easeOut(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

// ease-in-out cubic
function easeInOut(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp01(t);
}

export interface HeroParallax {
  morphProgress: number;
  heroScale: number;
  heroTranslateX: number;
  heroRadius: number;
  heroShadow: number;
  gridOpacity: number;
  bracketsOpacity: number;
  timelineOpacity: number;
  aeTextSize: string;
  morphComplete: boolean;
  heroScrollY: number;
}

export function useHeroParallax(): HeroParallax {
  const rafRef = useRef<number>(0);

  const [state, setState] = useState<HeroParallax>({
    morphProgress: 0,
    heroScale: 1,
    heroTranslateX: 0,
    heroRadius: 0,
    heroShadow: 0,
    gridOpacity: 1,
    bracketsOpacity: 1,
    timelineOpacity: 1,
    aeTextSize: '18rem',
    morphComplete: false,
    heroScrollY: 0,
  });

  const update = useCallback(() => {
    const vh = window.innerHeight;
    const vw = window.innerWidth;
    const scrollY = window.scrollY;

    const rawProgress = scrollY / vh;
    const morphProgress = clamp01(rawProgress);

    // Apply easing to main morph values
    const eased = easeOut(morphProgress);
    const easedIO = easeInOut(morphProgress);

    const heroScale = lerp(1, CONFIG.heroScaleEnd, eased);
    const heroTranslateX = lerp(0, CONFIG.heroTranslateXEnd * vw, eased);
    const heroRadius = lerp(0, CONFIG.heroRadiusEnd, easedIO);
    const heroShadow = lerp(0, CONFIG.heroShadowEnd, eased);

    // Staggered fades — each internal element exits at its own pace
    const gridOpacity = lerp(1, 0, easeOut(clamp01(morphProgress / CONFIG.gridFade)));
    const bracketsOpacity = lerp(1, 0, easeOut(clamp01(morphProgress / CONFIG.bracketsFade)));
    const timelineOpacity = lerp(1, 0, easeOut(clamp01(morphProgress / CONFIG.timelineFade)));

    const aeTextRem = lerp(18, CONFIG.aeTextEndRem, easedIO);
    const aeTextSize = `${aeTextRem}rem`;

    // After morph, scroll the hero up at the same rate as the page
    const heroScrollY = rawProgress >= 1 ? -(scrollY - vh) : 0;

    setState({
      morphProgress,
      heroScale,
      heroTranslateX,
      heroRadius,
      heroShadow,
      gridOpacity,
      bracketsOpacity,
      timelineOpacity,
      aeTextSize,
      morphComplete: rawProgress >= 1,
      heroScrollY,
    });
  }, []);

  useEffect(() => {
    const onScroll = () => {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    update();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(rafRef.current);
    };
  }, [update]);

  return state;
}
