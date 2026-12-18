# AI workflow

How AI was used to build this app, updated at the end of each step.

## Setup

- **Tool:** Claude Code in the Claude desktop app, with the Expo plugin enabled in `.claude/settings.json`
- **Rules:** `CLAUDE.md` covers this project. `AGENTS.md` came with the Expo template and tells the agent to read the docs for the installed SDK instead of relying on memory.
- **Source of truth:** `docs/brief.md`

## Way of working

1. The agent reads the brief and the repo, then proposes a plan and asks questions.
2. Nothing is built until the plan is approved.
3. Work goes one step at a time. Each step ends with typecheck, lint and tests.

## Log

### Step 0: Plan

**Prompt (excerpt):** "Help me build it step by step. Ask clarifying questions before making changes, and propose a plan before writing code." The prompt also set the stack, folder structure, design direction and conventions, which are now in `CLAUDE.md`.

**Decisions:**

| Decision | Reason |
|---|---|
| Bottom tabs, with stock detail opening on top | The stock list and watchlist are both one tap away |
| Price change measured against the previous day's close | It is the usual meaning of a day's change |
| Use Expo's own host when `.env` is missing | Reviewers can run the app without finding their LAN IP |
| Add a 1M range | The jump from 1W to 1Y is large, and the brief leaves the ranges open |

### Step 1: Setup

**Prompt:** "Start with defaults"

**Decisions:**

| Decision | Reason |
|---|---|
| `expo-symbols` for icons | It works in Expo Go and on web, and Expo's docs no longer recommend `@expo/vector-icons` |
| Web runs as a single-page app | Live prices and the saved watchlist only exist in the browser |
| Darker `textSecondary`, `priceUp` and `priceDown` | The first versions were below 4.5:1 contrast on white cards |
| `expo-linear-gradient` installed | The chart library needs it on web |

### Design reference

**Prompt (excerpt):** "can you find screenshots of [the] current Sarwa app? I think the original design tokens were created to look closely to it, not too close, but use that same greenish look."

The agent opened Sarwa's Google Play listing, sampled colors from the screenshots and compared them with `tokens.ts`.

**Decisions:**

| Decision | Reason |
|---|---|
| Small changes to `screenBackground` and `chartFillTop` | The other tokens were already close to Sarwa's app |
| Borrow the row, chart and range tab layouts, but not the branding | The app should feel familiar without copying Sarwa |
| Letter icons first, logos later if there is time | Logos need a letter fallback anyway, so the letter version comes first |

### Step 2: Mock server

**Prompt:** "Start step 2"

**Decisions:**

| Decision | Reason |
|---|---|
| Message types live in one file that the app and server both import | A change on one side shows up as a type error on the other |
| The server sends every stock on connect, then only the prices that changed | New and reconnected clients are up to date at once, and later messages stay small |
| All chart ranges read from one price series | The ranges always agree with each other and with the live price |
| Each stock's history comes from a fixed random seed | Charts look the same after a restart, which makes bugs easier to reproduce |

**Checked by running it:** update timing, all four ranges for three stocks, error responses, a client that disconnects abruptly, and access over the LAN address.

### Design options

**Prompt (excerpt):** "share your design plans with me next in Claude design. Or maybe 2 options to choose from."

The agent drew two options in Claude Design, using data from the mock server: A, light cards close to Sarwa's app, and B, a bold green header with mini charts. It recommended A because it was quicker to build.

**Decision:** B, against the agent's recommendation. "I like the bold approach, because many other applications will probably submit UIs that look like A."

### Code standards

**Prompt (excerpt):** "let's establish some standards since their team will review the code [...] use arrow functions everywhere. [...] interfaces, types are [defined] in a types file for that context"

**Decisions:**

| Decision | Reason |
|---|---|
| ESLint enforces arrow functions, `types.ts` files and no `any` | The standards hold for everyone, including the agent, without relying on review |
| Prettier runs through ESLint | One command and one set of editor warnings |
| Lint covers the whole project | The default `expo lint` skipped the mock server, which the agent had missed in step 2 |

### Step 3: Live prices

**Prompt:** "Start step 3"

**Decisions:**

| Decision | Reason |
|---|---|
| The price feed is plain TypeScript and knows nothing about React or Redux | It can be tested alone, and swapped for a real market feed |
| Reconnect waits double from 1 to 15 seconds, with a random part | A struggling server isn't flooded by every client at once |
| Reconnect after 8 seconds of silence | Phones can lose a connection without being told it closed |
| Stocks are stored by symbol | A price change replaces one stock, so the other rows don't re-render |
| `priceFeed` gets its own tests, beyond the original list | Reconnecting is easy to break without noticing |

