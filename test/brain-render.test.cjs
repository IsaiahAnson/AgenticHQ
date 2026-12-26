'use strict';
// Exercise the bundled Markdown parser and sanitizer in a real DOM, with a disposable profile.
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { pathToFileURL } = require('node:url');

const browser = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium'
].find(file => file && path.isAbsolute(file) && fs.existsSync(file));

test('Brain and calendar display HTML as text and preserve safe Markdown', t => {
  if (!browser) return t.skip('Set CHROME_PATH to a Chromium browser to run the DOM checks');
  if (process.platform === 'linux' && process.getuid() === 0) return t.skip('Chromium needs a non-root user for its sandbox');
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'hq-render-'));
  t.after(() => fs.rmSync(profile, { recursive: true, force: true, maxRetries: 3 }));
  const fixture = pathToFileURL(path.join(__dirname, 'fixtures', 'brain-render.html'));
  const result = spawnSync(browser, [
    '--headless', '--no-first-run', '--disable-background-networking',
    '--user-data-dir=' + profile, '--dump-dom', fixture.href
  ], { encoding: 'utf8', timeout: 30000, windowsHide: true });
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /<output>passed<\/output>/);
});
