// A46 — fuzzing da leitura de recordes (fast-check) (baseline v2.9).
//
// O alvo é `loadRecords` (src/engine/storage.ts): lê o JSON de recordes
// do `localStorage` — dado que pode estar corrompido ou adulterado (A10:
// JSON corrompido, formato errado ou valor fora da faixa NUNCA quebram o
// jogo). O fuzzer exige que ele NUNCA lance exceção e sempre devolva
// recordes dentro dos tetos documentados (best ≤ 200 pts × 30 rodadas,
// games ≤ 100000, totais ≤ 1000000, tudo inteiro não-negativo). `recordGame`
// também é fuzzado: o resultado respeita os mesmos tetos.
import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import {
  emptyRecords,
  loadRecords,
  recordGame,
  type Records,
} from '../src/engine/storage';
import { MAX_ROUND_POINTS } from '../src/engine/scoring';

const RUNS = Number(process.env.FUZZ_RUNS ?? 1000);

const MAX_BEST = MAX_ROUND_POINTS * 30;

class FakeStorage {
  private data = new Map<string, string>();

  constructor(initial?: string) {
    if (initial !== undefined) this.data.set('deepfake-detetive:records:v1', initial);
  }

  getItem(key: string): string | null {
    return this.data.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.data.set(key, value);
  }
}

function assertRecords(records: Records): void {
  for (const mode of ['treino', 'desafio'] as const) {
    const m = records[mode];
    for (const v of [m.best, m.games, m.totalCorrect, m.totalRounds]) {
      expect(Number.isInteger(v)).toBe(true);
      expect(v).toBeGreaterThanOrEqual(0);
    }
    expect(m.best).toBeLessThanOrEqual(MAX_BEST);
    expect(m.games).toBeLessThanOrEqual(100001);
    expect(m.totalCorrect).toBeLessThanOrEqual(1_000_000);
    expect(m.totalRounds).toBeLessThanOrEqual(1_000_000);
  }
}

describe('fuzz: loadRecords', () => {
  it('nunca lança exceção com conteúdo de storage arbitrário', () => {
    fc.assert(
      fc.property(
        fc.oneof(fc.string({ maxLength: 2000 }), fc.jsonValue().map((v) => JSON.stringify(v))),
        (raw) => {
          const records = loadRecords(new FakeStorage(raw) as unknown as Storage);
          assertRecords(records);
        },
      ),
      { numRuns: RUNS },
    );
  });

  it('loadRecords(null) e recordGame respeitam os tetos', () => {
    assertRecords(loadRecords(null));
    assertRecords(loadRecords(undefined));
    fc.assert(
      fc.property(
        fc.integer({ min: -100000, max: 100000 }),
        fc.integer({ min: -1000, max: 1000 }),
        fc.integer({ min: -1000, max: 1000 }),
        fc.constantFrom('treino', 'desafio') as fc.Arbitrary<'treino' | 'desafio'>,
        (points, correct, rounds, mode) => {
          const next = recordGame(emptyRecords(), mode, points, correct, rounds);
          assertRecords(next);
          expect(next[mode].games).toBe(1);
        },
      ),
      { numRuns: RUNS },
    );
  });
});
