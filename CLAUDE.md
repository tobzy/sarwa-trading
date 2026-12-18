# Sarwa Trading

Take-home for a Frontend Engineer role at Sarwa: a mobile app with live stock prices, price history charts and a persisted watchlist, running against a mocked backend.

`docs/brief.md` is the source of truth. If it conflicts with this file, follow the brief and update this file.

Expo rules (versioned docs, `npx expo install`, routing) are in AGENTS.md:

@AGENTS.md

## Scope

- Stock list with prices that update live over a WebSocket
- Stock detail: live price and a history chart with 1D / 1W / 1M / 1Y ranges
- Watchlist: star stocks, persisted across app restarts
- Mocked backend
- README: how to run it, the decisions made, and the workflow and tools used
- The AI setup (`CLAUDE.md`, `AGENTS.md`, `.claude/`) is committed, prompts included. The reviewers want to see how AI was used, not only the result.

The brief asks for code a team will keep building on, and a mock backend that behaves like the real thing, live updates included.

## Stack

- Expo SDK 58, Expo Router, TypeScript (strict)
- Redux Toolkit: live prices and the watchlist
- TanStack Query: price history
- react-native-gifted-charts + react-native-svg, used only inside `PriceHistoryChart` so the library can be swapped. It draws the line and nothing else.
- expo-image: company logos, used only inside `StockIcon`
- AsyncStorage: watchlist persistence
- Mock server: Node + `ws`, run with `tsx`
- Tests: Jest via `jest-expo`, React Native Testing Library

## Structure

This is the target layout. Create each part when its step comes up.

```
src/
  app/                  Routes only
    _layout.tsx         Root stack
    (tabs)/             Bottom tabs: index (stock list) and watchlist
    stock/[symbol].tsx  Stock detail, opens on top of the tabs
  features/
    prices/             pricesSlice, selectors, usePriceFeed, StockList, StockRow, StockHeadline, CompactStockTitle, OutdatedPrices, priceChange
    watchlist/          watchlistSlice, selectors, persistence
    priceHistory/       history query hook, PriceHistoryChart, ChartScrubber, chartPosition, range tabs
    stockDetails/       useStockDetails, StockReturns, PriceRanges, KeyFigures, AboutStock
  services/
    priceFeed.ts        PriceFeed interface: connect, subscribe, reconnect with backoff
    serverUrl.ts        Finds the mock server's address
    marketApi.ts        Requests for history and company details
    types.ts            Message and response types shared by the app and the mock server
    constants.ts        Values shared by the app and the mock server
  store/                Store setup and typed hooks. Use useAppSelector and useAppDispatch, not the plain versions.
  components/           Shared UI. Start each tab with ScreenHeader, then ScreenSheet. AppError is the screen for a crash. ChangeLabel is the arrow and figure for a price change.
  utils/                Formatting and the mini chart path
  testUtils/            Helpers used only by tests
  theme/tokens.ts       Color, spacing, radius and type tokens
  theme/motion.ts       Animation timings
mock-server/
  priceFeedServer.ts    HTTP and WebSocket server
  marketSimulator.ts    Price generation
  stockSeeds.ts         The 12 stocks and their company details
  logos.ts              Adds logo addresses to stocks and reads the logo files
  logos/                One PNG per stock, named by ticker. Its README lists each source and licence.
  types.ts              Types used only by the mock server
scripts/dev.mjs         Runs the mock server and Expo together
assets/images/          App icon files. icon.svg is the source the PNG files are drawn from.
.github/workflows/      checks.yml runs lint, typecheck and the tests on GitHub
```

Import from `src/` with the `@/` alias, in the mock server too.

## Commands

```bash
npm run dev          # mock server and Expo together. Expo needs the terminal to itself, so don't replace the script with plain concurrently.
npm run mock:server  # mock server only, restarts when its code changes
npm start            # Expo only
npm run lint         # ESLint and Prettier, whole project
npm run lint:fix     # fix what can be fixed automatically
npm run typecheck
npm test             # Jest in watch mode
npm run test:ci      # Jest once
```

- Run lint, typecheck and `npm run test:ci` before calling a step done. GitHub runs the same three on every push to the main branch and every pull request.
- Don't start the dev server or run a build unless asked.

