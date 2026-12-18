import {
  formatCompactNumber,
  formatPercent,
  formatPrice,
  formatRatio,
  formatText,
} from '../format';

describe('format', () => {
  it('shows a dash for a missing figure, never NaN or undefined', () => {
    const results = [
      formatPrice(undefined),
      formatPrice(NaN),
      formatPercent(NaN),
      formatCompactNumber(undefined, '$'),
      formatRatio(NaN),
      formatText(undefined),
    ];

    expect(results).toEqual(['–', '–', '–', '–', '–', '–']);
  });

  it('shortens large numbers', () => {
    expect(formatCompactNumber(950)).toBe('950');
    expect(formatCompactNumber(18_400_000)).toBe('18.4M');
    expect(formatCompactNumber(3_465_440_000_000, '$')).toBe('$3.5T');
  });

  it('moves up a unit when rounding reaches 1000', () => {
    expect(formatCompactNumber(999_960_000)).toBe('1.0B');
  });
});
