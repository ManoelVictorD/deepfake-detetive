/**
 * Amostras de áudio do Deepfake Detetive — síntese por Web Audio API.
 *
 * NÃO há gravação de pessoa real aqui. A "voz" é um sinal sintetizado no
 * navegador (osciladores + filtros), claramente rotulado como simulação
 * didática na interface. O objetivo é treinar o ouvido para os SINAIS
 * (entonação plana, falta de respiração, timbre metálico, glitch), não
 * imitar ninguém.
 *
 * `buildSyllablePlan` é puro e determinístico (testável sem navegador):
 * dado o perfil e a semente, devolve o plano de sílabas. `playSample` só
 * existe no navegador e executa esse plano com a Web Audio API.
 */
import type { AudioProfile } from '../data/cases';

/** PRNG determinístico (mulberry32) — mesma semente, mesmo plano. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface Syllable {
  /** Frequência fundamental da sílaba, em Hz. */
  freq: number;
  /** Duração da sílaba, em ms. */
  durationMs: number;
  /** Pausa após a sílaba, em ms. */
  gapMs: number;
  /** Respiração audível após esta sílaba (só voz real). */
  breathAfter: boolean;
  /** Sílaba repetida (glitch de síntese — só voz falsa). */
  repeated: boolean;
}

export interface SyllablePlan {
  syllables: Syllable[];
  /** Duração total estimada, em ms. */
  totalMs: number;
  /** Base de voz usada (para o desenho da forma de onda). */
  baseFreq: number;
  metallic: boolean;
}

const SYLLABLE_COUNT = 12;

/** Constrói o plano de sílabas de uma amostra. Puro e determinístico. */
export function buildSyllablePlan(profile: AudioProfile, seed: number): SyllablePlan {
  const rand = mulberry32(seed);
  const baseFreq = profile.voice === 'grave' ? 115 : 205;
  const syllables: Syllable[] = [];
  let totalMs = 0;

  for (let i = 0; i < SYLLABLE_COUNT; i++) {
    // Entonação: natural varia ±15% com contorno suave; plana varia ±2%.
    const contour = profile.prosody === 'natural' ? 0.15 : 0.02;
    const wave = Math.sin((i / SYLLABLE_COUNT) * Math.PI * 2) * contour * 0.6;
    const jitter = (rand() - 0.5) * 2 * contour;
    const freq = Math.max(60, Math.min(400, baseFreq * (1 + wave + jitter)));
    // Duração: natural varia (120–230 ms); plana é quase constante.
    const durationMs =
      profile.prosody === 'natural'
        ? Math.round(120 + rand() * 110)
        : Math.round(165 + rand() * 20);
    const gapMs =
      profile.prosody === 'natural'
        ? Math.round(35 + rand() * 70)
        : Math.round(55 + rand() * 15);
    // Respiração: só voz real, após a 4ª e a 9ª sílaba.
    const breathAfter = profile.breath && (i === 3 || i === 8);
    // Glitch: só voz falsa com glitch — a 7ª sílaba se repete.
    const repeated = profile.glitch && i === 6;
    syllables.push({ freq, durationMs, gapMs, breathAfter, repeated });
    totalMs += durationMs + gapMs + (breathAfter ? 260 : 0) + (repeated ? durationMs + 30 : 0);
  }

  return { syllables, totalMs, baseFreq, metallic: profile.metallic };
}

/** Valida um perfil vindo de fora (fail-closed: valores fora da faixa são corrigidos). */
export function sanitizeProfile(profile: AudioProfile): AudioProfile {
  return {
    voice: profile.voice === 'aguda' ? 'aguda' : 'grave',
    prosody: profile.prosody === 'natural' ? 'natural' : 'plana',
    breath: profile.breath === true,
    metallic: profile.metallic === true,
    glitch: profile.glitch === true,
  };
}

export interface Playback {
  stop: () => void;
  durationMs: number;
}

/**
 * Toca a amostra sintetizada. Exige gesto do usuário (o botão "Ouvir").
 * Devolve `null` se a Web Audio API não existir (navegador sem suporte).
 */
export function playSample(profile: AudioProfile, seed: number): Playback | null {
  const AC =
    typeof window !== 'undefined'
      ? window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      : undefined;
  if (!AC) return null;

  const plan = buildSyllablePlan(sanitizeProfile(profile), seed);
  const ctx = new AC();
  const master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);

  // Vibrato fixo e robótico (só na voz falsa): LFO de 6 Hz na frequência.
  const isFake = profile.prosody === 'plana';
  let t = ctx.currentTime + 0.05;

  for (const syl of plan.syllables) {
    const dur = syl.durationMs / 1000;
    const gap = syl.gapMs / 1000;

    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = syl.freq;
    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.value = syl.freq * 2.02;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 1200;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.9, t + 0.02);
    gain.gain.setValueAtTime(0.9, t + dur - 0.03);
    gain.gain.linearRampToValueAtTime(0, t + dur);

    if (isFake) {
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 6;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 6;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start(t);
      lfo.stop(t + dur);
    }

    osc.connect(lowpass);
    osc2.connect(lowpass);
    lowpass.connect(gain);
    gain.connect(master);

    // Ressonância metálica (só na voz falsa): caminho paralelo com bandpass.
    if (plan.metallic) {
      const band = ctx.createBiquadFilter();
      band.type = 'bandpass';
      band.frequency.value = 2800;
      band.Q.value = 8;
      const metalGain = ctx.createGain();
      metalGain.gain.value = 0.18;
      osc.connect(band);
      band.connect(metalGain);
      metalGain.connect(master);
    }

    osc.start(t);
    osc.stop(t + dur);
    osc2.start(t);
    osc2.stop(t + dur);

    // Respiração: ruído filtrado entre as frases (só voz real).
    if (syl.breathAfter) {
      const noiseLen = Math.floor(ctx.sampleRate * 0.26);
      const buffer = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < noiseLen; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / noiseLen);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 450;
      const nGain = ctx.createGain();
      nGain.gain.value = 0.12;
      noise.connect(bp);
      bp.connect(nGain);
      nGain.connect(master);
      noise.start(t + dur);
    }

    t += dur + gap;
    // Glitch: a sílaba se repete imediatamente, igualzinha.
    if (syl.repeated) {
      const oscR = ctx.createOscillator();
      oscR.type = 'sawtooth';
      oscR.frequency.value = syl.freq;
      const lowpassR = ctx.createBiquadFilter();
      lowpassR.type = 'lowpass';
      lowpassR.frequency.value = 1200;
      const gainR = ctx.createGain();
      gainR.gain.setValueAtTime(0, t);
      gainR.gain.linearRampToValueAtTime(0.9, t + 0.02);
      gainR.gain.linearRampToValueAtTime(0, t + dur);
      oscR.connect(lowpassR);
      lowpassR.connect(gainR);
      gainR.connect(master);
      oscR.start(t);
      oscR.stop(t + dur);
      t += dur + 0.03;
    }
  }

  const stop = () => {
    void ctx.close().catch(() => undefined);
  };
  return { stop, durationMs: plan.totalMs };
}
