import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';

const panel = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const code = panel.slice(panel.indexOf('function bnBanGames('), panel.indexOf('function renderBans('));
const bnBanGames = vm.runInNewContext(`${code}\nbnBanGames`);

const ownBans = { bans: ['Vince'], oppBans: [] };
const oppBansOnly = { bans: [], oppBans: ['Lou'] };
const noBans = { bans: [], oppBans: [] };

test('a game where the team itself banned someone is kept', () => {
  assert.deepEqual(bnBanGames([ownBans, noBans]), [ownBans]);
});
test('a game where only the rival recorded bans is kept', () => {
  assert.deepEqual(bnBanGames([oppBansOnly, noBans]), [oppBansOnly]);
});
test('a game with no bans on either side is left out of the bans section', () => {
  assert.deepEqual(bnBanGames([noBans]), []);
});
