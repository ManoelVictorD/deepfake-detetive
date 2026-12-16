// Mutação (onda 5): exclui testes de UI/jsdom lentos por mutante;
// o módulo mutado continua coberto pelos testes de unidade.
import { defineConfig, mergeConfig } from "vitest/config";
import base from "./vitest.config.ts";

export default mergeConfig(base, defineConfig({
  test: { exclude: ["**/node_modules/**", "**/App.test.tsx", "**/app.test.ts", "**/frescor.test.ts"] },
}));
