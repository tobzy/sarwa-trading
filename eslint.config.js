// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettierConfig = require('eslint-plugin-prettier/recommended');

const arrowFunctionMessage = 'Use an arrow function: const name = () => {}.';
const typesFileMessage = 'Move this type to the types.ts file in the same folder.';

const arrowFunctionRules = [
  { selector: 'FunctionDeclaration', message: arrowFunctionMessage },
  // Classes still need methods and constructors, so only those are allowed.
  { selector: ':not(MethodDefinition) > FunctionExpression', message: arrowFunctionMessage },
];

const basePricesMessage =
  'The other features build on prices, so prices must not import from them. Pass what it needs in as a prop.';

const typesFileRules = [
  { selector: 'TSInterfaceDeclaration', message: typesFileMessage },
  { selector: 'TSTypeAliasDeclaration', message: typesFileMessage },
];

module.exports = defineConfig([
  { ignores: ['dist/*', '.expo/*', 'expo-env.d.ts'] },
  expoConfig,
  prettierConfig,
  {
    files: ['**/*.ts', '**/*.tsx'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      'no-restricted-syntax': ['error', ...arrowFunctionRules, ...typesFileRules],
    },
  },
  {
    files: ['**/types.ts'],
    rules: {
      'no-restricted-syntax': ['error', ...arrowFunctionRules],
    },
  },
  {
    // Keeps imports between feature folders going one way. Tests may wire real features together.
    files: ['src/features/prices/**'],
    ignores: ['**/__tests__/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '^@/features/(?!prices/)',
              message: basePricesMessage,
            },
          ],
        },
      ],
    },
  },
]);
