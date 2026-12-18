import type {
  ConnectionStatus,
  PriceFeed,
  PriceFeedListener,
  PriceFeedMessage,
  PriceUpdate,
  StockQuote,
} from './types';

const FIRST_RECONNECT_DELAY = 1000;
const MAX_RECONNECT_DELAY = 15_000;
/** The server sends a message every second, so a longer silence means the connection is dead. */
const SILENCE_LIMIT = 8000;

/**
 * Doubles the wait after each failed attempt. The random part stops every client from reconnecting
 * at the same moment when a server comes back.
 */
const getReconnectDelay = (failedAttempts: number): number => {
  const delay = Math.min(FIRST_RECONNECT_DELAY * 2 ** failedAttempts, MAX_RECONNECT_DELAY);
  return delay * (0.5 + Math.random() / 2);
};

const isPriceFeedMessage = (value: unknown): value is PriceFeedMessage => {
  if (typeof value !== 'object' || value === null || !('type' in value)) return false;

  if (value.type === 'snapshot') return 'stocks' in value && Array.isArray(value.stocks);
  return value.type === 'priceUpdate' && 'updates' in value && Array.isArray(value.updates);
};

/** Checks the fields every row needs. The other figures show as "–" when they are missing. */
const isUsableStock = (stock: Partial<StockQuote> | null): boolean => {
  return (
    typeof stock?.symbol === 'string' &&
    typeof stock.name === 'string' &&
    Number.isFinite(stock.price) &&
    Number.isFinite(stock.previousClose) &&
    Array.isArray(stock.recentPrices) &&
    stock.recentPrices.every(Number.isFinite) &&
    (stock.logoUrl === undefined || typeof stock.logoUrl === 'string')
  );
};

const isUsableUpdate = (update: Partial<PriceUpdate> | null): boolean => {
  return typeof update?.symbol === 'string' && Number.isFinite(update.price);
};

/** Drops incomplete entries, so one bad stock can't break a screen. */
const removeInvalidEntries = (message: PriceFeedMessage): PriceFeedMessage => {
  return message.type === 'snapshot'
    ? { ...message, stocks: message.stocks.filter(isUsableStock) }
    : { ...message, updates: message.updates.filter(isUsableUpdate) };
};

const parseMessage = (data: unknown): PriceFeedMessage | undefined => {
  if (typeof data !== 'string') return undefined;

  try {
    const value: unknown = JSON.parse(data);
    return isPriceFeedMessage(value) ? removeInvalidEntries(value) : undefined;
  } catch {
    return undefined;
  }
};

export const createPriceFeed = (url: string): PriceFeed => {
  const listeners = new Set<PriceFeedListener>();
  let socket: WebSocket | undefined;
  let reconnectTimer: ReturnType<typeof setTimeout> | undefined;
  let silenceTimer: ReturnType<typeof setTimeout> | undefined;
  let failedAttempts = 0;
  let isActive = false;
  let status: ConnectionStatus = 'connecting';

  const setStatus = (nextStatus: ConnectionStatus): void => {
    if (nextStatus === status) return;
    status = nextStatus;
    listeners.forEach((listener) => listener.onStatusChange(status));
  };

  const closeSocket = (): void => {
    clearTimeout(reconnectTimer);
    clearTimeout(silenceTimer);
    if (!socket) return;

    // Detach first, so closing on purpose doesn't trigger a reconnect.
    socket.onmessage = null;
    socket.onclose = null;
    socket.close();
    socket = undefined;
  };

  const reconnect = (): void => {
    closeSocket();
    setStatus('reconnecting');
    reconnectTimer = setTimeout(openSocket, getReconnectDelay(failedAttempts));
    failedAttempts += 1;
  };

  const restartSilenceTimer = (): void => {
    clearTimeout(silenceTimer);
    silenceTimer = setTimeout(reconnect, SILENCE_LIMIT);
  };

  const openSocket = (): void => {
    try {
      socket = new WebSocket(url);
    } catch {
      // A browser refuses an address it can't read by throwing. Treat it as a failed attempt.
      reconnect();
      return;
    }
    // Also covers a connection attempt that never finishes.
    restartSilenceTimer();

    socket.onmessage = (event) => {
      const message = parseMessage(event.data);
      if (!message) return;

      failedAttempts = 0;
      restartSilenceTimer();
      setStatus('connected');
      listeners.forEach((listener) => listener.onMessage(message));
    };

    // A failed connection also ends with a close event, so this covers errors too.
    socket.onclose = reconnect;
  };

  return {
    connect: () => {
      if (isActive) return;
      isActive = true;
      openSocket();
    },

    disconnect: () => {
      isActive = false;
      failedAttempts = 0;
      closeSocket();
      setStatus('connecting');
    },

    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
};
