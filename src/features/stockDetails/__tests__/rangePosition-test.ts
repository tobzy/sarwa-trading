import { getRangePosition } from '../rangePosition';

describe('getRangePosition', () => {
  it('places the price between the low and the high', () => {
    expect(getRangePosition(125, 100, 200)).toBe(25);
  });

  it('stays on the bar when the price is outside the range', () => {
    expect(getRangePosition(90, 100, 200)).toBe(0);
    expect(getRangePosition(210, 100, 200)).toBe(100);
  });

  it('uses the middle when the low and high are the same', () => {
    expect(getRangePosition(100, 100, 100)).toBe(50);
  });
});