**Checked by running it:** the feed connected to the real mock server, noticed when it was stopped, and recovered after a restart.

**Corrected:** the agent had said Redux Toolkit didn't need to be in `transformIgnorePatterns`. The first slice test showed that it does, along with `react-redux` and `immer`.

### Step 4: Stock list

**Prompt:** "Yes, start step 4"

**Decisions:**

| Decision | Reason |
|---|---|
| The list holds only symbols, and each row reads its own stock | One price change re-renders one row. A test checks this. |
| The flash is a Reanimated fade behind the price | It runs on the UI thread, and is skipped when the phone reduces motion |
| Mini charts are one small SVG path, not the chart library | Twelve rows don't need axes, touch or labels |
| The header label shows the real connection state | It shouldn't say "Live" while reconnecting |
| Each row reads as one sentence to a screen reader | "Apple, $248.74, up 0.63% today" is clearer than four separate parts |

**Checked in a browser at phone size:** prices update, the flash fades in 0.7 seconds, the list reaches the last stock, and a row opens its detail page.

**Needed for tests:** Reanimated's Jest resolver, set in `package.json`.

### Step 5: Watchlist

**Prompt:** "Yes, start step 5"

**Decisions:**

| Decision | Reason |
|---|---|
| A Redux listener saves after every change | No screen has to remember to save |
| Saving waits until the stored list has loaded | Starring a stock right after opening the app would otherwise wipe the saved list |
| Only symbols are saved, never prices | Saved prices would be out of date by the next launch |
| Damaged data gives an empty watchlist | Bad storage should not stop the app from opening |
| The star is a small SVG | The icon library has no filled star on Android and web |

**Checked in a browser at phone size:** starring, the list marker, the card grid, removing a star, and the watchlist surviving a reload.

**Corrected:** "JPMorgan Chase" was cut off on its card, because the agent had used larger text than the design.

### Step 6: Stock detail

**Prompt:** "Yes, start step 6"

**Decisions:**

| Decision | Reason |
|---|---|
| TanStack Query for history, Redux for live prices | History is requested, cached and retried. Live prices are pushed. |
| The end of the line follows the live price | The chart and the large price can never disagree |
| The server sends the 24-hour and 1-year lows and highs | The 1Y chart has one price every 5 days, so it would miss the real ones |
| The old line stays, faded, while another range loads | Better than a blank chart on every tap |
| No retry when the server refuses a request | Asking again won't make an unknown symbol exist |

**Checked in a browser at phone size:** all four ranges, dragging to both edges, loading, a failed request and "Try again", a small screen, and an unknown stock.

**Found by reading the chart library's source:** it ignores drags on a full-width chart unless `yAxisLabelWidth` is -1.

**Removed after seeing it:** a vertical guide line under the dot, which stopped short of the bottom of the chart.

### Step 7: Richer details and edge cases

**Prompts:** "Looks good, I see NaN here and then. Also I think we should include more data for details. [...] These 2 slider inputs just look basic." Then, after seeing the plan and a drawing: "Build all of it"

**The NaN:** the mock server had been running since before step 6, so it didn't send the new figures. The app should have coped with that. Now missing figures show a dash, bad prices are dropped, and the server restarts when its code changes.

**Decisions:**

| Decision | Reason |
|---|---|
| Company details come from their own request, not the live feed | They rarely change, so sending them with every connection would be waste |
| Market cap and price to earnings are calculated in the app | They use the live price, so they always agree with it |
| Returns use the same prices as the charts | The 1-year return can never disagree with the 1Y chart. A test checks this. |
| No analyst ratings | Our numbers are made up, and a "Buy" label on a real company could mislead |
| The live connection closes in the background | It saves battery, and returning reconnects at once instead of after a wait |
| Prices fade whenever the connection isn't live | Old prices shouldn't look current |
| A timed-out request is not retried automatically | The user has already waited 10 seconds. "Try again" is quicker. |
| Our own opening animation, not a shared element or iOS zoom | Zoom is iOS only and in alpha. Shared elements are experimental in the version Expo Go has. |

**Checked in a browser at phone size:** the old server that caused the NaN, returning to the app (live again in 39 ms), a lost connection, a request that hangs, dragging on the chart, the animation frame by frame, and reduced motion.

