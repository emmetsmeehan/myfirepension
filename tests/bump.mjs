// Bumps the site version by one (2.41 -> 2.42) in version.js and every page. Run once per change, before pushing.
// One decimal point only (owner, Nov. 9, 2026): the number after the dot just keeps counting up.
import {readFileSync, writeFileSync} from 'node:fs';
const root = new URL('..', import.meta.url).pathname;
const vf = root + 'version.js', t = readFileSync(vf, 'utf8');
const m = t.match(/SITE_VERSION = "(\d+)\.(\d+)"/);
// node tests/bump.mjs 3.01 sets a number; otherwise the part after the dot goes up by one, keeping its leading zero (3.01 -> 3.02).
const v = process.argv[2] || `${m[1]}.${String(+m[2] + 1).padStart(m[2].length, '0')}`;
writeFileSync(vf, t.replace(m[0], `SITE_VERSION = "${v}"`));
for (const f of ['index.html', 'tier2/index.html', 'tier3/index.html', 'updates/index.html', 'suggest/index.html', 'privacy/index.html', 'accounts/index.html', '404.html', 'w2guide/index.html']) {
  const h = readFileSync(root + f, 'utf8');
  // The shared files carry the version too (owner, Nov. 29, 2026: phones kept an old cached unslop.css, so the new red
  // "About this site" button showed in the Version button's gold).
  writeFileSync(root + f, h.replace(/(Version <b>)[\d.]+(<\/b>)/g, `$1${v}$2`)
    .replace(/(["'])\/(unslop\.css|unfold\.js|nye\.js)(\?v=[\d.]+)?\1/g, `$1/$2?v=${v}$1`));
}
console.log('Version ' + v);
