import { baseConfig } from './base.mjs';

export const nextjsConfig = [
  ...baseConfig,
  {
    rules: {
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      // Keep strict type-aware checks, but avoid forcing verbose wrappers for
      // ordinary React event handlers and UI string interpolation.
      '@typescript-eslint/no-confusing-void-expression': 'off',
      '@typescript-eslint/no-misused-promises': ['error', {
        checksVoidReturn: { attributes: false }
      }],
      '@typescript-eslint/restrict-template-expressions': ['error', {
        allowNumber: true,
        allowNullish: true
      }],
      '@typescript-eslint/restrict-plus-operands': ['error', {
        allowNumberAndString: true
      }],
      // Deprecations are surfaced without blocking builds so framework
      // migrations can be handled deliberately rather than opportunistically.
      '@typescript-eslint/no-deprecated': 'warn',
      '@typescript-eslint/no-non-null-assertion': 'warn'
    }
  },
  {
    files: ['src/i18n/request.ts'],
    rules: {
      '@typescript-eslint/no-unsafe-assignment': 'warn',
      '@typescript-eslint/no-unsafe-member-access': 'warn'
    }
  }
];
