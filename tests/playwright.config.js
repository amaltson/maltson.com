import { fileURLToPath } from 'node:url';
import { defineConfig } from '@playwright/test';

const port = 13139;
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: './specs',
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL, trace: 'retain-on-failure' },
  webServer: {
    command: `hugo server --bind 127.0.0.1 --port ${port} --disableLiveReload --renderToMemory`,
    cwd: fileURLToPath(new URL('../', import.meta.url)),
    url: baseURL,
  },
});
