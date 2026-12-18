const fs = require('fs');
const path = require('path');
const assert = require('assert');

const ROOT = path.resolve(__dirname, '..');
const read = (...parts) => fs.readFileSync(path.join(ROOT, ...parts), 'utf8');

function testVersionRoutes() {
  const hub = read('index.html');
  const v1 = read('v1', 'index.html');
  const v2 = read('v2', 'index.html');
  const v3 = read('v3', 'index.html');

  for (const route of ['v1/', 'v2/', 'v3/']) {
    assert.ok(hub.includes(`href="${route}"`), `hub missing ${route}`);
  }
  assert.ok(hub.includes('Quiz Road Agêntica — versões oficiais'));
  assert.ok(v1.includes('Quiz V1'));
  assert.ok(v1.includes('"version": "v1.1"'));
  assert.ok(v2.includes('Quiz V2'));
  assert.ok(v2.includes('"version": "v2.2-dificil-pegadinhas-distribuidas-2026-09-04"'));
  assert.ok(v3.includes('Quiz V3'));
  assert.ok(v3.includes("quiz-content.json"));
}

function testRouteIsolation() {
  const hub = read('index.html');
  assert.ok(!hub.includes('COLLECTION_ENDPOINT'), 'hub must not submit responses');
  assert.ok(!hub.includes('script.google.com'), 'hub must not expose a collector endpoint');
  for (const route of ['v1', 'v2', 'v3']) {
    assert.ok(fs.existsSync(path.join(ROOT, route, 'index.html')), `${route} missing index.html`);
  }
}

function testPublicSafety() {
  const files = ['index.html', 'v1/index.html', 'v2/index.html', 'v3/index.html', 'v3/scoring.js', 'v3/quiz-content.json'];
  const combined = files.map(file => read(...file.split('/'))).join('\n');
  const blocked = [
    /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
    /gh[pousr]_[A-Za-z0-9_]{20,}/,
    /sk-[A-Za-z0-9_-]{20,}/,
    /\/root\/\.hermes/,
    /operacao@road\.ag/i,
    /vinicius@road\.ag/i,
    /\b\d{17,20}\b/
  ];
  for (const pattern of blocked) assert.ok(!pattern.test(combined), `blocked public pattern: ${pattern}`);
}

const tests = [testVersionRoutes, testRouteIsolation, testPublicSafety];
for (const test of tests) {
  test();
  console.log(`PASS ${test.name}`);
}
console.log(`PASS ${tests.length}/${tests.length}`);
