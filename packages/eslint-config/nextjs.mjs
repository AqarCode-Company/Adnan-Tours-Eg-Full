import { baseConfig } from './base.mjs';

export const nextjsConfig = [
  ...baseConfig,
  {
    rules: {
      'no-console': ['warn', { allow: ['warn', 'error'] }]
    }
  }
];
