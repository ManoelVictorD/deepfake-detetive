/**
 * Interface do Deepfake Detetive — DOM puro, sem framework.
 *
 * Regra de segurança da interface: toda renderização usa `textContent` e
 * `createElement`. Não há `innerHTML` com dado em lugar nenhum — nem os
 * textos dos casos passam por HTML. O único conteúdo externo são links
 * para as fontes (abertos em nova aba, com rel="noopener").
 */
import {
  FACTS,
  FICTIONAL_NOTICE,
  PLAYABLE_CASES,
  REAL_CASES,
  REAL_CASE_QUIZ,
  SIGNAL_GUIDE,
  type PlayableCase,
  type Verdict,
} from '../data/cases';
import { buildSyllablePlan, playSample, type Playback } from '../engine/audio';
import { computeLayout, drawFrame } from '../engine/canvas';
import {
  answerRound,
  accuracy,
  createSession,
  nextRound,
  timeoutRound,
  useHint,
  type GameMode,
  type Session,
} from '../engine/game';
import { ROUND_SECONDS, performanceLabel } from '../engine/scoring';
import { loadRecords, recordGame, saveRecords, type Records } from '../engine/storage';

type Screen =
  | 'menu'
  | 'playing'
  | 'feedback'
  | 'results'
  | 'casos'
  | 'sinais';

interface FeedbackInfo {
  correct: boolean;
  points: number;
  timedOut: boolean;
  verdict: Verdict | null;
}

/**
 * Resolve a raiz #app a cada montagem: o elemento pode ter sido recriado
 * (ex.: testes que resetam o DOM), então nunca se guarda a referência
 * do carregamento do módulo.
 */
function root(): HTMLElement {
  const el = document.getElementById('app');
  if (!el) throw new Error('Elemento #app não encontrado');
  return el;
}

let records: Records = loadRecords(
  typeof localStorage !== 'undefined' ? localStorage : null,
);
let screen: Screen = 'menu';
let session: Session | null = null;
let feedback: FeedbackInfo | null = null;
let timerId: number | undefined;
let secondsLeft = ROUND_SECONDS;
let playback: Playback | null = null;
let quizIndex = 0;
let quizCorrect = 0;
let quizAnswered: boolean[] = REAL_CASE_QUIZ.map(() => false);

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function clearTimer(): void {
  if (timerId !== undefined) {
    window.clearInterval(timerId);
    timerId = undefined;
  }
}

function stopPlayback(): void {
  if (playback) {
    playback.stop();
    playback = null;
  }
}

function clearScreen(): void {
  clearTimer();
  stopPlayback();
  root().replaceChildren();
}

function header(title: string, subtitle?: string): HTMLElement {
  const wrap = el('header', 'page-header');
  const h1 = el('h1', 'page-title', title);
  wrap.appendChild(h1);
  if (subtitle) wrap.appendChild(el('p', 'page-subtitle', subtitle));
  return wrap;
}

function backButton(label: string, onClick: () => void): HTMLButtonElement {
  const btn = el('button', 'btn btn-ghost', label);
  btn.addEventListener('click', onClick);
  return btn;
}

function goMenu(): void {
  screen = 'menu';
  session = null;
  feedback = null;
  render();
}

function startGame(mode: GameMode): void {
  session = createSession(mode, Date.now() % 100000);
  feedback = null;
  secondsLeft = ROUND_SECONDS;
  screen = 'playing';
  render();
}

function showFeedback(info: FeedbackInfo): void {
  feedback = info;
  screen = 'feedback';
  render();
}

function showResults(): void {
  if (!session) return;
  records = recordGame(records, session.mode, session.score, session.correct, session.rounds.length);
  saveRecords(typeof localStorage !== 'undefined' ? localStorage : null, records);
  screen = 'results';
  render();
}

function startTimer(onTimeout: () => void): void {
  clearTimer();
  timerId = window.setInterval(() => {
    secondsLeft -= 1;
    const timerEl = document.getElementById('round-timer');
    if (timerEl) timerEl.textContent = `${secondsLeft}s`;
    if (secondsLeft <= 0) {
      clearTimer();
      onTimeout();
    }
  }, 1000);
}

