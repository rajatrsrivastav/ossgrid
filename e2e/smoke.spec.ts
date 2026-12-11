import { test, expect, type Page } from "@playwright/test";

/**
 * Smoke test for the public routes. Structural assertions always run; the screenshot
 * assertions compare against local baselines when they exist (see playwright.config.ts).
 */
const ORG_SLUG = "kubeedge";

async function settle(page: Page) {
  // Third-party widgets (analytics, support button) can keep the network busy; idle is best-effort.
  await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
  // Freeze CSS animations and scroll-reveals so screenshots are stable.
  await page.addStyleTag({ content: "*, *::before, *::after { animation: none !important; transition: none !important; }" });
  await page.evaluate(() => window.scrollTo(0, 0));
}

test("landing page links to community, events, and mentorship dashboards", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await settle(page);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator("#programs")).toBeVisible();
  // Cinematic hero: headline, entry points, and sample organization pages.
  await expect(page.locator("#hero-title")).toHaveText(/for open source\.\s*by open source\./);
  await expect(page.locator("#hero").getByRole("link", { name: "Explore the community" })).toHaveAttribute("href", "/community");
  await expect(page.locator("#hero").getByRole("link", { name: "Discover organizations" })).toHaveAttribute("href", "/#explore");
  for (const href of await page.locator("#hero .cine-panel").evaluateAll((els) => els.map((e) => e.getAttribute("href")))) {
    expect(href).toMatch(/^\/(gsoc|organization)\/[a-z0-9-]+$/);
  }
  await expect(page.locator('button[aria-controls="mobile-nav"]')).toHaveCount(1);
  // Home story: every chapter present, in order, with real routes.
  const ids = ["hero", "mission", "get-involved", "programs", "explore", "ecosystem", "playbook", "faq"];
  const tops = await Promise.all(ids.map((id) => page.locator(`#${id}`).evaluate((el) => el.getBoundingClientRect().top + window.scrollY)));
  expect([...tops].sort((x, y) => x - y)).toEqual(tops);
  await expect(page.locator("#get-involved").getByRole("link", { name: /Events and hackathons/ })).toHaveAttribute("href", "/events");
  await expect(page.locator("#get-involved").getByRole("link", { name: /Contributor playbook/ })).toHaveAttribute("href", "/guide");
  for (const [label, href] of [["GSoC", "/gsoc"], ["LFX", "/lfx"], ["SoB", "/summer-of-bitcoin"]]) {
    await expect(page.locator("#programs").getByRole("link", { name: `Browse ${label} organizations` })).toHaveAttribute("href", href);
  }
  await expect(page.locator("#programs").getByRole("list", { name: "Programs coming soon" }).getByRole("link")).not.toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Help shape OSSGrid." })).toBeVisible();
  await expect(page.getByRole("link", { name: "Source on GitHub" }).last()).toHaveAttribute(
    "href",
    "https://github.com/rajatrsrivastav/ossgrid",
  );
  for (const href of await page.locator("#explore .cine-tile a, #ecosystem a.eco__node").evaluateAll((els) => els.map((e) => e.getAttribute("href")))) {
    expect(href).toMatch(/^\/(gsoc|organization)\/[a-z0-9-]+$/);
  }
  // Explore: search lands on the chosen dashboard with the query.
  await page.locator("#explore").getByRole("searchbox").fill("kubernetes");
  await page.locator("#explore fieldset label", { hasText: "LFX" }).click();
  await expect(page.locator("#explore").getByRole("radio", { name: "LFX" })).toBeChecked();
  await page.locator("#explore").getByRole("button", { name: "Search" }).click();
  await expect(page).toHaveURL(/\/lfx\?q=kubernetes/);
  await page.goBack();
  await settle(page);
  // Ecosystem: a technology filter dims non-matching spheres; arrow keys move focus.
  const nodes = page.locator("#ecosystem a.eco__node");
  expect(await nodes.count()).toBeGreaterThan(30);
  await page.locator("#ecosystem").getByRole("button", { name: "Python", exact: true }).click();
  expect(await page.locator("#ecosystem a.eco__node--dim").count()).toBeGreaterThan(0);
  await page.locator("#ecosystem").getByRole("button", { name: "Python", exact: true }).click();
  await page.locator('#ecosystem a.eco__node[tabindex="0"]').focus();
  await expect(page.locator("#ecosystem [role=status]")).toBeVisible();
  const first = await page.evaluate(() => document.activeElement?.getAttribute("aria-label"));
  // The first tab stop is the largest organization; move left, away from the right edge.
  await page.keyboard.press("ArrowLeft");
  expect(await page.evaluate(() => document.activeElement?.getAttribute("aria-label"))).not.toBe(first);
  // Playbook and FAQ: disclosure opens and Escape closes the open answer.
  const steps = page.locator("#playbook").getByRole("button", { name: "Show the steps" }).first();
  await steps.click();
  await expect(page.locator("#playbook").getByRole("button", { name: "Hide the steps" })).toHaveAttribute("aria-expanded", "true");
  const q2 = page.locator("#faq").getByRole("button", { name: "How is LFX different from GSoC?" });
  await q2.click();
  await expect(q2).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(q2).toHaveAttribute("aria-expanded", "false");
  await page.evaluate(() => window.scrollTo(0, 0));
  // Hero scroll sequence: the stage pins while the track scrolls, and the canvas draws frames.
  if (await page.evaluate(() => matchMedia("(prefers-reduced-motion: no-preference)").matches)) {
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await expect(page.locator("#hero .hero__canvas")).toHaveAttribute("data-drawn", "true", { timeout: 15_000 });
    const pinned = await page.evaluate(async () => {
      window.scrollTo({ top: window.innerHeight * 0.6, behavior: "instant" });
      await new Promise((r) => setTimeout(r, 300));
      return document.querySelector(".hero__stage")!.getBoundingClientRect().top;
    });
    expect(Math.abs(pinned)).toBeLessThan(2);
  }
  // The screenshot uses the still poster (frame 0) so it does not depend on animation timing.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("#hero .hero__canvas")).toHaveCount(0);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  expect(errors).toEqual([]);
  await expect(page).toHaveScreenshot("home.png", { fullPage: false });
});

