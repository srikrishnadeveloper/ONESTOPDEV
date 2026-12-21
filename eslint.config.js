import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["dist"] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "react-refresh/only-export-components": [
        "warn",
        { allowConstantExport: true },
      ],
      "@typescript-eslint/no-unused-vars": "off",
    },
  },
  {
    // shadcn/ui vendored components intentionally export cva variant helpers
    // alongside components, and context files colocate provider+hook — both
    // are the canonical upstream patterns, so fast-refresh purity is off here.
    files: ["src/components/ui/**", "src/hooks/useAuth.tsx", "src/hooks/useRouteSeo.tsx", "src/providers/ThemeProvider.tsx"],
    rules: {
      "react-refresh/only-export-components": "off",
    },
  }
);