## Mock backend

Both on port 8080, which is `SERVER_PORT` in `src/services/constants.ts`:

- `GET /history?symbol=&range=` returns price history, with 400 for a bad range and 404 for an unknown symbol
- `GET /details?symbol=` returns company details, volume, shares outstanding, earnings per share, and the prices a week, a month and a year ago, with 404 for an unknown symbol
- `GET /logos/AAPL.png` returns a stock's logo, with 404 when there is none
- The WebSocket sends a `snapshot` of every stock on connect, including the address of its logo, hourly prices for the mini charts and the 24-hour and 1-year lows and highs, then a `priceUpdate` every second with only the stocks that changed
- Change message shapes in `src/services/types.ts` first, so the app and the server stay in step
- About 12 well-known US stocks with simulated prices, labelled as simulated in the app
- Price change is measured against the previous day's close, which the server sends. The simulated market never closes, so this is the price 24 hours before the server started.
- The last history point matches the live price

The app reads the server address from `EXPO_PUBLIC_PRICE_FEED_URL` in `.env`. `.env.example` is committed. Testing is on a real phone, so the value is the Mac's LAN IP, not `localhost`. If the variable is missing, the app uses the host Expo is running on. An address without `ws://`, or one that starts with `http://`, is accepted and turned into a `ws://` address.

## Design

Light theme with a bold dark green header, in the spirit of Sarwa's app without copying it.

Every screen:

- A `brandPrimary` header with white text, then a white or light grey sheet with rounded top corners that overlaps it. Use light status bar text over the header.
- A "Live, simulated prices" label with a dot in the header
- Green for price up, red for price down, always with an arrow so color isn't the only signal
- Stock icon: the company's logo in a circle, loaded from the address the server sends. The stock's first letter is always drawn underneath, so it shows while the logo loads, when there is none and when it fails. Logo files have a white background, so the circle has a thin outline on white screens.
- A new logo is a 128 by 128 PNG named by ticker in `mock-server/logos/`, with the artwork fitted inside a circle. Add its source and licence to the README there.

Stock list:

- Large title with a count of stocks up and down
- One list with dividers. Each row: icon, name over ticker, mini chart of the last 24 hours, then price over a change badge.
- A small star beside the ticker marks stocks on the watchlist
- A short flash on each price tick

Stock detail:

- The header holds the back and star buttons, name, large price, change, chart and range tabs
- Chart: a thin light green line with a soft fade and no gridlines, and dates at each end
- The line runs to the right edge of the screen, leaving only room for the dot on its last point
- Under the chart, a white handle on a faint track. It rests at the right end of the track and shows that the chart can be dragged.
- A touch anywhere on the chart or the track picks the nearest price: a white dot on the line, a thin line from the dot down to the track, and a tooltip with the price and time. The tooltip sits above the dot, or beside it near the top.
- The handle, dot and tooltip stay where the finger leaves them. Lifting the finger over the handle's resting place returns to the latest price, and so does changing the range.
- `ChartScrubber` handles those touches and draws those parts with plain views. `chartPosition.ts` holds the sizes and works out where each part goes. The chart library must draw its line in the same place: if its settings change, check that the dot still sits on the line. Its version in `package.json` is exact for the same reason, so check again after upgrading it.
- Range tabs are pills below the chart: the selected one is white with green text, the rest are plain text
- Below the chart, in this order:
  - Returns: 1 week, 1 month and 1 year
  - Price range: a bar for 24 hours and one for 1 year. The filled part runs from the starting price to the current one, green or red, with a marker on the current price. The 24-hour bar starts from the first recent price, not the previous close, which can be older.
  - Key figures: previous close, volume, average volume, market cap and price to earnings. The last two use the live price.
  - About: exchange, sector and a one-line description
- The bar with the back and star buttons stays in place. As the large name and price scroll away, a small icon, name and live price slide up into it, in step with the finger.
- When a stock opens, the price slides in, the chart draws from left to right and the sheet rises. All of it is skipped when the phone reduces motion.
- No analyst ratings or scores. Our numbers are made up, so a "Buy" label on a real company could mislead.

Watchlist:

