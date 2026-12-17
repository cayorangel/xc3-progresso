import {
  CHARACTERS, loadDone, saveDone, computeProgress, nextStep, groupByChapter,
  filterSteps, pieceDone, pieceProgress, stepCharacters, exportProgress, importProgress,
  loadHideDone, saveHideDone, groupPieces,
} from './progress.js';
import { describeStep } from './describe.js';
import { pieceIcon } from './icons.js';

const NAMES = { noah: 'Noah', mio: 'Mio', eunie: 'Eunie', taion: 'Taion', lanz: 'Lanz', sena: 'Sena', nia: 'Nia', todos: 'Time' };
const chapterName = (c) => (c === 'pos' ? 'Depois de zerar' : `Capítulo ${c}`);
const $ = (id) => document.getElementById(id);

// "Noah", "Noah e Sena", "Mio, Taion e Sena" ou "Time".
function whoName(step) {
  if (step.character === 'todos') return NAMES.todos;
  const names = stepCharacters(step).map((c) => NAMES[c]);
  return names.length === 1 ? names[0] : `${names.slice(0, -1).join(', ')} e ${names.at(-1)}`;
}
// piece: peça escolhida no painel do time ({ character, name, stepIds }); some quando se escolhe um personagem.
const state = { steps: [], team: null, done: new Set(), character: null, piece: null, hideDone: false };

const scope = () => (state.piece ? { stepIds: state.piece.stepIds } : { character: state.character });
const chip = (c) => el('span', { class: 'chip', style: `--c: var(--c-${c})` }, NAMES[c]);
const chips = (step) => (step.character === 'todos'
  ? [el('span', { class: 'chip all' }, NAMES.todos)]
  : stepCharacters(step).map(chip));
function choose(character) {
  state.character = character;
  state.piece = null;
  render();
}

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') node.className = v;
    else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) node.setAttribute(k, v === true ? '' : v);
  }
  node.append(...children.flat().filter((c) => c != null && c !== false));
  return node;
}

function toggle(id, checked) {
  if (checked) state.done.add(id);
  else state.done.delete(id);
  saveDone(localStorage, state.done);
  render();
}