**Corrected:**

- Reanimated's ready-made `entering` animation showed the sheet for a moment before animating it on web. A small `SlideIn` component replaced it.
- Prices faded while reconnecting but not while connecting, so old prices looked current right after returning to the app.
- A test showed that 999,960,000 was displayed as "1000.0M" instead of "1.0B".

### Step 8: README and a fresh copy

**Prompt:** "Start step 8"

**Decisions:**

| Decision | Reason |
|---|---|
| The README puts running the app first | It is the first thing a reviewer needs |
| `.env` is optional | The app finds the server by itself. `serverUrl` now has tests, because a reviewer won't have a `.env` file. |
| The README says what hasn't been tested | The app has not been tried on Android |

**Checked in a fresh copy:** install, lint, types, tests, Expo's project check and the mock server, all from the README's commands.

**Corrected:** type checking failed in the fresh copy but passed in the original. The stock screen used a route type that Expo only generates once the app has started.

### Step 9: Collapsing header

**Prompt (excerpt):** "When you start swiping on the page, as the page scrolls, the person's name and username sort of slide into a fixed header and the rest of the page keeps scrolling [...] In our case, the visa avatar, name and maybe the price as a smaller text?"

**Decisions:**

| Decision | Reason |
|---|---|
| The small title is tied to the scroll position, not to a timer | It moves exactly as far as the finger, in both directions |
| The large headline is measured instead of using a fixed height | It still lines up when the phone uses larger text |
| The small title is hidden from screen readers | They already read the headline, so it would be said twice |
| With reduced motion it fades without moving | The information is still useful there |

**Checked in a browser:** a simulated swipe measured every 20 pixels, a small screen, reduced motion, the star button while scrolled, and an unknown stock.

**Corrected:** on a very narrow screen, the arrow beside a two-digit return was squashed.

### Step 10: Adversarial code review

**Prompt:** "Did you do a full code adversarial review? Everything looks good on the app, just check the code to be ensure it's quality code all around"

The honest answer was no. Each step had been checked as it was built, but nobody had read the whole codebase looking for faults. The agent then reviewed all of it, and a second agent that had seen none of the earlier work reviewed it separately. Both found the first two problems below. Each finding was reproduced before it was fixed.

**Found and fixed:**

| Problem | Fix |
|---|---|
| `npm run dev` showed no QR code and ignored `w`. Expo only does both in a real terminal, and `concurrently` was hiding the terminal from it. | `scripts/dev.mjs` gives Expo the terminal directly |
| A stock that arrived without a name or recent prices crashed the list, although a comment said it couldn't | Every field a row needs is checked, chart points too, and a crash now shows "Something went wrong" |
| On the stock page, only the large price faded when the connection dropped | The change, returns, ranges and key figures fade too |
| The "24 hours" bar measured from the previous close, which is older than 24 hours once the server has run for a while | It starts from the price 24 hours ago |
| An address in `.env` ending in a slash broke every chart | The slash is removed |
| A request for `//` stopped the mock server | The address is read in a way that can't throw |
| A failed storage read looked like an empty watchlist, so the next star would overwrite the saved one | A failed read no longer allows saving |
| No test checked that live messages reach the store. Removing that code left all 50 tests passing. | The test uses a real store, and now fails when that code is removed |
| The small title in the top bar would be cut off with very large text | Its text stops growing at 1.3 times |
| Returns were not refreshed with the chart, so they could start from different prices | Both refresh every 5 minutes |

**Left as it is, on purpose:** a starred stock that the server stops sending leaves a gap on the watchlist, `prices` and `watchlist` import from each other, and the arrow with a percentage is written in four places. None can be seen with the 12 stocks here, and each fix is a design choice better made with the team.

**What this showed:** the agent's own checks at each step missed a problem in the first command of the README, because it had tested the app in a browser it controlled, not through the terminal a reviewer would use.

### Step 11: Company logos

**Prompts:** "I thought you said much earlier that it's fair use, and the app already has a fall back anyway (the letters). [...] Need to know why you think logos are out of bounds" Then: "Yes, add logos. You can also help find these logos. Browse the internet and search/get these 12 logos."

**Decisions:**

