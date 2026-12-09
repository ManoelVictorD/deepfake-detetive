/**
 * Motor do Deepfake Detetive — máquina de estados pura (sem DOM).
 *
 * Uma sessão é: um baralho de rodadas (10 no Treino, 15 no Desafio),
 * embaralhado com semente determinística e intercalado por tipo (áudio,
 * vídeo, texto) para não concentrar um tipo só. Responder fora de ordem,
 * com veredito inválido ou depois do fim é ignorado (fail-closed).
 */
import type { PlayableCase, RoundKind, Verdict } from '../data/cases';
import { PLAYABLE_CASES } from '../data/cases';
import { mulberry32 } from './audio';
import { roundPoints } from './scoring';

export type GameMode = 'treino' | 'desafio';

export const ROUNDS_PER_MODE: Record<GameMode, number> = {
  treino: 10,
  desafio: 15,
};

export interface Session {
  mode: GameMode;
  rounds: PlayableCase[];
  index: number;
  score: number;
  correct: number;
  streak: number;
  /** Vereditos dados, na ordem das rodadas. */
  answers: (Verdict | null)[];
  /** Pontos por rodada, na ordem das rodadas. */
  pointsPerRound: number[];
  /** A dica foi usada na rodada atual (custa 25 pontos no Desafio). */
  hintUsed: boolean;
  finished: boolean;
}

/** Embaralha com semente (Fisher-Yates) — determinístico para testes. */
export function shuffleWithSeed<T>(items: readonly T[], seed: number): T[] {
  const rand = mulberry32(seed);
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = arr[i] as T;
    arr[i] = arr[j] as T;
    arr[j] = tmp;
  }
  return arr;
}

/**
 * Monta o baralho: embaralha por tipo e intercala os tipos (áudio, vídeo,
 * texto) para a partida variar. Devolve no máximo `ROUNDS_PER_MODE[mode]`
 * rodadas. Se o catálogo não tiver caso suficiente, devolve o que houver
 * (nunca quebra — A10).
 */
export function buildDeck(mode: GameMode, seed: number): PlayableCase[] {
  const count = ROUNDS_PER_MODE[mode];
  const byKind: Record<RoundKind, PlayableCase[]> = { audio: [], video: [], texto: [] };
  for (const c of PLAYABLE_CASES) byKind[c.kind].push(c);
  const kinds: RoundKind[] = ['audio', 'video', 'texto'];
  for (const k of kinds) byKind[k] = shuffleWithSeed(byKind[k], seed + k.length * 7);

  const deck: PlayableCase[] = [];
  let ki = 0;
  while (deck.length < count) {
    let added = false;
    for (let n = 0; n < kinds.length && deck.length < count; n++) {
      const kind = kinds[(ki + n) % kinds.length] as RoundKind;
      const next = byKind[kind].shift();
      if (next) {
        deck.push(next);
        added = true;
      }
    }
    if (!added) break;
    ki += 1;
  }
  return deck;
}

/** Cria uma sessão nova. Modo inválido vira 'treino' (fail-closed). */
export function createSession(mode: GameMode, seed: number): Session {
  const safeMode: GameMode = mode === 'desafio' ? 'desafio' : 'treino';
  const rounds = buildDeck(safeMode, seed);
  return {
    mode: safeMode,
    rounds,
    index: 0,
    score: 0,
    correct: 0,
    streak: 0,
    answers: rounds.map(() => null),
    pointsPerRound: rounds.map(() => 0),
    hintUsed: false,
    finished: rounds.length === 0,
  };
}

export interface AnswerResult {
  session: Session;
  /** Pontos ganhos nesta rodada (0 se errou). */
  points: number;
  /** Se o veredito estava certo. */
  correct: boolean;
}

/**
 * Registra a resposta da rodada atual. Veredito inválido, sessão
 * terminada ou rodada sem caso: devolve a sessão intacta, sem pontos.
 */
export function answerRound(
  session: Session,
  verdict: Verdict,
  secondsLeft: number,
): AnswerResult {
  if (session.finished) return { session, points: 0, correct: false };
  const current = session.rounds[session.index];
  if (!current) return { session, points: 0, correct: false };
  if (verdict !== 'real' && verdict !== 'fake') return { session, points: 0, correct: false };

  const correct = verdict === current.answer;
  const streakAfter = correct ? session.streak + 1 : 0;
  const points = roundPoints({
    correct,
    timed: session.mode === 'desafio',
    secondsLeft,
    streakAfter,
    usedHint: session.hintUsed,
  });

  const next: Session = {
    ...session,
    score: session.score + points,
    correct: session.correct + (correct ? 1 : 0),
    streak: streakAfter,
    answers: session.answers.map((a, i) => (i === session.index ? verdict : a)),
    pointsPerRound: session.pointsPerRound.map((p, i) => (i === session.index ? points : p)),
    hintUsed: false,
  };
  return { session: next, points, correct };
}

/** Marca a dica como usada na rodada atual (só antes de responder). */
export function useHint(session: Session): Session {
  if (session.finished) return session;
  if (session.answers[session.index] !== null && session.answers[session.index] !== undefined) {
    return session;
  }
  return { ...session, hintUsed: true };
}

/** Tempo esgotado: a rodada vale 0, a sequência zera, sem veredito. */
export function timeoutRound(session: Session): Session {
  if (session.finished) return session;
  return { ...session, streak: 0 };
}

/** Avança para a próxima rodada; marca `finished` ao fim do baralho. */
export function nextRound(session: Session): Session {
  if (session.finished) return session;
  const nextIndex = session.index + 1;
  if (nextIndex >= session.rounds.length) {
    return { ...session, finished: true };
  }
  return { ...session, index: nextIndex, hintUsed: false };
}

/** Precisão da sessão (0–1). Sessão sem rodadas: 0. */
export function accuracy(session: Session): number {
  const total = session.answers.filter((a) => a !== null).length;
  if (total === 0) return 0;
  return session.correct / total;
}
