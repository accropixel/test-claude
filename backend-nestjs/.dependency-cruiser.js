/** Règle de dépendance : presentation et infrastructure -> application -> domain. */
module.exports = {
  forbidden: [
    {
      name: 'domain-depend-on-nothing-outside',
      severity: 'error',
      from: { path: '^src/domain' },
      to: { path: ['^src/(application|infrastructure|presentation)', '^node_modules/(@nestjs|typeorm)'] },
    },
    {
      name: 'application-is-framework-free',
      severity: 'error',
      from: { path: '^src/application' },
      to: { path: ['^src/(infrastructure|presentation)', '^node_modules/(@nestjs|typeorm)'] },
    },
    {
      name: 'presentation-does-not-use-infrastructure',
      severity: 'error',
      from: { path: '^src/presentation' },
      to: { path: '^src/infrastructure' },
    },
  ],
  options: { tsPreCompilationDeps: true, tsConfig: { fileName: 'tsconfig.json' }, doNotFollow: { path: 'node_modules' } },
};
