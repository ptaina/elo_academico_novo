import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";
import pluginReact from "eslint-plugin-react";
import { defineConfig } from "eslint/config";

export default defineConfig([
  { files: ["**/*.{js,mjs,cjs,ts,mts,cts,jsx,tsx}"], plugins: { js }, extends: ["js/recommended"], languageOptions: { globals: globals.browser } },
  tseslint.configs.recommended,
  pluginReact.configs.flat.recommended,

  {
    rules: {
      "react/react-in-jsx-scope": "off", // Desliga a obrigatoriedade de importar o React em todos os ficheiros (padrão no Vite)
      "@typescript-eslint/naming-convention": [
        "error",
        {
          selector: "variable",
          format: ["snake_case", "PascalCase"] // Permite snake_case e PascalCase (para componentes React)
        },
        {
          selector: "function",
          format: ["camelCase", "PascalCase"] // Permite camelCase e PascalCase (para componentes React)
        },
        {
          selector: "interface",
          format: ["PascalCase"] // Obriga interfaces a usar PascalCase
        },
        {
          selector: "class",
          format: ["PascalCase"] // Obriga classes a usar PascalCase
        }
      ]
    }
  }
]);
