import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

test('the public homepage has one branded preview before any scripts run', () => {
  const head = readFileSync(new URL('../../index.html', import.meta.url), 'utf8').split('</head>')[0];
  const asset = new URL('../../assets/website-preview.png', import.meta.url);
  const png = readFileSync(asset);
  assert.equal(png.toString('ascii', 1, 4), 'PNG');
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
  const meta = name => {
    const matches = [...head.matchAll(/<meta (?:property|name)="([^"]+)" content="([^"]+)"/g)].filter(m => m[1] === name);
    assert.equal(matches.length, 1, name);
    return matches[0][2];
  };
  assert.equal(meta('og:url'), 'https://frontstepsites.com/');
  assert.equal(meta('twitter:card'), 'summary_large_image');
  for (const key of ['title', 'description', 'image', 'image:alt']) {
    assert.equal(meta('twitter:' + key), meta('og:' + key));
  }
  assert.equal(meta('og:image'), 'https://frontstepsites.com/assets/website-preview.png');
  assert.match(meta('og:image:alt'), /example plumbing website/);
});