function kindLabel(kind: PlayableCase['kind']): string {
  if (kind === 'audio') return 'Áudio';
  if (kind === 'video') return 'Vídeo';
  return 'Mensagem';
}

function difficultyLabel(d: number): string {
  if (d === 1) return 'Fácil';
  if (d === 2) return 'Médio';
  return 'Difícil';
}

// ---------------- MENU ----------------

function renderMenu(): void {
  const wrap = el('div', 'screen screen-menu');
  wrap.appendChild(
    header(
      'Deepfake Detetive',
      'É real ou deepfake? Treine ouvido e olho contra voz clonada e vídeo falso — com casos brasileiros.',
    ),
  );

  const alert = el('section', 'alert-card');
  alert.appendChild(el('h2', 'alert-title', 'A dor é real — e tem preço'));
  alert.appendChild(
    el(
      'p',
      'alert-text',
      'Em 2026, a voz clonada roubou mais de R$ 56 mil em Picos/PI, R$ 28 mil em Campo Grande/MS e R$ 16 mil em Feira de Santana/BA. Ninguém treina contra deepfake em português — até agora.',
    ),
  );
  const srcLink = el('a', 'alert-link', 'Ver os casos reais com fontes');
  srcLink.href = '#casos';
  srcLink.addEventListener('click', (e) => {
    e.preventDefault();
    screen = 'casos';
    render();
  });
  alert.appendChild(srcLink);
  wrap.appendChild(alert);

  const modes = el('section', 'mode-grid');
  const modeCards: { title: string; desc: string; action: () => void; cta: string }[] = [
    {
      title: 'Treino rápido',
      desc: '10 rodadas sem relógio. Aprenda os sinais com calma, com explicação em cada rodada.',
      cta: 'Começar o treino',
      action: () => startGame('treino'),
    },
    {
      title: 'Desafio Detetive',
      desc: '15 rodadas, 30 segundos cada. Pontos por acerto, bônus de tempo e de sequência. Vale recorde.',
      cta: 'Aceitar o desafio',
      action: () => startGame('desafio'),
    },
    {
      title: 'Casos reais',
      desc: 'Os golpes de 2026 contados como texto, com fontes — e um quiz para fixar o que aconteceu.',
      cta: 'Ler os casos',
      action: () => {
        screen = 'casos';
        render();
      },
    },
    {
      title: 'Guia de sinais',
      desc: 'O que ouvir no áudio, o que olhar no vídeo e o que ler na mensagem — e a regra de ouro.',
      cta: 'Estudar os sinais',
      action: () => {
        screen = 'sinais';
        render();
      },
    },
  ];
  for (const m of modeCards) {
    const card = el('article', 'mode-card');
    card.appendChild(el('h3', 'mode-title', m.title));
    card.appendChild(el('p', 'mode-desc', m.desc));
    const btn = el('button', 'btn btn-primary', m.cta);
    btn.addEventListener('click', m.action);
    card.appendChild(btn);
    modes.appendChild(card);
  }
  wrap.appendChild(modes);

  const rec = el('section', 'records-card');
  rec.appendChild(el('h2', 'section-title', 'Seus recordes (só neste navegador)'));
  const list = el('ul', 'records-list');
  const treino = records.treino;
  const desafio = records.desafio;
  const items = [
    `Treino — melhor: ${treino.best} pts · ${treino.games} partida(s) · ${treino.totalCorrect}/${treino.totalRounds} acertos`,
    `Desafio — melhor: ${desafio.best} pts · ${desafio.games} partida(s) · ${desafio.totalCorrect}/${desafio.totalRounds} acertos`,
  ];
  for (const item of items) list.appendChild(el('li', 'records-item', item));
  rec.appendChild(list);
  wrap.appendChild(rec);

  const facts = el('section', 'facts-card');
  facts.appendChild(el('h2', 'section-title', 'Por que treinar?'));
  const factList = el('ul', 'facts-list');
  for (const f of FACTS) {
    const li = el('li', 'fact-item', `${f.text} `);
    li.appendChild(el('small', 'fact-source', `Fonte: ${f.source}`));
    factList.appendChild(li);
  }
  facts.appendChild(factList);
  wrap.appendChild(facts);

  const foot = el('footer', 'page-footer');
  foot.appendChild(
    el(
      'p',
      'footer-text',
      '100% local: nada sai do seu navegador, não há conta nem rastreamento. Áudios e vídeos do jogo são sintéticos e fictícios — nenhuma pessoa real foi clonada.',
    ),
  );
  wrap.appendChild(foot);
  root().appendChild(wrap);
}

