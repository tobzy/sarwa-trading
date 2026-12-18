import Constants from 'expo-constants';

import { SERVER_PORT } from './constants';

/** The computer running Expo, such as 192.168.1.10. Only known during development. */
const getExpoHost = (): string | undefined => {
  return Constants.expoConfig?.hostUri?.split(':')[0];
};

/**
 * An address typed into .env may start with http://, or with nothing at all. The same server
 * answers both kinds of request, so either is turned into the ws:// address a socket needs.
 */
const toSocketUrl = (address: string): string => {
  const url = address.replace(/^http(s?):\/\//, 'ws$1://');
  return /^wss?:\/\//.test(url) ? url : `ws://${url}`;
};

/**
 * The mock server runs on the same computer as Expo, so the app can find it without a .env file.
 * EXPO_PUBLIC_PRICE_FEED_URL takes priority when it is set.
 */
export const getPriceFeedUrl = (): string => {
  const address =
    process.env.EXPO_PUBLIC_PRICE_FEED_URL?.trim() ||
    `${getExpoHost() ?? 'localhost'}:${SERVER_PORT}`;
  // Request paths start with a slash, so one at the end of the address would be doubled.
  return toSocketUrl(address).replace(/\/+$/, '');
};

/** The same server answers HTTP requests, so ws:// becomes http:// and wss:// becomes https://. */
export const getMarketApiUrl = (): string => getPriceFeedUrl().replace(/^ws/, 'http');