| Decision | Reason |
|---|---|
| The server sends each logo's address with the stock | A real API sends an address, so the app doesn't need to know where logos live |
| The 12 files are in the repo and the mock server serves them | No key to set up, and no outside service that can be down when a reviewer runs the app |
| The first letter is always drawn under the logo | One rule covers loading, a missing logo and a failed one |
| The address includes when the file last changed | A replaced logo is fetched again, and every other one can be cached for good |
| expo-image, not React Native's own Image | It caches to disk, behaves the same on both phones and web, and is included in Expo Go |
| White square images with the artwork fitted inside a circle | Logos keep their own colors and can be read on the white list and on the green header |
| The Chase octagon for JPMorgan Chase | Its own logo is a long wordmark that can't be read at this size |

**Where the logos came from:** Wikimedia Commons, one SVG per company, each drawn into a 128 by 128 PNG. `mock-server/logos/README.md` lists every source and licence.

**Checked in a browser:** all 12 logos on the list, the watchlist, the stock page and its top bar, then one logo with a wrong address and one stock without an address, which both showed their letter.

**Corrected:**

- The agent first advised against logos because they are trademarks. The user pushed back, and the reason was too strong: showing a logo to identify a company is normal in trading apps.
- The first images were cropped wrongly for files that state no width and height. Microsoft's showed one square of four. It was caught by looking at all 12 on one sheet before adding them.
- The first NVIDIA file turned out to hold only the wordmark, so another one with the symbol was used.

### Step 12: A handle and a line for dragging the chart

**Prompts:** with a picture from Sarwa's app: "I like how it gives you a larger control to be able to drag along the chart to see the tooltip. Relevant to our details page chart? Also your design had that vertical line when you tap on the chart, but the phone app doesn't show it." Then: "Build it".

**Decisions:**

| Decision | Reason |
|---|---|
| The app handles the dragging itself, in `ChartScrubber` | The chart library only takes touches inside its own chart, so it could not include a handle below it |
| The chart library now only draws the line | The dot, line, handle and tooltip come from one piece of state, so they always move together |
| A touch anywhere on the chart still works | The handle is a hint that the chart can be dragged, not the only way to do it |
| The handle rests at the right end of its track | The page shows the live price until the user picks an earlier one |
| The tooltip moves beside the dot near the top of the chart | Before, the library cut the tooltip off at the top and covered the dot |
| A white pill with two small arrows, not a copy of Sarwa's | Same idea, drawn with the arrows and the white pill the app already uses |
| Screen readers get an "adjustable" control | A drag can't be done with VoiceOver or TalkBack, so they step through the prices instead |

**How the dot stays on the line:** the functions in `chartPosition.ts` work out where each point is, and the chart library is given the same spacing and height. Three library settings remove the space it keeps for axes. In a browser, the dot was within 0.02 points of the line everywhere it was measured.

**Checked in a browser:** dragging on the chart, on the track and from the handle itself, both ends of the chart, the highest and lowest prices, and letting go. The collapsing header checks from step 9 still pass with the taller header. Not checked on a phone by the agent, which cannot use one.

**Corrected:**

- The first version drew the dot 36 points to the left of the line and 1 point below it. Removing the library's own dragging had also removed a setting that kept its chart at the left edge. Comparing the dot with the line's own coordinates caught it.
- The agent first planned to keep the library's dot and add only a handle. Reading the library showed it reports the dot's position after it has drawn it, so the handle could have trailed the dot, and that it takes no touches below its chart.

**Known limit:** when a new price arrives, the library redraws its line one frame after the app's dot moves. It only shows while the finger rests on the last point, for a sixtieth of a second.

**Changed after testing on a phone:** "The slider control is now pushing the chart to the left so there's space to the right. Secondly when I let go of the control, it snaps back to the right. Fix these 2 bugs."

| Before | Now | Reason |
|---|---|---|
| The line stopped 20 points before the right edge, so the handle was centered under the last point | The line stops 10 points before the edge, as it did before the handle. The handle stops at the edge of the screen instead. | The gap made the chart look pushed aside. The chart matters more than a centered handle. |
| The handle returned to the latest price when the finger lifted | The handle, dot and tooltip stay where the finger leaves them | A control that can be dragged is expected to stay where it is put |
| | Lifting the finger over the handle's resting place returns to the latest price | It gives a way back, and a tap on the resting handle changes nothing |
| | A picked point is dropped when the range changes | The same position is a different moment on another range |
| The thin line ran from the dot to the top of the handle | It runs to the track, behind the handle | Near the two ends the handle can't be centered under the dot, and the line would have stopped short of it |

