/** True for a visitor whose system asks for less motion. */
export const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
