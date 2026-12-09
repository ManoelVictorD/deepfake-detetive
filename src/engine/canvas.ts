/**
 * "Quadro de vídeo" do Deepfake Detetive — ilustração desenhada por código.
 *
 * NÃO é foto nem vídeo de pessoa real: é um desenho esquemático (canvas 2D)
 * de uma pessoa fictícia, claramente rotulado como ilustração na interface.
 * A variante "falsa" aplica artefatos visíveis — os mesmos que um deepfake
 * real deixa escapar (olhos assimétricos, brincos diferentes, dedo a mais,
 * fundo deformado...) — e a variante "real" é limpa e consistente.
 *
 * `computeLayout` é puro e determinístico (testável sem navegador).
 * `drawFrame` só desenha; se o contexto for nulo, devolve `false` sem
 * quebrar (fail-closed, baseline A10).
 */
import type { VideoArtifact } from '../data/cases';
import { VIDEO_ARTIFACT_LABELS } from '../data/cases';
import { mulberry32 } from './audio';

export interface ArtifactMark {
  artifact: VideoArtifact;
  label: string;
  /** Posição do marcador numerado no canvas (640×360). */
  x: number;
  y: number;
}

export interface FrameLayout {
  skin: string;
  hair: string;
  shirt: string;
  wall: string;
  /** Artefatos aplicados, com a posição do marcador de revelação. */
  marks: ArtifactMark[];
  /** Olho direito deslocado (artefato olhos-assimétricos). */
  eyeOffset: number;
  /** A mão tem 6 dedos (artefato dedo-extra). */
  sixFingers: boolean;
}

const SKINS = ['#E8B98A', '#D9A066', '#C98A4B', '#F0C8A0'];
const HAIRS = ['#2B2118', '#4A3226', '#6B4423', '#1E1E24'];
const SHIRTS = ['#4C1D95', '#6D28D9', '#7C3AED', '#5B21B6'];
const WALLS = ['#EDE7F6', '#E3D9F7', '#F1E9FB'];

const ARTIFACT_POS: Record<VideoArtifact, { x: number; y: number }> = {
  'olhos-assimetricos': { x: 356, y: 148 },
  'brincos-diferentes': { x: 268, y: 205 },
  'dentes-borrados': { x: 320, y: 225 },
  'dedo-extra': { x: 520, y: 265 },
  'fundo-deformado': { x: 120, y: 95 },
  'pele-plastificada': { x: 320, y: 165 },
  'boca-dessincronizada': { x: 320, y: 225 },
};

/** Layout determinístico do quadro. Puro — sem acesso ao DOM. */
export function computeLayout(seed: number, artifacts: VideoArtifact[]): FrameLayout {
  const rand = mulberry32(seed);
  const pick = <T>(arr: readonly T[]): T => arr[Math.floor(rand() * arr.length)] as T;
  const set = new Set(artifacts);
  return {
    skin: pick(SKINS),
    hair: pick(HAIRS),
    shirt: pick(SHIRTS),
    wall: pick(WALLS),
    marks: artifacts.map((a) => ({
      artifact: a,
      label: VIDEO_ARTIFACT_LABELS[a],
      x: ARTIFACT_POS[a].x,
      y: ARTIFACT_POS[a].y,
    })),
    eyeOffset: set.has('olhos-assimetricos') ? 9 : 0,
    sixFingers: set.has('dedo-extra'),
  };
}

type Ctx = CanvasRenderingContext2D;

