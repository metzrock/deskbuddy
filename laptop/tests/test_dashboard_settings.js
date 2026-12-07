// Run the shipped settings functions with deferred HTTP responses, without a browser.
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = readFileSync(join(__dirname, '../dashboard.html'), 'utf8');
const section = (start, end) => {
  const a = source.indexOf(start), b = source.indexOf(end, a);
  assert.ok(a >= 0 && b > a, `settings source section: ${start}`);
  return source.slice(a, b);
};
const functions = section('  function acknowledgeSettings(', '  $("#game-add").addEventListener') +
  section('  $("#game-list").addEventListener', '  // What this laptop can do') +
  section('  async function loadSettings(', '  // ---------------------------------------------------------------- voice dictation');
const initial = { rev: 1, gameMode: 'auto', gameExes: ['Overwatch.exe'] };
const saved = ['Overwatch.exe', 'Diablo IV.exe'];

async function harness(settings = initial) {
  const requests = [], input = { value: '' }, handlers = new Map();
  const list = { innerHTML: '', closest: () => ({}) }, add = {};
  const elements = { '#game-list': list, '#game-exe': input, '#game-add': add };
  let renders = 0;
  for (const [selector, element] of Object.entries(elements)) {
    element.addEventListener = (event, handler) => handlers.set(`${selector}:${event}`, handler);
  }
  const context = {
    $: (selector) => elements[selector], $$: () => [input, add], capOk: () => true,
    esc: (value) => String(value), render: () => { renders++; context.renderGames(); }, toast: () => {},
    fetch: (url, options = {}) => new Promise((resolve, reject) => {
      requests.push({ url, patch: options.body && JSON.parse(options.body), reject,
        resolve: (value) => resolve({ ok: true, json: async () => JSON.parse(JSON.stringify(value)) }) });
    }),
  };
  vm.createContext(context);
  vm.runInContext(section('  let S = null,', '\n\n  function render()') + functions +
    '\nglobalThis.api = { save, addGame, loadSettings, state: () => S, rev: () => settingsRev };', context);
  const { api } = context;
  const loading = api.loadSettings();
  requests.shift().resolve(settings);
  await loading;
  return { api, requests, input, list, renders: () => renders,
    remove: (name) => handlers.get('#game-list:click')({ target: {
      closest: () => ({ dataset: { gameRemove: name } }),
    } }),
  };
}

for (const kind of ['GET', 'POST']) {
  test(`delayed ${kind} cannot erase a saved game from the next list write`, async () => {
    const { api, requests, input } = await harness();
    const oldRequest = kind === 'GET' ? api.loadSettings() : api.save({ gameMode: 'off' });
    const oldResponse = requests.shift();
    input.value = 'Diablo IV.exe';
    const adding = api.addGame();
    requests.shift().resolve({ ...initial, rev: 3, gameMode: 'off', gameExes: saved });
    await adding;
    // POST acknowledgement must advance even with the older save still pending.
    assert.equal(api.rev(), 3);
    oldResponse.resolve({ ...initial, rev: 2, gameMode: 'off' });
    await oldRequest;
    assert.deepEqual(Array.from(api.state().gameExes), saved);
    input.value = 'RocketLeague.exe';
    const nextAdd = api.addGame();
    const nextRequest = requests.shift();
    const expected = [...saved, 'RocketLeague.exe'];
    assert.deepEqual(nextRequest.patch.gameExes, expected);
    nextRequest.resolve({ ...initial, rev: 4, gameMode: 'off', gameExes: expected });
    await nextAdd;
    assert.deepEqual(Array.from(api.state().gameExes), expected);
  });
}

test('a delayed game-list response cannot roll back a newer acknowledgement', async () => {
  const { api, requests, input } = await harness();
  const modeSave = api.save({ gameMode: 'off' });
  const modeResponse = requests.shift();
  input.value = 'Diablo IV.exe';
  const adding = api.addGame();
  const gameResponse = requests.shift();
  modeResponse.resolve({ ...initial, rev: 3, gameMode: 'off', gameExes: saved });
  await modeSave;
  gameResponse.resolve({ ...initial, rev: 2, gameExes: saved });
  await adding;
  assert.equal(api.rev(), 3);
  assert.equal(api.state().gameMode, 'off');
  assert.deepEqual(Array.from(api.state().gameExes), saved);
});

test('failed Add retains the draft and saved list and blocks overlapping writes', async () => {
  const { api, requests, input } = await harness();
  input.value = 'Diablo IV.exe';
  const adding = api.addGame();
  const pending = requests.shift();
  await api.addGame();
  assert.equal(requests.length, 0);
  pending.reject(new Error('offline'));
  await adding;
  assert.equal(input.value, 'Diablo IV.exe');
  assert.deepEqual(Array.from(api.state().gameExes), initial.gameExes);
  assert.equal(api.rev(), 1);
});

test('a stale Remove button for Diablo cannot delete Overwatch', async () => {
  const { api, requests, list, remove } = await harness({ ...initial, gameExes: ['Diablo IV.exe', 'Overwatch.exe'] });
  const staleName = list.innerHTML.match(/data-game-remove="([^"]+)"/)[1];
  const loading = api.loadSettings();
  requests.shift().resolve({ ...initial, rev: 2 });
  await loading;
  const removing = remove(staleName);
  const request = requests.shift();
  assert.deepEqual(request.patch.gameExes, ['Overwatch.exe']);
  request.resolve({ ...initial, rev: 3 });
  await removing;
  assert.deepEqual(Array.from(api.state().gameExes), ['Overwatch.exe']);
});

test('accepted settings repaint a changed game list even at the same revision', async () => {
  const { api, requests, list, renders } = await harness();
  const saving = api.save({ gameExes: ['Diablo IV.exe', 'Overwatch.exe'] });
  requests.shift().reject(new Error('offline'));
  await saving;
  assert.match(list.innerHTML, /Diablo IV/);
  const before = renders();
  const loading = api.loadSettings();
  requests.shift().resolve(initial);
  await loading;
  assert.equal(renders(), before + 1);
  assert.doesNotMatch(list.innerHTML, /Diablo IV/);
  assert.match(list.innerHTML, /Overwatch/);
});
