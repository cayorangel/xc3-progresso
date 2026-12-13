import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateData } from '../src/validate.js';
import { CHARACTERS } from '../src/progress.js';

const CLASSES = ['Seraph', 'Soulhacker', 'War Medic', 'Ogre', 'Yumsmith', 'Lifesage'];

function okStep(over = {}) {
  return {
    id: 'cap1-noah-x', chapter: 1, character: 'noah', kind: 'rank', text: 't', reason: 'r',
    source: 'https://example.com', status: 'confirmado', ...over,
  };
}
function okTeam(over = {}) {
  return {
    members: CHARACTERS.map((c, i) => ({
      character: c, class: CLASSES[i], build: 'b', role: 'r', rating: 'x',
      pieces: [{ type: 'classe', name: CLASSES[i], stepIds: c === 'noah' ? ['cap1-noah-x'] : [] }],
    })),
    hero: { name: 'h', class: 'Troubadour', reason: 'r', status: 'confirmado' },
    notes: [],
    ...over,
  };
}
const has = (errors, text) => errors.some((e) => e.includes(text));

test('dados válidos não têm erros', () => {
  assert.deepEqual(validateData([okStep()], okTeam()), []);
});

test('id repetido', () => assert.ok(has(validateData([okStep(), okStep()], okTeam()), 'id repetido')));
test('capítulo inválido', () => assert.ok(has(validateData([okStep({ chapter: 8 })], okTeam()), 'capítulo inválido')));
test('personagem inválido', () => assert.ok(has(validateData([okStep({ character: 'melia' })], okTeam()), 'personagem inválido')));
test('lista de personagens: válida com 2 a 5 nomes distintos', () => {
  const shared = okTeam();
  shared.members.find((m) => m.character === 'sena').pieces[0].stepIds = ['cap1-noah-x'];
  assert.deepEqual(validateData([okStep({ character: ['noah', 'sena'] })], shared), []);
  assert.ok(has(validateData([okStep({ character: ['noah'] })], okTeam()), 'personagem inválido'));
  assert.ok(has(validateData([okStep({ character: ['noah', 'noah'] })], okTeam()), 'personagem inválido'));
  assert.ok(has(validateData([okStep({ character: ['noah', 'melia'] })], okTeam()), 'personagem inválido'));
});
test('passo listado para quem não precisa dele', () => {
  const steps = [okStep({ character: ['noah', 'sena'] })];
  assert.ok(has(validateData(steps, okTeam()), 'nenhuma peça de sena usa'));
});
test('tipo inválido', () => assert.ok(has(validateData([okStep({ kind: 'x' })], okTeam()), 'tipo inválido')));
test('sem fonte', () => {
  assert.ok(has(validateData([okStep({ source: '' })], okTeam()), 'sem fonte'));
  assert.ok(has(validateData([okStep({ source: 'wiki' })], okTeam()), 'sem fonte'));
});
test('status inválido', () => assert.ok(has(validateData([okStep({ status: 'talvez' })], okTeam()), 'status inválido')));

test('peça aponta passo inexistente', () => {
  const team = okTeam();
  team.members[0].pieces[0].stepIds = ['nao-existe'];
  assert.ok(has(validateData([okStep()], team), 'passo inexistente'));
});
test('time incompleto', () => {
  const team = okTeam();
  team.members.pop();
  assert.ok(has(validateData([okStep()], team), 'time incompleto'));
});
test('classe repetida', () => {
  const team = okTeam();
  team.members[1].class = team.members[0].class;
  assert.ok(has(validateData([okStep()], team), 'classe repetida'));
});

test('peça depende de passo marcado para outro personagem', () => {
  const steps = [okStep(), okStep({ id: 'so-da-sena', character: 'sena' })];
  const team = okTeam();
  team.members[0].pieces[0].stepIds = ['so-da-sena']; // peça do Noah
  assert.ok(has(validateData(steps, team), 'passo de outro personagem'));
});
