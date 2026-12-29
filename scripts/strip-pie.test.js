const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

test('large contribution totals keep the formatted stats in the left column', (t) => {
  const scratch = path.join(__dirname, '..', 'deletion');
  fs.mkdirSync(scratch, { recursive: true });
  const cwd = fs.mkdtempSync(path.join(scratch, 'profile-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  const dir = path.join(cwd, 'profile-3d-contrib');
  fs.mkdirSync(dir);
  const totals = ['9999', '10 000', '20 000', '99 999', '100 000', '999 999', '1 000 000', '10 000 000'];
  for (const total of totals) {
    fs.writeFileSync(path.join(dir, `${total}.svg`), `<svg><g>
      <text x="384" y="830">${total}</text>
      <text x="394" y="830">contributions past year</text>
      <text x="650" y="830">10K<title>10234</title></text>
      <text x="772" y="830">42<title>42</title></text>
      <text x="1260" y="20">2025-12-28 / 2026-12-29</text>
    </g></svg>`);
  }

  execFileSync(process.execPath, [path.join(__dirname, 'strip-pie.js')], { cwd });

  for (const total of totals) {
    const svg = fs.readFileSync(path.join(dir, `${total}.svg`), 'utf8');
    const count = svg.match(/<text ([^>]*)>([^<]*)<\/text>/);
    assert.ok(count, total);
    assert.equal(count[2], total.replaceAll(' ', ','));
    assert.match(svg, />Dec 28, 2025 – Dec 29, 2026<\/text>/);
    assert.doesNotMatch(svg, /text-anchor="end"/);
    assert.match(count[1], /font-size: 96px/, total);
    assert.match(svg, />10K<\/text>/);
    assert.match(svg, />42<\/text>/);
    assert.doesNotMatch(svg, /y="830"/);
    if (total === '1 000 000' || total === '10 000 000') {
      assert.match(count[1], /textLength="350"/, total);
      assert.match(count[1], /lengthAdjust="spacingAndGlyphs"/, total);
    } else {
      assert.doesNotMatch(count[1], /textLength/, total);
    }
  }
});

test('the graph has matching light and dark stats for the same day', () => {
  const graphs = require('../profile-3d-settings.json');
  const stats = [];
  for (const file of ['profile-light.svg', 'profile-night-green.svg']) {
    const theme = graphs.find(graph => graph.fileName === file);
    assert.ok(theme, `Missing generator settings for ${file}`);
    const svg = fs.readFileSync(path.join(__dirname, '..', 'profile-3d-contrib', file), 'utf8');
    const text = [...svg.matchAll(/<text [^>]*fill="([^"]+)"[^>]*>([^<]*)<\/text>/g)];
    assert.deepEqual(text.map(match => match[1]), [
      theme.strongColor, theme.foregroundColor, theme.weakColor, theme.foregroundColor, theme.foregroundColor,
    ]);
    stats.push(text.map(match => match[2]));
  }
  assert.deepEqual(stats[0], stats[1]);
});

test('the profile defaults to readable light images without dark mode support', () => {
  const readme = fs.readFileSync(path.join(__dirname, '..', 'README.md'), 'utf8');
  const images = [...readme.matchAll(/<img [^>]*src="([^"]+)"/g)].map(match => match[1]);
  assert.ok(images.includes('./profile-3d-contrib/profile-light.svg'));
  const streak = new URL(images.find(url => url.startsWith('https://streak-stats.demolab.com/')));
  assert.equal(streak.searchParams.get('background'), 'ffffff');
  assert.equal(streak.searchParams.get('sideNums'), '1f2328');
  assert.equal(streak.searchParams.get('sideLabels'), '1f2328');
});

test('the frame follows the highest bar and leaves room around the right tip', () => {
  for (const { fileName } of require('../profile-3d-settings.json')) {
    const svg = fs.readFileSync(path.join(__dirname, '..', 'profile-3d-contrib', fileName), 'utf8');
    const [left, top, width, height] = svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
    const cells = [...svg.matchAll(/<g transform="translate\((\d+) (-?[\d.]+)\)">/g)];
    const topGap = Math.min(...cells.map(cell => Number(cell[2]))) - 10.4 - top;
    const rightGap = left + width - Math.max(...cells.map(cell => Number(cell[1]))) - 36;
    assert.ok(topGap >= 20 && topGap <= 32, `Top gap is ${topGap}`);
    assert.ok(rightGap >= 20 && rightGap <= 25, `Right gap is ${rightGap}`);
    assert.equal(top + height, 850);
  }
});
