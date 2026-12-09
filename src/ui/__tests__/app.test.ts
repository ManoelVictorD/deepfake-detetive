// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';

/**
 * Testes de interface (jsdom): o menu monta, o treino começa, a resposta
 * leva ao feedback com explicação e o botão de próxima rodada avança.
 * O canvas 2D não existe no jsdom (getContext devolve null) — a interface
 * tem que montar mesmo assim, sem quebrar (A10).
 */
describe('Deepfake Detetive — interface', () => {
  it('monta o menu com os 4 modos', async () => {
    document.body.innerHTML = '<div id="app"></div>';
    const { mountApp } = await import('../app');
    mountApp();
    const app = document.getElementById('app');
    expect(app?.textContent).toContain('Deepfake Detetive');
    expect(app?.textContent).toContain('Treino rápido');
    expect(app?.textContent).toContain('Desafio Detetive');
    expect(app?.textContent).toContain('Casos reais');
    expect(app?.textContent).toContain('Guia de sinais');
    expect(app?.textContent).toContain('R$ 56 mil');
  });

  it('treino: responde uma rodada e vê o feedback com explicação', async () => {
    document.body.innerHTML = '<div id="app"></div>';
    const { mountApp } = await import('../app');
    mountApp();
    const buttons = [...document.querySelectorAll('button')];
    const start = buttons.find((b) => b.textContent === 'Começar o treino');
    expect(start).toBeDefined();
    start?.click();
    expect(document.getElementById('app')?.textContent).toContain('Rodada 1 de 10');

    const verdict = [...document.querySelectorAll('button')].find(
      (b) => b.textContent === 'É REAL',
    );
    expect(verdict).toBeDefined();
    verdict?.click();

    const feedback = document.getElementById('app')?.textContent ?? '';
    expect(feedback).toMatch(/Acertou!|Errou/);
    expect(feedback).toContain('Os sinais desta rodada');

    const next = [...document.querySelectorAll('button')].find(
      (b) => b.textContent === 'Próxima rodada',
    );
    expect(next).toBeDefined();
    next?.click();
    expect(document.getElementById('app')?.textContent).toContain('Rodada 2 de 10');
  });

  it('casos reais: lista os 4 casos citados com fonte', async () => {
    document.body.innerHTML = '<div id="app"></div>';
    const { mountApp } = await import('../app');
    mountApp();
    const casesBtn = [...document.querySelectorAll('button')].find(
      (b) => b.textContent === 'Ler os casos',
    );
    casesBtn?.click();
    const text = document.getElementById('app')?.textContent ?? '';
    expect(text).toContain('Picos/PI');
    expect(text).toContain('Campo Grande/MS');
    expect(text).toContain('Feira de Santana/BA');
    expect(text).toContain('Boost 2U Axid');
    expect(text).toContain('Quiz');
  });

  it('guia de sinais: mostra os 4 grupos', async () => {
    document.body.innerHTML = '<div id="app"></div>';
    const { mountApp } = await import('../app');
    mountApp();
    const btn = [...document.querySelectorAll('button')].find(
      (b) => b.textContent === 'Estudar os sinais',
    );
    btn?.click();
    const text = document.getElementById('app')?.textContent ?? '';
    expect(text).toContain('No áudio');
    expect(text).toContain('No vídeo');
    expect(text).toContain('Na mensagem');
    expect(text).toContain('regra de ouro');
  });

  it('links de fonte abrem em nova aba com rel=noopener', async () => {
    document.body.innerHTML = '<div id="app"></div>';
    const { mountApp } = await import('../app');
    mountApp();
    const casesBtn = [...document.querySelectorAll('button')].find(
      (b) => b.textContent === 'Ler os casos',
    );
    casesBtn?.click();
    const links = [...document.querySelectorAll('a')].filter((a) =>
      a.href.startsWith('https://'),
    );
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      expect(link.target).toBe('_blank');
      expect(link.rel).toContain('noopener');
    }
  });
});
