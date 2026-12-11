// Accessibility tests (npm run test:a11y): axe-core on rendered pages, in the
// light and the dark colour scheme. See tests/a11y and "Accessibility" in
// AGENTS.md.
//
// By default this builds nothing: it starts `next start` on port 3100, so run
// `npm run build` first (CI does). Against a server that is already running
// (e.g. `npm run dev`), set A11Y_BASE_URL=http://localhost:3000.
//
// The pages tested here render without a database or Temporal, so the
// test server gets placeholders and Temporal switched off.
import { defineConfig, devices } from "@playwright/test";

const external = process.env.A11Y_BASE_URL;
const port = 3100;

export default defineConfig({
  testDir: "tests/a11y",
  reporter: process.env.CI ? [["list"], ["html", { open: "never", outputFolder: "playwright-report" }]] : "list",
  use: {
    baseURL: external ?? `http://localhost:${port}`,
    // The installed Google Chrome: no browser download (which a TLS-inspecting
    // proxy can block), and GitHub's ubuntu runners ship it.
    channel: "chrome",
  },
  projects: [
    { name: "light", use: { ...devices["Desktop Chrome"], channel: "chrome", colorScheme: "light" } },
    { name: "dark", use: { ...devices["Desktop Chrome"], channel: "chrome", colorScheme: "dark" } },
  ],
  webServer: external
    ? undefined
    : {
        command: `npx next start -p ${port}`,
        port,
        reuseExistingServer: !process.env.CI,
        env: {
          APP_ENV: "local", // enables the dev identity, so signed-in pages can be tested
          APP_VERSION: "a11y-test",
          DATABASE_URL: "postgresql://a11y:a11y@127.0.0.1:1/none", // unreachable on purpose
          TEMPORAL_ENABLED: "false",
        },
      },
});
