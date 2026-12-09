// Captura telas do deepfake-detetive para verificação visual (uso único).
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 4183;
const BASE = `http://127.0.0.1:${PORT}/deepfake-detetive/`;
const SHELL = '/home/hatch/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const preview = spawn(join(root, 'node_modules', '.bin', 'vite'), ['preview', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: 'ignore' });
const browser = spawn(SHELL, ['--headless', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--remote-debugging-port=9335', '--window-size=1280,900', 'about:blank'], { stdio: 'ignore' });
let ws;
try {
  for (let i = 0; i < 60; i++) {
    // Loopback-only (127.0.0.1): o preview local só existe em http:// —
    // não há dado de usuário nem saída de rede. Falso positivo confirmado
    // da regra react-insecure-request; o app publicado não tem nenhuma
    // URL http:// (ver A6 no THREAT-MODEL).
    try { const r = await fetch(BASE); if (r.ok) break; } catch { /* preview ainda subindo */ } // nosemgrep: typescript.react.security.react-insecure-request.react-insecure-request
    await sleep(500);
  }
  await sleep(2000);
  const list = await (await fetch('http://127.0.0.1:9335/json')).json(); // nosemgrep: typescript.react.security.react-insecure-request.react-insecure-request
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
  const shot1 = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync('/tmp/deepfake-menu.png', Buffer.from(shot1.data, 'base64'));
  // Entra no treino e captura a rodada.
  await evaluate(`(() => { const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Começar o treino'); if(b) b.click(); return true; })()`);
  await sleep(1500);
  const shot2 = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync('/tmp/deepfake-round.png', Buffer.from(shot2.data, 'base64'));
  // Responde e captura o feedback.
  await evaluate(`(() => { const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='É REAL'); if(b) b.click(); return true; })()`);
  await sleep(1200);
  const shot3 = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync('/tmp/deepfake-feedback.png', Buffer.from(shot3.data, 'base64'));
  console.log('shots ok');
} finally {
  ws?.close(); browser.kill('SIGKILL'); preview.kill('SIGKILL');
}
