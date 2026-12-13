import { CHARACTERS, CHAPTERS } from './progress.js';

const KINDS = ['classe', 'rank', 'missao-heroi', 'missao-ascensao', 'master-skill', 'master-art', 'gema', 'acessorio', 'outro'];
const STATUSES = ['confirmado', 'a-conferir'];

// Devolve a lista de erros dos dados; vazia quando está tudo certo.
export function validateData(steps, team) {
  const errors = [];
  const ids = new Set();
  const owner = new Map(steps.map((s) => [s.id, s.character]));
  for (const s of steps) {
    const where = `passo "${s.id}"`;
    if (ids.has(s.id)) errors.push(`${where}: id repetido`);
    ids.add(s.id);
    if (!CHAPTERS.includes(s.chapter)) errors.push(`${where}: capítulo inválido (${s.chapter})`);
    if (!CHARACTERS.includes(s.character) && s.character !== 'todos') errors.push(`${where}: personagem inválido (${s.character})`);
    if (!KINDS.includes(s.kind)) errors.push(`${where}: tipo inválido (${s.kind})`);
    if (typeof s.source !== 'string' || !s.source.startsWith('http')) errors.push(`${where}: sem fonte`);
    if (!STATUSES.includes(s.status)) errors.push(`${where}: status inválido (${s.status})`);
  }

  const members = team.members ?? [];
  const chars = members.map((m) => m.character).sort();
  if (JSON.stringify(chars) !== JSON.stringify([...CHARACTERS].sort())) errors.push('time incompleto: precisa ter os 6 personagens uma vez cada');
  const classes = new Set();
  for (const m of members) {
    if (classes.has(m.class)) errors.push(`${m.character}: classe repetida (${m.class})`);
    classes.add(m.class);
    for (const p of m.pieces ?? []) {
      for (const id of p.stepIds ?? []) {
        if (!ids.has(id)) errors.push(`${m.character} / ${p.name}: passo inexistente (${id})`);
        else if (owner.get(id) !== m.character && owner.get(id) !== 'todos') {
          errors.push(`${m.character} / ${p.name}: passo de outro personagem (${id}) — marque-o como "todos"`);
        }
      }
    }
  }
  return errors;
}
