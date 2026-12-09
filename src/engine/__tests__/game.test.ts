import { describe, expect, it } from 'vitest';
import {
  ROUNDS_PER_MODE,
  accuracy,
  answerRound,
  buildDeck,
  createSession,
  nextRound,
  shuffleWithSeed,
  timeoutRound,
  useHint,
} from '../game';

describe('shuffleWithSeed', () => {
  it('é determinístico para a mesma semente', () => {
    const a = shuffleWithSeed([1, 2, 3, 4, 5, 6, 7, 8], 42);
    const b = shuffleWithSeed([1, 2, 3, 4, 5, 6, 7, 8], 42);
    expect(a).toEqual(b);
  });
  it('não altera o array original', () => {
    const input = [1, 2, 3, 4, 5];
    shuffleWithSeed(input, 7);
    expect(input).toEqual([1, 2, 3, 4, 5]);
  });
  it('sementes diferentes embaralham diferente (quase sempre)', () => {
    const a = shuffleWithSeed([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 1);
    const b = shuffleWithSeed([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 2);
    expect(a).not.toEqual(b);
  });
});

describe('buildDeck', () => {
  it('treino tem 10 rodadas e desafio tem 15', () => {
    expect(buildDeck('treino', 1).length).toBe(ROUNDS_PER_MODE.treino);
    expect(buildDeck('desafio', 1).length).toBe(ROUNDS_PER_MODE.desafio);
  });
  it('não repete caso no baralho', () => {
    const deck = buildDeck('desafio', 5);
    const ids = deck.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('intercala os tipos — nunca 5 rodadas seguidas do mesmo tipo', () => {
    const deck = buildDeck('desafio', 3);
    let run = 1;
    let maxRun = 1;
    for (let i = 1; i < deck.length; i++) {
      if (deck[i]?.kind === deck[i - 1]?.kind) run += 1;
      else run = 1;
      maxRun = Math.max(maxRun, run);
    }
    expect(maxRun).toBeLessThanOrEqual(2);
  });
  it('é determinístico para a mesma semente', () => {
    const a = buildDeck('treino', 99).map((c) => c.id);
    const b = buildDeck('treino', 99).map((c) => c.id);
    expect(a).toEqual(b);
  });
});

describe('createSession / answerRound / nextRound', () => {
  it('cria sessão zerada no modo certo', () => {
    const s = createSession('desafio', 10);
    expect(s.mode).toBe('desafio');
    expect(s.score).toBe(0);
    expect(s.correct).toBe(0);
    expect(s.index).toBe(0);
    expect(s.finished).toBe(false);
  });
  it('modo inválido vira treino (fail-closed)', () => {
    const s = createSession('modo-que-nao-existe' as never, 10);
    expect(s.mode).toBe('treino');
  });
  it('resposta certa soma pontos e aumenta a sequência', () => {
    const s = createSession('treino', 10);
    const current = s.rounds[0];
    if (!current) throw new Error('baralho vazio');
    const r = answerRound(s, current.answer, 30);
    expect(r.correct).toBe(true);
    expect(r.points).toBe(100);
    expect(r.session.score).toBe(100);
    expect(r.session.streak).toBe(1);
    expect(r.session.correct).toBe(1);
  });
  it('resposta errada zera a sequência e vale 0', () => {
    const s = createSession('treino', 10);
    const current = s.rounds[0];
    if (!current) throw new Error('baralho vazio');
    const wrong = current.answer === 'real' ? 'fake' : 'real';
    const r = answerRound(s, wrong, 30);
    expect(r.correct).toBe(false);
    expect(r.points).toBe(0);
    expect(r.session.streak).toBe(0);
  });
  it('veredito inválido não muda nada', () => {
    const s = createSession('treino', 10);
    const r = answerRound(s, 'talvez' as never, 30);
    expect(r.session).toBe(s);
    expect(r.points).toBe(0);
  });
  it('responder após o fim não muda nada', () => {
    let s = createSession('treino', 10);
    while (!s.finished) {
      const current = s.rounds[s.index];
      if (!current) break;
      s = answerRound(s, current.answer, 30).session;
      s = nextRound(s);
    }
    expect(s.finished).toBe(true);
    const after = answerRound(s, 'real', 30);
    expect(after.session).toBe(s);
    expect(after.points).toBe(0);
  });
  it('nextRound avança e marca o fim no último', () => {
    let s = createSession('treino', 10);
    for (let i = 0; i < s.rounds.length - 1; i++) s = nextRound(s);
    expect(s.finished).toBe(false);
    s = nextRound(s);
    expect(s.finished).toBe(true);
  });
  it('dica custa 25 pontos no desafio', () => {
    let s = createSession('desafio', 10);
    const current = s.rounds[0];
    if (!current) throw new Error('baralho vazio');
    s = useHint(s);
    const r = answerRound(s, current.answer, 30);
    // 100 base + 50 tempo + 0 sequência (1º acerto) − 25 dica = 125
    expect(r.points).toBe(125);
  });
  it('dica depois de responder não tem efeito', () => {
    let s = createSession('treino', 10);
    const current = s.rounds[0];
    if (!current) throw new Error('baralho vazio');
    s = answerRound(s, current.answer, 30).session;
    const hinted = useHint(s);
    expect(hinted).toBe(s);
  });
  it('tempo esgotado zera a sequência sem veredito', () => {
    let s = createSession('treino', 10);
    const current = s.rounds[0];
    if (!current) throw new Error('baralho vazio');
    s = answerRound(s, current.answer, 30).session;
    expect(s.streak).toBe(1);
    s = timeoutRound(s);
    expect(s.streak).toBe(0);
    expect(s.answers[0]).toBe(current.answer);
  });
});

describe('accuracy', () => {
  it('calcula a precisão sobre as rodadas respondidas', () => {
    let s = createSession('treino', 10);
    const c0 = s.rounds[0];
    const c1 = s.rounds[1];
    if (!c0 || !c1) throw new Error('baralho curto');
    s = answerRound(s, c0.answer, 30).session;
    s = nextRound(s);
    s = answerRound(s, c1.answer === 'real' ? 'fake' : 'real', 30).session;
    expect(accuracy(s)).toBe(0.5);
  });
  it('sessão sem resposta tem precisão 0', () => {
    expect(accuracy(createSession('treino', 10))).toBe(0);
  });
});
