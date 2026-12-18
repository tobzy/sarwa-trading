# Sarwa Trading

A small trading app built with Expo and React Native. Stock prices update live over a WebSocket, each stock has a price history chart, and starred stocks are saved on the device.

The companies and their logos are real. The prices and figures are simulated by a small server in this repo.

<img src="docs/demo.gif" width="270" alt="Screen recording of the app: prices tick on the stock list, then Apple, Microsoft and NVIDIA are opened and starred. NVIDIA's chart is dragged and its range changed, the page scrolls and the name slides into the top bar, and the watchlist shows the three stocks" />

One unbroken 28-second take on an iPhone. [The same recording as a video](docs/demo.mp4) is sharper and can be paused.

| Stocks | Stock detail | Watchlist |
|---|---|---|
| <img src="docs/screenshots/stock-list.png" width="240" alt="List of stocks with mini charts, live prices and daily change" /> | <img src="docs/screenshots/stock-detail.png" width="240" alt="Alphabet's live price, 1-day chart, returns and price ranges" /> | <img src="docs/screenshots/watchlist.png" width="240" alt="Grid of five starred stocks" /> |

## Run it

You need Node 22.13 or newer. To use a phone, install [Expo Go](https://expo.dev/go) with support for SDK 58.

```bash
npm install
npm run dev
```

This starts the mock server and Expo together. Then:

- **On a phone:** connect it to the same Wi-Fi as your computer and scan the QR code.
- **In a browser:** press `w`.

There is nothing to configure. The app looks for the server on the computer that runs Expo.

**If the app stays on "Connecting…" or "Reconnecting…":**

- Check that you ran `npm run dev`. `npm start` runs only Expo, without the server.
- Check that nothing else is using port 8080.
- If you have a `.env` file, check that its address is still your computer's. It changes when the network does. Remove the line and the app finds the server by itself.
- Set the address yourself: copy `.env.example` to `.env`, put in your computer's address, and restart. The server prints the addresses it can be reached on when it starts.
- Expo's tunnel mode doesn't cover the mock server, so the phone needs to be on the same network.

| Command | What it does |
|---|---|
| `npm run dev` | Mock server and Expo together, from `scripts/dev.mjs` |
| `npm run mock:server` | Mock server only |
| `npm start` | Expo only |
| `npm run lint` | ESLint and Prettier |
| `npm run typecheck` | TypeScript |
| `npm run test:ci` | All tests, once |

GitHub runs the last three on every push to the main branch and on every pull request, from `.github/workflows/checks.yml`.

## Things to try

- Open a stock and drag along the chart, or the handle under it, to see earlier prices.
- Scroll down a stock's page and watch its name and price move into the top bar.
- Star a stock, then close and reopen the app.
- Lose the connection. Run `npm run mock:server` and `npm start` in two terminals instead of `npm run dev`, then stop the server. The prices fade and the label changes to "Reconnecting…". Start it again and the app recovers by itself.

## How it works

```mermaid
flowchart LR
  server[Mock server] -- "live prices (WebSocket)" --> feed[priceFeed]
  feed --> redux[Redux]
  server -- "history and details (HTTP)" --> query[TanStack Query]
  redux --> screens[Screens]
  query --> screens
  redux <-- "starred symbols" --> storage[AsyncStorage]
```

- `src/app` holds the routes, and `src/features` holds the code for each part of the app.
- `src/services` talks to the server and knows nothing about React or Redux.
- Imports between features go one way. The watchlist, the chart and the details build on `prices`, and `prices` imports from none of them. A lint rule enforces it.
- `mock-server` is a Node server. It shares its message types with the app through `src/services/types.ts`, so changing one side without the other is a type error.

## Decisions

### Data

- **Redux for live prices, TanStack Query for history.** Live prices are pushed to the app and shared by every screen. History is requested, cached and retried, which TanStack Query already does well.
- **One price change re-renders one row.** The list only knows the symbols, and each row reads its own stock. A test checks this.
- **The server sends every stock on connect, then only what changed.** A client that reconnects is up to date at once, and later messages stay small.
- **Logos arrive as an address.** Each stock carries a `logoUrl`, as a real API would send, and the mock server serves the 12 files. The stock's first letter is always drawn underneath, so it shows while a logo loads, when there is none and when it fails.
- **The chart and the price can't disagree.** Every range comes from the same series of prices, and the end of the line follows the live price.

### When things go wrong

- **Lost connection:** the app reconnects after 1 second, then waits longer each time, up to 15. The waits are partly random, so many phones don't all return at the same moment.
- **Silent connection:** phones can lose a connection without being told, so 8 seconds without a message counts as lost.
- **Background:** the connection closes when the app leaves the screen, and opens again as soon as it returns.
- **Old prices:** they fade until the connection is live again.
- **Slow or failed requests:** they stop after 10 seconds and offer "Try again".
- **Bad data:** a stock that is missing something its row needs is dropped, and any other missing figure shows as "–".
- **A screen that fails:** the app shows "Something went wrong" with "Try again" instead of closing.

### Design

- **A bold green header** in the spirit of Sarwa's app, without using its logo, headline font or lime green.
- **The name and live price stay in view.** As the large ones scroll away, a small version slides into the top bar. It follows the scroll on the UI thread, so price updates can't make it stutter.
- **Color is never the only signal.** Every green or red change also has an arrow. Screen readers hear each row as one sentence.
- **A handle under the chart shows it can be dragged.** A touch anywhere on the chart picks the nearest price and draws a line from it down to the handle. The handle stays where you leave it, and goes back to the latest price when you let go at the right end. Screen readers can step through the prices instead.
- **Animations are skipped** when the phone is set to reduce motion.
- **No analyst ratings.** The numbers are made up, and a "Buy" label on a real company could mislead someone.

### Trade-offs

- **Expo Go instead of a custom build.** Anyone can run the app in a minute, but only with libraries that Expo Go includes.
- **The chart library is used in one file,** `PriceHistoryChart.tsx`, and only draws the line. The dragging is the app's own code, so the library can be replaced without touching the screens.
- **The simulated market never closes.** "Today" means the 24 hours before the server started, plus the time since.

## What's next for a real product

- Subscribe only to the stocks on screen. Sending all 12 is fine, but thousands would not be.
- Add sign-in, and keep the watchlist on the server so it follows the user to other devices.
- Respect market hours, time zones and currencies.
- Add end-to-end tests on both platforms. The app has been tried by hand on an iPhone, on an Android phone and in a browser, and no test runs it from start to finish.

## How AI was used

The app was built with Claude Code, one step at a time. The agent proposed a plan for each step, it was built after approval, and each step ended with lint, type checks, tests and a walkthrough of the changes.

- [`docs/ai-workflow.md`](docs/ai-workflow.md) has the prompts, the decisions and their reasons, and what the agent got wrong.
- [`CLAUDE.md`](CLAUDE.md) has the project rules the agent follows. [`AGENTS.md`](AGENTS.md) has Expo's.
- [`docs/brief.md`](docs/brief.md) is the brief, which the rules treat as the source of truth.
- [`.claude/settings.json`](.claude/settings.json) turns on the Expo plugin.

The main code rules are enforced by ESLint, so they hold no matter who writes the code: arrow functions only, types in `types.ts` files, no `any`, and one-way imports between features.

**Logos:** from Wikimedia Commons. [`mock-server/logos/README.md`](mock-server/logos/README.md) lists the source and licence of each one. They are trademarks of their owners, used only to identify each company.

**Tools:** Claude Code in the Claude desktop app, Claude Design for comparing two design options, WebStorm, and Expo Go on an iPhone and an Android phone.
