// Accessibility lint for JSX (npm run lint:a11y; runs in CI).
// Deliberately only jsx-a11y's strict rules: it catches missing labels, alt
// text, invalid ARIA, non-interactive elements with click handlers and similar
// at write time. Rendered-page checks (contrast, landmarks, focus) are in
// tests/a11y (axe). See "Accessibility" in AGENTS.md.
// @ts-expect-error -- the plugin ships no type declarations
import jsxA11y from "eslint-plugin-jsx-a11y";
import tseslint from "typescript-eslint";

export default [
  { ignores: [".next/**", "node_modules/**", "charts/**"] },
  {
    // The preset first: it sets its own languageOptions, which must not
    // replace the TypeScript parser below.
    ...jsxA11y.flatConfigs.strict,
    files: ["src/**/*.tsx"],
    languageOptions: {
      ...jsxA11y.flatConfigs.strict.languageOptions,
      parser: tseslint.parser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    settings: {
      "jsx-a11y": {
        // Next's <Link> renders an <a>: check it like one.
        components: { Link: "a" },
      },
    },
  },
];
