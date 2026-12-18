import type { Transition, Variants } from "framer-motion";

export const MOTION_EASE = {
  out: [0.16, 1, 0.3, 1] as const,
  exit: [0.55, 0.055, 0.675, 0.19] as const,
  ui: [0.4, 0, 0.2, 1] as const,
};

export const MOTION_SPRING = {
  ui: {
    type: "spring",
    stiffness: 420,
    damping: 32,
    mass: 0.8,
  } satisfies Transition,
  check: {
    type: "spring",
    stiffness: 420,
    damping: 28,
    mass: 0.8,
  } satisfies Transition,
};

export type NavigationDirection = 1 | -1;

export function createStepVariants(reducedMotion: boolean): Variants {
  return {
    initial: (direction: NavigationDirection = 1) => ({
      opacity: 0,
      x: reducedMotion ? 0 : direction * 24,
    }),
    animate: {
      opacity: 1,
      x: 0,
      transition: reducedMotion
        ? { duration: 0.12, ease: MOTION_EASE.ui }
        : { duration: 0.26, ease: MOTION_EASE.out },
    },
    exit: (direction: NavigationDirection = 1) => ({
      opacity: 0,
      x: reducedMotion ? 0 : direction * -16,
      transition: reducedMotion
        ? { duration: 0.1, ease: MOTION_EASE.ui }
        : { duration: 0.15, ease: MOTION_EASE.exit },
    }),
  };
}

export function createCardContainerVariants(
  staggerSeconds: number,
  reducedMotion: boolean
): Variants {
  return {
    hidden: {},
    shown: {
      transition: {
        staggerChildren: reducedMotion ? 0 : staggerSeconds,
      },
    },
  };
}

export function createCardItemVariants(reducedMotion: boolean): Variants {
  return {
    hidden: {
      opacity: 0,
      y: reducedMotion ? 0 : 10,
    },
    shown: {
      opacity: 1,
      y: 0,
      transition: reducedMotion
        ? { duration: 0.12, ease: MOTION_EASE.ui }
        : { duration: 0.24, ease: MOTION_EASE.out },
    },
  };
}

export function createTechGridItemVariants(
  index: number,
  reducedMotion: boolean
): Variants {
  const cappedIndex = Math.min(index, 9);
  return {
    hidden: {
      opacity: 0,
      y: reducedMotion ? 0 : 8,
      scale: reducedMotion ? 1 : 0.96,
    },
    shown: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: reducedMotion
        ? { duration: 0.12, ease: MOTION_EASE.ui }
        : {
            duration: 0.22,
            delay: cappedIndex * 0.03,
            ease: MOTION_EASE.out,
          },
    },
  };
}

export function createTrailPanelVariants(reducedMotion: boolean): Variants {
  return {
    initial: {
      opacity: 0,
      y: reducedMotion ? 0 : 6,
    },
    animate: {
      opacity: 1,
      y: 0,
      transition: reducedMotion
        ? { duration: 0.1, ease: MOTION_EASE.ui }
        : { duration: 0.2, ease: MOTION_EASE.out },
    },
    exit: {
      opacity: 0,
      y: reducedMotion ? 0 : -4,
      transition: reducedMotion
        ? { duration: 0.08, ease: MOTION_EASE.ui }
        : { duration: 0.12, ease: MOTION_EASE.exit },
    },
  };
}
