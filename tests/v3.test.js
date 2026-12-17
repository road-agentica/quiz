const fs = require('fs');
const path = require('path');
const assert = require('assert');

const ROOT = path.resolve(__dirname, '..');
const CONTENT_PATH = path.join(ROOT, 'v3', 'quiz-content.json');
const HTML_PATH = path.join(ROOT, 'v3', 'index.html');
const SCORING_PATH = path.join(ROOT, 'v3', 'scoring.js');

function loadContent() {
  return JSON.parse(fs.readFileSync(CONTENT_PATH, 'utf8'));
}

function testContentContract() {
  const data = loadContent();
  assert.equal(data.version, 'v3.0');
  assert.equal(data.feedbackPolicy, 'delayed_until_registration');
  assert.equal(data.questions.length, 20);
  const closed = data.questions.filter(q => q.type === 'choice');
  const open = data.questions.filter(q => q.type === 'open');
  assert.equal(closed.length, 18);
  assert.equal(open.length, 2);
  assert.equal(new Set(data.questions.map(q => q.id)).size, 20);

  const sources = { site: 0, guide: 0 };
  const bestPositions = [0, 0, 0, 0];
  let application = 0;
  let details = 0;
  for (const q of closed) {
    assert.ok(['site', 'guide'].includes(q.primarySource), `${q.id}: primarySource`);
    sources[q.primarySource] += 1;
    assert.ok(Array.isArray(q.sourceRefs) && q.sourceRefs.length > 0, `${q.id}: sourceRefs`);
    assert.equal(q.options.length, 4, `${q.id}: four options`);
    assert.deepEqual([...q.options.map(o => o.score)].sort(), [1, 2, 3, 4], `${q.id}: scores 1..4`);
    q.options.forEach(o => {
      assert.ok(o.text && o.feedback, `${q.id}: option text/feedback`);
    });
    const lengths = q.options.map(o => o.text.split(/\s+/).length);
    const bestIndex = q.options.findIndex(o => o.score === 4);
    const longest = Math.max(...lengths);
    assert.ok(lengths.some((length, i) => i !== bestIndex && length >= lengths[bestIndex]), `${q.id}: best option cannot be uniquely longest (${lengths})`);
    assert.ok(longest - Math.min(...lengths) <= 8, `${q.id}: option length spread (${lengths})`);
    bestPositions[q.options.findIndex(o => o.score === 4)] += 1;
    if (q.application) application += 1;
    if (q.detailDiscriminant) details += 1;
  }
  assert.deepEqual(sources, { site: 9, guide: 9 });
  assert.ok(application >= 10, `application questions: ${application}`);
  assert.ok(details >= 4, `detail questions: ${details}`);
  assert.ok(bestPositions.every(n => n >= 4 && n <= 5), `balanced best positions: ${bestPositions}`);
  const q19 = data.questions.find(q => q.id === 'q19');
  const q20 = data.questions.find(q => q.id === 'q20');
  assert.equal(q19.primarySource, 'guide');
  assert.match(`${q19.question} ${q19.openScoreRubric}`, /(?:não|sem) invent/i);
  assert.match(`${q20.context} ${q20.question} ${q20.openScoreRubric}`, /anonimiz/i);
  for (const q of [q19, q20]) {
    assert.match(q.openScoreRubric, /Atende:/);
    assert.match(q.openScoreRubric, /Atende parcialmente:/);
    assert.match(q.openScoreRubric, /Não atende:/);
    assert.match(q.openScoreRubric, /Erro crítico:/);
  }
  assert.deepEqual(data.scoreModel, {
    closedQuestions: 18,
    minPoints: 18,
    maxPoints: 72,
    maxPerSource: 36,
    masteryTotalMin: 60,
    masteryPerSourceMin: 27
  });
}

function testScoringGates() {
  const { classifyResult, computeScores } = require(SCORING_PATH);
  assert.equal(classifyResult({ total: 64, site: 32, guide: 32 }).name, 'Domínio comprovado');
  assert.equal(classifyResult({ total: 60, site: 33, guide: 27 }).name, 'Domínio comprovado');
  assert.notEqual(classifyResult({ total: 60, site: 36, guide: 24 }).name, 'Domínio comprovado');
  assert.equal(classifyResult({ total: 52, site: 26, guide: 26 }).name, 'Compreensão consistente');
  assert.equal(classifyResult({ total: 40, site: 20, guide: 20 }).name, 'Compreensão parcial');
  assert.equal(classifyResult({ total: 30, site: 15, guide: 15 }).name, 'Leitura superficial');

  const scores = computeScores([
    { type: 'choice', primarySource: 'site', score: 4 },
    { type: 'choice', primarySource: 'guide', score: 3 },
    { type: 'open', primarySource: 'guide', score: null }
  ]);
  assert.deepEqual(scores, { total: 7, site: 4, guide: 3 });
}

function testHtmlContract() {
  const html = fs.readFileSync(HTML_PATH, 'utf8');
  for (const marker of [
    'Quiz V3',
    'Guia estudado, uso comprovado',
    'Domínio comprovado',
    'sourceScores',
    'firstChoiceLocked',
    'Feedback completo liberado após o registro',
    'scoring.js',
    'quiz-content.json'
  ]) assert.ok(html.includes(marker), `HTML marker missing: ${marker}`);
  assert.ok(!html.includes('/v2/'), 'V3 must not redirect to V2');
}

function testPublicSafety() {
  const combined = [CONTENT_PATH, HTML_PATH, SCORING_PATH]
    .map(p => fs.readFileSync(p, 'utf8')).join('\n');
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

const tests = [testContentContract, testScoringGates, testHtmlContract, testPublicSafety];
let passed = 0;
for (const test of tests) {
  test();
  console.log(`PASS ${test.name}`);
  passed += 1;
}
console.log(`PASS ${passed}/${tests.length}`);
