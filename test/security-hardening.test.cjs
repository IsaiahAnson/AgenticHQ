'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('server.js runs external commands without a shell and passes raw args', () => {
  const src = read('server.js');
  const runBlock = src.match(/const run = [\s\S]*?\n\}\);/);
  assert.ok(runBlock, 'run helper exists');
  assert.doesNotMatch(runBlock[0], /\bshell\s*:/, 'run() must not enable shell');
  assert.doesNotMatch(src, /run\('schtasks', \['\/Run', '\/TN', '"' \+ rt\[0\]/, 'schtasks task name must not be manually quoted');
  assert.match(src, /spawn\(cmd, \{[^}]*\btimeout:\s*jobTimeoutMs\b/, 'startJob spawn must specify a timeout');
  assert.match(src, /JSON\.stringify\(\{ userId: 'me', id, format: 'metadata' \}\)/);
});

test('tools/google-calendar.js opens auth URLs via execFile with HTTPS check and timeout', () => {
  const src = read('tools/google-calendar.js');
  assert.doesNotMatch(src, /\bexec\(/, 'must not call shell exec');
  assert.match(src, /parsedAuthUrl\.protocol !== 'https:'/);
  assert.match(src, /execFile\(openerCmd, openerArgs, \{ timeout: 10000/);
});

test('PowerShell helpers pass dynamic values via environment variables, never string interpolation', () => {
  const auto = read('refresh/sources/automations.cjs');
  assert.doesNotMatch(auto, /replace\(\/'\/g/, 'must not quote-escape task names into PowerShell source');
  assert.match(auto, /\$env:HQ_TASK_NAMES \| ConvertFrom-Json/);
  assert.match(auto, /HQ_TASK_NAMES:\s*JSON\.stringify\(rawNames\)/);

  const docs = read('tools/ingest/docs.mjs');
  assert.doesNotMatch(docs, /replaceAll\("'", "''"\)/, 'must not quote-escape file paths into PowerShell source');
  assert.match(docs, /OpenRead\(\$env:HQ_DOCX_FILE\)/);
  assert.match(docs, /HQ_DOCX_FILE:\s*file/);
  assert.equal((docs.match(/\btimeout:\s*30000\b/g) || []).length, 2, 'both docxText and pdfText must set timeout');
});

test('helper subprocess calls enforce explicit timeouts', () => {
  assert.match(read('demo/workspace/projects/fieldkit/src/commands/doctor.js'), /execFileSync\([^)]*timeout:\s*5000/);
  assert.match(read('engine/brain.js'), /spawnSync\([^)]*timeout:\s*5000/);
  assert.match(read('tools/demo.mjs'), /spawnSync\([^)]*timeout:\s*120000/);
  assert.match(read('tools/run-card.mjs'), /usage-check\.mjs[^;]*timeout:\s*15000/);
});

test('SECURITY.md describes supported versions, private reporting, and PoC requirement', () => {
  const sec = read('SECURITY.md');
  assert.match(sec, /Supported versions/i);
  assert.match(sec, /Private Vulnerability Reporting/i);
  assert.match(sec, /proof of concept/i);
});
