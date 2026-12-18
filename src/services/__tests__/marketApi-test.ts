import {
  fetchPriceHistory,
  fetchStockDetails,
  MarketApiRequestError,
  MarketApiTimeoutError,
  shouldRetryRequest,
} from '../marketApi';

jest.mock('../serverUrl', () => ({ getMarketApiUrl: () => 'http://server' }));

const mockResponse = (status: number, body: unknown) => {
  const response = { ok: status < 400, status, json: async () => body } as Response;
  return jest.spyOn(globalThis, 'fetch').mockResolvedValue(response);
};

/** Never answers, like a dead connection. It only ends when the request is cancelled. */
const mockHangingRequest = () => {
  jest.spyOn(globalThis, 'fetch').mockImplementation((_url, options) => {
    return new Promise((_resolve, reject) => {
      options?.signal?.addEventListener('abort', () => reject(new Error('Aborted')));
    });
  });
};

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('fetchPriceHistory', () => {
  it('asks for the symbol and range, and returns the history', async () => {
    const history = { symbol: 'AAPL', range: '1W', points: [{ timestamp: 1, price: 250 }] };
    const fetchSpy = mockResponse(200, history);

    expect(await fetchPriceHistory('AAPL', '1W')).toEqual(history);
    expect(fetchSpy.mock.calls[0][0]).toBe('http://server/history?symbol=AAPL&range=1W');
  });

  it('keeps the status when the server refuses, so the app knows not to retry', async () => {
    mockResponse(404, { error: 'Unknown symbol: NOPE' });

    const request = fetchPriceHistory('NOPE', '1D');

    await expect(request).rejects.toBeInstanceOf(MarketApiRequestError);
    await expect(request).rejects.toMatchObject({ status: 404 });
  });

  it('rejects a response it does not understand', async () => {
    mockResponse(200, { unexpected: true });

    await expect(fetchPriceHistory('AAPL', '1D')).rejects.toThrow('unexpected response');

    mockResponse(200, { points: [{ timestamp: 1, price: 250 }, null] });
    await expect(fetchPriceHistory('AAPL', '1D')).rejects.toThrow('unexpected response');
  });

  it('gives up on a request that hangs', async () => {
    jest.useFakeTimers();
    mockHangingRequest();

    const result = expect(fetchPriceHistory('AAPL', '1D')).rejects.toBeInstanceOf(
      MarketApiTimeoutError,
    );
    jest.advanceTimersByTime(10_000);

    await result;
  });

  it('cancels the request when the screen closes, without calling it a timeout', async () => {
    mockHangingRequest();
    const screen = new AbortController();

    const request = fetchPriceHistory('AAPL', '1D', screen.signal);
    screen.abort();

    await expect(request).rejects.toThrow('Aborted');
  });
});

describe('fetchStockDetails', () => {
  it('rejects details without past prices', async () => {
    mockResponse(200, { symbol: 'AAPL' });

    await expect(fetchStockDetails('AAPL')).rejects.toThrow('unexpected response');
  });
});

describe('shouldRetryRequest', () => {
  it('retries a lost connection or a server fault, up to twice', () => {
    expect(shouldRetryRequest(0, new TypeError('Network request failed'))).toBe(true);
    expect(shouldRetryRequest(1, new MarketApiRequestError(503))).toBe(true);
    expect(shouldRetryRequest(2, new MarketApiRequestError(503))).toBe(false);
  });

  it('does not retry a refused request or a timeout', () => {
    expect(shouldRetryRequest(0, new MarketApiRequestError(404))).toBe(false);
    expect(shouldRetryRequest(0, new MarketApiTimeoutError())).toBe(false);
  });
});
