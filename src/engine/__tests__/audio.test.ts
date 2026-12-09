import { describe, expect, it } from 'vitest';
import { buildSyllablePlan, mulberry32, sanitizeProfile } from '../audio';
import type { AudioProfile } from '../../data/cases';

const REAL: AudioProfile = {
  voice: 'grave',
  prosody: 'natural',
  breath: true,
  metallic: false,
  glitch: false,
};
const FAKE: AudioProfile = {
  voice: 'aguda',
  prosody: 'plana',
  breath: false,
  metallic: true,
  glitch: true,
};

describe('mulberry32', () => {
  it('é determinístico', () => {
    const a = mulberry32(7);
    const b = mulberry32(7);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });
  it('gera valores entre 0 e 1', () => {
    const rand = mulberry32(123);
    for (let i = 0; i < 100; i++) {
      const v = rand();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });
});

describe('buildSyllablePlan', () => {
  it('voz real tem respiração e entonação variável', () => {
    const plan = buildSyllablePlan(REAL, 42);
    expect(plan.syllables.some((s) => s.breathAfter)).toBe(true);
    const freqs = plan.syllables.map((s) => s.freq);
    const spread = Math.max(...freqs) - Math.min(...freqs);
    expect(spread).toBeGreaterThan(10);
    expect(plan.syllables.some((s) => s.repeated)).toBe(false);
    expect(plan.metallic).toBe(false);
  });
  it('voz falsa é plana, sem respiração, com glitch e metal', () => {
    const plan = buildSyllablePlan(FAKE, 42);
    expect(plan.syllables.some((s) => s.breathAfter)).toBe(false);
    const freqs = plan.syllables.map((s) => s.freq);
    const spread = Math.max(...freqs) - Math.min(...freqs);
    expect(spread).toBeLessThan(15);
    expect(plan.syllables.some((s) => s.repeated)).toBe(true);
    expect(plan.metallic).toBe(true);
  });
  it('frequências e durações ficam dentro dos limites audíveis', () => {
    for (const profile of [REAL, FAKE]) {
      const plan = buildSyllablePlan(profile, 1);
      for (const s of plan.syllables) {
        expect(s.freq).toBeGreaterThanOrEqual(60);
        expect(s.freq).toBeLessThanOrEqual(400);
        expect(s.durationMs).toBeGreaterThanOrEqual(100);
        expect(s.durationMs).toBeLessThanOrEqual(300);
        expect(s.gapMs).toBeGreaterThanOrEqual(0);
      }
      expect(plan.totalMs).toBeGreaterThan(1000);
      expect(plan.totalMs).toBeLessThan(10000);
    }
  });
  it('é determinístico para a mesma semente e perfil', () => {
    expect(buildSyllablePlan(REAL, 5)).toEqual(buildSyllablePlan(REAL, 5));
  });
  it('voz aguda tem base mais alta que voz grave', () => {
    const aguda = buildSyllablePlan({ ...REAL, voice: 'aguda' }, 3);
    const grave = buildSyllablePlan({ ...REAL, voice: 'grave' }, 3);
    expect(aguda.baseFreq).toBeGreaterThan(grave.baseFreq);
  });
});

describe('sanitizeProfile', () => {
  it('corrige valores inválidos para o padrão seguro', () => {
    const bad = {
      voice: 'robot',
      prosody: 'x',
      breath: 'sim',
      metallic: 1,
      glitch: null,
    } as unknown as AudioProfile;
    const clean = sanitizeProfile(bad);
    expect(clean.voice).toBe('grave');
    expect(clean.prosody).toBe('plana');
    expect(clean.breath).toBe(false);
    expect(clean.metallic).toBe(false);
    expect(clean.glitch).toBe(false);
  });
});
