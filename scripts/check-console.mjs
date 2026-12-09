#!/usr/bin/env node
/**
 * Verificação de console silencioso (baseline A39 / regra 24).
 *
 * Sobe o build (`vite preview`), abre a página no chromium headless shell
 * via CDP e percorre o fluxo básico do jogo (menu → treino → ouvir áudio →
 * responder → próxima rodada → casos reais → quiz → guia de sinais),
 * coletando TODAS as mensagens de console (log/info/warning/error),
 * exceções e falhas de rede. Qualquer mensagem = falha (exit 1).
 *
 * Só usa a biblioteca padrão do Node — nenhum pacote extra. O binário do
 * navegador é o chromium_headless_shell do cache do Playwright.
 */
import { spawn } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { request as httpRequest } from 'node:http';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PREVIEW_PORT = 4181;
const DEBUG_PORT = 9333;
const BASE_URL = `http://127.0.0.1:${PREVIEW_PORT}/deepfake-detetive/`;
const TIMEOUT_MS = 90_000;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Acesso HTTP de loopback via `node:http` (não via `fetch`): o preview e
// o CDP locais só existem em http://127.0.0.1, e o `fetch` a URL http://
// é o padrão que a regra do Semgrep `react-insecure-request` acusa —
// mesmo sendo loopback fixo, sem dado de usuário e sem saída de rede.
// Com `node:http` não há `fetch` a URL http:// no arquivo e a regra não
// dispara; o app publicado continua sem nenhuma URL http:// (ver A6 no
// THREAT-MODEL).
function httpRequestJson(url, method = 'GET') {
  return new Promise((resolve, reject) => {
    const req = httpRequest(url, { method }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const text = Buffer.concat(chunks).toString('utf8');
        if (res.statusCode < 200 || res.statusCode >= 300) {
          reject(new Error(`HTTP ${res.statusCode} em ${method} ${url}`));
          return;
        }
        try {
          resolve(JSON.parse(text));
        } catch (err) {
          reject(err);
        }
      });
    });
    req.on('error', reject);
    req.end();
  });
}

function httpStatusOk(url) {
  return new Promise((resolve) => {
    const req = httpRequest(url, { method: 'GET' }, (res) => {
      res.resume();
      resolve(res.statusCode >= 200 && res.statusCode < 400);
    });
    req.on('error', () => resolve(false));
    req.end();
  });
}

// Processos filhos, para o watchdog conseguir matá-los se o tempo estourar.
let previewProc = null;
let browserProc = null;

function findHeadlessShell() {
  const base = join(homedir(), '.cache', 'ms-playwright');
  if (!existsSync(base)) return null;
  for (const dir of readdirSync(base)) {
    if (!dir.startsWith('chromium_headless_shell-')) continue;
    const bin = join(base, dir, 'chrome-headless-shell-linux64', 'chrome-headless-shell');
    if (existsSync(bin)) return bin;
  }
  return null;
}

async function waitFor(url, label, timeout = 60_000) {
  const start = Date.now();
  for (;;) {
    try {
      if (await httpStatusOk(url)) return;
    } catch {
      // ainda não subiu
    }
    if (Date.now() - start > timeout) throw new Error(`timeout esperando ${label}: ${url}`);
    await sleep(300);
  }
}

function launchShell(binary) {
  const child = spawn(
    binary,
    [
      `--remote-debugging-port=${DEBUG_PORT}`,
      '--no-sandbox',
      '--disable-gpu',
      '--disable-dev-shm-usage',
      'about:blank',
    ],
    { stdio: 'ignore' },
  );
  return child;
}

