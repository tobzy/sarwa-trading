import Constants from 'expo-constants';

import { getMarketApiUrl, getPriceFeedUrl } from '../serverUrl';

jest.mock('expo-constants', () => ({ __esModule: true, default: { expoConfig: {} } }));

const setExpoHost = (hostUri: string | undefined) => {
  Object.assign(Constants, { expoConfig: { hostUri } });
};

const originalUrl = process.env.EXPO_PUBLIC_PRICE_FEED_URL;

beforeEach(() => {
  delete process.env.EXPO_PUBLIC_PRICE_FEED_URL;
});

afterAll(() => {
  if (originalUrl !== undefined) process.env.EXPO_PUBLIC_PRICE_FEED_URL = originalUrl;
});

describe('serverUrl', () => {
  it('uses the computer running Expo when there is no .env file', () => {
    setExpoHost('192.168.1.10:8081');

    expect(getPriceFeedUrl()).toBe('ws://192.168.1.10:8080');
    expect(getMarketApiUrl()).toBe('http://192.168.1.10:8080');
  });

  it('uses localhost when the host is unknown', () => {
    setExpoHost(undefined);

    expect(getPriceFeedUrl()).toBe('ws://localhost:8080');
  });

  it('prefers the address in .env, and keeps a secure connection secure', () => {
    setExpoHost('192.168.1.10:8081');
    process.env.EXPO_PUBLIC_PRICE_FEED_URL = 'wss://prices.example.com';

    expect(getPriceFeedUrl()).toBe('wss://prices.example.com');
    expect(getMarketApiUrl()).toBe('https://prices.example.com');
  });

  it('adds ws:// to an address in .env that has none', () => {
    process.env.EXPO_PUBLIC_PRICE_FEED_URL = '192.168.1.10:8080';

    expect(getPriceFeedUrl()).toBe('ws://192.168.1.10:8080');
    expect(getMarketApiUrl()).toBe('http://192.168.1.10:8080');
  });

  it('accepts an http address in .env, since the same server answers both', () => {
    process.env.EXPO_PUBLIC_PRICE_FEED_URL = 'https://prices.example.com';

    expect(getPriceFeedUrl()).toBe('wss://prices.example.com');
    expect(getMarketApiUrl()).toBe('https://prices.example.com');
  });

  it('accepts an address that ends with a slash', () => {
    process.env.EXPO_PUBLIC_PRICE_FEED_URL = 'ws://192.168.1.10:8080/';

    expect(getMarketApiUrl()).toBe('http://192.168.1.10:8080');
  });
});
