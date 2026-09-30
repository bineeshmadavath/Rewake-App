// JS-side motion tokens for `motion/react`. CSS transitions use Tailwind's
// --default-transition-duration (150ms) and --ease-in-out; entrances use these.
// The ease curve mirrors Tailwind's --ease-out so both systems decelerate alike.
export const EASE_OUT = [0, 0, 0.2, 1] as const;

export const motionTokens = {
  enter: { duration: 0.6, ease: EASE_OUT },
  stagger: 0.08,
};

export const fadeUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: motionTokens.enter,
};

export const fadeScale = {
  initial: { opacity: 0, scale: 0.96 },
  animate: { opacity: 1, scale: 1 },
  transition: { ...motionTokens.enter, delay: 0.15 },
};
