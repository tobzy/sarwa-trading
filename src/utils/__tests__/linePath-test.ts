import { buildLinePath } from '../linePath';

const WIDTH = 100;
const HEIGHT = 20;
const STROKE_WIDTH = 2;

describe('buildLinePath', () => {
  it('fills the box from left to right, with the highest value at the top', () => {
    // Half the stroke width is left free at the top and bottom, so the line isn't cut off.
    expect(buildLinePath([1, 2, 3], WIDTH, HEIGHT, STROKE_WIDTH)).toBe(
      'M0.0 19.0 L50.0 10.0 L100.0 1.0',
    );
  });

  it('still draws a line when the values never change', () => {
    expect(buildLinePath([5, 5, 5], WIDTH, HEIGHT, STROKE_WIDTH)).toBe(
      'M0.0 19.0 L50.0 19.0 L100.0 19.0',
    );
  });

  it('draws nothing with fewer than two values', () => {
    expect(buildLinePath([], WIDTH, HEIGHT, STROKE_WIDTH)).toBe('');
    expect(buildLinePath([5], WIDTH, HEIGHT, STROKE_WIDTH)).toBe('');
  });
});