// ---------------- RODADA ----------------

function drawWaveform(canvas: HTMLCanvasElement, c: PlayableCase): void {
  const ctx = canvas.getContext('2d');
  if (!ctx || !c.audioProfile) return;
  const plan = buildSyllablePlan(c.audioProfile, c.seed);
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  const barW = w / plan.syllables.length;
  plan.syllables.forEach((s, i) => {
    const height = Math.max(6, (s.freq / 400) * h * 0.9);
    ctx.fillStyle = s.repeated ? '#DC2626' : '#4C1D95';
    const x = i * barW + 2;
    ctx.fillRect(x, (h - height) / 2, barW - 4, height);
    if (s.breathAfter) {
      ctx.fillStyle = '#F0ABFC';
      ctx.fillRect(x, h - 8, barW - 4, 4);
    }
  });
}

function renderRound(): void {
  if (!session) return goMenu();
  const current = session.rounds[session.index];
  if (!current) return goMenu();
  const c = current;

  const wrap = el('div', 'screen screen-round');
  const top = el('div', 'round-top');
  top.appendChild(
    el('span', 'round-progress', `Rodada ${session.index + 1} de ${session.rounds.length}`),
  );
  top.appendChild(el('span', 'round-score', `Pontos: ${session.score}`));
  if (session.mode === 'desafio') {
    const timer = el('span', 'round-timer', `${secondsLeft}s`);
    timer.id = 'round-timer';
    top.appendChild(timer);
  }
  wrap.appendChild(top);

  const progress = el('div', 'progress-bar');
  const fill = el('div', 'progress-fill');
  fill.style.width = `${Math.round((session.index / session.rounds.length) * 100)}%`;
  progress.appendChild(fill);
  wrap.appendChild(progress);

  wrap.appendChild(header(c.title, `${kindLabel(c.kind)} · ${difficultyLabel(c.difficulty)}`));
  wrap.appendChild(el('p', 'case-context', c.context));
  wrap.appendChild(el('p', 'fiction-notice', FICTIONAL_NOTICE));

  const media = el('section', 'media-area');
  if (c.kind === 'audio' && c.audioProfile) {
    const wave = document.createElement('canvas');
    wave.className = 'waveform';
    wave.width = 560;
    wave.height = 90;
    wave.setAttribute('aria-label', 'Forma de onda da amostra de áudio');
    drawWaveform(wave, c);
    media.appendChild(wave);
    const playBtn = el('button', 'btn btn-primary', 'Ouvir o áudio');
    playBtn.addEventListener('click', () => {
      stopPlayback();
      if (!c.audioProfile) return;
      // O navegador só permite iniciar o áudio a partir de um toque real
      // (política de autoplay): criar o AudioContext sem ativação do
      // usuário gera um aviso no console — e o console tem que ficar
      // totalmente silencioso (regra 24). Sem ativação, não se cria o
      // contexto; pede-se outro toque.
      const activation = (
        navigator as Navigator & {
          userActivation?: { isActive: boolean; hasBeenActive: boolean };
        }
      ).userActivation;
      if (activation && !activation.isActive && !activation.hasBeenActive) {
        playBtn.textContent = 'Toque novamente para ouvir o áudio';
        return;
      }
      playback = playSample(c.audioProfile, c.seed);
      if (!playback) {
        playBtn.textContent = 'Seu navegador não suporta áudio — use a forma de onda acima';
        playBtn.disabled = true;
      }
    });
    media.appendChild(playBtn);
    media.appendChild(
      el(
        'p',
        'media-note',
        'Amostra sintética gerada no navegador — simulação didática. Não é gravação de pessoa real.',
      ),
    );
  } else if (c.kind === 'video') {
    const canvas = document.createElement('canvas');
    canvas.className = 'video-frame';
    canvas.width = 640;
    canvas.height = 360;
    canvas.setAttribute('aria-label', 'Quadro de vídeo ilustrado — desenho gerado por código');
    const layout = computeLayout(c.seed, c.answer === 'fake' ? (c.artifacts ?? []) : []);
    drawFrame(canvas.getContext('2d'), layout, false);
    media.appendChild(canvas);
    media.appendChild(
      el(
        'p',
        'media-note',
        'Ilustração gerada por código — não é foto nem vídeo de pessoa real.',
      ),
    );
  } else {
    const bubble = el('div', 'chat-bubble');
    bubble.appendChild(el('p', 'chat-text', c.context));
    media.appendChild(bubble);
    media.appendChild(
      el('p', 'media-note', 'Mensagem fictícia — situação inventada para treino.'),
    );
  }
  wrap.appendChild(media);
  wrap.appendChild(el('p', 'round-prompt', c.prompt));

  const hintArea = el('div', 'hint-area');
  const hintBtn = el('button', 'btn btn-ghost', 'Ver dica (−25 pts no Desafio)');
  hintBtn.addEventListener('click', () => {
    if (!session) return;
    session = useHint(session);
    const first = c.signals[0];
    hintArea.replaceChildren();
    if (first) {
      hintArea.appendChild(el('p', 'hint-text', `Dica: ${first.title} — ${first.text}`));
    }
    hintBtn.disabled = true;
  });
  hintArea.appendChild(hintBtn);
  wrap.appendChild(hintArea);

  const actions = el('div', 'verdict-actions');
  const realBtn = el('button', 'btn btn-real', 'É REAL');
  const fakeBtn = el('button', 'btn btn-fake', 'É DEEPFAKE');
  const choose = (verdict: Verdict) => {
    if (!session) return;
    clearTimer();
    stopPlayback();
    const result = answerRound(session, verdict, secondsLeft);
    session = result.session;
    showFeedback({ correct: result.correct, points: result.points, timedOut: false, verdict });
  };
  realBtn.addEventListener('click', () => choose('real'));
  fakeBtn.addEventListener('click', () => choose('fake'));
  actions.appendChild(realBtn);
  actions.appendChild(fakeBtn);
  wrap.appendChild(actions);

  const quit = backButton('Sair para o menu', goMenu);
  wrap.appendChild(quit);
  root().appendChild(wrap);

  if (session.mode === 'desafio') {
    secondsLeft = ROUND_SECONDS;
    startTimer(() => {
      if (!session) return;
      stopPlayback();
      session = timeoutRound(session);
      showFeedback({ correct: false, points: 0, timedOut: true, verdict: null });
    });
  }
}

