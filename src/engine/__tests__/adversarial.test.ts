import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { answerRound, createSession } from '../game';
import { emptyRecords, loadRecords, recordGame } from '../storage';

/**
 * Teste adversário (baseline A21): tenta quebrar o jogo como um atacante
 * faria — dado adulterado no localStorage, entrada maliciosa na interface,
 * poluição de protótipo, recorde forjado. Tudo tem que falhar fechado.
 */
describe('localStorage adulterado', () => {
  function fakeStorage(raw: string | null): Storage {
    return {
      getItem: () => raw,
      setItem: () => undefined,
      removeItem: () => undefined,
      clear: () => undefined,
      key: () => null,
      length: 0,
    };
  }

  it('recorde forjado com pontuação impossível é limitado ao teto', () => {
    const forged = JSON.stringify({ treino: { best: 99999999, games: 1, totalCorrect: 1, totalRounds: 1 } });
    const loaded = loadRecords(fakeStorage(forged));
    expect(loaded.treino.best).toBeLessThanOrEqual(6000);
  });

  it('tentativa de prototype pollution não polui Object.prototype', () => {
    const payload = '{"__proto__":{"polluted":true},"treino":{"best":100,"games":1,"totalCorrect":1,"totalRounds":1}}';
    loadRecords(fakeStorage(payload));
    expect((Object.prototype as Record<string, unknown>).polluted).toBeUndefined();
    expect({}).not.toHaveProperty('polluted');
  });

  it('recordGame com pontos absurdos também é limitado', () => {
    const rec = recordGame(emptyRecords(), 'desafio', 10_000_000, 15, 15);
    expect(rec.desafio.best).toBeLessThanOrEqual(6000);
  });

  it('JSON com tipos errados em todos os campos vira recorde vazio', () => {
    const garbage = '{"treino":{"best":"mil","games":[],"totalCorrect":{},"totalRounds":true},"desafio":42}';
    expect(loadRecords(fakeStorage(garbage))).toEqual(emptyRecords());
  });
});

describe('entrada maliciosa no motor', () => {
  it('veredito com HTML/script não executa nada — é rejeitado', () => {
    const s = createSession('treino', 1);
    const r = answerRound(s, '<script>alert(1)</script>' as never, 30);
    expect(r.session).toBe(s);
    expect(r.points).toBe(0);
  });

  it('tempo restante malicioso não gera ponto negativo nem NaN', () => {
    const s = createSession('desafio', 1);
    const current = s.rounds[0];
    if (!current) throw new Error('baralho vazio');
    for (const t of [Number.NaN, Number.POSITIVE_INFINITY, -999, 1e9]) {
      const r = answerRound(s, current.answer, t);
      expect(Number.isFinite(r.points)).toBe(true);
      expect(r.points).toBeGreaterThanOrEqual(0);
      expect(r.points).toBeLessThanOrEqual(200);
    }
  });

  it('sessão com baralho vazio não quebra', () => {
    const s = createSession('treino', 1);
    const empty = { ...s, rounds: [], finished: true };
    const r = answerRound(empty, 'real', 30);
    expect(r.points).toBe(0);
  });
});

describe('XSS estático — a interface nunca usa innerHTML com dado', () => {
  it('nenhum arquivo de src usa innerHTML', () => {
    const files = [
      '../../ui/app.ts',
      '../../main.ts',
      '../audio.ts',
      '../canvas.ts',
      '../game.ts',
      '../scoring.ts',
      '../storage.ts',
    ];
    for (const f of files) {
      const url = new URL(f, import.meta.url);
      const raw = readFileSync(url, 'utf-8');
      // Ignora comentários: a palavra pode aparecer na documentação.
      const content = raw
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/(^|\s)\/\/.*$/gm, '$1');
      expect(content, `${f} não pode usar innerHTML`).not.toContain('innerHTML');
      expect(content, `${f} não pode usar document.write`).not.toContain('document.write');
    }
  });

  it('nenhum arquivo de src usa eval ou Function com string', () => {
    const files = ['../../ui/app.ts', '../audio.ts', '../canvas.ts'];
    for (const f of files) {
      const url = new URL(f, import.meta.url);
      const content = readFileSync(url, 'utf-8');
      expect(content).not.toMatch(/\beval\s*\(/);
      expect(content).not.toMatch(/new Function\s*\(/);
    }
  });

  it('nenhum link externo sem rel="noopener" no código da interface', () => {
    const url = new URL('../../ui/app.ts', import.meta.url);
    const content = readFileSync(url, 'utf-8');
    expect(content).toContain("rel = 'noopener'");
  });
});
