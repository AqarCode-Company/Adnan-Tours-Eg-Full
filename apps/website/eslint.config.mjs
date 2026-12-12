import { nextjsConfig } from '@adnan-tours/eslint-config/nextjs';

export default [
  ...nextjsConfig,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname
      }
    }
  }
];
