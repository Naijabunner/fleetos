// Shared ESLint flat-config building blocks. Framework-specific rule sets
// (e.g. eslint-config-next) are composed in each app's own eslint.config.mjs —
// this only holds the parts that should stay consistent repo-wide.

/** @type {import("eslint").Linter.Config} */
const ignores = {
  ignores: [".next/**", "out/**", "build/**", "dist/**", "next-env.d.ts", "node_modules/**"],
};

/** @type {import("eslint").Linter.Config} */
const rules = {
  rules: {
    // Allow the common "destructure and discard" idiom, e.g.
    // `const { password: _password, ...safe } = user;`
    "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
  },
};

module.exports = { ignores, rules };
