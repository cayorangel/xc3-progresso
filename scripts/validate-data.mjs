import { readFileSync } from 'node:fs';
import { validateData } from '../src/validate.js';

const read = (name) => JSON.parse(readFileSync(new URL(`../data/${name}`, import.meta.url), 'utf8'));
const steps = read('steps.json');
const team = read('team.json');
const errors = validateData(steps, team);

if (errors.length) {
  console.error(errors.join('\n'));
  console.error(`\n${errors.length} erro(s) nos dados.`);
  process.exit(1);
}
const pending = steps.filter((s) => s.status === 'a-conferir').length;
console.log(`dados ok — ${steps.length} passos, ${pending} a conferir`);
