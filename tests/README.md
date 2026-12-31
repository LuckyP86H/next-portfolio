# Tests

End-to-end tests with Playwright, in `e2e/`. The bigger things to try have a file of their own. The others
cover the front page, the project pages, the list, the serve at the end, and what search engines and
terminals get.

```bash
npx playwright install   # browsers, first time only
npm test                 # Chromium, Firefox and WebKit (PORT=3111 npm test if :3000 is taken)
npx playwright test --config=tests/playwright.config.ts --project=chromium
npm run test:ui          # interactive
npm run test:headed      # watch the browser
```

The config starts `npm run dev`, or uses a server that already runs on port 3000. On CI it retries
twice, runs with one worker, and fails on a stray `test.only`.
