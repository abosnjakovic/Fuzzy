import path from "node:path";
import { type BrowserContext, test as base, chromium } from "@playwright/test";

const EXT_PATH = path.resolve(__dirname, "..", "dist");

type ExtFixtures = {
  context: BrowserContext;
  extensionId: string;
};

export const test = base.extend<ExtFixtures>({
  // biome-ignore lint/correctness/noEmptyPattern: Playwright fixture signature requires destructuring even when empty.
  context: async ({}, use) => {
    const context = await chromium.launchPersistentContext("", {
      channel: "chromium",
      headless: false,
      args: [
        `--disable-extensions-except=${EXT_PATH}`,
        `--load-extension=${EXT_PATH}`,
        "--no-first-run",
        "--no-default-browser-check",
      ],
    });
    await use(context);
    await context.close();
  },
  extensionId: async ({ context }, use) => {
    let [serviceWorker] = context.serviceWorkers();
    if (!serviceWorker) {
      serviceWorker = await context.waitForEvent("serviceworker");
    }
    const url = serviceWorker.url();
    const id = url.split("/")[2];
    await use(id);
  },
});

export const expect = test.expect;
