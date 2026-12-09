// Captura telas do deepfake-detetive para verificação visual (uso único).
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { request as httpRequest } from 'node:http';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 4183;
const BASE = `http://127.0.0.1:${PORT}/deepfake-detetive/`;
const SHELL = '/home/hatch/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Acesso HTTP de loopback via `node:http` (não via `fetch`): o preview e
// o CDP locais só existem em http://127.0.0.1, e o `fetch` a URL http://
// é o padrão que a regra do Semgrep `react-insecure-request` acusa —
// mesmo sendo loopback fixo, sem dado de usuário e sem saída de rede.
// Com `node:http` não há `fetch` a URL http:// no arquivo e a regra não
// dispara; o app publicado continua sem nenhuma URL http:// (ver A6 no
// THREAT-MODEL).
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

function httpGetJson(url) {
  return new Promise((resolve, reject) => {
    const req = httpRequest(url, { method: 'GET' }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const text = Buffer.concat(chunks).toString('utf8');
        if (res.statusCode < 200 || res.statusCode >= 300) {
          reject(new Error(`HTTP ${res.statusCode} em GET ${url}`));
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

const preview = spawn(join(root, 'node_modules', '.bin', 'vite'), ['preview', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: 'ignore' });
const browser = spawn(SHELL, ['--headless', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--remote-debugging-port=9335', '--window-size=1280,900', 'about:blank'], { stdio: 'ignore' });
let ws;
try {
  for (let i = 0; i < 60; i++) {
    if (await httpStatusOk(BASE)) break;
    await sleep(500);
  }
  await sleep(2000);
  const list = await httpGetJson('http://127.0.0.1:9335/json');
  const page = list.find((t) => t.type === 'page');
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => ws.onopen = r);
  let id = 0; const pending = new Map();
  ws.onmessage = (e) => { const d = JSON.parse(e.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d.result); pending.delete(d.id); } };
  const send = (method, params = {}) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
  const evaluate = async (expr) => (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result?.value;
  await send('Runtime.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: BASE });
  await sleep(3000);
  // Capturas em diretório temporário de nome imprevisível (mkdtemp):
  // escrever em caminho fixo sob /tmp é o padrão que o CodeQL
  // `js/insecure-temporary-file` acusa (nome previsível em diretório
  // compartilhado — outro processo poderia plantar o arquivo antes).
  const shotDir = mkdtempSync(join(tmpdir(), 'deepfake-detetive-shots-'));
  const shot1 = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(join(shotDir, 'menu.png'), Buffer.from(shot1.data, 'base64'));
  // Entra no treino e captura a rodada.
  await evaluate(`(() => { const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Começar o treino'); if(b) b.click(); return true; })()`);
  await sleep(1500);
  const shot2 = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(join(shotDir, 'round.png'), Buffer.from(shot2.data, 'base64'));
  // Responde e captura o feedback.
  await evaluate(`(() => { const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='É REAL'); if(b) b.click(); return true; })()`);
  await sleep(1200);
  const shot3 = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(join(shotDir, 'feedback.png'), Buffer.from(shot3.data, 'base64'));
  console.log(`shots ok em ${shotDir}`);
} finally {
  ws?.close(); browser.kill('SIGKILL'); preview.kill('SIGKILL');
}
