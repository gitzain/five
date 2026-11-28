'use strict';

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');
const assert = require('node:assert/strict');

// Keep date-based assertions deterministic regardless of the runner's timezone.
process.env.TZ = process.env.TZ || 'UTC';

const html = fs.readFileSync(path.join(__dirname, '..', 'five.html'), 'utf8');
const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
const appScript = scripts.find((s) => s.includes('APP STATE & PRESETS'));
assert.ok(appScript, 'Could not find the inline application script in five.html');

function createApp() {
  const store = new Map();
  const sandbox = {
    console: { warn() {}, log() {}, error() {} },
    localStorage: {
      getItem: (key) => (store.has(key) ? store.get(key) : null),
      setItem: (key, value) => store.set(key, String(value)),
      removeItem: (key) => store.delete(key),
    },
    document: {
      getElementById: () => null,
      querySelectorAll: () => [],
      documentElement: { classList: { toggle() {}, contains: () => false } },
    },
    navigator: {},
    setTimeout: () => 0,
    clearTimeout: () => {},
    setInterval: () => 0,
    clearInterval: () => {},
    Date,
    Math,
    JSON,
  };
  sandbox.window = sandbox;
  const context = vm.createContext(sandbox);
  vm.runInContext(appScript, context, { filename: 'five.html' });
  return context;
}

function run(context, expression) {
  return vm.runInContext(expression, context);
}

test('the inline app script loads with default state', () => {
  const ctx = createApp();
  assert.equal(run(ctx, 'FIVE_PRAYERS.join(",")'), 'Fajr,Dhuhr,Asr,Maghrib,Isha');
  assert.equal(run(ctx, 'state.cityKey'), 'luton');
  assert.equal(run(ctx, 'state.method'), 'MWL');
});

test('prayer times are chronological and the Hanafi Asr is later', () => {
  const ctx = createApp();
  const standard = run(ctx, 'computePrayerTimes(new Date(2026, 0, 15, 12, 0, 0), 51.8787, -0.4200, 0, "MWL", "STANDARD")');
  const order = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

  for (let i = 1; i < order.length; i++) {
    assert.ok(
      standard[order[i]].getTime() > standard[order[i - 1]].getTime(),
      `${order[i]} must come after ${order[i - 1]}`
    );
  }

  const hanafi = run(ctx, 'computePrayerTimes(new Date(2026, 0, 15, 12, 0, 0), 51.8787, -0.4200, 0, "MWL", "HANAFI")');
  assert.ok(hanafi.Asr.getTime() > standard.Asr.getTime());
});

test('time and duration formatting are stable', () => {
  const ctx = createApp();
  assert.equal(run(ctx, 'formatTime12Lower(new Date(2026, 0, 1, 5, 40))'), '05:40am');
  assert.equal(run(ctx, 'formatTime12Lower(new Date(2026, 0, 1, 13, 5))'), '01:05pm');
  assert.equal(run(ctx, 'formatDurationWords(0)'), '0 mins left');
  assert.equal(run(ctx, 'formatDurationWords(2 * 60 * 1000)'), '2 mins left');
  assert.equal(run(ctx, 'formatDurationWords(90 * 60 * 1000)'), '1 hr 30 mins left');
  assert.equal(run(ctx, 'getDateKey(new Date(2026, 0, 2, 9, 0))'), '2026-01-02');
});

test('legacy tracker entries migrate without being treated as on time', () => {
  const ctx = createApp();
  const legacy = { '2026-11-28': { Fajr: 'ontime', Asr: { completedAt: 123, status: 'late' } } };
  const migrated = run(ctx, `normalizeTracker(${JSON.stringify(legacy)})`);

  assert.equal(migrated['2026-11-28'].Fajr.completedAt, null);
  assert.equal(migrated['2026-11-28'].Fajr.status, 'unknown');
  assert.equal(migrated['2026-11-28'].Asr.status, 'late');
  assert.equal(run(ctx, 'getEntryStatus("ontime")'), 'unknown');
  assert.equal(run(ctx, 'getEntryStatus({ status: "late" })'), 'late');
  assert.equal(run(ctx, 'getEntryStatus(null)'), null);
});

test('a prayer window ends at the next prayer, and Isha wraps to the next Fajr', () => {
  const ctx = createApp();
  run(ctx, `computedTimes = {
    Fajr: new Date(2026, 0, 1, 5), Dhuhr: new Date(2026, 0, 1, 12),
    Asr: new Date(2026, 0, 1, 15), Maghrib: new Date(2026, 0, 1, 17),
    Isha: new Date(2026, 0, 1, 19)
  }`);

  assert.equal(run(ctx, 'getPrayerWindowEnd("Fajr").getHours()'), 12);
  assert.equal(run(ctx, 'getPrayerWindowEnd("Isha").getHours()'), 5);
});

test('quiet hours support an overnight range', () => {
  const ctx = createApp();
  run(ctx, 'state.quietStart = 23; state.quietEnd = 5;');

  assert.equal(run(ctx, 'isQuietHour(new Date(2026, 0, 1, 23, 30))'), true);
  assert.equal(run(ctx, 'isQuietHour(new Date(2026, 0, 1, 2, 0))'), true);
  assert.equal(run(ctx, 'isQuietHour(new Date(2026, 0, 1, 12, 0))'), false);
});
