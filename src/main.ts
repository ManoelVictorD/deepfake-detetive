/**
 * Ponto de entrada do Deepfake Detetive.
 *
 * Frame-buster (baseline A7/A39): o GitHub Pages não permite header
 * customizado, então a proteção contra framing é este script — se a página
 * estiver dentro de um iframe, ela se liberta. A diretiva `frame-ancestors`
 * NÃO vai para a meta CSP (só vale por header; na meta, é ignorada e gera
 * mensagem no console).
 */
try {
  const top = window.top;
  if (top && top !== window.self) {
    top.location.href = window.location.href;
  }
} catch {
  // Acesso a window.top bloqueado (origem diferente): não há o que fazer
  // daqui — a CSP `default-src 'self'` já impede o carregamento cruzado.
}

import './style.css';
import { mountApp } from './ui/app';

mountApp();

// Estado carregando (A95): inicialização concluída — remove o skeleton
// inicial do HTML (sem ele, a tela nunca fica presa em "Carregando…").
document.querySelector('[data-estado="carregando"]')?.remove();
