/**
 * Pontuação do Deepfake Detetive — funções puras, testáveis.
 *
 * Treino: 100 pontos por acerto, sem bônus de tempo e sem penalidade.
 * Desafio: 100 por acerto + bônus de tempo (até +50) + bônus de sequência
 * (+10 por acerto consecutivo a partir do segundo, teto +50). Dica custa 25.
 * Erro zera a sequência. Tudo é limitado (fail-closed): entrada inválida
 * devolve 0, nunca NaN nem valor fora da faixa.
 */

export const BASE_POINTS = 100;
export const MAX_TIME_BONUS = 50;
export const STREAK_STEP = 10;
export const MAX_STREAK_BONUS = 50;
export const HINT_COST = 25;
/** Tempo por rodada no Desafio, em segundos. */
export const ROUND_SECONDS = 30;
/** Teto de pontos de uma única rodada (100 + 50 + 50). */
export const MAX_ROUND_POINTS = BASE_POINTS + MAX_TIME_BONUS + MAX_STREAK_BONUS;

/** Bônus de tempo: proporcional ao tempo restante (0–30s → 0–50 pts). */
export function timeBonus(secondsLeft: number): number {
  if (!Number.isFinite(secondsLeft)) return 0;
  const clamped = Math.max(0, Math.min(ROUND_SECONDS, secondsLeft));
  return Math.round((clamped / ROUND_SECONDS) * MAX_TIME_BONUS);
}

/** Bônus de sequência: +10 por acerto consecutivo a partir do 2º, teto +50. */
export function streakBonus(streak: number): number {
  if (!Number.isFinite(streak) || streak < 2) return 0;
  return Math.min(MAX_STREAK_BONUS, (Math.floor(streak) - 1) * STREAK_STEP);
}

/** Pontos de uma rodada. `timed` = modo Desafio (com bônus de tempo). */
export function roundPoints(opts: {
  correct: boolean;
  timed: boolean;
  secondsLeft: number;
  streakAfter: number;
  usedHint: boolean;
}): number {
  if (!opts.correct) return 0;
  let points = BASE_POINTS;
  if (opts.timed) {
    points += timeBonus(opts.secondsLeft);
    points += streakBonus(opts.streakAfter);
  }
  if (opts.usedHint) points -= HINT_COST;
  return Math.max(0, Math.min(MAX_ROUND_POINTS, points));
}

/** Nível de desempenho ao fim da partida, em linguagem simples. */
export function performanceLabel(accuracy: number): string {
  if (!Number.isFinite(accuracy) || accuracy < 0) return 'Detetive em treinamento';
  if (accuracy >= 0.9) return 'Detetive lendário';
  if (accuracy >= 0.7) return 'Detetive experiente';
  if (accuracy >= 0.5) return 'Detetive atento';
  return 'Detetive em treinamento';
}
