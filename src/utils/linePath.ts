/** Turns a list of values into an SVG path that fills the given size. */
export const buildLinePath = (
  values: number[],
  width: number,
  height: number,
  strokeWidth: number,
): string => {
  if (values.length < 2) return '';

  const lowest = Math.min(...values);
  // A flat line has no range, and dividing by zero would break the path.
  const valueRange = Math.max(...values) - lowest || 1;
  // Keeps the line from being cut off at the top and bottom edges.
  const drawableHeight = height - strokeWidth;
  const stepWidth = width / (values.length - 1);

  return values
    .map((value, index) => {
      const x = index * stepWidth;
      const y = strokeWidth / 2 + (1 - (value - lowest) / valueRange) * drawableHeight;
      return `${index === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
};
