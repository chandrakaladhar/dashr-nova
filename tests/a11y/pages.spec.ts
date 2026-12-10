// WCAG 2.2 AA checks with axe-core on every page that renders without
// backing services. Add new pages (and new states of a page, such as a form
// showing errors) to PAGES. Pages needing data belong in a test with seeded
// data; until one exists, run axe on them by hand (see AGENTS.md).
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type BrowserContext } from "@playwright/test";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

async function signIn(context: BrowserContext, baseURL: string) {
  const url = new URL(baseURL);
  await context.addCookies([
    { name: "dev-user", value: "alice", domain: url.hostname, path: "/" },
    { name: "dev-roles", value: "researcher", domain: url.hostname, path: "/" },
  ]);
}

const PAGES: { name: string; path: string; signedIn?: boolean }[] = [
  { name: "home", path: "/" },
  { name: "projects, signed out", path: "/projects" },
  { name: "new project, signed out", path: "/projects/new" },
  { name: "new project form", path: "/projects/new", signedIn: true },
];

for (const page of PAGES) {
  test(`${page.name} has no WCAG 2.2 AA violations`, async ({ page: p, context, baseURL }) => {
    if (page.signedIn) await signIn(context, baseURL!);
    const response = await p.goto(page.path);
    expect(response?.status(), `${page.path} should render`).toBeLessThan(500);

    const results = await new AxeBuilder({ page: p }).withTags(WCAG_TAGS).analyze();
    const summary = results.violations.map(
      (v) => `${v.id} (${v.impact}): ${v.help}\n    ${v.nodes.map((n) => n.target.join(" ")).join("\n    ")}`,
    );
    expect(summary, `axe violations on ${page.path}`).toEqual([]);
  });
}

test("keyboard focus is visible on links, inputs and buttons", async ({ page, context, baseURL }) => {
  await signIn(context, baseURL!);
  await page.goto("/projects/new");
  // Tab through the page; every element that receives focus must show an outline.
  const seen = new Set<string>();
  for (let i = 0; i < 25; i++) {
    await page.keyboard.press("Tab");
    const info = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return null;
      const s = getComputedStyle(el);
      return { tag: el.tagName.toLowerCase(), name: el.getAttribute("name") ?? el.textContent?.trim().slice(0, 30) ?? "", outline: s.outlineStyle, width: parseFloat(s.outlineWidth) };
    });
    if (!info) continue;
    seen.add(info.tag);
    expect(info.outline, `${info.tag} "${info.name}" has no focus outline`).not.toBe("none");
    expect(info.width, `${info.tag} "${info.name}" focus outline is too thin`).toBeGreaterThanOrEqual(2);
  }
  expect([...seen]).toEqual(expect.arrayContaining(["a", "input", "button"]));
});
