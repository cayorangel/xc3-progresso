import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  CHARACTERS, CHAPTERS, loadDone, saveDone, computeProgress, nextStep,
  groupByChapter, filterSteps, pieceDone, exportProgress, importProgress, stepCharacters, pieceProgress,
  loadHideDone, saveHideDone, groupPieces,
} from '../src/progress.js';

const steps = [
  { id: 'a', chapter: 1, character: 'noah' },
  { id: 'b', chapter: 1, character: 'sena' },
  { id: 'c', chapter: 2, character: 'todos' },
  { id: 'd', chapter: 'pos', character: 'mio' },
  { id: 'e', chapter: 'pos', character: ['noah', 'sena'] },
];

function memoryStorage(initial = {}) {
  const data = { ...initial };
  return { getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = String(v); } };
}

test('constantes', () => {
  assert.deepEqual(CHARACTERS, ['noah', 'mio', 'eunie', 'taion', 'lanz', 'sena']);
  assert.deepEqual(CHAPTERS, [1, 2, 3, 4, 5, 6, 7, 'pos']);
});

test('"Esconder feitos" continua como foi deixado, sem mexer nos passos feitos', () => {
  const storage = memoryStorage();
  assert.equal(loadHideDone(storage), false);
  saveDone(storage, new Set(['a']));
  saveHideDone(storage, true);
  assert.equal(loadHideDone(storage), true);
  assert.deepEqual(loadDone(storage), new Set(['a']));
  saveHideDone(storage, false);
  assert.equal(loadHideDone(storage), false);
});

test('groupPieces separa as peças por tipo, sem grupo vazio e sem perder peça do time', () => {
  const groups = groupPieces([{ type: 'gema', name: 'g' }, { type: 'classe', name: 'c' }, { type: 'gema', name: 'h' }]);
  assert.deepEqual(groups.map((g) => [g.label, g.pieces.map((p) => p.name)]), [['Classe', ['c']], ['Gemas', ['g', 'h']]]);
  const team = JSON.parse(readFileSync(new URL('../data/team.json', import.meta.url), 'utf8'));
  for (const m of team.members) {
    assert.equal(groupPieces(m.pieces).flatMap((g) => g.pieces).length, m.pieces.length, m.character);
  }
});

test('computeProgress ignora ids que sumiram; passo compartilhado conta para cada um que precisa', () => {
  const p = computeProgress(steps, new Set(['a', 'c', 'sumiu']));
  assert.equal(p.done, 2);
  assert.equal(p.total, 5);
  assert.deepEqual(p.byCharacter.noah, { done: 2, total: 3 });
  assert.deepEqual(p.byCharacter.sena, { done: 1, total: 3 });
  assert.deepEqual(p.byCharacter.taion, { done: 1, total: 1 });
});

test('stepCharacters: um, lista ou "todos"', () => {
  assert.deepEqual(stepCharacters({ character: 'mio' }), ['mio']);
  assert.deepEqual(stepCharacters({ character: ['noah', 'sena'] }), ['noah', 'sena']);
  assert.deepEqual(stepCharacters({ character: 'todos' }), CHARACTERS);
});

test('nextStep devolve o primeiro pendente ou null', () => {
  assert.equal(nextStep(steps, new Set(['a'])).id, 'b');
  assert.equal(nextStep(steps, new Set(['a', 'b', 'c', 'd', 'e'])), null);
});

test('groupByChapter mantém a ordem dos capítulos', () => {
  assert.deepEqual(groupByChapter(steps).map((g) => g.chapter), [1, 2, 'pos']);
});

test('filterSteps por personagem inclui "todos" e os compartilhados com ele, e esconde feitos', () => {
  assert.deepEqual(filterSteps(steps, { character: 'sena' }, new Set()).map((s) => s.id), ['b', 'c', 'e']);
  assert.deepEqual(filterSteps(steps, { character: 'mio' }, new Set()).map((s) => s.id), ['c', 'd']);
  assert.deepEqual(filterSteps(steps, { character: 'sena', hideDone: true }, new Set(['c', 'e'])).map((s) => s.id), ['b']);
});

test('pieceDone exige todos os passos e lista não vazia', () => {
  assert.equal(pieceDone({ stepIds: ['a', 'b'] }, new Set(['a'])), false);
  assert.equal(pieceDone({ stepIds: ['a', 'b'] }, new Set(['a', 'b'])), true);
  assert.equal(pieceDone({ stepIds: [] }, new Set(['a'])), false);
});

test('loadDone com valor corrompido começa vazio; ida e volta preserva', () => {
  assert.equal(loadDone(memoryStorage({ 'xc3-progresso:v1': '{lixo' })).size, 0);
  assert.equal(loadDone(memoryStorage()).size, 0);
  const s = memoryStorage();
  saveDone(s, new Set(['a', 'd']));
  assert.deepEqual([...loadDone(s)].sort(), ['a', 'd']);
});

test('importProgress aceita exportação e ignora ids desconhecidos', () => {
  assert.deepEqual([...importProgress(exportProgress(new Set(['a', 'sumiu'])), steps)], ['a']);
});

test('importProgress recusa texto inválido', () => {
  assert.throws(() => importProgress('oi', steps), /Arquivo de progresso inválido/);
  assert.throws(() => importProgress('{"app":"outro","done":[]}', steps), /Arquivo de progresso inválido/);
});

test('filterSteps por peça mostra só os passos dela', () => {
  assert.deepEqual(filterSteps(steps, { stepIds: ['d', 'a'] }, new Set()).map((s) => s.id), ['a', 'd']);
  assert.deepEqual(filterSteps(steps, { stepIds: ['d', 'a'], hideDone: true }, new Set(['a'])).map((s) => s.id), ['d']);
});

test('pieceProgress conta passos feitos da peça', () => {
  assert.deepEqual(pieceProgress({ stepIds: ['a', 'b', 'sumiu'] }, new Set(['a'])), { done: 1, total: 3 });
  assert.deepEqual(pieceProgress({ stepIds: [] }, new Set()), { done: 0, total: 0 });
});
