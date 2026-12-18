export const COMPACT_TITLE_HEIGHT = 44;

/**
 * How far below its place the compact title sits: the full height while the large headline is on
 * screen, 0 once the headline has scrolled away. In between it moves exactly as far as the finger.
 */
export const getCompactTitleOffset = (scrollOffset: number, headlineBottom: number): number => {
  'worklet';
  // Not measured yet.
  if (headlineBottom === 0) return COMPACT_TITLE_HEIGHT;
  return Math.min(Math.max(headlineBottom - scrollOffset, 0), COMPACT_TITLE_HEIGHT);
};
