import { describe, expect, it, vi } from 'vitest';
import { computeLayout, drawFrame } from '../canvas';
import type { VideoArtifact } from '../../data/cases';

function stubCtx(): CanvasRenderingContext2D & { calls: string[] } {
  const calls: string[] = [];
  const ctx = {
    calls,
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    font: '',
    textAlign: 'center',
    textBaseline: 'middle',
    fillRect: vi.fn(() => calls.push('fillRect')),
    clearRect: vi.fn(() => calls.push('clearRect')),
    beginPath: vi.fn(() => calls.push('beginPath')),
    ellipse: vi.fn(() => calls.push('ellipse')),
    fill: vi.fn(() => calls.push('fill')),
    stroke: vi.fn(() => calls.push('stroke')),
    moveTo: vi.fn(() => calls.push('moveTo')),
    lineTo: vi.fn(() => calls.push('lineTo')),
    closePath: vi.fn(() => calls.push('closePath')),
    quadraticCurveTo: vi.fn(() => calls.push('quadraticCurveTo')),
    arc: vi.fn(() => calls.push('arc')),
    fillText: vi.fn(() => calls.push('fillText')),
    roundRect: vi.fn(() => calls.push('roundRect')),
  };
  return ctx as unknown as CanvasRenderingContext2D & { calls: string[] };
}

describe('computeLayout', () => {
  it('variante real não tem artefato nem marcador', () => {
    const layout = computeLayout(10, []);
    expect(layout.marks).toEqual([]);
    expect(layout.eyeOffset).toBe(0);
    expect(layout.sixFingers).toBe(false);
  });
  it('artefatos viram marcadores com rótulo e posição dentro do canvas', () => {
    const artifacts: VideoArtifact[] = ['olhos-assimetricos', 'dedo-extra', 'fundo-deformado'];
    const layout = computeLayout(10, artifacts);
    expect(layout.marks).toHaveLength(3);
    for (const mark of layout.marks) {
      expect(mark.label.length).toBeGreaterThan(0);
      expect(mark.x).toBeGreaterThanOrEqual(0);
      expect(mark.x).toBeLessThanOrEqual(640);
      expect(mark.y).toBeGreaterThanOrEqual(0);
      expect(mark.y).toBeLessThanOrEqual(360);
    }
    expect(layout.eyeOffset).toBeGreaterThan(0);
    expect(layout.sixFingers).toBe(true);
  });
  it('é determinístico para a mesma semente', () => {
    const a = computeLayout(77, ['brincos-diferentes']);
    const b = computeLayout(77, ['brincos-diferentes']);
    expect(a).toEqual(b);
  });
  it('cores variam com a semente, mas sempre da paleta do projeto', () => {
    const palette = new Set(['#E8B98A', '#D9A066', '#C98A4B', '#F0C8A0']);
    const layout = computeLayout(3, []);
    expect(palette.has(layout.skin)).toBe(true);
    expect(layout.shirt.startsWith('#')).toBe(true);
  });
});

describe('drawFrame', () => {
  it('desenha sem erro e devolve true', () => {
    const ctx = stubCtx();
    const layout = computeLayout(10, ['olhos-assimetricos']);
    expect(drawFrame(ctx, layout, false)).toBe(true);
    expect(ctx.calls.length).toBeGreaterThan(10);
  });
  it('revelação desenha marcadores numerados', () => {
    const ctx = stubCtx();
    const layout = computeLayout(10, ['olhos-assimetricos', 'dedo-extra']);
    drawFrame(ctx, layout, true);
    const textCalls = (ctx.fillText as unknown as ReturnType<typeof vi.fn>).mock.calls;
    expect(textCalls).toHaveLength(2);
    expect(textCalls[0]?.[0]).toBe('1');
    expect(textCalls[1]?.[0]).toBe('2');
  });
  it('contexto nulo não quebra — devolve false', () => {
    const layout = computeLayout(10, []);
    expect(drawFrame(null, layout, false)).toBe(false);
  });
});