function renderOverall(progress) {
  const pct = progress.total ? Math.round((progress.done / progress.total) * 100) : 0;
  $('overall').replaceChildren(
    el('div', {}, el('strong', {}, `${progress.done} de ${progress.total}`), ' passos'),
    el('div', { class: 'bar', role: 'progressbar', 'aria-valuenow': pct, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-label': 'Progresso geral' },
      el('span', { style: `width:${pct}%` })),
  );
}

function renderClocks(progress) {
  const R = 26;
  const C = 2 * Math.PI * R;
  $('clocks').replaceChildren(...CHARACTERS.map((c) => {
    const { done, total } = progress.byCharacter[c];
    const member = state.team.members.find((m) => m.character === c);
    const frac = total ? done / total : 0;
    const svg = `<svg viewBox="0 0 64 64" aria-hidden="true"><circle class="track" cx="32" cy="32" r="${R}" fill="none" stroke-width="6"/><circle class="fill" cx="32" cy="32" r="${R}" fill="none" stroke-width="6" ${frac === 0 ? 'visibility="hidden"' : ''} stroke-dasharray="${(frac * C).toFixed(1)} ${C.toFixed(1)}"/></svg>`;
    const btn = el('button', {
      type: 'button', class: `clock${total && done === total ? ' full' : ''}`, style: `--c: var(--c-${c})`,
      'aria-pressed': String(state.character === c),
      title: `Mostrar só os passos de ${NAMES[c]}`,
      onclick: () => choose(state.character === c ? null : c),
    });
    btn.innerHTML = svg;
    btn.append(el('span', {}, el('span', { class: 'name' }, NAMES[c]), el('span', { class: 'cls' }, member?.class ?? ''), el('span', { class: 'count' }, `${done} de ${total}`)));
    return btn;
  }));
}

const ofWhom = (c) => `${['mio', 'eunie', 'sena', 'nia'].includes(c) ? 'da' : 'do'} ${NAMES[c]}`;
function scopeName() {
  if (state.piece) return `de ${state.piece.name}`;
  if (state.character) return ofWhom(state.character);
  return '';
}

function renderNext() {
  const step = nextStep(filterSteps(state.steps, scope(), state.done), state.done);
  const label = ['Próximo passo', scopeName()].filter(Boolean).join(' ');
  if (!step) {
    $('next').replaceChildren(el('div', { class: 'next-inner' }, el('div', { class: 'what' },
      el('span', { class: 'label' }, `${label}: `), state.piece || state.character ? 'tudo feito aqui.' : 'nenhum. O time está completo.')));
    return;
  }
  const info = describeStep(step);
  $('next').replaceChildren(el('div', { class: 'next-inner' },
    el('div', { class: 'what' },
      el('div', { class: 'label' }, el('span', {}, `${label}, ${chapterName(step.chapter).toLowerCase()}`), ...chips(step)),
      el('div', { class: 'title' }, info.title, info.level ? el('span', { class: 'lvl' }, `Nv. ${info.level}`) : null),
      info.requires.length ? el('div', { class: 'requires' }, `Requisito: ${info.requires.join('; ')}`) : null,
      info.details.map((t) => el('div', { class: 'detail' }, t)),
      materialList(step),
      el('div', { class: 'reason' }, `Para quê: ${step.reason}`)),
    el('button', { type: 'button', onclick: () => toggle(step.id, true) }, 'Marcar como feito')));
}

function renderFilters() {
  const options = [[null, 'Todos'], ...CHARACTERS.map((c) => [c, NAMES[c]])];
  $('filters').replaceChildren(...options.map(([c, label]) => el('button', {
    type: 'button', 'aria-pressed': String(!state.piece && state.character === c),
    class: c ? 'dot' : '', style: c ? `--c: var(--c-${c})` : null,
    onclick: () => choose(c),
  }, label)));
}

// Receita da gema: material, quantidade e onde conseguir.
function materialList(step) {
  if (!step.materials) return null;
  return el('dl', { class: 'materials' }, step.materials.flatMap((m) => [
    el('dt', {}, `${m.qty} ${m.name}`), el('dd', {}, m.where)]));
}

function renderSteps() {
  const inScope = filterSteps(state.steps, scope(), state.done);
  const visible = filterSteps(inScope, { hideDone: state.hideDone }, state.done);
  const groups = groupByChapter(visible);
  $('piece-banner').replaceChildren(...(state.piece ? [
    el('span', {}, 'Mostrando só os passos de ', el('strong', {}, state.piece.name), `, peça ${ofWhom(state.piece.character)}.`),
    el('button', { type: 'button', onclick: () => choose(null) }, 'Mostrar todos os passos'),
  ] : []));
  $('piece-banner').hidden = !state.piece;
  if (groups.length === 0) {
    $('chapters').replaceChildren(el('p', { class: 'empty' }, state.hideDone
      ? 'Tudo feito neste filtro. Desmarque "Esconder feitos" para ver os passos concluídos.'
      : 'Nenhum passo para este filtro.'));
    return;
  }
  const allByChapter = new Map(groupByChapter(inScope).map((g) => [g.chapter, g.steps]));
  $('chapters').replaceChildren(...groups.map(({ chapter, steps }) => {
    const all = allByChapter.get(chapter);
    const doneCount = all.filter((s) => state.done.has(s.id)).length;
    const open = steps.some((s) => !state.done.has(s.id));
    return el('details', { class: 'chapter', open },
      el('summary', {}, el('span', { class: 'ch-name' }, chapterName(chapter)), el('span', { class: 'ch-count' }, `${doneCount} de ${all.length}`)),
      steps.map((s) => {
        const id = `s-${s.id}`;
        const isDone = state.done.has(s.id);
        const info = describeStep(s);
        return el('div', { class: `step${isDone ? ' done' : ''}` },
          el('input', { type: 'checkbox', id, checked: isDone, onchange: (e) => toggle(s.id, e.target.checked) }),
          el('span', { class: 'who', 'aria-label': `Para ${whoName(s)}` }, chips(s)),
          el('div', { class: 'body' },
            el('label', { for: id, class: 'title' }, info.title,
              s.status === 'a-conferir' ? el('span', { class: 'pending' }, 'a conferir') : null),
            info.requires.length ? el('span', { class: 'requires' }, `Requisito: ${info.requires.join('; ')}`) : null,
            info.details.map((t) => el('span', { class: 'detail' }, t)),
            materialList(s),
            el('span', { class: 'reason' }, `Para quê: ${s.reason}. `, el('a', { href: s.source, target: '_blank', rel: 'noopener' }, 'Fonte'),
              s.placesSource ? [' e ', el('a', { href: s.placesSource, target: '_blank', rel: 'noopener' }, 'onde conseguir')] : null)),
          info.level ? el('span', { class: 'lvl' }, `Nv. ${info.level}`) : el('span'));
      }));
  }));
}

function renderPiece(m, p) {
  const ok = pieceDone(p, state.done);
  const { done, total } = pieceProgress(p, state.done);
  const selected = state.piece?.name === p.name && state.piece?.character === m.character;
  const content = [
    el('span', { class: 'mark', 'aria-hidden': 'true' }, p.fixed ? '•' : ok ? '✓' : '○'),
    el('span', { class: 'pname' }, p.name),
    el('span', { class: 'pcount' }, p.fixed ? 'fixa' : total ? `${done} de ${total}` : 'sem passo'),
  ];
  return el('li', { class: ok ? 'ok' : '' }, total
    ? el('button', {
      type: 'button', class: 'piece', 'aria-pressed': String(selected),
      title: `Mostrar só os passos de ${p.name}`,
      onclick: () => {
        state.piece = selected ? null : { character: m.character, name: p.name, stepIds: p.stepIds };
        state.character = null;
        render();
        if (state.piece) $('steps-h').scrollIntoView({ behavior: 'smooth', block: 'start' });
      },
    }, content)
    : el('div', { class: 'piece' }, content));
}

function renderPieceGroup(m, { type, label, pieces }) {
  const icon = el('span', { class: 'group-icon' });
  icon.innerHTML = pieceIcon(type);
  return el('section', { class: 'piece-group' }, icon,
    el('h4', {}, label),
    el('ul', { class: 'pieces' }, pieces.map((p) => renderPiece(m, p))));
}

function renderTeam() {
  const t = state.team;
  const members = t.members
    .filter((m) => !state.character || m.character === state.character)
    .map((m) => el('section', { class: 'member', style: `--c: var(--c-${m.character})` },
      el('h3', {}, el('span', { class: 'dot-mark', 'aria-hidden': 'true' }), `${NAMES[m.character]}, ${m.class}`),
      el('div', { class: 'build' }, `${m.build} — ${m.rating}`),
      el('div', { class: 'role' }, m.role),
      groupPieces(m.pieces).map((g) => renderPieceGroup(m, g))));
  const sections = [
    ...members,
    el('section', { class: 'member', style: '--c: var(--c-nia)' },
      el('h3', {}, el('span', { class: 'dot-mark', 'aria-hidden': 'true' }), `${t.hero.name}, ${t.hero.class}`),
      el('div', { class: 'build' }, 'Herói do time'),
      el('div', { class: 'role' }, t.hero.reason),
      groupPieces(t.hero.pieces).map((g) => renderPieceGroup(t.hero, g))),
  ];
  if (!state.character) sections.push(el('section', { class: 'notes' }, 'Decisões tomadas na montagem', el('ul', {}, t.notes.map((n) => el('li', {}, n)))));
  $('team').replaceChildren(...sections);
}

function render() {
  const progress = computeProgress(state.steps, state.done);
  renderOverall(progress);
  renderClocks(progress);
  renderNext();
  renderFilters();
  renderSteps();
  renderTeam();
}

function showMessage(text) {
  const m = $('message');
  m.textContent = text;
  m.hidden = !text;
}

function setupIO() {
  $('export').addEventListener('click', () => {
    const blob = new Blob([exportProgress(state.done)], { type: 'application/json' });
    const a = el('a', { href: URL.createObjectURL(blob), download: 'xc3-progresso.json' });
    a.click();
    URL.revokeObjectURL(a.href);
    showMessage('Progresso exportado para o arquivo xc3-progresso.json.');
  });
  $('import').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      state.done = importProgress(await file.text(), state.steps);
      saveDone(localStorage, state.done);
      showMessage(`Progresso importado: ${state.done.size} passos marcados.`);
      render();
    } catch (err) {
      showMessage(`${err.message}. Escolha um arquivo exportado por esta página; seu progresso atual não mudou.`);
    }
  });
  $('hide-done').addEventListener('change', (e) => {
    state.hideDone = e.target.checked;
    saveHideDone(localStorage, state.hideDone);
    render();
  });
}

async function main() {
  const [steps, team] = await Promise.all(['data/steps.json', 'data/team.json'].map((u) => fetch(u, { cache: 'no-cache' }).then((r) => r.json())));
  state.steps = steps;
  state.team = team;
  state.done = loadDone(localStorage);
  state.hideDone = loadHideDone(localStorage);
  $('hide-done').checked = state.hideDone;
  setupIO();
  render();
}

main().catch((err) => showMessage(`Não foi possível carregar os dados (${err.message}). Recarregue a página.`));
