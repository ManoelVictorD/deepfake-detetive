import { describe, expect, it } from 'vitest';
import {
  MAX_ROUND_POINTS,
  performanceLabel,
  roundPoints,
  streakBonus,
  timeBonus,
} from '../scoring';

describe('timeBonus', () => {
  it('dá o bônus máximo com 30s restantes', () => {
    expect(timeBonus(30)).toBe(50);
  });
  it('dá zero sem tempo restante', () => {
    expect(timeBonus(0)).toBe(0);
  });
  it('é proporcional ao tempo restante', () => {
    expect(timeBonus(15)).toBe(25);
  });
  it('limita valores fora da faixa (fail-closed)', () => {
    expect(timeBonus(-5)).toBe(0);
    expect(timeBonus(999)).toBe(50);
    expect(timeBonus(Number.NaN)).toBe(0);
    expect(timeBonus(Number.POSITIVE_INFINITY)).toBe(0);
  });
});

describe('streakBonus', () => {
  it('não dá bônus no primeiro acerto consecutivo', () => {
    expect(streakBonus(1)).toBe(0);
  });
  it('dá +10 a partir do segundo acerto', () => {
    expect(streakBonus(2)).toBe(10);
    expect(streakBonus(3)).toBe(20);
  });
  it('limita o bônus em +50', () => {
    expect(streakBonus(99)).toBe(50);
  });
  it('rejeita entrada inválida', () => {
    expect(streakBonus(0)).toBe(0);
    expect(streakBonus(-2)).toBe(0);
    expect(streakBonus(Number.NaN)).toBe(0);
  });
});

describe('roundPoints', () => {
  it('acerto no treino vale 100, sem bônus', () => {
    expect(
      roundPoints({ correct: true, timed: false, secondsLeft: 30, streakAfter: 5, usedHint: false }),
    ).toBe(100);
  });
  it('acerto no desafio soma tempo + sequência', () => {
    expect(
      roundPoints({ correct: true, timed: true, secondsLeft: 30, streakAfter: 3, usedHint: false }),
    ).toBe(100 + 50 + 20);
  });
  it('dica custa 25 pontos', () => {
    expect(
      roundPoints({ correct: true, timed: false, secondsLeft: 30, streakAfter: 1, usedHint: true }),
    ).toBe(75);
  });
  it('erro vale zero, mesmo com bônus', () => {
    expect(
      roundPoints({ correct: false, timed: true, secondsLeft: 30, streakAfter: 5, usedHint: false }),
    ).toBe(0);
  });
  it('nunca passa do teto por rodada', () => {
    expect(
      roundPoints({ correct: true, timed: true, secondsLeft: 30, streakAfter: 99, usedHint: false }),
    ).toBe(MAX_ROUND_POINTS);
  });
  it('nunca fica negativo', () => {
    expect(
      roundPoints({ correct: true, timed: false, secondsLeft: 0, streakAfter: 1, usedHint: true }),
    ).toBeGreaterThanOrEqual(0);
  });
});

describe('performanceLabel', () => {
  it('classifica por faixa de precisão', () => {
    expect(performanceLabel(0.95)).toBe('Detetive lendário');
    expect(performanceLabel(0.75)).toBe('Detetive experiente');
    expect(performanceLabel(0.55)).toBe('Detetive atento');
    expect(performanceLabel(0.2)).toBe('Detetive em treinamento');
  });
  it('entrada inválida vira o nível inicial', () => {
    expect(performanceLabel(Number.NaN)).toBe('Detetive em treinamento');
    expect(performanceLabel(-1)).toBe('Detetive em treinamento');
  });
});
