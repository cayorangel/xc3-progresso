import { CHARACTERS, CHAPTERS, stepCharacters } from './progress.js';

const KINDS = ['classe', 'rank', 'missao-heroi', 'missao-ascensao', 'master-skill', 'master-art', 'gema', 'acessorio', 'outro'];
const SLOTS = ['master-skill', 'gema', 'acessorio']; // 3 espaços de cada por personagem
const STATUSES = ['confirmado', 'a-conferir'];

// Devolve a lista de erros dos dados; vazia quando está tudo certo.
export function validateData(steps, team) {
  const errors = [];
  const ids = new Set();
  const owners = new Map(steps.map((s) => [s.id, validCharacter(s.character) ? stepCharacters(s) : []]));
  for (const s of steps) {
    const where = `passo "${s.id}"`;
    if (ids.has(s.id)) errors.push(`${where}: id repetido`);
    ids.add(s.id);
    if (!CHAPTERS.includes(s.chapter)) errors.push(`${where}: capítulo inválido (${s.chapter})`);
    if (!validCharacter(s.character)) errors.push(`${where}: personagem inválido (${s.character})`);
    if (!KINDS.includes(s.kind)) errors.push(`${where}: tipo inválido (${s.kind})`);
    if (typeof s.source !== 'string' || !s.source.startsWith('http')) errors.push(`${where}: sem fonte`);
    if (s.kind === 'gema') {
      if (!s.materials?.length) errors.push(`${where}: gema sem receita`);
      for (const m of s.materials ?? []) {
        if (!m.name || !(m.qty > 0) || !m.where) errors.push(`${where}: material incompleto (${m.name})`);
      }
    }
    if (!STATUSES.includes(s.status)) errors.push(`${where}: status inválido (${s.status})`);
  }

  const members = team.members ?? [];
  const chars = members.map((m) => m.character).sort();
  if (JSON.stringify(chars) !== JSON.stringify([...CHARACTERS].sort())) errors.push('time incompleto: precisa ter os 6 personagens uma vez cada');
  const classes = new Set();
  for (const m of members) {
    if (classes.has(m.class)) errors.push(`${m.character}: classe repetida (${m.class})`);
    classes.add(m.class);
    for (const type of SLOTS) checkSlots(errors, m.character, m.pieces, type);
    for (const p of m.pieces ?? []) {
      for (const id of p.stepIds ?? []) {
        if (!ids.has(id)) errors.push(`${m.character} / ${p.name}: passo inexistente (${id})`);
        else if (!owners.get(id).includes(m.character)) {
          errors.push(`${m.character} / ${p.name}: passo de outro personagem (${id}) — inclua ${m.character} na lista do passo`);
        }
      }
    }
  }
  // Herói: só os acessórios são escolhidos; as gemas e as habilidades são fixas.
  checkSlots(errors, 'herói', team.hero?.pieces, 'acessorio');
  for (const p of team.hero?.pieces ?? []) for (const id of p.stepIds ?? []) {
    if (!ids.has(id)) errors.push(`herói / ${p.name}: passo inexistente (${id})`);
  }
  // Passo com lista de nomes: cada nome da lista precisa usá-lo em alguma peça.
  const usedBy = new Map();
  for (const m of members) for (const p of m.pieces ?? []) for (const id of p.stepIds ?? []) {
    if (!usedBy.has(id)) usedBy.set(id, new Set());
    usedBy.get(id).add(m.character);
  }
  for (const s of steps) {
    if (!Array.isArray(s.character) || !validCharacter(s.character)) continue;
    for (const c of s.character) {
      if (!usedBy.get(s.id)?.has(c)) errors.push(`passo "${s.id}": listado para ${c}, mas nenhuma peça de ${c} usa`);
    }
  }
  return errors;
}

function checkSlots(errors, who, pieces = [], type) {
  const n = pieces.filter((p) => p.type === type).length;
  if (n !== 3) errors.push(`${who}: ${n} de 3 (${type})`);
}

function validCharacter(c) {
  if (c === 'todos' || CHARACTERS.includes(c)) return true;
  return Array.isArray(c) && c.length >= 2 && c.length < CHARACTERS.length &&
    new Set(c).size === c.length && c.every((x) => CHARACTERS.includes(x));
}
