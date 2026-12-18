import { createStock } from '@/testUtils/createStock';

import { addLogoUrls, readLogo } from '../logos';

/** The first bytes of every PNG file. */
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47];

describe('addLogoUrls', () => {
  it('gives a stock with a logo an address on the host the client used', () => {
    const [apple] = addLogoUrls([createStock({ symbol: 'AAPL' })], '192.168.1.10:8080');

    expect(apple.logoUrl).toMatch(/^http:\/\/192\.168\.1\.10:8080\/logos\/AAPL\.png\?v=\d+$/);
  });

  it('leaves a stock without a logo as it is', () => {
    const stock = createStock({ symbol: 'NOPE' });

    expect(addLogoUrls([stock], 'localhost:8080')).toEqual([stock]);
  });
});

describe('readLogo', () => {
  it('reads a logo by its file name', async () => {
    const logo = await readLogo('AAPL.png');

    expect([...(logo ?? [])].slice(0, PNG_SIGNATURE.length)).toEqual(PNG_SIGNATURE);
  });

  it('reads nothing but the logos in its folder', async () => {
    expect(await readLogo('NOPE.png')).toBeUndefined();
    expect(await readLogo('README.md')).toBeUndefined();
    expect(await readLogo('../stockSeeds.ts')).toBeUndefined();
  });
});
