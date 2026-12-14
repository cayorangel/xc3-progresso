// Divide o texto de um passo em partes fáceis de ler: título curto, detalhes,
// nível recomendado e requisitos. O texto em data/steps.json segue estes formatos.

const CHAR_PREFIX = /^(Noah|Mio|Eunie|Taion|Lanz|Sena): (.+)$/;
const MISSION = /^(Missão(?: de (?:herói|ascensão))?(?: \(DLC\))?) "([^"]+)" \((.+)\)(?: → (.+))?$/;
const REQUIREMENT = /^(requer |depois de )|no time|alguém com/;

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export function describeStep(step) {
  const out = { title: '', details: [], level: null, requires: [] };
  const text = step.text;

  const mission = text.match(MISSION);
  if (mission) {
    const [, kind, name, inner, result] = mission;
    const [first, ...extras] = inner.split('; ');
    const where = [];
    for (const part of first.split(', ')) {
      const lvl = part.match(/^Nv\. (\d+)$/);
      if (lvl) out.level = Number(lvl[1]);
      else where.push(part);
    }
    if (where.length) out.details.push(`${kind}: ${where.join(', ')}`);
    for (const e of extras) {
      if (REQUIREMENT.test(e)) out.requires.push(e.replace(/^requer /, ''));
      else out.details.push(cap(e));
    }
    const [gain, ...rest] = (result ?? '').split('; ');
    out.title = result ? `${name} → ${gain}` : name;
    out.details.push(...rest.map(cap));
    return out;
  }

  const own = text.match(CHAR_PREFIX);
  if (own) {
    const body = own[2];
    const unlock = body.match(/^liberar (.+?) \((.+)\)$/);
    if (unlock) return { ...out, title: `Liberar ${unlock[1]}`, details: [unlock[2]] };
    const soul = body.match(/^absorver (.+?) derrotando (.+?) \(para evoluir: (.+)\)$/);
    if (soul) return { ...out, title: `Absorver ${soul[1]}`, details: [`Derrote ${soul[2]}`, `Para evoluir: ${soul[3]}`] };
    return { ...out, ...generic(cap(body)) };
  }

  return { ...out, ...generic(text.replace(/^Depois de zerar: /, '')) };
}

function generic(text) {
  const named = text.match(/^([^:(]{3,40}): (.+)$/);
  if (named) return { title: named[1], details: [cap(named[2])] };
  if (text.includes(' → ')) {
    const [before, after] = text.split(' → ');
    const [gain, ...rest] = after.split('; ');
    return { title: gain, details: [cap(before), ...rest.map(cap)] };
  }
  const [title, ...rest] = text.split(/ — |; /);
  return { title, details: rest.map(cap) };
}
