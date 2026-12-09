import { describe, expect, it } from 'vitest';
import {
  STORAGE_KEY,
  emptyRecords,
  loadRecords,
  recordGame,
  saveRecords,
} from '../storage';

function fakeStorage(initial?: string): Storage {
  let value = initial;
  return {
    getItem: () => (value === undefined ? null : value),
    setItem: (_k: string, v: string) => {
      value = v;
    },
    removeItem: () => {
      value = undefined;
    },
    clear: () => {
      value = undefined;
    },
    key: () => null,
    length: 0,
  };
}

describe('loadRecords', () => {
  it('devolve recordes vazios quando não há nada salvo', () => {
    expect(loadRecords(fakeStorage())).toEqual(emptyRecords());
  });
  it('devolve recordes vazios sem storage (navegador sem localStorage)', () => {
    expect(loadRecords(null)).toEqual(emptyRecords());
    expect(loadRecords(undefined)).toEqual(emptyRecords());
  });
  it('JSON corrompido não quebra — devolve vazio', () => {
    expect(loadRecords(fakeStorage('{não é json'))).toEqual(emptyRecords());
  });
  it('formato errado não quebra — devolve vazio', () => {
    expect(loadRecords(fakeStorage('"só uma string"'))).toEqual(emptyRecords());
    expect(loadRecords(fakeStorage('[1,2,3]'))).toEqual(emptyRecords());
  });
  it('valores inválidos são higienizados, não confiados', () => {
    const dirty = JSON.stringify({
      treino: { best: -50, games: 'dez', totalCorrect: 3.5, totalRounds: null },
      desafio: { best: 999999999, games: 2, totalCorrect: 1, totalRounds: 1 },
    });
    const loaded = loadRecords(fakeStorage(dirty));
    expect(loaded.treino.best).toBe(0);
    expect(loaded.treino.games).toBe(0);
    expect(loaded.treino.totalCorrect).toBe(0);
    // Recorde adulterado é limitado ao teto teórico (200 × 30 rodadas).
    expect(loaded.desafio.best).toBeLessThanOrEqual(6000);
    expect(loaded.desafio.games).toBe(2);
  });
  it('recorde válido sobrevive à leitura', () => {
    const rec = emptyRecords();
    rec.treino.best = 850;
    rec.treino.games = 3;
    const loaded = loadRecords(fakeStorage(JSON.stringify(rec)));
    expect(loaded.treino.best).toBe(850);
    expect(loaded.treino.games).toBe(3);
  });
});

describe('saveRecords', () => {
  it('persiste e relê o mesmo conteúdo', () => {
    const storage = fakeStorage();
    const rec = emptyRecords();
    rec.desafio.best = 1200;
    saveRecords(storage, rec);
    expect(storage.getItem(STORAGE_KEY)).toContain('1200');
    expect(loadRecords(storage).desafio.best).toBe(1200);
  });
  it('falha de escrita não lança exceção', () => {
    const throwing: Storage = {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
      removeItem: () => undefined,
      clear: () => undefined,
      key: () => null,
      length: 0,
    };
    expect(() => saveRecords(throwing, emptyRecords())).not.toThrow();
    expect(() => saveRecords(null, emptyRecords())).not.toThrow();
  });
});

describe('recordGame', () => {
  it('atualiza melhor pontuação, partidas e acertos', () => {
    const rec = recordGame(emptyRecords(), 'desafio', 950, 12, 15);
    expect(rec.desafio.best).toBe(950);
    expect(rec.desafio.games).toBe(1);
    expect(rec.desafio.totalCorrect).toBe(12);
    expect(rec.desafio.totalRounds).toBe(15);
    expect(rec.treino.games).toBe(0);
  });
  it('melhor pontuação nunca cai', () => {
    const rec1 = recordGame(emptyRecords(), 'treino', 800, 8, 10);
    const rec2 = recordGame(rec1, 'treino', 500, 5, 10);
    expect(rec2.treino.best).toBe(800);
    expect(rec2.treino.games).toBe(2);
  });
  it('entrada inválida não corrompe o recorde', () => {
    const rec = recordGame(emptyRecords(), 'desafio', Number.NaN, -3, Number.POSITIVE_INFINITY);
    expect(rec.desafio.best).toBe(0);
    expect(rec.desafio.games).toBe(1);
    expect(rec.desafio.totalCorrect).toBe(0);
    expect(rec.desafio.totalRounds).toBe(0);
  });
});
