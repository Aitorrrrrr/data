import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';

const context = vm.createContext({});
vm.runInContext(readFileSync(new URL('../ban-analysis.js', import.meta.url), 'utf8'), context);
const analysis = context.BanAnalysis;
const side = (bans, picks = ['PIPER'], team = 'A') => ({ t: team, bans, picks, oppBans: ['COLT'], b: { winner: team } });

test('left-open results require bans from both sides and exclude banned picks', () => {
  const picked = side(['LOU'], ['PIPER']);
  const banned = side(['PIPER'], ['PIPER']);
  const unknown = { ...picked, oppBans: [] };
  const result = analysis.openPerformance([picked, banned, unknown]);
  assert.equal(result.phases, 2);
  assert.equal(result.rows.find(x => x.name === 'PIPER').games, 1);
  assert.equal(result.rows.find(x => x.name === 'PIPER').banRate, 0.5);
});
const battle = (opponent, win, selected = true, map = 'Map') => ({ map, team_a: 'A', team_b: 'B',
  brawlers_a: selected ? ['PIPER'] : ['COLT'], brawlers_b: [opponent], winner: win ? 'A' : 'B' });

test('Ban For balances map pick rate and win-rate impact: a common threat outranks a rarer harder counter', () => {
  const rows = [
    ...Array.from({ length: 3 }, () => battle('RARE', false)),
    ...Array.from({ length: 10 }, (_, i) => battle('COMMON', i < 3)),
    ...Array.from({ length: 20 }, () => battle('SAFE', true)),
    ...Array.from({ length: 70 }, () => battle('COMMON', true, false)),
  ];
  const result = analysis.recommend(rows, 'Map', 'PIPER');
  const common = result.matchups.find(x => x.name === 'COMMON');
  const rare = result.matchups.find(x => x.name === 'RARE');
  assert.ok(common && rare);
  assert.ok(common.winRate > rare.winRate);
  assert.ok(common.pickRate > rare.pickRate);
  assert.ok(common.score > rare.score);
  assert.equal(result.bans[0].name, 'COMMON');
  assert.equal(result.mapSides, 206);
});
test('two-game threats do not become recommended bans and other maps do not affect pick rate', () => {
  const rows = [battle('TINY', false), battle('TINY', false), ...Array.from({ length: 8 }, () => battle('SAFE', true)),
    ...Array.from({ length: 100 }, () => battle('TINY', false, true, 'Other map'))];
  const result = analysis.recommend(rows, 'Map', 'PIPER');
  assert.equal(result.bans.length, 0);
  assert.equal(result.matchups.find(x => x.name === 'TINY').score, 0);
  assert.equal(result.matchups.find(x => x.name === 'TINY').pickRate, 0.1);
});
const openRow = (name, games, adjusted, banRate) => ({ name, games, adjusted, banRate });
test('meta bans require 70 percent bans and at least ten recorded observations', () => {
  const rows = [openRow('META', 0, 0.5, 0.7), openRow('LOWER', 20, 0.5, 0.69)];
  assert.equal(analysis.classifyOpen({ phases: 10, rows }).meta[0].name, 'META');
  assert.equal(analysis.classifyOpen({ phases: 9, rows }).meta.length, 0);
});
test('trap bans require at least ten picks, 20 percent bans and adjusted wins below 45 percent', () => {
  const rows = [openRow('TRAP', 10, 0.44, 0.2), openRow('TINY', 2, 0.1, 0.9), openRow('NEUTRAL', 30, 0.45, 0.4)];
  const result = analysis.classifyOpen({ phases: 100, rows });
  assert.equal(result.traps.length, 1);
  assert.equal(result.traps[0].name, 'TRAP');
});
test('open threats require ten picks and adjusted wins of 70 percent, not two-game perfect records', () => {
  const rows = [openRow('THREAT', 30, 0.7, 0.1), openRow('TINY', 2, 1, 0.1), openRow('OFTEN_BANNED', 30, 0.8, 0.2)];
  const result = analysis.classifyOpen({ phases: 100, rows });
  assert.equal(result.threats.length, 1);
  assert.equal(result.threats[0].name, 'THREAT');
});
test('never-banned picks remain available to open-threat analysis', () => {
  const result = analysis.openPerformance([side(['LOU'], ['PIPER'])]);
  assert.equal(result.rows.find(x => x.name === 'PIPER').banRate, 0);
  assert.equal(result.rows.find(x => x.name === 'PIPER').games, 1);
});
