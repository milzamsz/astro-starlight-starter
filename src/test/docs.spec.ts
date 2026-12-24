import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const routes = [
  "/docs/",
  "/docs/guides/",
  "/docs/guides/write-content/",
  "/docs/reference/frontmatter/",
];

test.describe("docs layout", () => {
  test("tabs, sidebar and section link render", async ({ page }) => {
    await page.goto("/docs/guides/write-content/");
    await expect(page.getByRole("navigation", { name: "Sections" }).getByRole("link")).toHaveText(["Guide", "Reference"]);
    await expect(page.locator(".sidebar-content a[aria-current='page']")).toHaveText("Write content");
    await expect(page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link")).toHaveText(["Docs", "Guides"]);
  });

  test("the Reference tab shows only the reference group", async ({ page }) => {
    await page.goto("/docs/reference/docs-config/");
    await expect(page.getByRole("navigation", { name: "Sections" }).getByRole("link", { name: "Reference" })).toHaveAttribute("aria-current", "page");
    await expect(page.locator(".sidebar-content .nav-scroll a")).toHaveCount(4); // index + 3 articles
  });

  test("logo goes to the docs home and there is no language menu with one locale", async ({ page }) => {
    await page.goto("/docs/guides/");
    await expect(page.locator("header .site-brand")).toHaveAttribute("href", "/docs/");
    await expect(page.locator("[data-lang-menu]")).toHaveCount(0);
  });

  test("all sections start open; a closed one stays closed until its own page is opened", async ({ page }) => {
    const closed = page.locator(".sidebar-content .groups details:not([open]) > summary");
    await page.goto("/docs/");
    await expect(page.locator(".sidebar-content .groups details[open]")).not.toHaveCount(0);
    await expect(closed).toHaveCount(0);
    await page.locator(".sidebar-content .groups summary", { hasText: "Deployment" }).click();
    await expect(closed).toHaveText(["Deployment"]);
    await page.goto("/docs/guides/write-content/");
    await expect(closed).toHaveText(["Deployment"]);
    await page.goto("/docs/deployment/cloudflare-pages/");
    await expect(closed).toHaveCount(0);
  });

  test("desktop: logo and search top the sidebar, the bar is one row and nothing in it overlaps", async ({ page }) => {
    for (const width of [800, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/docs/guides/write-content/");
      const box = async (selector: string) => (await page.locator(selector).boundingBox())!;
      const [side, list, tabs, actions] = [await box("header .side"), await box(".sidebar-pane"), await box("header .tabs"), await box("header .actions")];
      expect(side.y + side.height).toBeLessThanOrEqual(list.y);
      expect(side.width).toBe(list.width);
      expect(tabs.x).toBeGreaterThanOrEqual(side.x + side.width);
      expect(actions.x).toBeGreaterThanOrEqual(tabs.x + tabs.width);
      expect(actions.x + actions.width).toBe(width);
      expect(await page.locator("header .tabs").evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
    }
  });

  test("the sidebar scrolls to the current page in a short window", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 420 });
    await page.goto("/docs/deployment/environment-variables/");
    await expect(page.locator(".sidebar-content a[aria-current='page']")).toBeInViewport({ ratio: 1 });
  });

  test("mobile: search is in the header, header links and theme in the menu", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/docs/guides/write-content/");
    await expect(page.locator("header site-search button[data-open-modal]")).toBeVisible();
    await expect(page.getByRole("link", { name: "Use this template" })).toBeHidden();
    await page.locator(".sl-menu-button").click();
    await expect(page.locator(".sidebar-content").getByRole("link", { name: "Use this template" })).toBeVisible();
    await expect(page.locator(".sidebar-content").getByRole("button", { name: "Dark theme" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });

  test("page actions: copy as Markdown, AI chat links, next page", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/docs/guides/write-content/");
    const actions = page.locator("[data-page-actions]");
    await actions.getByRole("button", { name: "Copy page" }).click();
    await expect(actions.getByText("Copied")).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/^# Write content\n\n[\s\S]*\n## /);

    const claude = actions.getByRole("link", { name: "Open in Claude" });
    await expect(claude).toBeHidden();
    await actions.locator("summary").click();
    await expect(claude).toHaveAttribute("href", /^https:\/\/claude\.ai\/new\?q=.*write-content/);
    const results = await new AxeBuilder({ page }).include("[data-page-actions]").analyze();
    expect(results.violations).toEqual([]);
    await page.keyboard.press("Escape");
    await expect(claude).toBeHidden();

    await actions.getByRole("link", { name: "Next: Customize the look" }).click();
    await expect(page).toHaveURL(/customize-the-look/);
    await page.goto("/docs/guides/");
    await expect(actions).toHaveCount(0);
  });

  test("print: opens from the menu, uses light colors and hides the site chrome", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.addInitScript(() => {
      window.print = () => {
        document.documentElement.dataset.printed = document.querySelector("[data-page-actions] details[open]") ? "menu open" : "yes";
      };
    });
    await page.goto("/docs/guides/write-content/");
    await page.locator("[data-page-actions] summary").click();
    await page.getByRole("button", { name: "Print / Save as PDF" }).click();
    const html = page.locator("html");
    await expect(html).toHaveAttribute("data-printed", "yes");

    await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
    await expect(html).toHaveAttribute("data-theme", "light");
    await page.emulateMedia({ media: "print" });
    for (const part of [".tabs", "[data-page-actions]", "[data-feedback]", ".side-bottom"]) await expect(page.locator(part)).toBeHidden();
    await expect(page.locator("header .site-brand")).toBeVisible();
    await expect(page.locator(".print-url")).toContainText("/docs/guides/write-content/");
    await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
    await expect(html).toHaveAttribute("data-theme", "dark");
  });

  test("text renders in the self-hosted Inter", async ({ page }) => {
    await page.goto("/docs/");
    expect(await page.evaluate(() => getComputedStyle(document.body).fontFamily)).toMatch(/^"?Inter/);
    expect(await page.evaluate(() => [...document.fonts].some((f) => f.family.includes("Inter") && f.status === "loaded"))).toBe(true);
  });
});

test.describe("WCAG AA accessibility", () => {
  for (const route of routes) {
    for (const scheme of ["light", "dark"] as const) {
      test(`no axe violations on ${route} (${scheme})`, async ({ page }) => {
        test.setTimeout(90_000);
        await page.emulateMedia({ colorScheme: scheme });
        await page.goto(route, { waitUntil: "domcontentloaded" });
        const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze();
        expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
      });
    }
  }
});