- A two-column grid of cards, each with icon, name, mini chart, price and change badge

When something goes wrong:

- A missing figure shows "–", never "NaN" or "undefined". Use the functions in `src/utils/format.ts`.
- Prices fade while the connection isn't live. Wrap them in `OutdatedPrices`, along with any figure calculated from a live price.
- A stock without a symbol, name, price, previous close or recent prices is dropped when it arrives. See `isUsableStock` in `priceFeed.ts`.
- If storage can't be read, the watchlist stays "not loaded" and nothing is saved, so the stored list isn't overwritten
- A screen that fails to render shows `AppError`, exported as `ErrorBoundary` from the root layout
- The live connection closes in the background and opens again as soon as the app returns
- Requests stop after 10 seconds, then offer "Try again"

Rules:

- Every color comes from `colorTokens` in `src/theme/tokens.ts`. No color literals anywhere else. Tokens ending in `OnBrand` are for use on the green header.
- Use `spacingTokens`, `radiusTokens` and `typographyTokens` from the same file, and add a token there when one is missing
- Small text needs a contrast of at least 4.5:1 against its background
- Icons come from `expo-symbols`, which works in Expo Go and on web. Give each icon an `ios`, `android` and `web` name. The exception is `StarIcon`, drawn as an SVG because there is no filled star on Android and web.
- Don't use Sarwa's logo, serif headline font or lime green
- The app icon is a rising price line that ends in a dot, in `brandPrimary` and `chartLineOnBrand`. Change `assets/images/icon.svg` first, then draw the PNG files from it. Expo Go shows the icon, not the splash image, while the app loads.

## Conventions

- Descriptive variable names: `index`, not `i` or `k`
- Arrow functions everywhere, including components, screens and object methods. For a default export: `const StockListScreen = () => {}`, then `export default StockListScreen`.
- Types and interfaces, including component props, go in a `types.ts` file in the same folder as the code that uses them. Never in `src/app/`, where it would become a route: put a screen's types in its feature folder.
- Never use `any` in TypeScript types or interfaces
- ESLint enforces these three rules and Prettier formatting. Fix the code rather than disabling a rule.
- Each `StockRow` subscribes to its own symbol with a memoized selector, so one tick doesn't re-render the whole list
- Imports between feature folders go one way: `watchlist`, `priceHistory` and `stockDetails` may import from `prices`, and `prices` imports from no other feature. ESLint enforces it. When `prices` needs something from another feature, the screen passes it in as a prop, as it does with `selectIsOnWatchlist` for `StockList`.
- Look a stock up with `selectStockBySymbol` or `findStock`, never with `stocks[symbol]`. A symbol from a link, storage or the server can be any text, and a plain lookup also answers to words such as "constructor".
- Show a price change with `ChangeLabel`, and word it for screen readers with `describeChange`
- Small focused tests: `pricesSlice`, `priceFeed`, `watchlistSlice`, watchlist `persistence`, `chartData`, `marketApi`, `serverUrl`, `StockRow`, `usePriceFeed`, `rangePosition`, `compactTitle`, `format`, `marketSimulator`, `StockIcon`, `logos`, `chartPosition`, `ChartScrubber`, prices `selectors`, `ChangeLabel`, `linePath`, `priceChange`. They go in a `__tests__` folder beside the code, named `pricesSlice-test.ts`. Keep them out of `src/app/`, where every file is a route.
- `__mocks__/` replaces AsyncStorage in every test
- A test of the price simulator passes its own one or two stocks to `createMarketSimulator`. A year of prices for all 12 takes over a second to build under Jest.
- Type route parameters in the screen, as in `useLocalSearchParams<{ symbol: string }>()`. Expo only generates its route types once the app has started, so relying on them breaks `npm run typecheck` in a fresh clone.
- If a test fails with "Must use import to load ES Module", add that package to `transformIgnorePatterns` in `package.json`

## Testing the app

Expo Go on a real phone, and web. No iOS Simulator for now. Every library with native code must be included in Expo Go.

## Working together

Record key prompts and decisions in `docs/ai-workflow.md` at the end of each step.

Build one step at a time. Ask when something is unclear, and propose a plan before writing code.
