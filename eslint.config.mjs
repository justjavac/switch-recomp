import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Project skills are standalone tooling, not part of the app build.
    ".trae/**",
    ".agents/**",
    // Native MoonBit desktop subproject and its registry checkouts are not site code.
    "desktop/**",
  ]),
]);

export default eslintConfig;
