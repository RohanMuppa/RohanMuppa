const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

test('large contribution totals keep the formatted stats in the left column', (t) => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'profile-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  const dir = path.join(cwd, 'profile-3d-contrib');
  fs.mkdirSync(dir);
  const file = path.join(dir, 'profile-night-green.svg');
  fs.writeFileSync(file, `<svg><g>
    <text x="384" y="830">12 345</text>
    <text x="394" y="830">contributions past year</text>
    <text x="650" y="830">10K<title>10234</title></text>
    <text x="772" y="830">42<title>42</title></text>
  </g></svg>`);

  execFileSync(process.execPath, [path.join(__dirname, 'strip-pie.js')], { cwd });

  const svg = fs.readFileSync(file, 'utf8');
  assert.match(svg, /font-size: 96px[^>]*>12 345<\/text>/);
  assert.match(svg, />10K<\/text>/);
  assert.match(svg, />42<\/text>/);
  assert.doesNotMatch(svg, /y="830"/);
});
