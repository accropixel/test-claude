// @ts-check
const eslint = require('@eslint/js');
const { defineConfig } = require('eslint/config');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');

const fs = require('node:fs');

const NON_DOMAIN_LAYERS = '{application,infrastructure,presentation,testing}';
const listFeatures = (dir) =>
  fs.readdirSync(`src/app/${dir}`, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);

// Une feature n'importe une autre feature que par son `domain` ; `shared` ne dépend jamais de `feature`.
function architectureRules() {
  const features = listFeatures('feature');
  const shared = listFeatures('shared');
  const otherNonDomain = (root, names, own) =>
    names
      .filter((n) => n !== own)
      .map((n) => ({
        group: [`**/${root}/${n}/${NON_DOMAIN_LAYERS}/**`],
        message: `Une feature n'importe une autre feature que par son domain.`,
      }));
  const layers = {
    domain: [
      { regex: '^(?!rxjs$|\\.)', message: 'domain : seul rxjs est autorisé comme dépendance externe.' },
      { group: ['**/application/**', '**/infrastructure/**', '**/presentation/**'], message: "domain ne dépend d'aucune autre couche." },
    ],
    application: [{ group: ['**/infrastructure/**', '**/presentation/**', 'zod'] }],
    presentation: [{ group: ['**/infrastructure/**', 'zod'] }],
    infrastructure: [],
    testing: [],
  };
  const rules = [];
  const scopes = [
    ...features.map((name) => ({
      root: 'feature',
      name,
      extra: [...otherNonDomain('feature', features, name), ...otherNonDomain('shared', shared, null)],
    })),
    ...shared.map((name) => ({
      root: 'shared',
      name,
      extra: [
        { group: ['**/feature/**'], message: 'shared ne dépend jamais de feature.' },
        ...otherNonDomain('shared', shared, name),
      ],
    })),
  ];
  for (const { root, name, extra } of scopes) {
    for (const [layer, patterns] of Object.entries(layers)) {
      rules.push({
        files: [`src/app/${root}/${name}/${layer}/**/*.ts`],
        ignores: layer === 'domain' ? ['**/*.spec.ts'] : [],
        rules: { 'no-restricted-imports': ['error', { patterns: [...patterns, ...extra] }] },
      });
    }
  }
  rules.push({
    files: ['src/app/*.ts'],
    ignores: ['**/*.spec.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [{ group: ['**/infrastructure/**'], message: 'Passer par les *.providers.ts.' }] }],
    },
  });
  return rules;
}

module.exports = defineConfig([
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.recommended,
      tseslint.configs.stylistic,
      angular.configs.tsRecommended,
    ],
    processor: angular.processInlineTemplates,
    rules: {
      '@angular-eslint/directive-selector': [
        'error',
        {
          type: 'attribute',
          prefix: 'app',
          style: 'camelCase',
        },
      ],
      '@angular-eslint/component-selector': [
        'error',
        {
          type: 'element',
          prefix: 'app',
          style: 'kebab-case',
        },
      ],
    },
  },
  ...architectureRules(),
  {
    files: ['**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
    rules: {},
  },
]);
