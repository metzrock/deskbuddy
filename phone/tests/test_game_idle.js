// Exercise the shipped idle hook without starting the phone UI.
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = readFileSync(join(__dirname, '../www/buddy.js'), 'utf8');
const hook = source.slice(source.indexOf('  window.ChipHooks ='), source.indexOf('  const alertFor ='));
function idle(prefs, gaming) {
  const context = { window: {}, prefs, gameOn: () => gaming };
  vm.runInNewContext(hook, context);
  return context.window.ChipHooks.idle();
}

test('gaming clamps each idle rate to Rarely and preserves the master switch', () => {
  for (const idleRate of ['rare', 'normal', 'often', 'unknown']) {
    for (const on of [true, false]) {
      const result = idle({ idle: on, idleRate, idleOff: [] }, true);
      assert.equal(result.on, on);
      assert.equal(result.rate, 2);
    }
  }
});

test('gaming unions busy clips with disabled clips without changing preferences', () => {
  const off = ['spin', 'yawn', 'spin'];
  const result = idle({ idle: true, idleRate: 'often', idleOff: off }, true);
  assert.deepEqual(Array.from(result.off), ['spin', 'yawn', 'wiggle', 'sneeze', 'whistle', 'peek']);
  assert.deepEqual(off, ['spin', 'yawn', 'spin']);
});

test('outside gaming the rates and disabled clips stay unchanged', () => {
  const off = ['peek'];
  for (const [idleRate, expected] of [['rare', 2], ['normal', 1], ['often', 0.5], ['unknown', 1]]) {
    const result = idle({ idle: true, idleRate, idleOff: off }, false);
    assert.equal(result.rate, expected);
    assert.equal(result.off, off);
  }
});
