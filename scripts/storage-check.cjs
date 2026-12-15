const { root, storage } = require('./environment.cjs');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const assert = require('node:assert/strict');
console.log('Project:', root);
for (const [key, value] of Object.entries(storage)) {
  assert.ok(value.startsWith(root + path.sep));
  fs.accessSync(value, fs.constants.W_OK);
  console.log(key + ': ' + value);
}
assert.equal(os.tmpdir(), storage.TEMP);
console.log('Node temporary directory:', os.tmpdir());
const { chromium, firefox, webkit } = require('playwright');
for (const browser of [chromium, firefox, webkit]) {
  const executable = browser.executablePath();
  assert.ok(executable.startsWith(storage.PLAYWRIGHT_BROWSERS_PATH + path.sep));
  console.log(browser.name() + ': ' + executable + ' (installed: ' + fs.existsSync(executable) + ')');
}
for (const folder of ['test-results', 'playwright-report', 'screenshots'])
  console.log(folder + ': ' + path.join(root, folder));
for (const drive of ['C:/', 'D:/']) {
  const info = fs.statfsSync(drive);
  console.log(drive + ' available GiB: ' + (info.bavail * info.bsize / 1024 ** 3).toFixed(2));
}
