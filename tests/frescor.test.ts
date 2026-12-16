// Frescor (onda 5, 16/12/2026): casos jogáveis fictícios declarados e
// casos reais só como texto citado; o teto obriga reverificar as citações.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const MAX_IDADE_DIAS = 365;
const COLETADO_EM = "2026-12-16";

describe("frescor dos dados", () => {
  it("ficção declarada e dentro do teto de reverificação", () => {
    const casos = readFileSync(join(process.cwd(), "src/data/cases.ts"), "utf8");
    expect(casos).toContain("FICTÍCIO");
    const idade = (Date.now() - Date.parse(COLETADO_EM)) / 86400000;
    expect(idade).toBeLessThanOrEqual(MAX_IDADE_DIAS);
  });
});
