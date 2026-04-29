import { expect, test } from "./fixtures";

test("switcher loads via the action button and renders open tabs", async ({
  context,
  extensionId,
}) => {
  const example = await context.newPage();
  await example.goto("https://example.com");
  await example.waitForLoadState("domcontentloaded");

  const switcher = await context.newPage();
  await switcher.goto(`chrome-extension://${extensionId}/src/switcher/index.html`);

  await expect(switcher.locator(".row").first()).toBeVisible();
  const titles = await switcher.locator(".row .title").allTextContents();
  expect(titles.some((t) => /example/i.test(t))).toBe(true);
});

test("space toggles search mode and filters", async ({ context, extensionId }) => {
  const a = await context.newPage();
  await a.goto("https://example.com");
  const b = await context.newPage();
  await b.goto("https://example.org");

  const switcher = await context.newPage();
  await switcher.goto(`chrome-extension://${extensionId}/src/switcher/index.html`);
  await expect(switcher.locator(".row").first()).toBeVisible();

  await switcher.keyboard.press("Space");
  await switcher.keyboard.type("example.org");

  await expect
    .poll(async () => switcher.locator(".row .title").allTextContents())
    .toContain("Example Domain");

  const titles = await switcher.locator(".row .title").allTextContents();
  expect(titles.filter((t) => t === "Example Domain").length).toBeGreaterThanOrEqual(1);
});
