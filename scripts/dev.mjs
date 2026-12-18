import { concurrently } from 'concurrently';

/**
 * Starts the mock server and Expo together. Expo prints its QR code and listens for keys only when
 * it is connected to the terminal, so it gets the terminal directly ("raw") and the server doesn't.
 */
const { result } = concurrently(
  [
    { name: 'server', command: 'npm run mock:server' },
    { name: 'app', command: 'expo start', raw: true },
  ],
  { killOthersOn: ['success', 'failure'] },
);

// Stopping with Ctrl+C counts as a failure here. Both programs print their own errors.
result.catch(() => undefined);
