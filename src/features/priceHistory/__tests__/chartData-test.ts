import { getPriceBounds, withLivePrice } from '../chartData';

const points = [
  { timestamp: 1, price: 100 },
  { timestamp: 2, price: 120 },
  { timestamp: 3, price: 110 },
];

describe('withLivePrice', () => {
  it('moves only the last point to the live price', () => {
    expect(withLivePrice(points, 130).map(({ price }) => price)).toEqual([100, 120, 130]);
  });
});

describe('getPriceBounds', () => {
  it('leaves space above and below the line', () => {
    expect(getPriceBounds(points)).toEqual({ low: 98, high: 122 });
  });

  it('still has a height when the price never moved', () => {
    expect(getPriceBounds([{ timestamp: 1, price: 100 }])).toEqual({ low: 99, high: 101 });
  });
});
