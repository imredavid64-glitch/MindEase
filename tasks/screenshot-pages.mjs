import { chromium } from "playwright";

const BASE = "http://localhost:3000";
const LANG = "en";

const pages = [
  { path: `/${LANG}`, name: "home" },
  { path: `/search?lat=40.7128&lon=-74.0060&radiusKm=50&lang=${LANG}`, name: "search" },
  { path: `/crisis?lang=${LANG}`, name: "crisis" },
  { path: `/checkin?lang=${LANG}`, name: "checkin" },
];

const WIDTHS = [375, 768, 1280];

(async () => {
  const browser = await chromium.launch({ headless: true });
  for (const { path, name } of pages) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    await page.goto(`${BASE}${path}`, { waitUntil: "networkidle" });
    await page.waitForTimeout(1000); // let CRISIS banner / hydration settle
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 800 });
      await page.waitForTimeout(400);
      await page.screenshot({ path: `src/remotion/screenshots/${name}-${width}.png`, fullPage: true });
    }
    await page.close();
  }
  await browser.close();
  console.log("screenshots captured");
})();