The agent's first version of the second fix only returned to the latest price from the very last point. The browser check showed that a tap on the resting handle then moved it half a point and left an older price on screen, so the rule became "anywhere over the resting handle".

### Step 13: Cleanup before submitting

**Prompts:** "They say 'Anything this brief does not spell out is your call'. Do you think this is a good place to stop, or what will you suggest as extras we can tack on before we submit?" The agent advised against more features and listed four cleanup jobs instead. Then: "Okay, let's do the cleanup and then everything else on this list."

**Why no more features:** the brief asks for three features, and for quality, code a team can build on, a mock that behaves like the real thing and a view of the AI workflow. Another feature adds to none of those, and it is one more thing that can break before the deadline.

**Decisions:**

| Decision | Reason |
|---|---|
| A stock is looked up with `findStock`, not `stocks[symbol]` | `/stock/constructor` showed a made-up stock, because every JavaScript object answers to "constructor" |
| An address in `.env` without `ws://`, or with `http://`, is accepted | Without it the browser version crashed on start, and the phone version never connected |
| A socket address the browser refuses counts as a failed attempt | The app shows "Reconnecting…" instead of the crash screen |
| One `ChangeLabel` for the arrow and figure | It was written out in four places: the badge, the headline, the returns and the price ranges |
| `StockList` is given `selectIsOnWatchlist` as a prop | `prices` imported from `watchlist` and `watchlist` from `prices`. Now imports go one way, and `MarketSummaryLabel` already took a selector the same way. |
| A lint rule stops `prices` importing from other features | A rule in a document is forgotten. A rule in ESLint fails the check. |
| `StarIcon` moved to `src/components` | Both the stock list and the watchlist button draw it |
| A new app icon: a rising line ending in a dot | The template's Expo icon was the first thing shown when the app opened. The mark repeats the chart on the stock page, in the app's own greens. |
| iOS uses the same icon file as the other platforms | The template's separate iOS icon bundle held Expo's logo |
| A GitHub workflow runs lint, typecheck and the tests | Every push and pull request gets the same checks a developer runs by hand |

**Found while fixing:** the test written for the "constructor" bug showed it was worse than reported. A price update for a symbol called "constructor" wrote a `price` onto JavaScript's built-in `Object`. The server never sends that symbol, but the lookup is now safe in the reducer too.

**Corrected:** the agent's first version of the address fix replaced a leading "http" with "ws", which would also have changed a host name such as "httpbin.local". It now only replaces `http://` and `https://`.

**Checked:**

- Both bugs were shown by failing tests before they were fixed. 98 tests pass, also in three other time zones, because GitHub's machines run in UTC.
- A fresh copy of the project with a clean `npm ci` passes lint, typecheck and the tests. This is the closest check to the GitHub workflow that can be done without pushing.
- In a browser: the list, the stock page and the watchlist look as before, `/stock/constructor`, `/stock/toString` and `/stock/__proto__` show "Stock not found", and screen-reader labels are unchanged.
- Not checked: the GitHub workflow itself, which first runs when the repo is pushed, and the icon on a phone.

### Step 14: Code walkthrough

**Prompts:** "Let's start the code walkthrough. Detailed." The agent went through the code in six parts: the shared types and mock server, the live price feed and Redux, the list, the stock page and chart, the watchlist, then the tests, lint rules and README. Each part ended with what a reviewer could question. Five of those were worth changing, and the agent recommended four. Then: "Fix the quick four."

**Decisions:**

| Decision | Reason |
|---|---|
| The port is one `SERVER_PORT` in `src/services/constants.ts` | It was written once in the app and once in the server. Changing one would have left the app unable to find the server. |
| Six more tests for the price simulator | It had two. The rules the app depends on had none: a chart ends on the live price, a tick sends only what changed, and the change for the day starts where the 1 day chart starts. |
| `createMarketSimulator` takes its stocks as an optional argument | A test can pass a stock that moves and one that doesn't, and check exactly which is sent. The server still uses the 12 real ones. |
| Tests for `buildLinePath` and the price change helpers | They were only exercised through the screens |
| The chart library's version is exact, `1.4.83` | The dot sits on the line because the app's position maths matches where this version draws. A newer version could move the line without any test failing. |
| No tests for the loading and error states of the chart panel and the watchlist grid | More code for less gain. They were checked by hand in a browser. |

