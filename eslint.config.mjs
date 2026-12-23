import js from '@eslint/js'
import tseslint from 'typescript-eslint'
import pluginVue from 'eslint-plugin-vue'
import prettier from 'eslint-config-prettier'
import importX from 'eslint-plugin-import-x'
import unusedImports from 'eslint-plugin-unused-imports'
import eslintComments from '@eslint-community/eslint-plugin-eslint-comments/configs'

const isFast = process.env.ESLINT_FAST === '1'

export default tseslint.config(
  {
    ignores: [
      'dist/**',
      'node_modules/**',
      'coverage/**',
      'books/**',
      'okf-pilot/**',
      'src/components/ui/**',
      'scripts/check-observability.mjs',
      '.dependency-cruiser.cjs',
    ],
  },
  { linterOptions: { reportUnusedDisableDirectives: 'error' } },
  js.configs.recommended,
  eslintComments.recommended,
  ...(isFast ? tseslint.configs.recommended : tseslint.configs.strictTypeChecked),
  ...pluginVue.configs['flat/recommended'],
  {
    languageOptions: isFast
      ? {}
      : {
          parserOptions: {
            projectService: true,
            tsconfigRootDir: import.meta.dirname,
            extraFileExtensions: ['.vue'],
          },
        },
    plugins: {
      'import-x': importX,
      'unused-imports': unusedImports,
    },
    settings: {
      'import-x/resolver': {
        typescript: { alwaysTryTypes: true },
        node: true,
      },
    },
    rules: {
      // Layer 1: Zero unused imports/vars
      '@typescript-eslint/no-unused-vars': 'off',
      'unused-imports/no-unused-imports': 'error',
      'unused-imports/no-unused-vars': [
        'error',
        { vars: 'all', varsIgnorePattern: '^_', args: 'after-used', argsIgnorePattern: '^_' },
      ],
      // Layer 2: Import hygiene & cycle prevention
      ...(isFast ? {} : { 'import-x/no-cycle': 'error' }),
      'import-x/no-duplicates': 'error',
      // Layer 3: Async traps, exhaustiveness & complexity caps
      ...(isFast
        ? {}
        : {
            '@typescript-eslint/no-floating-promises': 'error',
            '@typescript-eslint/no-misused-promises': 'error',
            '@typescript-eslint/switch-exhaustiveness-check': 'error',
            '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
          }),
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-assertions': [
        'error',
        { assertionStyle: 'as', objectLiteralTypeAssertions: 'never' },
      ],
      '@typescript-eslint/no-empty-function': 'error',
      '@typescript-eslint/no-shadow': 'error',
      'no-param-reassign': 'error',
      eqeqeq: ['error', 'always'],
      'max-depth': ['error', 4],
      complexity: ['error', 12],
      // Layer 5: Debug hygiene
      'no-console': ['error', { allow: ['warn', 'error'] }],
      'no-debugger': 'error',
      // Layer 6: Anti-AI-slop, suppression bans & human readability
      '@eslint-community/eslint-comments/no-unlimited-disable': 'error',
      '@eslint-community/eslint-comments/require-description': 'error',
      'max-lines': ['error', { max: 1000, skipBlankLines: true, skipComments: true }],
      'max-lines-per-function': ['error', { max: 100, skipBlankLines: true, skipComments: true }],
      'max-params': ['error', 4],
      '@typescript-eslint/ban-ts-comment': [
        'error',
        {
          'ts-ignore': true,
          'ts-nocheck': true,
          'ts-expect-error': 'allow-with-description',
          minimumDescriptionLength: 10,
        },
      ],
      'no-empty': ['error', { allowEmptyCatch: false }],
      'no-nested-ternary': 'error',
      'no-else-return': 'error',
      curly: ['error', 'all'],
      'no-restricted-properties': [
        'error',
        { object: 'describe', property: 'only', message: 'Do not commit .only tests.' },
        { object: 'it', property: 'only', message: 'Do not commit .only tests.' },
        { object: 'test', property: 'only', message: 'Do not commit .only tests.' },
        {
          object: 'describe',
          property: 'skip',
          message: 'Do not commit .skip tests to hide failures.',
        },
        { object: 'it', property: 'skip', message: 'Do not commit .skip tests to hide failures.' },
        {
          object: 'test',
          property: 'skip',
          message: 'Do not commit .skip tests to hide failures.',
        },
        {
          object: 'test',
          property: 'fixme',
          message: 'Do not commit .fixme tests to hide failures.',
        },
        { object: 'it', property: 'todo', message: 'Do not commit .todo test stubs.' },
        { object: 'describe', property: 'todo', message: 'Do not commit .todo test stubs.' },
      ],
    },
  },
  {
    files: ['**/*.vue'],
    languageOptions: {
      parserOptions: {
        parser: tseslint.parser,
        ...(isFast
          ? {}
          : {
              projectService: true,
              tsconfigRootDir: import.meta.dirname,
              extraFileExtensions: ['.vue'],
            }),
      },
    },
    rules: {
      'no-undef': 'off',
      // Vue 3.5 reactive props destructure defaults are flagged as useless by this rule.
      '@typescript-eslint/no-useless-default-assignment': 'off',
      'vue/no-v-html': 'error',
      'vue/require-explicit-emits': 'error',
      'vue/no-unused-refs': 'error',
      'vue/block-order': ['error', { order: ['script', 'template', 'style'] }],
      'vue/define-macros-order': [
        'error',
        { order: ['defineOptions', 'defineProps', 'defineEmits', 'defineSlots'] },
      ],
      'vue/no-mutating-props': 'error',
    },
  },
  {
    // MarkdownArticle.vue renders markdown-it output sanitized with DOMPurify (src/lib/markdown.ts).
    files: ['src/components/MarkdownArticle.vue'],
    rules: {
      'vue/no-v-html': 'off',
    },
  },
  {
    files: ['eslint.config.mjs'],
    languageOptions: {
      globals: {
        process: 'readonly',
      },
    },
  },
  {
    files: ['**/*.{js,mjs,cjs}', 'tests/**/*.ts', 'practice/**/*.ts'],
    ...tseslint.configs.disableTypeChecked,
  },
  {
    files: ['scripts/**/*.mjs'],
    languageOptions: {
      globals: {
        console: 'readonly',
        process: 'readonly',
        URL: 'readonly',
      },
    },
    rules: {
      'no-console': 'off',
    },
  },
  {
    // Legacy modules quarantined for structural caps and redundant-condition noise only;
    // all bug-class rules (floating promises, explicit any, unsafe casts, cycles, unused code) stay strict.
    files: [
      'src/lib/content.ts',
      'src/lib/markdown.ts',
      'src/lib/quiz-scheduler.ts',
      'src/lib/quiz-state.ts',
      'src/lib/term-search-core.ts',
      'src/components/QuizSession.vue',
      'src/views/QuizHubView.vue',
      'scripts/split-glossary-okf.mjs',
      'scripts/sync-quiz-manifest.mjs',
    ],
    rules: {
      complexity: 'off',
      'max-lines-per-function': 'off',
      'max-params': 'off',
      'max-depth': 'off',
      '@typescript-eslint/no-unnecessary-condition': 'off',
    },
  },
  {
    files: ['**/*.test.*', '**/*.spec.*'],
    rules: {
      'max-lines': 'off',
      'max-lines-per-function': 'off',
      '@typescript-eslint/no-non-null-assertion': 'off',
    },
  },
  prettier,
)