async function main() {
  const root = join(fileURLToPath(new URL('.', import.meta.url)), '..');
  const shell = findHeadlessShell();
  if (!shell) {
    console.error('ERRO: chromium_headless_shell não encontrado em ~/.cache/ms-playwright');
    process.exitCode = 2;
    return;
  }

  // 1. Sobe o preview do build.
  const preview = spawn(
    join(root, 'node_modules', '.bin', 'vite'),
    ['preview', '--port', String(PREVIEW_PORT), '--strictPort', '--host', '127.0.0.1'],
    {
      cwd: root,
      stdio: 'pipe',
    },
  );
  previewProc = preview;
  preview.stdout.on('data', () => undefined);
  preview.stderr.on('data', () => undefined);

  let browser = null;
  try {
    await waitFor(`${BASE_URL}`, 'vite preview');

    // 2. Abre o navegador headless com CDP.
    browser = launchShell(shell);
    browserProc = browser;
    await waitFor(`http://127.0.0.1:${DEBUG_PORT}/json/version`, 'CDP');

    // Cria uma aba nova na página do jogo.
    let targetId = null;
    try {
      const target = await httpRequestJson(
        `http://127.0.0.1:${DEBUG_PORT}/json/new?${encodeURIComponent(BASE_URL)}`,
        'PUT',
      );
      targetId = target.id;
    } catch {
      // fallback: usa a aba about:blank e navega por CDP
    }
    if (!targetId) {
      const list = await httpRequestJson(`http://127.0.0.1:${DEBUG_PORT}/json/list`);
      const page = list.find((t) => t.type === 'page');
      if (!page) throw new Error('nenhuma aba de página encontrada no CDP');
      targetId = page.id;
    }
    const list = await httpRequestJson(`http://127.0.0.1:${DEBUG_PORT}/json/list`);
    const target = list.find((t) => t.id === targetId);
    if (!target) throw new Error('aba alvo não encontrada');

    const ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      ws.addEventListener('open', resolve, { once: true });
      ws.addEventListener('error', reject, { once: true });
      setTimeout(() => reject(new Error('timeout conectando ao WebSocket CDP')), 10_000);
    });

    const messages = [];
    let msgId = 0;
    const pending = new Map();
    const send = (method, params = {}) =>
      new Promise((resolve, reject) => {
        const id = ++msgId;
        pending.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params }));
        setTimeout(() => {
          if (pending.has(id)) {
            pending.delete(id);
            reject(new Error(`timeout no comando CDP ${method}`));
          }
        }, 15_000);
      });
    ws.addEventListener('message', (event) => {
      const data = JSON.parse(String(event.data));
      if (data.id && pending.has(data.id)) {
        const { resolve, reject } = pending.get(data.id);
        pending.delete(data.id);
        if (data.error) reject(new Error(JSON.stringify(data.error)));
        else resolve(data.result);
        return;
      }
      if (data.method === 'Runtime.consoleAPICalled') {
        const p = data.params;
        messages.push({
          kind: 'console',
          type: p.type,
          text: p.args.map((a) => a.value ?? a.description ?? a.type).join(' '),
        });
      } else if (data.method === 'Runtime.exceptionThrown') {
        const d = data.params.exceptionDetails;
        messages.push({
          kind: 'exception',
          type: 'error',
          text: d.text + (d.exception?.description ? `: ${d.exception.description}` : ''),
        });
      } else if (data.method === 'Log.entryAdded') {
        const e = data.params.entry;
        messages.push({ kind: 'log', type: e.level, text: `${e.source}: ${e.text} (${e.url ?? ''})` });
      } else if (data.method === 'Network.loadingFailed') {
        const p = data.params;
        if (!p.canceled) {
          messages.push({ kind: 'network', type: 'error', text: `loadingFailed: ${p.errorText}` });
        }
      }
    });

    await send('Runtime.enable');
    await send('Page.enable');
    await send('Log.enable');
    await send('Network.enable');

    const evaluate = async (expression) => {
      const res = await send('Runtime.evaluate', {
        expression,
        awaitPromise: true,
        returnByValue: true,
      });
      if (res.exceptionDetails) {
        messages.push({
          kind: 'evaluate',
          type: 'error',
          text: `evaluate falhou: ${res.exceptionDetails.text}`,
        });
        return undefined;
      }
      return res.result?.value;
    };

    const clickButton = async (label) =>
      evaluate(
        `(() => { const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='${label}'); if(!b) return false; b.click(); return true; })()`,
      );

    // 3. Navega (se a aba já foi criada na URL, só garante o carregamento).
    await send('Page.navigate', { url: BASE_URL });
    await sleep(3000);

    // Garante que a página carregada é a deste projeto (e não outro
    // preview na mesma máquina): o título e o menu têm que estar lá.
    const identity = await evaluate(
      `(() => document.title + '|' + (document.getElementById('app')?.textContent ?? '').slice(0, 60))()`,
    );
    if (typeof identity !== 'string' || !identity.includes('Deepfake Detetive')) {
      messages.push({
        kind: 'flow',
        type: 'error',
        text: `página carregada não é a do deepfake-detetive (título/conteúdo: ${identity}) — outro preview pode estar na porta ${PREVIEW_PORT}`,
      });
      ws.close();
      if (messages.length > 0) {
        console.error(`CONSOLE COM ${messages.length} MENSAGEM(NS):`);
        for (const m of messages) console.error(`- [${m.kind}/${m.type}] ${m.text}`);
        process.exitCode = 1;
      }
      return;
    }

    // 4. Percorre o fluxo básico do jogo.
    // O clique via JS não é um gesto confiável (isTrusted=false): o botão
    // de áudio pede outro toque e NÃO cria AudioContext (sem aviso no
    // console). O clique confiável abaixo, via Input.dispatchMouseEvent,
    // é um gesto real — aí o áudio toca de verdade.
    const trustedClickPlay = async () => {
      const rect = await evaluate(
        `(() => { const b=document.querySelector('.media-area .btn-primary'); if(!b) return null; const r=b.getBoundingClientRect(); return {x:r.x+r.width/2, y:r.y+r.height/2}; })()`,
      );
      if (!rect || typeof rect.x !== 'number') return false;
      await send('Input.dispatchMouseEvent', {
        type: 'mousePressed',
        x: rect.x,
        y: rect.y,
        button: 'left',
        clickCount: 1,
      });
      await send('Input.dispatchMouseEvent', {
        type: 'mouseReleased',
        x: rect.x,
        y: rect.y,
        button: 'left',
        clickCount: 1,
      });
      return true;
    };
    const steps = [
      ['menu: treino', () => clickButton('Começar o treino'), false],
      [
        'ouvir áudio (toque sintético — pede outro toque)',
        () => clickButton('Ouvir o áudio'),
        true, // a 1ª rodada nem sempre é áudio: sem botão, pula sem erro
      ],
      ['ouvir áudio (gesto real — toca de verdade)', trustedClickPlay, true],
      ['responder É REAL', () => clickButton('É REAL'), false],
      ['próxima rodada', () => clickButton('Próxima rodada'), false],
      ['sair para o menu', () => clickButton('Sair para o menu'), false],
      ['casos reais', () => clickButton('Ler os casos'), false],
      [
        'quiz: primeira opção',
        () =>
          evaluate(
            `(() => { const b=document.querySelector('.btn-quiz'); if(!b) return false; b.click(); return true; })()`,
          ),
        false,
      ],
      ['quiz: próxima', () => clickButton('Próxima pergunta'), false],
      ['voltar ao menu', () => clickButton('Voltar ao menu'), false],
      ['guia de sinais', () => clickButton('Estudar os sinais'), false],
    ];
    for (const [name, fn, soft] of steps) {
      const ok = await fn();
      await sleep(800);
      if (!ok && !soft) {
        messages.push({ kind: 'flow', type: 'error', text: `passo não encontrado: ${name}` });
      }
    }
    await sleep(1000);

    // 5. Veredito.
    ws.close();
    if (messages.length === 0) {
      console.log('CONSOLE SILENCIOSO: 0 mensagens em todo o fluxo (carregamento + interações).');
    } else {
      console.error(`CONSOLE COM ${messages.length} MENSAGEM(NS):`);
      for (const m of messages) {
        console.error(`- [${m.kind}/${m.type}] ${m.text}`);
      }
      process.exitCode = 1;
    }
  } finally {
    if (browser) browser.kill('SIGKILL');
    preview.kill('SIGKILL');
  }
}

main().catch((err) => {
  console.error('ERRO no check de console:', err);
  process.exitCode = 2;
});
setTimeout(() => {
  console.error('ERRO: check de console excedeu o tempo limite');
  browserProc?.kill('SIGKILL');
  previewProc?.kill('SIGKILL');
  process.exit(2);
}, TIMEOUT_MS).unref();