// ---------------- FEEDBACK ----------------

function renderFeedback(): void {
  if (!session || !feedback) return goMenu();
  const current = session.rounds[session.index];
  if (!current) return goMenu();
  const c = current;
  const fb = feedback;

  const wrap = el('div', 'screen screen-feedback');
  const banner = el(
    'div',
    fb.correct ? 'feedback-banner feedback-correct' : 'feedback-banner feedback-wrong',
    fb.timedOut
      ? 'Tempo esgotado — a rodada vale 0 pontos.'
      : fb.correct
        ? `Acertou! +${fb.points} pontos`
        : 'Errou — mas aprendeu o sinal.',
  );
  wrap.appendChild(banner);
  wrap.appendChild(el('h2', 'feedback-title', c.title));
  wrap.appendChild(
    el(
      'p',
      'feedback-verdict',
      `Resposta certa: ${c.answer === 'real' ? 'É REAL' : 'É DEEPFAKE'}.`,
    ),
  );
  wrap.appendChild(el('p', 'feedback-explanation', c.explanation));

  if (c.kind === 'video' && c.answer === 'fake') {
    const canvas = document.createElement('canvas');
    canvas.className = 'video-frame';
    canvas.width = 640;
    canvas.height = 360;
    const layout = computeLayout(c.seed, c.artifacts ?? []);
    drawFrame(canvas.getContext('2d'), layout, true);
    wrap.appendChild(canvas);
    wrap.appendChild(
      el('p', 'media-note', 'Os círculos numerados marcam os artefatos — confira a lista abaixo.'),
    );
  }

  const sigList = el('ol', 'signals-list');
  c.signals.forEach((s) => {
    const li = el('li', 'signal-item', `${s.title} — ${s.text}`);
    sigList.appendChild(li);
  });
  wrap.appendChild(el('h3', 'section-title', 'Os sinais desta rodada'));
  wrap.appendChild(sigList);

  const nextBtn = el(
    'button',
    'btn btn-primary',
    session.index + 1 >= session.rounds.length ? 'Ver resultado' : 'Próxima rodada',
  );
  nextBtn.addEventListener('click', () => {
    if (!session) return;
    const advanced = nextRound(session);
    session = advanced;
    if (advanced.finished) {
      showResults();
    } else {
      secondsLeft = ROUND_SECONDS;
      screen = 'playing';
      render();
    }
  });
  wrap.appendChild(nextBtn);
  root().appendChild(wrap);
}