test("LFX explorer lists organizations and filters from the URL", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/lfx");
  await settle(page);
  await expect(page.getByRole("heading", { level: 1, name: /LFX Mentorship/ })).toBeVisible();
  const rows = page.locator("#grid .og-row");
  await expect(rows.first()).toBeVisible();
  const total = Number((await page.locator("#grid-heading").textContent())?.match(/\d+/)?.[0]);
  expect(total).toBeGreaterThan(50);
  await expect(rows).toHaveCount(40);
  await expect(page.getByText(/^\d+ organizations$/).first()).toBeVisible();
  await expect(page).toHaveScreenshot("lfx.png", { fullPage: false });

  // URL-driven filters stay backward compatible: q, tech and years.
  await page.goto("/lfx?tech=Go&years=2025");
  await settle(page);
  const filtered = await page.locator("#grid .og-row").count();
  expect(filtered).toBeGreaterThan(0);
  expect(filtered).toBeLessThan(total);
  // The filter drawer is shared by mobile and desktop.
  const drawerButton = page.getByRole("button", { name: /^Filters/ });
  await drawerButton.click();
  await expect(page.getByRole("checkbox", { name: /^Go\b/ })).toBeChecked();
  await expect(page.getByRole("checkbox", { name: /^2025\b/ })).toBeChecked();
  await page.keyboard.press("Escape");

  await page.goto("/lfx?q=kubernetes");
  await settle(page);
  await expect(page.getByRole("searchbox").first()).toHaveValue("kubernetes");
  expect(await page.locator("#grid .og-row").count()).toBeGreaterThan(0);
  expect(errors).toEqual([]);
});

test("LFX explorer filters interactively and syncs the URL", async ({ page }) => {
  await page.goto("/lfx");
  await settle(page);
  const before = await page.locator("#grid .og-row").count();
  await page.getByRole("button", { name: "Dev tools" }).click();
  await expect(page).toHaveURL(/categories=Development\+Tools/);
  await expect.poll(() => page.locator("#grid .og-row").count()).toBeLessThan(before);
  expect(await page.locator("#grid .og-row").count()).toBeGreaterThan(0);
  await page.getByRole("button", { name: /^Clear \(/ }).click();
  await expect(page).toHaveURL(/\/lfx$/);
  await expect.poll(() => page.locator("#grid .og-row").count()).toBe(before);
});

test("organization page renders projects and structured data", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  // src/proxy.ts rate-limits /organization/* per IP; parallel workers would otherwise share one.
  await page.setExtraHTTPHeaders({ "x-forwarded-for": `10.0.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}` });
  await page.goto(`/organization/${ORG_SLUG}`);
  await settle(page);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator("#projects")).toBeVisible();
  expect(await page.locator("script[type='application/ld+json']").count()).toBeGreaterThanOrEqual(2);
  await expect(page.getByRole("link", { name: /LFX organizations/ }).first()).toHaveAttribute("href", "/lfx");
  expect(errors).toEqual([]);
  await expect(page).toHaveScreenshot("organization.png", { fullPage: false });
});

