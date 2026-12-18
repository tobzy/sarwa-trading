import {
  CHART_HEIGHT,
  getFirstRestingIndex,
  getHandleLeft,
  getNearestIndex,
  getPointPosition,
  getPointSpacing,
  getTooltipPosition,
  HANDLE_WIDTH,
} from '../chartPosition';

const CHART_WIDTH = 390;
const LINE_WIDTH = 200;
const points = [
  { timestamp: 1, price: 100 },
  { timestamp: 2, price: 120 },
  { timestamp: 3, price: 110 },
];

describe('getPointSpacing', () => {
  it('spreads the points over the width of the line', () => {
    expect(getPointSpacing(5, 400)).toBe(100);
  });

  it('still gives a number for a single point', () => {
    expect(getPointSpacing(1, 400)).toBe(400);
  });
});

describe('getPointPosition', () => {
  const bounds = { low: 100, high: 120 };

  it('puts the lowest price at the bottom and the highest at the top', () => {
    expect(getPointPosition(points, 0, bounds, LINE_WIDTH)).toEqual({ x: 0, y: CHART_HEIGHT });
    expect(getPointPosition(points, 1, bounds, LINE_WIDTH)).toEqual({ x: 100, y: 0 });
    expect(getPointPosition(points, 2, bounds, LINE_WIDTH)).toEqual({
      x: 200,
      y: CHART_HEIGHT / 2,
    });
  });

  it('uses the middle when the bounds have no height', () => {
    const flatBounds = { low: 100, high: 100 };

    expect(getPointPosition(points, 0, flatBounds, LINE_WIDTH).y).toBe(CHART_HEIGHT / 2);
  });
});

describe('getNearestIndex', () => {
  it('picks the point closest to the finger', () => {
    expect(getNearestIndex(49, points.length, LINE_WIDTH)).toBe(0);
    expect(getNearestIndex(51, points.length, LINE_WIDTH)).toBe(1);
    expect(getNearestIndex(160, points.length, LINE_WIDTH)).toBe(2);
  });

  it('stays on the line when the finger goes past either end', () => {
    expect(getNearestIndex(-30, points.length, LINE_WIDTH)).toBe(0);
    expect(getNearestIndex(900, points.length, LINE_WIDTH)).toBe(2);
  });
});

describe('getHandleLeft', () => {
  it('centers the handle under the point', () => {
    expect(getHandleLeft(100, CHART_WIDTH)).toBe(100 - HANDLE_WIDTH / 2);
  });

  it('keeps the handle on the chart at both ends', () => {
    expect(getHandleLeft(0, CHART_WIDTH)).toBe(4);
    expect(getHandleLeft(CHART_WIDTH, CHART_WIDTH)).toBe(CHART_WIDTH - HANDLE_WIDTH - 4);
  });
});

describe('getFirstRestingIndex', () => {
  it('is the point above the left edge of the resting handle', () => {
    // 381 points on a line 380 wide are 1 apart, and the resting handle starts at 354.
    expect(getFirstRestingIndex(381, 380, CHART_WIDTH)).toBe(CHART_WIDTH - HANDLE_WIDTH - 4);
  });

  it('is the last point when the points are far apart', () => {
    expect(getFirstRestingIndex(points.length, 380, CHART_WIDTH)).toBe(2);
    expect(getFirstRestingIndex(1, 380, CHART_WIDTH)).toBe(0);
  });
});

describe('getTooltipPosition', () => {
  it('sits above the point, centered on it', () => {
    expect(getTooltipPosition({ x: 200, y: 100 }, CHART_WIDTH)).toEqual({ x: 144, y: 47 });
  });

  it('stays on the chart near the sides', () => {
    expect(getTooltipPosition({ x: 10, y: 100 }, CHART_WIDTH).x).toBe(4);
    expect(getTooltipPosition({ x: 385, y: 100 }, CHART_WIDTH).x).toBe(274);
  });

  it('moves beside the point when there is no room above', () => {
    expect(getTooltipPosition({ x: 100, y: 30 }, CHART_WIDTH)).toEqual({ x: 109, y: 8 });
  });

  it('goes to the left of the point when the right side has no room either', () => {
    expect(getTooltipPosition({ x: 350, y: 30 }, CHART_WIDTH)).toEqual({ x: 229, y: 8 });
  });

  it('never goes above the chart', () => {
    expect(getTooltipPosition({ x: 100, y: 10 }, CHART_WIDTH).y).toBe(0);
  });
});
