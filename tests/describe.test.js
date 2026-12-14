import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describeStep } from '../src/describe.js';

const d = (text) => describeStep({ text });

test('missão de herói: título curto, nível, local e requisito separados', () => {
  assert.deepEqual(d('Missão de herói "A Gray Matter" (Gray, Kamos Guidepost, Nv. 26; requer "The Kind Right Hand") → Full Metal Jaguar'), {
    title: 'A Gray Matter → Full Metal Jaguar',
    details: ['Missão de herói: Gray, Kamos Guidepost'],
    level: 26,
    requires: ['"The Kind Right Hand"'],
  });
});

test('missão com DLC, observação e herança', () => {
  const r = d('Missão de herói (DLC) "Champion of the Nopon" (Ino, Great Idalla Ravine em Dannagh Desert, Nv. 19; aparece desde o começo com o Expansion Pass) → Noponic Champion; Noah herda a classe');
  assert.equal(r.title, 'Champion of the Nopon → Noponic Champion');
  assert.deepEqual(r.details, ['Missão de herói (DLC): Ino, Great Idalla Ravine em Dannagh Desert', 'Aparece desde o começo com o Expansion Pass', 'Noah herda a classe']);
  assert.equal(r.level, 19);
  assert.deepEqual(r.requires, []);
});

test('missão de ascensão sem resultado: condição de time vira requisito', () => {
  const r = d('Missão de ascensão "Happiness" (Miyabi, Michiba Canteen, Nv. 64; Miyabi no time e alguém com Troubadour rank 10)');
  assert.equal(r.title, 'Happiness');
  assert.deepEqual(r.requires, ['Miyabi no time e alguém com Troubadour rank 10']);
  assert.equal(r.level, 64);
});

test('liberar classe: tira o nome do personagem e põe o custo no detalhe', () => {
  assert.deepEqual(d('Noah: liberar Thaumaturge (5.950 CP — lute com o herói da classe no time ou com alguém usando Thaumaturge)'), {
    title: 'Liberar Thaumaturge',
    details: ['5.950 CP — lute com o herói da classe no time ou com alguém usando Thaumaturge'],
    level: null,
    requires: [],
  });
});

test('rank: só o que importa', () => {
  assert.equal(d('Noah: Flash Fencer rank 5').title, 'Flash Fencer rank 5');
});

test('alma do Soulhacker: absorver e evoluir em linhas separadas', () => {
  const r = d('Lanz: absorver Snake Eyes derrotando o monstro único Hazardous Jarrahed com o Soulhacker no time (para evoluir: derrotar Hazardous Jarrahed 15 vezes)');
  assert.equal(r.title, 'Absorver Snake Eyes');
  assert.deepEqual(r.details, ['Derrote o monstro único Hazardous Jarrahed com o Soulhacker no time', 'Para evoluir: derrotar Hazardous Jarrahed 15 vezes']);
});

test('gema e acessório: nome no título, onde conseguir no detalhe', () => {
  assert.deepEqual(d('Gema Doublestrike: fabricar no ponto de descanso e subir ao nível máximo').title, 'Gema Doublestrike');
  const r = d('Break Brooch: lendário derrotando Blazing Karlos (precisa de 3)');
  assert.equal(r.title, 'Break Brooch');
  assert.deepEqual(r.details, ['Lendário derrotando Blazing Karlos (precisa de 3)']);
});

test('depois de zerar: o resultado vira título', () => {
  const r = d('Depois de zerar: ir ao Main Castle Gate (Keves Castle) → Royal Summoner (Melia); Noah herda a classe');
  assert.equal(r.title, 'Royal Summoner (Melia)');
  assert.deepEqual(r.details, ['Ir ao Main Castle Gate (Keves Castle)', 'Noah herda a classe']);
});

test('todos os passos reais têm título curto', () => {
  const steps = JSON.parse(readFileSync(new URL('../data/steps.json', import.meta.url), 'utf8'));
  const longos = steps.map((s) => describeStep(s).title).filter((t) => !t || t.length > 60);
  assert.deepEqual(longos, []);
});
