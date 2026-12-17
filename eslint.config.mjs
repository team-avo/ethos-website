import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // Internal links are plain <a> on purpose: the live site cross-fades between
      // pages with @view-transition, which only runs on full page loads.
      "@next/next/no-html-link-for-pages": "off",
      // Images keep the live markup and sizes instead of going through next/image.
      "@next/next/no-img-element": "off",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // WordPress scripts vendored verbatim from the live site.
    "public/scripts/wp/**",
  ]),
]);

export default eslintConfig;
