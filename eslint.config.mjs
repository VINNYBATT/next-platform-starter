// eslint-config-next ships pre-built flat-config arrays (see
// node_modules/eslint-config-next/dist/{core-web-vitals,typescript}.js) —
// these import and spread directly rather than going through the legacy
// FlatCompat().extends('next/...') string-resolution path, which chokes on
// typescript-eslint v8's self-referencing flat plugin objects.
import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';

const eslintConfig = [
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    ignores: ['.next/**', 'node_modules/**', 'prisma/**'],
  },
];

export default eslintConfig;