test("GSoC explorer loads 2016 to 2026 organizations and filters by year, technology and quick filter", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/gsoc");
  await settle(page);
  await expect(page.getByRole("heading", { level: 1, name: /Google Summer of Code|GSoC/ })).toBeVisible();
  await expect(page.locator("#grid .og-row").first()).toBeVisible();
  const count = page.getByText(/^\d+ organizations$/).first();
  await expect(count).toBeVisible();
  const total = Number((await count.textContent())!.match(/\d+/)![0]);
  expect(total).toBeGreaterThan(400);
  // Results are loaded in batches.
  expect(await page.locator("#grid .og-row").count()).toBeLessThan(total);

  const drawerButton = page.getByRole("button", { name: /^Filters/ });
  await drawerButton.click();
  await page.getByRole("checkbox", { name: /^2024\b/ }).check();
  await expect(page).toHaveURL(/years=2024/);
  await expect.poll(async () => Number((await count.textContent())!.match(/\d+/)![0])).toBeLessThan(total);
  const y2016 = Number((await count.textContent())!.match(/\d+/)![0]);
  expect(y2016).toBeGreaterThan(100);
  await page.getByRole("checkbox", { name: /^2024\b/ }).uncheck();
  // 2016 is the oldest year in the data and sits behind "Show more".
  await page.getByRole("button", { name: /^Show \d+ more$/ }).first().click();
  await expect(page.getByRole("checkbox", { name: /^2016\b/ })).toBeVisible();
  await page.getByRole("checkbox", { name: /^Python\b/ }).check();
  await expect(page).toHaveURL(/tech=Python/);
  await page.getByRole("checkbox", { name: /^Veteran/ }).check();
  await expect(page).toHaveURL(/quick=veteran/);
  await expect.poll(async () => Number((await count.textContent())!.match(/\d+/)![0])).toBeLessThan(y2016);
  await page.keyboard.press("Escape");

  await page.goto("/gsoc?q=kubernetes&categories=Infrastructure+and+cloud");
  await settle(page);
  await expect(page.getByRole("searchbox").first()).toHaveValue("kubernetes");
  await expect(page.locator("#grid .og-row").first()).toBeVisible();
  expect(errors).toEqual([]);
  await expect(page).toHaveScreenshot("gsoc.png", { fullPage: false });
});

test("GSoC organization page renders projects by year and structured data", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/gsoc/cncf");
  await settle(page);
  await expect(page.getByRole("heading", { level: 1, name: "CNCF" })).toBeVisible();
  await expect(page.locator("#projects")).toBeVisible();
  expect(await page.locator("#projects details").count()).toBeGreaterThan(5);
  expect(await page.locator("script[type='application/ld+json']").count()).toBeGreaterThanOrEqual(2);
  await expect(page.getByRole("link", { name: /GSoC organizations/ }).first()).toHaveAttribute("href", "/gsoc");
  expect(await page.content()).not.toMatch(/[\w.+-]+@gmail\.com/);
  expect(errors).toEqual([]);
  await expect(page).toHaveScreenshot("gsoc-org.png", { fullPage: false });
});

test("proposals library filters by year and organization from the URL", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/proposals");
  await settle(page);
  await expect(page.getByRole("heading", { level: 1, name: /Public GSoC proposals/ })).toBeVisible();
  const count = page.locator('[aria-live="polite"]').first();
  await expect(count).toContainText(/proposals?/);
  const total = Number((await count.textContent())!.match(/\d+/)![0]);
  expect(total).toBeGreaterThan(100);
  await page.goto("/proposals?status=accepted&years=2026");
  await settle(page);
  await expect.poll(async () => Number((await count.textContent())!.match(/\d+/)![0])).toBeLessThan(total);
  expect(await page.locator("main, body").first().locator("a[href^='https://github.com/']").count()).toBeGreaterThan(0);
  expect(errors).toEqual([]);
});

test("guide page renders every section and a per-program checklist", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/guide");
  await settle(page);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  for (const id of ["readiness", "community", "loop", "issues", "threads", "selection", "programs", "resources"]) {
    await expect(page.locator(`#${id}`)).toBeAttached();
  }
  const first = page.locator("#loop").locator("..").getByRole("checkbox").first();
  await first.check();
  await page.reload();
  await settle(page);
  await expect(page.locator("#loop").locator("..").getByRole("checkbox").first()).toBeChecked();
  expect(await page.locator("details").count()).toBeGreaterThanOrEqual(6);
  expect(errors).toEqual([]);
});
