import { createStock } from '@/testUtils/createStock';

import { createPriceFeed } from '../priceFeed';

class FakeSocket {
  static opened: FakeSocket[] = [];

  onmessage: ((event: { data: unknown }) => void) | null = null;
  onclose: (() => void) | null = null;
  close = jest.fn();

  constructor(readonly url: string) {
    FakeSocket.opened.push(this);
  }
}

const latestSocket = () => FakeSocket.opened[FakeSocket.opened.length - 1];
const snapshot = { type: 'snapshot', timestamp: 1, stocks: [] };

const startFeed = () => {
  const listener = { onMessage: jest.fn(), onStatusChange: jest.fn() };
  const priceFeed = createPriceFeed('ws://server');
  const unsubscribe = priceFeed.subscribe(listener);
  priceFeed.connect();
  return { priceFeed, listener, unsubscribe };
};

const originalWebSocket = globalThis.WebSocket;

beforeEach(() => {
  jest.useFakeTimers();
  // The largest random value, so each wait is the full delay.
  jest.spyOn(Math, 'random').mockReturnValue(1);
  FakeSocket.opened = [];
  globalThis.WebSocket = FakeSocket as unknown as typeof WebSocket;
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
  globalThis.WebSocket = originalWebSocket;
});

describe('createPriceFeed', () => {
  it('passes messages to listeners and reports that it is connected', () => {
    const { listener } = startFeed();

    latestSocket().onmessage?.({ data: JSON.stringify(snapshot) });

    expect(listener.onMessage).toHaveBeenCalledWith(snapshot);
    expect(listener.onStatusChange).toHaveBeenCalledWith('connected');
  });

  it('ignores messages it does not understand', () => {
    const { listener } = startFeed();

    for (const data of ['not json', '{"type":"other"}', '{"type":"snapshot"}', 'null', 42]) {
      latestSocket().onmessage?.({ data });
    }

    expect(listener.onMessage).not.toHaveBeenCalled();
  });

  it('drops stocks that are missing something a row needs, and keeps the rest', () => {
    const { listener } = startFeed();
    const apple = createStock();
    const stocks = [
      apple,
      { ...apple, name: undefined },
      { ...apple, price: null },
      { ...apple, previousClose: undefined },
      { ...apple, recentPrices: undefined },
      { ...apple, logoUrl: 5 },
      null,
    ];

    latestSocket().onmessage?.({ data: JSON.stringify({ ...snapshot, stocks }) });

    expect(listener.onMessage).toHaveBeenCalledWith({ ...snapshot, stocks: [apple] });
  });

  it('drops updates without a real price, and keeps the rest', () => {
    const { listener } = startFeed();
    const updates = [{ symbol: 'AAPL', price: 251 }, { symbol: 'MSFT', price: null }, null];

    latestSocket().onmessage?.({
      data: JSON.stringify({ type: 'priceUpdate', timestamp: 1, updates }),
    });

    expect(listener.onMessage).toHaveBeenCalledWith(
      expect.objectContaining({ updates: [{ symbol: 'AAPL', price: 251 }] }),
    );
  });

  it('opens a new connection at once after being disconnected', () => {
    const { priceFeed, listener } = startFeed();
    latestSocket().onmessage?.({ data: JSON.stringify(snapshot) });

    priceFeed.disconnect();
    expect(listener.onStatusChange).toHaveBeenLastCalledWith('connecting');
    priceFeed.connect();

    expect(FakeSocket.opened).toHaveLength(2);
  });

  it('waits longer after each failed attempt, then starts again after a success', () => {
    const { listener } = startFeed();

    latestSocket().onclose?.();
    expect(listener.onStatusChange).toHaveBeenLastCalledWith('reconnecting');
    jest.advanceTimersByTime(999);
    expect(FakeSocket.opened).toHaveLength(1);
    jest.advanceTimersByTime(1);
    expect(FakeSocket.opened).toHaveLength(2);

    latestSocket().onclose?.();
    jest.advanceTimersByTime(1999);
    expect(FakeSocket.opened).toHaveLength(2);
    jest.advanceTimersByTime(1);
    expect(FakeSocket.opened).toHaveLength(3);

    latestSocket().onmessage?.({ data: JSON.stringify(snapshot) });
    latestSocket().onclose?.();
    jest.advanceTimersByTime(1000);
    expect(FakeSocket.opened).toHaveLength(4);
  });

  it('keeps trying when the browser refuses the address, and does not crash', () => {
    const refuseAddress = jest.fn(() => {
      throw new SyntaxError('The URL is invalid.');
    });
    globalThis.WebSocket = refuseAddress as unknown as typeof WebSocket;

    const { listener } = startFeed();
    expect(listener.onStatusChange).toHaveBeenLastCalledWith('reconnecting');

    jest.advanceTimersByTime(1000);
    expect(refuseAddress).toHaveBeenCalledTimes(2);
  });

  it('reconnects when the server goes silent without closing', () => {
    const { listener } = startFeed();
    const silentSocket = latestSocket();
    silentSocket.onmessage?.({ data: JSON.stringify(snapshot) });

    jest.advanceTimersByTime(8000);

    expect(silentSocket.close).toHaveBeenCalled();
    expect(listener.onStatusChange).toHaveBeenLastCalledWith('reconnecting');
  });

  it('stops for good after disconnect', () => {
    const { priceFeed } = startFeed();

    priceFeed.disconnect();
    jest.advanceTimersByTime(60_000);

    expect(latestSocket().close).toHaveBeenCalled();
    expect(FakeSocket.opened).toHaveLength(1);
  });

  it('stops notifying a listener that unsubscribed', () => {
    const { listener, unsubscribe } = startFeed();

    unsubscribe();
    latestSocket().onmessage?.({ data: JSON.stringify(snapshot) });

    expect(listener.onMessage).not.toHaveBeenCalled();
  });
});