// ---------------- RESULTADOS ----------------

function renderResults(): void {
  if (!session) return goMenu();
  const s = session;
  const total = s.rounds.length;
  const acc = accuracy(s);

  const wrap = el('div', 'screen screen-results');
  wrap.appendChild(header('Resultado da investigação', performanceLabel(acc)));
  const stats = el('div', 'results-stats');
  stats.appendChild(el('p', 'result-line', `Pontos: ${s.score}`));
  stats.appendChild(el('p', 'result-line', `Acertos: ${s.correct} de ${total}`));
  stats.appendChild(
    el('p', 'result-line', `Precisão: ${Math.round(acc * 100)}%`),
  );
  stats.appendChild(
    el(
      'p',
      'result-line',
      `Recorde do modo (${s.mode === 'treino' ? 'Treino' : 'Desafio'}): ${records[s.mode].best} pts`,
    ),
  );
  wrap.appendChild(stats);

  wrap.appendChild(el('h3', 'section-title', 'Rodada por rodada'));
  const list = el('ol', 'results-list');
  s.rounds.forEach((r, i) => {
    const given = s.answers[i];
    const ok = given !== null && given === r.answer;
    const item = el(
      'li',
      'result-item',
      `${r.title} — você disse ${given === null ? 'nada (tempo esgotado)' : given === 'real' ? 'REAL' : 'DEEPFAKE'} · certo: ${r.answer === 'real' ? 'REAL' : 'DEEPFAKE'} · ${ok ? 'acertou' : 'errou'} · ${s.pointsPerRound[i]} pts`,
    );
    list.appendChild(item);
  });
  wrap.appendChild(list);

  const actions = el('div', 'results-actions');
  const again = el('button', 'btn btn-primary', 'Jogar de novo');
  again.addEventListener('click', () => startGame(s.mode));
  const menu = el('button', 'btn btn-ghost', 'Voltar ao menu');
  menu.addEventListener('click', goMenu);
  actions.appendChild(again);
  actions.appendChild(menu);
  wrap.appendChild(actions);
  root().appendChild(wrap);
}

// ---------------- CASOS REAIS ----------------

