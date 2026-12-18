import { readdir, readFile } from 'node:fs/promises';
import { statSync } from 'node:fs';
import path from 'node:path';

import type { StockQuote } from '@/services/types';

const LOGO_FOLDER = path.join(__dirname, 'logos');
const LOGO_FILE_TYPE = '.png';

export const LOGO_PATH = '/logos/';

/** When the file last changed, or undefined when the stock has no logo. */
const getLogoVersion = (symbol: string): number | undefined => {
  try {
    return Math.round(statSync(path.join(LOGO_FOLDER, `${symbol}${LOGO_FILE_TYPE}`)).mtimeMs);
  } catch {
    return undefined;
  }
};

/**
 * Gives each stock that has a logo a full address for it, as a real API would. `host` is the address
 * the client used to reach this server, so the same address works for the logo.
 *
 * The version changes when the file does. A replaced logo gets a new address, so the app's cache
 * can keep each one for as long as it likes.
 */
export const addLogoUrls = (quotes: StockQuote[], host: string): StockQuote[] => {
  return quotes.map((quote) => {
    const version = getLogoVersion(quote.symbol);
    if (version === undefined) return quote;

    const fileName = `${quote.symbol}${LOGO_FILE_TYPE}`;
    return { ...quote, logoUrl: `http://${host}${LOGO_PATH}${fileName}?v=${version}` };
  });
};

/** Returns undefined when there is no logo with this file name. */
export const readLogo = async (fileName: string): Promise<Buffer | undefined> => {
  try {
    // Only a name that is in the folder is read, so a request can't reach any other file.
    const fileNames = await readdir(LOGO_FOLDER);
    if (!fileName.endsWith(LOGO_FILE_TYPE) || !fileNames.includes(fileName)) return undefined;

    return await readFile(path.join(LOGO_FOLDER, fileName));
  } catch {
    return undefined;
  }
};
