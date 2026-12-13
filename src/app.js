import {
  CHARACTERS, loadDone, saveDone, computeProgress, nextStep, groupByChapter,
  filterSteps, pieceDone, stepCharacters, exportProgress, importProgress,
} from './progress.js';

const NAMES = { noah: 'Noah', mio: 'Mio', eunie: 'Eunie', taion: 'Taion', lanz: 'Lanz', sena: 'Sena', todos: 'Time' };
const chapterName = (c) => (c === 'pos' ? 'Depois de zerar' : `Capítulo ${c}`);
const $ = (id) => document.getElementById(id);

// "Noah", "Noah e Sena", "Mio, Taion e Sena" ou "Time".
function whoName(step) {
  if (step.character === 'todos') return NAMES.todos;
  const names = stepCharacters(step).map((c) => NAMES[c]);
  return names.length === 1 ? names[0] : `${names.slice(0, -1).join(', ')} e ${names.at(-1)}`;
}
const state = { steps: [], team: null, done: new Set(), character: null, hideDone: false };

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
      type: 'button', class: `clock${total && done === total ? ' full' : ''}`,
      'aria-pressed': String(state.character === c),
      title: `Mostrar só os passos de ${NAMES[c]}`,
      onclick: () => { state.character = state.character === c ? null : c; render(); },
    });
    btn.innerHTML = svg;
    btn.append(el('span', {}, el('span', { class: 'name' }, NAMES[c]), el('span', { class: 'cls' }, member?.class ?? ''), el('span', { class: 'count' }, `${done} de ${total}`)));
    return btn;
  }));
}

function renderNext() {
  const step = nextStep(state.steps, state.done);
  if (!step) {
    $('next').replaceChildren(el('div', { class: 'next-inner' }, el('div', { class: 'what' }, el('span', { class: 'label' }, 'Time completo. '), 'Todos os passos estão feitos.')));
    return;
  }
  $('next').replaceChildren(el('div', { class: 'next-inner' },
    el('div', { class: 'what' },
      el('span', { class: 'label' }, `Próximo passo · ${chapterName(step.chapter)} · ${whoName(step)}`),
      el('div', {}, step.text),
      el('div', { class: 'reason' }, `Para quê: ${step.reason}`)),
    el('button', { type: 'button', onclick: () => toggle(step.id, true) }, 'Marcar como feito')));
}

function renderFilters() {
  const options = [[null, 'Todos'], ...CHARACTERS.map((c) => [c, NAMES[c]])];
  $('filters').replaceChildren(...options.map(([c, label]) => el('button', {
    type: 'button', 'aria-pressed': String(state.character === c),
    onclick: () => { state.character = c; render(); },
  }, label)));
}

function renderSteps() {
  const visible = filterSteps(state.steps, { character: state.character, hideDone: state.hideDone }, state.done);
  const groups = groupByChapter(visible);
  if (groups.length === 0) {
    $('chapters').replaceChildren(el('p', { class: 'empty' }, state.hideDone
      ? 'Tudo feito neste filtro. Desmarque "Esconder feitos" para ver os passos concluídos.'
      : 'Nenhum passo para este filtro.'));
    return;
  }
  const allByChapter = new Map(groupByChapter(state.steps).map((g) => [g.chapter, g.steps]));
  $('chapters').replaceChildren(...groups.map(({ chapter, steps }) => {
    const all = allByChapter.get(chapter);
    const doneCount = all.filter((s) => state.done.has(s.id)).length;
    const open = steps.some((s) => !state.done.has(s.id));
    return el('details', { class: 'chapter', open },
      el('summary', {}, el('span', { class: 'ch-name' }, chapterName(chapter)), el('span', { class: 'ch-count' }, `${doneCount} de ${all.length}`)),
      steps.map((s) => {
        const id = `s-${s.id}`;
        const isDone = state.done.has(s.id);
        return el('div', { class: `step${isDone ? ' done' : ''}` },
          el('input', { type: 'checkbox', id, checked: isDone, onchange: (e) => toggle(s.id, e.target.checked) }),
          el('span', { class: `who${stepCharacters(s).length > 1 ? ' todos' : ''}` }, whoName(s)),
          el('label', { for: id },
            el('span', { class: 'text' }, s.text),
            s.status === 'a-conferir' ? el('span', { class: 'pending' }, 'a conferir') : null,
            el('span', { class: 'reason' }, `${s.reason} · `, el('a', { href: s.source, target: '_blank', rel: 'noopener' }, 'fonte'))));
      }));
  }));
}

function renderTeam() {
  const t = state.team;
  const members = t.members
    .filter((m) => !state.character || m.character === state.character)
    .map((m) => el('section', { class: 'member' },
      el('h3', {}, `${NAMES[m.character]} · ${m.class}`),
      el('div', { class: 'build' }, `${m.build} — ${m.rating}`),
      el('div', { class: 'role' }, m.role),
      el('ul', { class: 'pieces' }, m.pieces.map((p) => {
        const ok = pieceDone(p, state.done);
        return el('li', { class: ok ? 'ok' : '' }, el('span', { class: 'mark', 'aria-label': ok ? 'pronto' : 'falta' }, ok ? '✓' : '○'), el('span', {}, p.name));
      }))));
  $('team').replaceChildren(
    ...members,
    el('section', { class: 'hero' }, el('strong', {}, `Herói: ${t.hero.name} (${t.hero.class})`), el('div', {}, t.hero.reason)),
    state.character ? null : el('section', { class: 'notes' }, 'Decisões tomadas na montagem', el('ul', {}, t.notes.map((n) => el('li', {}, n)))),
  );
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
  $('hide-done').addEventListener('change', (e) => { state.hideDone = e.target.checked; render(); });
}

async function main() {
  const [steps, team] = await Promise.all(['data/steps.json', 'data/team.json'].map((u) => fetch(u).then((r) => r.json())));
  state.steps = steps;
  state.team = team;
  state.done = loadDone(localStorage);
  setupIO();
  render();
}

main().catch((err) => showMessage(`Não foi possível carregar os dados (${err.message}). Recarregue a página.`));
