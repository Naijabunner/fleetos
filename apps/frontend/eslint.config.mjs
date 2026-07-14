import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import { ignores as sharedIgnores, rules as sharedRules } from "@fleetos/configs/eslint";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores(sharedIgnores.ignores),
  sharedRules,
]);

export default eslintConfig;
