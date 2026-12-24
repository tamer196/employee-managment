// @ts-check
const eslint = require('@eslint/js');
const { defineConfig, globalIgnores } = require('eslint/config');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');

// ADR-019: behaviour comes from Angular CDK + @angular/aria, the look from the app kit's CSS. No component library.
const FORBIDDEN_UI_LIBRARIES = [
  { group: ['primeng', 'primeng/*'], message: 'PrimeNG is not allowed here (ADR-019).' },
  { group: ['primeflex', 'primeicons'], message: 'Not allowed (ADR-019).' },
  {
    group: ['@angular/material', '@angular/material/*'],
    message: 'Angular Material is not allowed here (ADR-019). Build it in src/app/ui.',
  },
];
// Feature code uses src/app/ui, never CDK dialogs or Aria directly (ADR-019 decision 2).
const FEATURE_CODE_RESTRICTIONS = [
  ...FORBIDDEN_UI_LIBRARIES,
  {
    group: ['@angular/aria', '@angular/aria/*', '@angular/cdk/dialog', '@angular/cdk/overlay'],
    message: 'Use the components in src/app/ui; CDK and Aria stay inside that folder (ADR-019).',
  },
];

module.exports = defineConfig([
  globalIgnores([
    'dist/',
    '.angular/',
    'coverage/',
    'node_modules/',
    'playwright-report/',
    'test-results/',
    'design/prototype/',
  ]),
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
        { type: 'attribute', prefix: ['app', 'ui'], style: 'camelCase' },
      ],
      '@angular-eslint/component-selector': [
        'error',
        {
          type: ['element', 'attribute'],
          prefix: ['app', 'ui'],
          style: 'kebab-case',
        },
      ],
      '@typescript-eslint/consistent-type-definitions': 'off',
      'no-restricted-imports': ['error', { patterns: FEATURE_CODE_RESTRICTIONS }],
    },
  },
  {
    // The kit itself may use CDK and Aria.
    files: ['src/app/ui/**/*.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: FORBIDDEN_UI_LIBRARIES }],
      // Attribute selectors on native elements (button[uiButton], th[uiSortHeader], svg[uiIcon]) are the idiom for kit parts.
      '@angular-eslint/component-selector': 'off',
    },
  },
  {
    files: ['**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
    rules: {
      // The icon button and its label come from the uiIconButton input, not from template text.
      '@angular-eslint/template/elements-content': [
        'error',
        {
          allowList: [
            'aria-label',
            'innerHTML',
            'innerText',
            'outerHTML',
            'textContent',
            'uiIconButton',
          ],
        },
      ],
    },
  },
  {
    files: ['scripts/**/*.mjs'],
    languageOptions: { globals: { console: 'readonly', process: 'readonly', URL: 'readonly' } },
  },
]);
