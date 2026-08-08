// visual regression test — Chapter 8. The instrument for "did this page STOP looking
// like itself," which the token gate is blind to. Reference you wire into your own app;
// it needs Playwright, Chromium, and a running dev server, so it does not run in this
// kit's offline surface. Copy it in, then: npx playwright install chromium.
import { test, expect } from '@playwright/test'

test('booking page matches its baseline', async ({ page }) => {
  await page.goto('http://localhost:3000/booking')
  await expect(page).toHaveScreenshot()
})

// Env-pinning is the real cost, and the reason NO baseline ships here. Baselines are
// stored per platform and per browser (booking-chromium-darwin.png vs -chromium-linux.png).
// The first time this runs in Linux CI after a baseline made on a Mac, it does NOT report
// a pixel diff. It reports MISSING BASELINE, because it wants -chromium-linux.png and only
// -chromium-darwin.png exists. Generate baselines in the same environment CI runs in
// (in practice, the same container image locally and in CI), or every run is flaky.
// Playwright is deterministic WITHIN a pinned environment, not across machines. A committed
// baseline would read as ground truth and hide exactly this lesson, so there isn't one.
