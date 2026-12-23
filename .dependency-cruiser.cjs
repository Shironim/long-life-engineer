module.exports = {
  forbidden: [
    { name: 'no-circular', severity: 'error', from: {}, to: { circular: true } },
    {
      name: 'lib-no-ui',
      severity: 'error',
      from: { path: '^src/lib' },
      to: { path: '^src/(components|views|App\\.vue|router\\.ts|main\\.ts)' },
    },
    {
      name: 'data-no-runtime',
      severity: 'error',
      from: { path: '^src/data' },
      to: { path: '^src/(components|views|lib)' },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    exclude: { path: '^src/components/ui/' },
    tsConfig: { fileName: 'tsconfig.json' },
    enhancedResolveOptions: {
      extensions: ['.ts', '.tsx', '.js', '.jsx', '.mjs', '.vue', '.json'],
    },
  },
}
