import { defineConfig } from "@playwright/test";
import base from "./playwright.config";
// Compare installed Brave against its own pre-refactor captures (ba85d20).
export default defineConfig({
  ...base,
  snapshotPathTemplate: "{testDir}/{testFilePath}-snapshots/{arg}-brave{ext}",
  workers: 1,
  projects: [
    {
      name: "chromium",
      use: {
        browserName: "chromium",
        launchOptions: {
          executablePath: "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
          chromiumSandbox: true,
        },
      },
    },
  ],
});
