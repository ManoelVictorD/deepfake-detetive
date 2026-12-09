import { describe, expect, it } from 'vitest';
import {
  FACTS,
  PLAYABLE_CASES,
  REAL_CASES,
  REAL_CASE_QUIZ,
  SIGNAL_GUIDE,
} from '../../data/cases';

/**
 * Integridade do catálogo: todo caso jogável precisa ter veredito válido,
 * explicação, sinais e mídia coerente com o tipo. Os casos reais precisam
 * ter fonte e data. Nada aqui pode citar pessoa real como jogável.
 */
describe('PLAYABLE_CASES', () => {
  it('tem 18 casos: 6 de áudio, 6 de vídeo, 6 de texto', () => {
    expect(PLAYABLE_CASES).toHaveLength(18);
    const byKind = { audio: 0, video: 0, texto: 0 };
    for (const c of PLAYABLE_CASES) byKind[c.kind] += 1;
    expect(byKind).toEqual({ audio: 6, video: 6, texto: 6 });
  });
  it('tem equilíbrio entre reais e falsos', () => {
    const real = PLAYABLE_CASES.filter((c) => c.answer === 'real').length;
    const fake = PLAYABLE_CASES.filter((c) => c.answer === 'fake').length;
    expect(real).toBe(9);
    expect(fake).toBe(9);
  });
  it('ids únicos', () => {
    const ids = PLAYABLE_CASES.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('todo caso tem explicação e ao menos 2 sinais', () => {
    for (const c of PLAYABLE_CASES) {
      expect(c.explanation.length).toBeGreaterThan(50);
      expect(c.signals.length).toBeGreaterThanOrEqual(2);
      for (const s of c.signals) {
        expect(s.title.length).toBeGreaterThan(0);
        expect(s.text.length).toBeGreaterThan(10);
      }
    }
  });
  it('caso de áudio tem perfil de áudio coerente com o veredito', () => {
    for (const c of PLAYABLE_CASES.filter((x) => x.kind === 'audio')) {
      expect(c.audioProfile).toBeDefined();
      if (c.answer === 'real') {
        expect(c.audioProfile?.prosody).toBe('natural');
        expect(c.audioProfile?.breath).toBe(true);
        expect(c.audioProfile?.metallic).toBe(false);
        expect(c.audioProfile?.glitch).toBe(false);
      } else {
        expect(c.audioProfile?.prosody).toBe('plana');
        expect(c.audioProfile?.breath).toBe(false);
        expect(c.audioProfile?.metallic).toBe(true);
      }
    }
  });
  it('caso de vídeo falso tem artefatos; caso real não tem', () => {
    for (const c of PLAYABLE_CASES.filter((x) => x.kind === 'video')) {
      if (c.answer === 'fake') {
        expect(c.artifacts).toBeDefined();
        expect((c.artifacts ?? []).length).toBeGreaterThanOrEqual(2);
      } else {
        expect(c.artifacts ?? []).toEqual([]);
      }
    }
  });
  it('nenhum caso jogável menciona os casos reais (nada de pessoa real no jogo)', () => {
    const forbidden = ['Picos', 'Campo Grande', 'Feira de Santana', 'Tarcísio', 'Boost 2U'];
    for (const c of PLAYABLE_CASES) {
      const blob = `${c.title} ${c.context} ${c.explanation}`;
      for (const word of forbidden) {
        expect(blob).not.toContain(word);
      }
    }
  });
  it('dificuldades cobrem os 3 níveis', () => {
    const levels = new Set(PLAYABLE_CASES.map((c) => c.difficulty));
    expect(levels).toEqual(new Set([1, 2, 3]));
  });
});

describe('REAL_CASES', () => {
  it('tem os 4 casos citados, com fonte, data e URL https', () => {
    expect(REAL_CASES).toHaveLength(4);
    for (const rc of REAL_CASES) {
      expect(rc.city.length).toBeGreaterThan(0);
      expect(rc.date.length).toBeGreaterThan(0);
      expect(rc.amount.length).toBeGreaterThan(0);
      expect(rc.summary.length).toBeGreaterThan(80);
      expect(rc.source.length).toBeGreaterThan(0);
      expect(rc.url.startsWith('https://')).toBe(true);
    }
  });
  it('inclui os 3 valores citados na análise de mercado', () => {
    const amounts = REAL_CASES.map((rc) => rc.amount).join(' ');
    expect(amounts).toContain('56 mil');
    expect(amounts).toContain('28 mil');
    expect(amounts).toContain('16 mil');
  });
  it('o caso da Lupa cita a plataforma e a CVM', () => {
    const lupa = REAL_CASES.find((rc) => rc.id === 'lupa-tarcisio');
    expect(lupa).toBeDefined();
    expect(lupa?.summary).toContain('Boost 2U Axid');
    expect(lupa?.summary).toContain('CVM');
    expect(lupa?.url).toContain('agencialupa.org');
  });
});

describe('REAL_CASE_QUIZ', () => {
  it('toda pergunta tem 4 opções e índice correto válido', () => {
    expect(REAL_CASE_QUIZ).toHaveLength(4);
    for (const q of REAL_CASE_QUIZ) {
      expect(q.options).toHaveLength(4);
      expect(q.correctIndex).toBeGreaterThanOrEqual(0);
      expect(q.correctIndex).toBeLessThan(4);
      expect(q.explanation.length).toBeGreaterThan(20);
    }
  });
  it('a resposta correta aparece entre as opções', () => {
    for (const q of REAL_CASE_QUIZ) {
      expect(q.options[q.correctIndex]).toBeDefined();
    }
  });
});

describe('FACTS e SIGNAL_GUIDE', () => {
  it('todo fato tem fonte', () => {
    expect(FACTS.length).toBeGreaterThan(0);
    for (const f of FACTS) {
      expect(f.text.length).toBeGreaterThan(20);
      expect(f.source.length).toBeGreaterThan(5);
    }
  });
  it('o guia cobre áudio, vídeo, texto e a regra de ouro', () => {
    expect(SIGNAL_GUIDE.length).toBe(4);
    for (const g of SIGNAL_GUIDE) {
      expect(g.items.length).toBeGreaterThanOrEqual(4);
    }
    expect(SIGNAL_GUIDE[3]?.title).toContain('regra de ouro');
  });
});
