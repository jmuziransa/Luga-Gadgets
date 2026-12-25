import { defineConfig, devices } from "@playwright/test";

// Runs on a throwaway database in .e2e-data, never your real one.
// Stop the running site first: this rebuilds it.
export default defineConfig({
  testDir: "e2e",
  workers: 1,
  use: { ...devices["Pixel 7"], baseURL: "http://localhost:3100", trace: "retain-on-failure" },
  webServer: {
    command: `node -e "require('fs').rmSync('.e2e-data',{recursive:true,force:true})" && npm run build && npm start -- -p 3100`,
    url: "http://localhost:3100/api/health",
    reuseExistingServer: false,
    timeout: 300_000,
    env: { DATA_DIR: ".e2e-data", DATABASE_URL: "", ADMIN_PASSWORD: "e2e-password" },
  },
});
