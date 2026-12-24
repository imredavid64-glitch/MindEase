// Captures real screenshots of the running app (npm run dev on :3000) for the demo video.
// Uses an already-installed Chromium so no browser download is needed.
// Usage: node tasks/screenshot-pages.mjs [place]
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const BASE = "http://localhost:3000";
const OUT = "video-assets/shots";
const CHROME = process.env.CHROME_PATH ?? "C:/Users/david/AppData/Local/ms-playwright/chromium-1259/chrome-win64/chrome.exe";
const PLACE = process.argv[2] ?? "Austin, TX";

mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const ctx = await browser.newContext({
  viewport: { width: 1440, height: 810 },
  deviceScaleFactor: 1.5,
  colorScheme: "light",
  locale: "en-US",
});
// Hide the Next dev-mode indicator; it is not part of the app.
await ctx.addInitScript(() => {
  const s = document.createElement("style");
  s.textContent = "nextjs-portal{display:none!important}";
  document.addEventListener("DOMContentLoaded", () => document.head.appendChild(s));
});
const page = await ctx.newPage();
const shot = (name) => page.screenshot({ path: `${OUT}/${name}.png` });

// Home
await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
await page.waitForTimeout(800);
await shot("home");

// Real search through the real UI: geocode via Nominatim, resources via Overpass.
await page.fill("#location-input", PLACE);
await page.selectOption("#radius-select", "25");
await page.waitForTimeout(300);
await shot("home-filled");
await page.click('button[type="submit"]');
await page.waitForURL(/\/search\?/, { timeout: 30_000 });
// Overpass can take a while. Wait for real result cards, not just network idle.
await page.waitForSelector("article", { timeout: 120_000 });
await page.waitForTimeout(1200);
console.log("search url:", page.url());
console.log("result cards:", await page.locator("article").count());
await shot("search-top");
const text = (await page.locator("main").innerText()).slice(0, 2500);
console.log("---- search main text ----\n" + text);
// Bring the first card to the top of the viewport.
await page.locator("article").first().scrollIntoViewIfNeeded();
await page.evaluate(() => {
  const el = document.querySelector("article");
  if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 140);
});
await page.waitForTimeout(500);
await shot("search-cards");
await page.evaluate(() => window.scrollBy(0, 560));
await page.waitForTimeout(500);
await shot("search-cards-2");

// Crisis page
await page.goto(`${BASE}/crisis`, { waitUntil: "networkidle" });
await page.waitForTimeout(600);
await shot("crisis");

// Check-in: real entries through the real form (no seeding).
await page.goto(`${BASE}/checkin`, { waitUntil: "networkidle" });
const entries = [
  [4, "Rough week, lots of deadlines."],
  [4, ""],
  [5, "Slept a bit better."],
  [6, "Talked to a friend."],
  [7, "Went outside after class."],
  [7, ""],
];
for (const [rating, note] of entries) {
  await page.locator("#rating").fill(String(rating));
  await page.locator("#notes").fill(note);
  await page.locator('form button[type="submit"]').click();
  await page.waitForTimeout(250);
}
await page.locator("#rating").fill("7");
await page.waitForTimeout(400);
await shot("checkin");
await page.evaluate(() => window.scrollTo(0, 560));
await page.waitForTimeout(400);
await shot("checkin-history");

// Language: Spanish and Arabic home (right-to-left).
for (const code of ["es", "ar"]) {
  await page.evaluate((c) => localStorage.setItem("mindease_lang", c), code);
  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await page.waitForTimeout(900);
  // Longer language strings wrap; nudge down so the search row and its note fit.
  if (code === "es") await page.evaluate(() => window.scrollTo(0, 120));
  await page.waitForTimeout(300);
  await shot(`home-${code}`);
}

await browser.close();
console.log("done");
