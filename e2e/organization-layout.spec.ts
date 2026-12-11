import { expect, test } from "@playwright/test";

for (const path of ["/organization/headlamp", "/gsoc/cncf"]) {
  test(`${path} fits a narrow phone and opens at the overview`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto(path, { waitUntil: "domcontentloaded" });
    await expect(page.locator("h1")).toBeInViewport();
    await expect(page.locator("#projects")).toBeAttached();
    const layout = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
      projectsEdge: document.querySelector("#projects")!.getBoundingClientRect().right,
    }));
    expect(layout.content).toBeLessThanOrEqual(layout.viewport);
    expect(layout.projectsEdge).toBeLessThanOrEqual(layout.viewport);
  });
}
