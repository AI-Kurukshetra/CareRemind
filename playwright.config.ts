import { defineConfig } from "@playwright/test";

const useExistingServer = process.env.PLAYWRIGHT_USE_EXISTING_SERVER === "1";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  workers: 1,
  webServer: useExistingServer
    ? undefined
    : {
        command: "npx next dev -H localhost -p 3000",
        url: "http://localhost:3000",
        reuseExistingServer: true,
        timeout: 120_000
      },
  use: {
    baseURL: "http://localhost:3000"
  }
});
