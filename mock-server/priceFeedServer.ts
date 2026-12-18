import { createServer, type ServerResponse } from 'node:http';
import { networkInterfaces } from 'node:os';

import { WebSocket, WebSocketServer } from 'ws';

import { HISTORY_RANGES, SERVER_PORT } from '@/services/constants';
import type {
  HistoryRange,
  MarketApiError,
  PriceFeedMessage,
  PriceHistory,
  StockDetails,
} from '@/services/types';

import { addLogoUrls, LOGO_PATH, readLogo } from './logos';
import { createMarketSimulator } from './marketSimulator';

const TICK_INTERVAL = 1000;
/** Real APIs take time to answer. This makes loading states visible during development. */
const RESPONSE_DELAY = 300;

const market = createMarketSimulator(Date.now());

const isHistoryRange = (value: string | null): value is HistoryRange => {
  return HISTORY_RANGES.some((range) => range === value);
};

const sendJson = (
  response: ServerResponse,
  status: number,
  body: PriceHistory | StockDetails | MarketApiError,
): void => {
  response.writeHead(status, {
    'Content-Type': 'application/json',
    // The web version of the app runs on a different port, so the browser needs permission.
    'Access-Control-Allow-Origin': '*',
  });
  response.end(JSON.stringify(body));
};

/** Answers after a delay, with 404 when there is nothing to send. */
const sendLater = (
  response: ServerResponse,
  symbol: string,
  getBody: () => PriceHistory | StockDetails | undefined,
): void => {
  setTimeout(() => {
    const body = getBody();
    if (body) {
      sendJson(response, 200, body);
    } else {
      sendJson(response, 404, { error: `Unknown symbol: ${symbol}` });
    }
  }, RESPONSE_DELAY);
};

const handleHistory = (response: ServerResponse, searchParams: URLSearchParams): void => {
  const symbol = searchParams.get('symbol');
  const range = searchParams.get('range');

  if (!symbol || !isHistoryRange(range)) {
    sendJson(response, 400, {
      error: `Send a symbol and a range. Ranges: ${HISTORY_RANGES.join(', ')}`,
    });
    return;
  }

  sendLater(response, symbol, () => market.getHistory(symbol, range, Date.now()));
};

/** Logos are files, so they are sent at once, and the app may keep them. */
const handleLogo = async (response: ServerResponse, fileName: string): Promise<void> => {
  const logo = await readLogo(fileName);
  if (!logo) {
    sendJson(response, 404, { error: `No logo named ${fileName}` });
    return;
  }

  response.writeHead(200, {
    'Content-Type': 'image/png',
    // Safe to keep for a year, because the address changes whenever the file does.
    'Cache-Control': 'public, max-age=31536000, immutable',
    'Access-Control-Allow-Origin': '*',
  });
  response.end(logo);
};

const handleDetails = (response: ServerResponse, searchParams: URLSearchParams): void => {
  const symbol = searchParams.get('symbol');

  if (!symbol) {
    sendJson(response, 400, { error: 'Send a symbol' });
    return;
  }

  sendLater(response, symbol, () => market.getDetails(symbol));
};

const httpServer = createServer((request, response) => {
  // Joined as one string, because new URL(path, base) throws on a path such as "//".
  const { pathname, searchParams } = new URL(`http://localhost${request.url ?? '/'}`);

  if (request.method === 'GET' && pathname === '/history') {
    handleHistory(response, searchParams);
  } else if (request.method === 'GET' && pathname === '/details') {
    handleDetails(response, searchParams);
  } else if (request.method === 'GET' && pathname.startsWith(LOGO_PATH)) {
    void handleLogo(response, pathname.slice(LOGO_PATH.length));
  } else {
    sendJson(response, 404, {
      error:
        'Not found. Try /history?symbol=AAPL&range=1D, /details?symbol=AAPL or /logos/AAPL.png',
    });
  }
});

const socketServer = new WebSocketServer({ server: httpServer });

const sendMessage = (client: WebSocket, message: PriceFeedMessage): void => {
  client.send(JSON.stringify(message));
};

socketServer.on('connection', (client, request) => {
  client.on('error', (error) => console.error('Client connection error:', error.message));

  const host = request.headers.host ?? `localhost:${SERVER_PORT}`;
  const stocks = addLogoUrls(market.getQuotes(), host);
  sendMessage(client, { type: 'snapshot', timestamp: Date.now(), stocks });
});

setInterval(() => {
  const timestamp = Date.now();
  const updates = market.tick(timestamp);
  if (updates.length === 0) return;

  for (const client of socketServer.clients) {
    if (client.readyState === WebSocket.OPEN) {
      sendMessage(client, { type: 'priceUpdate', timestamp, updates });
    }
  }
}, TICK_INTERVAL);

httpServer.listen(SERVER_PORT, () => {
  console.log(`Mock market server running on port ${SERVER_PORT}`);

  // On a Mac, en0 is usually Wi-Fi, which is the address a phone needs.
  for (const [interfaceName, addresses] of Object.entries(networkInterfaces())) {
    for (const { family, internal, address } of addresses ?? []) {
      if (family === 'IPv4' && !internal) {
        console.log(
          `  ${interfaceName}: EXPO_PUBLIC_PRICE_FEED_URL=ws://${address}:${SERVER_PORT}`,
        );
      }
    }
  }
});
