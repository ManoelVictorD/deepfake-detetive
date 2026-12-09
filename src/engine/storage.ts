/**
 * Recordes locais do Deepfake Detetive.
 *
 * Só pontuação, sem dado pessoal. Tudo fica no `localStorage` do jogador.
 * A leitura é defensiva (baseline A10): JSON corrompido, formato errado,
 * valor fora da faixa ou escrita que falha NUNCA quebram o jogo — o
 * resultado é o recorde vazio. Pontuação é limitada ao máximo teórico
 * (MAX_ROUND_POINTS × nº de rodadas), para dado adulterado não virar
 * recorde absurdo.
 */
import { MAX_ROUND_POINTS } from './scoring';

export const STORAGE_KEY = 'deepfake-detetive:records:v1';

export interface ModeRecord {
  best: number;
  games: number;
  totalCorrect: number;
  totalRounds: number;
}

export interface Records {
  treino: ModeRecord;
  desafio: ModeRecord;
}

export type GameMode = 'treino' | 'desafio';

const EMPTY_MODE: ModeRecord = { best: 0, games: 0, totalCorrect: 0, totalRounds: 0 };

export function emptyRecords(): Records {
  return { treino: { ...EMPTY_MODE }, desafio: { ...EMPTY_MODE } };
}

function isNonNegativeInt(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

function sanitizeMode(value: unknown): ModeRecord {
  if (typeof value !== 'object' || value === null) return { ...EMPTY_MODE };
  const v = value as Record<string, unknown>;
  const best = isNonNegativeInt(v.best) ? Math.min(v.best, MAX_ROUND_POINTS * 30) : 0;
  return {
    best,
    games: isNonNegativeInt(v.games) ? Math.min(v.games, 100000) : 0,
    totalCorrect: isNonNegativeInt(v.totalCorrect) ? Math.min(v.totalCorrect, 1000000) : 0,
    totalRounds: isNonNegativeInt(v.totalRounds) ? Math.min(v.totalRounds, 1000000) : 0,
  };
}

/** Lê os recordes. Qualquer inconsistência devolve o recorde vazio (A10). */
export function loadRecords(storage: Storage | null | undefined): Records {
  if (!storage) return emptyRecords();
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return emptyRecords();
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return emptyRecords();
    const p = parsed as Record<string, unknown>;
    return { treino: sanitizeMode(p.treino), desafio: sanitizeMode(p.desafio) };
  } catch {
    return emptyRecords();
  }
}

/** Salva os recordes. Falha de escrita é engolida — o jogo continua (A10). */
export function saveRecords(storage: Storage | null | undefined, records: Records): void {
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // localStorage cheio ou indisponível: o jogo segue sem salvar.
  }
}

/** Registra o fim de uma partida e devolve os recordes atualizados. */
export function recordGame(
  records: Records,
  mode: GameMode,
  points: number,
  correct: number,
  rounds: number,
): Records {
  const safePoints = Number.isFinite(points) ? Math.max(0, Math.floor(points)) : 0;
  const safeCorrect = Number.isFinite(correct) ? Math.max(0, Math.floor(correct)) : 0;
  const safeRounds = Number.isFinite(rounds) ? Math.max(0, Math.floor(rounds)) : 0;
  const prev = records[mode];
  const next: Records = {
    treino: { ...records.treino },
    desafio: { ...records.desafio },
  };
  next[mode] = {
    // Teto teórico: mesmo com recorde adulterado na mão, o melhor não
    // passa do máximo de pontos de 30 rodadas.
    best: Math.max(prev.best, Math.min(safePoints, MAX_ROUND_POINTS * 30)),
    games: prev.games + 1,
    totalCorrect: prev.totalCorrect + safeCorrect,
    totalRounds: prev.totalRounds + safeRounds,
  };
  return next;
}
