/** Where a price sits between a low and a high, from 0 to 100. */
export const getRangePosition = (price: number, low: number, high: number): number => {
  if (!(high > low)) return 50;
  return Math.min(Math.max(((price - low) / (high - low)) * 100, 0), 100);
};