function ellipse(ctx: Ctx, x: number, y: number, rx: number, ry: number): void {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function roundRect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

/**
 * Desenha o quadro 640×360 no canvas. `reveal=true` desenha os marcadores
 * numerados sobre os artefatos (só faz sentido na variante falsa).
 * Devolve `false` sem desenhar se o contexto for nulo.
 */
export function drawFrame(
  ctx: Ctx | null,
  layout: FrameLayout,
  reveal: boolean,
): boolean {
  if (!ctx) return false;
  const artifacts = new Set(layout.marks.map((m) => m.artifact));

  // --- Fundo: parede, quadro (ou quadro deformado) e linha do chão ---
  ctx.fillStyle = layout.wall;
  ctx.fillRect(0, 0, 640, 360);
  ctx.fillStyle = '#D8CDEF';
  ctx.fillRect(0, 300, 640, 60);
  // Quadro na parede.
  ctx.fillStyle = '#4C1D95';
  if (artifacts.has('fundo-deformado')) {
    ctx.beginPath();
    ctx.moveTo(70, 60);
    ctx.lineTo(180, 48);
    ctx.lineTo(190, 130);
    ctx.lineTo(62, 142);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#F0ABFC';
    ctx.beginPath();
    ctx.moveTo(82, 72);
    ctx.lineTo(168, 62);
    ctx.lineTo(176, 118);
    ctx.lineTo(76, 128);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillRect(70, 55, 120, 85);
    ctx.fillStyle = '#F0ABFC';
    ctx.fillRect(80, 65, 100, 65);
    ctx.fillStyle = '#4C1D95';
    ctx.fillRect(95, 85, 70, 6);
    ctx.fillRect(95, 100, 45, 6);
  }

  // --- Pessoa: ombros, pescoço, cabeça ---
  ctx.fillStyle = layout.shirt;
  roundRect(ctx, 210, 285, 220, 75, 24);
  ctx.fillStyle = layout.skin;
  ctx.fillRect(300, 255, 40, 40);
  ellipse(ctx, 320, 185, 62, 72);

  // Cabelo.
  ctx.fillStyle = layout.hair;
  ctx.beginPath();
  ctx.ellipse(320, 138, 64, 48, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(320, 150, 66, 30, 0, Math.PI * 1.05, Math.PI * 1.95);
  ctx.fill();

  // Pele plastificada: brilho exagerado + zero textura.
  if (artifacts.has('pele-plastificada')) {
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ellipse(ctx, 300, 160, 22, 10);
    ellipse(ctx, 340, 150, 16, 8);
  } else {
    // Textura leve: sardas discretas (só na variante real).
    ctx.fillStyle = 'rgba(120,70,30,0.35)';
    ellipse(ctx, 300, 195, 2, 2);
    ellipse(ctx, 308, 198, 2, 2);
    ellipse(ctx, 340, 195, 2, 2);
  }

  // --- Olhos (um deslocado no artefato) ---
  const eyeYRight = 168 + layout.eyeOffset;
  ctx.fillStyle = '#FFFFFF';
  ellipse(ctx, 296, 168, 11, 8);
  ellipse(ctx, 344, eyeYRight, artifacts.has('olhos-assimetricos') ? 13 : 11, 8);
  ctx.fillStyle = '#1E0A3C';
  ellipse(ctx, 296, 169, 5, 5);
  ellipse(ctx, 344, eyeYRight + 1, 5, 5);

  // --- Sobrancelhas, nariz ---
  ctx.strokeStyle = layout.hair;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(284, 152);
  ctx.lineTo(308, 150);
  ctx.moveTo(332, 150);
  ctx.lineTo(356, 152);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(320, 175);
  ctx.quadraticCurveTo(314, 195, 320, 198);
  ctx.stroke();

  // --- Boca: sorriso, dentes borrados ou dessincronizada ---
  if (artifacts.has('dentes-borrados')) {
    ctx.fillStyle = 'rgba(90,90,90,0.65)';
    roundRect(ctx, 298, 218, 44, 16, 6);
    ctx.strokeStyle = 'rgba(60,60,60,0.8)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(304 + i * 10, 220);
      ctx.lineTo(302 + i * 10, 232);
      ctx.stroke();
    }
  } else if (artifacts.has('boca-dessincronizada')) {
    ctx.strokeStyle = '#7C2D2D';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(296, 230);
    ctx.quadraticCurveTo(320, 214, 344, 222);
    ctx.stroke();
  } else {
    ctx.strokeStyle = '#7C2D2D';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(300, 222);
    ctx.quadraticCurveTo(320, 236, 340, 222);
    ctx.stroke();
  }

  // --- Orelhas e brincos (diferentes no artefato) ---
  ctx.fillStyle = layout.skin;
  ellipse(ctx, 258, 190, 8, 14);
  ellipse(ctx, 382, 190, 8, 14);
  if (artifacts.has('brincos-diferentes')) {
    ctx.fillStyle = '#FFD700';
    ellipse(ctx, 258, 208, 6, 6);
    ctx.fillStyle = '#FF6B9D';
    ctx.fillRect(376, 202, 12, 12);
  } else {
    ctx.fillStyle = '#FFD700';
    ellipse(ctx, 258, 208, 5, 5);
    ellipse(ctx, 382, 208, 5, 5);
  }

  // --- Mão levantada (com dedo a mais no artefato) ---
  const fingers = layout.sixFingers ? 6 : 5;
  ctx.fillStyle = layout.skin;
  roundRect(ctx, 495, 250, 46, 60, 14);
  for (let i = 0; i < fingers; i++) {
    roundRect(ctx, 497 + i * 8, 222, 7, 34, 3);
  }

  // --- Revelação: marcadores numerados sobre os artefatos ---
  if (reveal) {
    layout.marks.forEach((mark, i) => {
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(mark.x, mark.y, 20, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#DC2626';
      ellipse(ctx, mark.x + 16, mark.y - 16, 11, 11);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(i + 1), mark.x + 16, mark.y - 15);
    });
  }
  return true;
}