**Found while fixing:** the new test for "a chart ends on the live price" failed at the exact moment a price is recorded. The chart ended on the recorded price, which is taken before that tick's move. A request had to arrive in the same millisecond, and the app replaces the last point with the live price anyway, so nobody would have seen it. The server now keeps its own rule in that case too.

**Corrected:** the agent's first version of the new tests built a year of prices for all 12 stocks in every test. That took over a second each under Jest, and the full test run went to 14 seconds. The tests now pass one or two stocks, and the full run takes about 2 seconds.

**Also fixed:** two stray spaces at the top of `mock-server/logos.ts`, which appeared during the walkthrough and failed the lint check.

**Checked:**

- Lint and typecheck pass. 113 tests in 21 files pass.
- Each new simulator test fails when the rule it guards is broken on purpose: four changes to the simulator, one failing test each.
- `npm ci --dry-run` passes, so `package.json` and the lock file still agree after pinning.
- The running mock server restarted by itself and still answers on port 8080, with 400 for a bad range and 404 for an unknown symbol.
- In a browser: the list shows 12 stocks with moving prices, and a stock page loads its chart and details, with no errors.
- Not checked: on a phone.

### Step 15: On GitHub

**Prompts:** "commit this and put it on GitHub." Then "Make it public", and "change the app name to Sarwa Trading. I'm trying to test now, restarted the dev server and it doesn't show the prices, 'Can't reach the price server'."

**Decisions:**

| Decision | Reason |
|---|---|
| One commit on top of Expo's template commit | The app was built in one long session without commits. The steps are recorded in this file, not rebuilt afterwards as a made-up history. |
| The repository was created private, and made public when asked | Making code public can't be fully undone, and the first prompt didn't say which |
| The app's name is "Sarwa Trading" | Expo Go shows the name while the app loads, and it read `sarwa-trading` |
| No hosted demo | Expo's hosting can't run the mock server, so a live link needs two hosted services that could fail during a review. Two commands in the README and a recording cover it. |

**Found while testing:** after a restart, the app showed "Can't reach the price server". The mock server was running. The computer's address on the network had changed, and a local `.env` file still held the old one. That line is now switched off, because without it the app finds the server by itself, as it does in a fresh copy. The README and `.env.example` now say that an address in `.env` goes out of date.

**Checked:**

- Before committing: no `.env`, no secrets and no paths from the developer's computer among the files.
- The GitHub workflow passed on its first run: lint, typecheck and the 113 tests, on GitHub's Linux machine, in 1 minute 18 seconds. Step 13 listed this as not checked.
- The repository page, the README and a screenshot open without signing in.
- With the old address switched off: in a browser, the list goes live and a stock page loads its chart and details.
- On an Android phone, by the developer in Expo Go: "App works fine there." The README no longer says Android is untested.
- Not checked: the new name on a phone.

### Step 16: Screen recording

**Prompts:** "Recording is in my downloads folder. Review. And add it to my Readme". Then, with a second recording: "Is this one better? I re-recorded another one. Choose which you prefer"

**Decisions:**

| Decision | Reason |
|---|---|
| The second recording is the one in the README | It runs 28 seconds against 54. It stars three stocks, so the watchlist shows a real grid. It opens a falling stock, so the red state appears beside the green one. The first had one starred stock and a longer look at the chart and details. |
| The whole take is used, with no cuts | It starts on the stock list and ends on a finished screen. One unbroken take shows prices changing at their real speed. |
| The README shows an animated image, with a link that downloads a video file | GitHub removes a video tag that points at a file in the repo. This was checked with GitHub's own markdown renderer before choosing. |
| 360 pixels wide at 15 frames a second, 4.1 MB | Small text stays readable. It is shown 270 wide, so it stays sharp on dense screens. |
| The video file is 604 pixels wide, 1.0 MB, with no sound | The recording was silent, and the smaller size keeps the repo light |

**Checked, for both recordings:**

- Watched one frame for each second, and the first and last seconds more closely. No notifications, names, addresses or Expo Go screens. The status bar shows only the time, silent mode, signal and battery.
- The sound track is silent and was removed. The video was remade without the details the phone stores in the file, such as when it was recorded.
- After the push, on GitHub without signing in: the README plays the recording above the screenshots, 270 wide, and the checks passed.

**Corrected after the push:** the README first said the video "can be paused" and linked to its page on GitHub. That page has no player, only a "View raw" link. The link now says it is a download and goes straight to the file.
