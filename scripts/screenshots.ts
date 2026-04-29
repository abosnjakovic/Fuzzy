import path from "node:path";
import { chromium } from "@playwright/test";

const EXT_PATH = path.resolve(import.meta.dirname, "..", "dist");
const OUT_DIR = path.resolve(import.meta.dirname, "..", "store");

const SAMPLE_URLS = [
  "https://news.ycombinator.com",
  "https://github.com/abosnjakovic/Fuzzy",
  "https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent",
  "https://bun.sh/docs",
  "https://playwright.dev/docs/intro",
];

const main = async () => {
  const context = await chromium.launchPersistentContext("", {
    channel: "chromium",
    headless: false,
    viewport: { width: 1280, height: 800 },
    args: [
      `--disable-extensions-except=${EXT_PATH}`,
      `--load-extension=${EXT_PATH}`,
      "--no-first-run",
      "--no-default-browser-check",
      "--window-size=1280,800",
    ],
  });

  let serviceWorker = context.serviceWorkers()[0];
  if (!serviceWorker) serviceWorker = await context.waitForEvent("serviceworker");
  const extensionId = serviceWorker.url().split("/")[2];

  for (const url of SAMPLE_URLS) {
    const page = await context.newPage();
    await page.goto(url).catch(() => {});
  }

  const switcher = await context.newPage();
  await switcher.setViewportSize({ width: 1280, height: 800 });
  await switcher.goto(`chrome-extension://${extensionId}/src/switcher/index.html`);
  await switcher.waitForSelector(".row");

  await switcher.screenshot({ path: path.join(OUT_DIR, "screenshot-1-jump.png") });

  await switcher.keyboard.press("Space");
  await switcher.keyboard.type("playwright");
  await switcher.waitForTimeout(200);
  await switcher.screenshot({ path: path.join(OUT_DIR, "screenshot-2-search.png") });

  await switcher.keyboard.press("Escape");
  await switcher.keyboard.press("Space");
  await switcher.keyboard.type("github");
  await switcher.waitForTimeout(200);
  await switcher.screenshot({ path: path.join(OUT_DIR, "screenshot-3-bookmark.png") });

  await switcher.keyboard.press("Escape");
  await switcher.screenshot({ path: path.join(OUT_DIR, "screenshot-4-empty-jump.png") });

  await context.close();
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
