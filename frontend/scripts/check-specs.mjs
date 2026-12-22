// Garde-fou : chaque feature a son smoke spec, chaque composant de presentation/ a son presentation spec.
import { existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('../src/app/', import.meta.url).pathname;
const exempt = new Set(['generic.f']); // types purs, rien à exécuter
const errors = [];

const features = ['feature', 'shared'].flatMap((group) =>
  readdirSync(join(root, group))
    .filter((name) => name.endsWith('.f') && statSync(join(root, group, name)).isDirectory())
    .map((name) => ({ name, dir: join(root, group, name) })),
);

for (const { name, dir } of features) {
  if (!exempt.has(name) && !existsSync(join(dir, `${name.replace(/\.f$/, '')}.smoke.spec.ts`))) {
    errors.push(`${name} : ${name.replace(/\.f$/, '')}.smoke.spec.ts manquant`);
  }
  const presentation = join(dir, 'presentation');
  if (!existsSync(presentation)) continue;
  for (const file of readdirSync(presentation).filter((f) => f.endsWith('.component.ts'))) {
    const spec = file.replace(/\.component\.ts$/, '.presentation.spec.ts');
    if (!existsSync(join(presentation, spec))) errors.push(`${name}/presentation : ${spec} manquant`);
  }
}

if (errors.length) {
  console.error(errors.map((e) => `✗ ${e}`).join('\n'));
  process.exit(1);
}
console.log(`✓ ${features.length} features : smoke et presentation specs présents`);
