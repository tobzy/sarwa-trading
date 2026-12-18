import { COMPACT_TITLE_HEIGHT, getCompactTitleOffset } from '../compactTitle';

const HEADLINE_BOTTOM = 120;

describe('getCompactTitleOffset', () => {
  it('stays hidden while the headline is on screen or not measured yet', () => {
    expect(getCompactTitleOffset(0, HEADLINE_BOTTOM)).toBe(COMPACT_TITLE_HEIGHT);
    expect(getCompactTitleOffset(300, 0)).toBe(COMPACT_TITLE_HEIGHT);
  });

  it('moves with the scroll as the headline leaves', () => {
    expect(getCompactTitleOffset(HEADLINE_BOTTOM - 20, HEADLINE_BOTTOM)).toBe(20);
  });

  it('stays in place once the headline is gone', () => {
    expect(getCompactTitleOffset(HEADLINE_BOTTOM + 500, HEADLINE_BOTTOM)).toBe(0);
  });
});
