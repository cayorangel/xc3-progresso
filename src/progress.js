// Lógica pura do progresso: sem DOM, testada com node:test.

export const CHARACTERS = ['noah', 'mio', 'eunie', 'taion', 'lanz', 'sena'];
export const CHAPTERS = [1, 2, 3, 4, 5, 6, 7, 'pos'];
export const STORAGE_KEY = 'xc3-progresso:v1';
export const HIDE_DONE_KEY = 'xc3-progresso:hide-done';

const INVALID = 'Arquivo de progresso inválido';

export function loadDone(storage) {
  try {
    const parsed = JSON.parse(storage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(parsed) ? new Set(parsed.filter((x) => typeof x === 'string')) : new Set();
  } catch {
    return new Set();
  }
}

export function saveDone(storage, done) {
  storage.setItem(STORAGE_KEY, JSON.stringify([...done]));
}

// Opção "Esconder feitos": fica numa chave própria, separada do progresso.
export function loadHideDone(storage) {
  return storage.getItem(HIDE_DONE_KEY) === '1';
}

export function saveHideDone(storage, hideDone) {
  storage.setItem(HIDE_DONE_KEY, hideDone ? '1' : '0');
}

// Quem precisa do passo: um personagem, uma lista deles ou "todos" (os seis).
export function stepCharacters(step) {
  if (step.character === 'todos') return CHARACTERS;
  return Array.isArray(step.character) ? step.character : [step.character];
}

export function computeProgress(steps, done) {
  const byCharacter = Object.fromEntries(CHARACTERS.map((c) => [c, { done: 0, total: 0 }]));
  let doneCount = 0;
  for (const step of steps) {
    const isDone = done.has(step.id);
    if (isDone) doneCount++;
    for (const c of stepCharacters(step)) {
      const bucket = byCharacter[c];
      if (!bucket) continue;
      bucket.total++;
      if (isDone) bucket.done++;
    }
  }
  return { done: doneCount, total: steps.length, byCharacter };
}

export function nextStep(steps, done) {
  return steps.find((s) => !done.has(s.id)) ?? null;
}

export function groupByChapter(steps) {
  return CHAPTERS
    .map((chapter) => ({ chapter, steps: steps.filter((s) => s.chapter === chapter) }))
    .filter((g) => g.steps.length > 0);
}

// Filtra por personagem ou pelos passos de uma peça (stepIds), e esconde feitos.
export function filterSteps(steps, { character, stepIds, hideDone } = {}, done) {
  return steps.filter((s) =>
    (!character || stepCharacters(s).includes(character)) &&
    (!stepIds || stepIds.includes(s.id)) &&
    (!hideDone || !done.has(s.id)));
}

// Grupos do painel do time, com os mesmos nomes do guia ("Arts" inclui a Talent Art).
const PIECE_GROUPS = [
  ['classe', 'Classe'], ['master-art', 'Arts'], ['master-skill', 'Master Skills'], ['gema', 'Gemas'], ['acessorio', 'Acessórios'],
];

export function groupPieces(pieces) {
  return PIECE_GROUPS
    .map(([type, label]) => ({ type, label, pieces: pieces.filter((p) => p.type === type) }))
    .filter((g) => g.pieces.length > 0);
}

export function pieceDone(piece, done) {
  return piece.stepIds.length > 0 && piece.stepIds.every((id) => done.has(id));
}

export function pieceProgress(piece, done) {
  return { done: piece.stepIds.filter((id) => done.has(id)).length, total: piece.stepIds.length };
}

export function exportProgress(done) {
  return JSON.stringify({ app: 'xc3-progresso', v: 1, done: [...done].sort() });
}

export function importProgress(text, steps) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(INVALID);
  }
  if (!data || data.app !== 'xc3-progresso' || !Array.isArray(data.done)) throw new Error(INVALID);
  const known = new Set(steps.map((s) => s.id));
  return new Set(data.done.filter((id) => known.has(id)));
}
