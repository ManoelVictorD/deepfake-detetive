// Frescor (onda 5, 16/12/2026): casos jogáveis fictícios declarados e
// casos reais só como texto citado; o teto obriga reverificar as citações.
import { describe, expect, it } from "vitest";
import { FICTIONAL_NOTICE, PLAYABLE_CASES } from "../src/data/cases";

const MAX_IDADE_DIAS = 365;
const COLETADO_EM = "2026-12-16";

describe("frescor dos dados", () => {
  it("ficção declarada e dentro do teto de reverificação", () => {
    expect(FICTIONAL_NOTICE.length).toBeGreaterThan(0);
    expect(PLAYABLE_CASES.length).toBeGreaterThan(0);
    const idade = (Date.now() - Date.parse(COLETADO_EM)) / 86400000;
    expect(idade).toBeLessThanOrEqual(MAX_IDADE_DIAS);
  });
});
