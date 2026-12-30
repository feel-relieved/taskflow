const { defineConfig } = require("@playwright/test");

const baseURL = "http://127.0.0.1:5517";

module.exports = defineConfig({
  testDir: "./tests",
  use: {
    baseURL,
    launchOptions: { executablePath: process.env.CHROMIUM_PATH }
  },
  webServer: {
    command: "python3 -m http.server 5517 --bind 127.0.0.1",
    url: baseURL
  }
});
