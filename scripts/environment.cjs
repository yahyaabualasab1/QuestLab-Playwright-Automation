const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
// Set storage before loading Playwright (including its browser registry).
const storage = {
  TEMP: path.join(root, '.temp'),
  TMP: path.join(root, '.temp'),
  TMPDIR: path.join(root, '.temp'),
  PLAYWRIGHT_BROWSERS_PATH: path.join(root, '.playwright-browsers'),
  npm_config_cache: path.join(root, '.npm-cache'),
  npm_config_logs_dir: path.join(root, '.npm-cache', '_logs'),
};
for (const [key, value] of Object.entries(storage)) {
  fs.mkdirSync(value, { recursive: true });
  process.env[key] = value;
}
module.exports = { root, storage };