function renderCasos(): void {
  const wrap = el('div', 'screen screen-casos');
  wrap.appendChild(
    header(
      'Casos reais — 2026',
      'Estes casos aconteceram de verdade. São citados como texto, com fonte — nenhum deles vira áudio ou vídeo jogável.',
    ),
  );

  for (const rc of REAL_CASES) {
    const card = el('article', 'real-case');
    card.appendChild(el('h3', 'real-case-title', `${rc.city} — ${rc.amount}`));
    card.appendChild(el('p', 'real-case-date', rc.date));
    card.appendChild(el('p', 'real-case-summary', rc.summary));
    const link = el('a', 'real-case-link', rc.source);
    link.href = rc.url;
    link.target = '_blank';
    link.rel = 'noopener';
    card.appendChild(link);
    wrap.appendChild(card);
  }

  wrap.appendChild(el('h2', 'section-title', 'Quiz — o que você lembra?'));
  const quiz = REAL_CASE_QUIZ[quizIndex];
  if (quiz) {
    const qCard = el('div', 'quiz-card');
    qCard.appendChild(el('p', 'quiz-progress', `Pergunta ${quizIndex + 1} de ${REAL_CASE_QUIZ.length}`));
    qCard.appendChild(el('p', 'quiz-question', quiz.question));
    quiz.options.forEach((opt, i) => {
      const btn = el('button', 'btn btn-quiz', opt);
      btn.disabled = quizAnswered[quizIndex] === true;
      btn.addEventListener('click', () => {
        quizAnswered[quizIndex] = true;
        const right = i === quiz.correctIndex;
        if (right) quizCorrect += 1;
        const fb = el('p', right ? 'quiz-feedback quiz-right' : 'quiz-feedback quiz-wrong', quiz.explanation);
        qCard.appendChild(fb);
        const next = el('button', 'btn btn-primary', quizIndex + 1 >= REAL_CASE_QUIZ.length ? 'Ver placar do quiz' : 'Próxima pergunta');
        next.addEventListener('click', () => {
          quizIndex += 1;
          render();
        });
        qCard.appendChild(next);
        for (const b of qCard.querySelectorAll('button')) {
          (b as HTMLButtonElement).disabled = b !== next;
        }
      });
      qCard.appendChild(btn);
    });
    wrap.appendChild(qCard);
  } else {
    const done = el('div', 'quiz-done');
    done.appendChild(
      el('p', 'quiz-score', `Você acertou ${quizCorrect} de ${REAL_CASE_QUIZ.length} perguntas.`),
    );
    const restart = el('button', 'btn btn-primary', 'Refazer o quiz');
    restart.addEventListener('click', () => {
      quizIndex = 0;
      quizCorrect = 0;
      quizAnswered = REAL_CASE_QUIZ.map(() => false);
      render();
    });
    done.appendChild(restart);
    wrap.appendChild(done);
  }

  wrap.appendChild(backButton('Voltar ao menu', goMenu));
  root().appendChild(wrap);
}

// ---------------- SINAIS ----------------

function renderSinais(): void {
  const wrap = el('div', 'screen screen-sinais');
  wrap.appendChild(
    header(
      'Guia de sinais',
      'O que ouvir, o que olhar e o que ler — antes de transferir, clicar ou acreditar.',
    ),
  );
  for (const group of SIGNAL_GUIDE) {
    const section = el('section', 'signal-group');
    section.appendChild(el('h2', 'section-title', group.title));
    section.appendChild(el('p', 'signal-intro', group.intro));
    const list = el('ul', 'signal-list');
    for (const item of group.items) list.appendChild(el('li', 'signal-list-item', item));
    section.appendChild(list);
    wrap.appendChild(section);
  }
  wrap.appendChild(backButton('Voltar ao menu', goMenu));
  root().appendChild(wrap);
}

// ---------------- ROTEADOR ----------------

function render(): void {
  clearScreen();
  if (screen === 'menu') renderMenu();
  else if (screen === 'playing') renderRound();
  else if (screen === 'feedback') renderFeedback();
  else if (screen === 'results') renderResults();
  else if (screen === 'casos') renderCasos();
  else if (screen === 'sinais') renderSinais();
}

/** Ponto de entrada chamado por main.ts. Monta (ou remonta) no menu. */
export function mountApp(): void {
  // Remontagem sempre recomeça no menu (estado de partida limpo).
  screen = 'menu';
  session = null;
  feedback = null;
  quizIndex = 0;
  quizCorrect = 0;
  quizAnswered = REAL_CASE_QUIZ.map(() => false);
  // Total de casos disponíveis (sanidade: o catálogo não pode estar vazio).
  if (PLAYABLE_CASES.length === 0) {
    root().appendChild(
      el('p', 'error-text', 'Catálogo de casos vazio — o jogo não pode começar.'),
    );
    return;
  }
  render();
}
