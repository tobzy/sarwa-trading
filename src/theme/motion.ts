/**
 * Timings in milliseconds for the animation that plays when a stock opens: the price slides in, the
 * chart draws itself and the sheet rises. Reanimated skips it when the phone reduces motion.
 */
export const motionTokens = {
  slideDuration: 350,
  sheetDelay: 100,
  chartRevealDuration: 600,
} as const;
