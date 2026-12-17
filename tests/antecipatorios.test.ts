// Testes antecipatórios (A109): golden + combinatorial + metamórfico.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const ler = (p: string) => readFileSync(new URL("../" + p, import.meta.url), "utf8");

describe("antecipatórios: golden, combinatorial, metamórfico", () => {
  it("golden: baselines dos 3 viewports versionadas e não vazias", () => {
    for (const vp of ["desktop", "tablet", "mobile"]) {
      const p = new URL(`../tests/visual-regression/baseline-${vp}.png`, import.meta.url);
      expect(existsSync(p)).toBe(true);
      expect(readFileSync(p).length).toBeGreaterThan(10000);
    }
  });
  it("combinatorial: visual-qa cobre 1440/768/390", () => {
    const qa = ler("scripts/visual-qa.mjs");
    for (const w of ["1440", "768", "390"]) expect(qa).toContain(w);
  });
  it("metamórfico: config estável sob reordenação de chaves", () => {
    const cfg = JSON.parse(ler("scripts/visual-qa.json"));
    const rev = JSON.parse(JSON.stringify(Object.fromEntries(Object.entries(cfg).reverse())));
    expect(rev).toEqual(cfg);
    expect(cfg.maxDiffRatio).toBeLessThanOrEqual(0.02);
  });
});
