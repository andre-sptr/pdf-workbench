const assert = require('node:assert/strict');
const { once } = require('node:events');
const { mkdtemp, readdir, rm } = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { test } = require('node:test');
const { setTimeout: delay } = require('node:timers/promises');
const app = require('./server');

for (const [route, field] of [['merge-pdf', 'files'], ['organize-pdf', 'file']]) {
  test(`${route} removes the rejected upload after validation`, async (t) => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'pdf-test-'));
    t.after(() => rm(dir, { recursive: true, force: true }));
    t.mock.method(os, 'tmpdir', () => dir);
    const server = app.listen(0, '127.0.0.1');
    t.after(() => server.close());
    await once(server, 'listening');

    const body = new FormData();
    body.append(field, new Blob(['sample'], { type: 'application/pdf' }), 'sample.pdf');
    const url = `http://127.0.0.1:${server.address().port}/api/${route}`;
    const response = await fetch(url, { method: 'POST', body });
    assert.equal(response.status, 400);
    assert.match(await response.text(), /minimal 2 file|pageOrder/);
    for (let i = 0; i < 20 && (await readdir(dir)).length; i++) await delay(10);
    assert.deepEqual(await readdir(dir), []);
  });
}
