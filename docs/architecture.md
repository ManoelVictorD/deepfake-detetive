# Arquitetura — Deepfake Detetive

> Jogo educativo estático: "é real ou deepfake?" em pt-BR, com casos
> brasileiros. TypeScript + Vite + Vitest, publicado no GitHub Pages.

## 1. Requisitos e restrições (método em 4 passos)

1. **Requisitos:** jogo jogável no navegador, sem conta e sem servidor;
   3 tipos de rodada (áudio, vídeo, texto); explicação pedagógica por
   rodada; 2 modos (treino e desafio com recorde local); casos reais
   citados como texto, com fonte; zero dependência externa em runtime.
2. **Restrições:** GitHub Pages (sem header customizado — CSP só via meta);
   custo zero; Node ≥ 24.22.3; console do navegador totalmente silencioso;
   nenhuma voz/vídeo de pessoa real pode ser fabricada ou clonada.
3. **APIs e modelo de dados:** não há API. O "modelo" é o catálogo de casos
   em `src/data/cases.ts` (18 casos jogáveis fictícios + 4 casos reais
   citados + quiz + guia de sinais) e os recordes em `localStorage`.
4. **Componentes:** ver a seção 2.

## 2. Componentes

```
index.html            Shell estático + CSP via <meta> (sem frame-ancestors)
src/main.ts           Frame-buster + bootstrap (monta a UI)
src/style.css         Design system (tokens: violeta #4C1D95, lilás #F0ABFC,
                      fundo #F7F3FD, texto #1E0A3C)
src/data/cases.ts     Catálogo: casos jogáveis, casos reais, quiz, guia, fatos
src/engine/
  scoring.ts          Pontuação pura (base, tempo, sequência, dica, teto)
  storage.ts          Recordes locais com validação defensiva
  audio.ts            Síntese de voz por Web Audio API (plano de sílabas
                      determinístico + execução no navegador)
  canvas.ts           Desenho do quadro de vídeo (layout determinístico +
                      desenho; artefatos só na variante falsa)
  game.ts             Máquina de estados pura (baralho, resposta, avanço)
src/ui/app.ts         Telas em DOM puro (menu, rodada, feedback, resultados,
                      casos reais, sinais) — só textContent/createElement
scripts/check-console.mjs
                      Verificação de console silencioso via CDP
```

### Decisões (ADRs)

| # | Decisão | Contexto | Consequência |
|---|---------|----------|--------------|
| 1 | Sem framework de UI (DOM puro) | O jogo é pequeno e a CSP proíbe `unsafe-inline`; framework traria dependência de runtime sem necessidade | Menos superfície de ataque, bundle de ~47 kB, testes de UI com jsdom |
| 2 | Áudio sintetizado, nunca gravado | Fabricar voz de pessoa real é o próprio golpe que o jogo combate; gravações reais trariam direito de imagem e risco de difamação | Sinais ensinados (entonação, respiração, glitch), sem imitar ninguém |
| 3 | Vídeo desenhado por canvas, nunca foto | Mesmo motivo da ADR 2 + zero asset externo | Artefatos visíveis e didáticos; revelação com marcadores numerados |
| 4 | Casos reais só como texto | Os casos reais envolvem vítimas identificáveis; citá-los como texto com fonte informa sem expor nem fabricar mídia | Seção "Casos reais" com links para as fontes verificadas |
| 5 | Pontuação pura e determinística | Regra de negócio sutil (bônus, teto, dica) é fácil de errar | Funções puras em `scoring.ts`, testadas exaustivamente |
| 6 | Recordes com validação defensiva | `localStorage` é entrada não confiável (o jogador pode adulterar) | Higienização + teto teórico; dado ruim nunca quebra o jogo |
| 7 | CSP via meta, frame-buster em JS | Pages não permite header; `frame-ancestors` na meta é ignorado e gera mensagem no console | Proteção real (frame-buster) + console silencioso |
| 8 | Console check por CDP, sem Playwright | Playwright é dependência pesada; o headless shell do cache + CDP com a stdlib do Node bastam | `npm run check:console` sem dependência extra |

## 3. Fluxos

### Jogar (treino ou desafio)

```
menu → startGame(modo) → [rodada: mídia → veredito → feedback] × N
     → resultados (recorde salvo) → menu
```

- O baralho é embaralhado com semente e intercalado por tipo (áudio, vídeo,
  texto) para não concentrar um tipo só.
- No Desafio, cada rodada tem 30 s; o tempo esgotado vale 0 e zera a
  sequência. A dica revela o primeiro sinal e custa 25 pontos.
- O feedback mostra o veredito certo, a explicação e os sinais — e, no
  vídeo falso, o quadro com os artefatos marcados.

### Casos reais + quiz

```
menu → casos reais (4 cards com fonte) → quiz (4 perguntas) → placar
```

### Guia de sinais

```
menu → sinais (áudio, vídeo, texto, regra de ouro)
```

## 4. Segurança (resumo)

- CSP via meta, sem `frame-ancestors`; frame-buster em `main.ts`.
- Zero dependência externa em runtime; zero segredo; zero dado pessoal.
- `textContent`/`createElement` em toda a renderização; sem `innerHTML`.
- CI bloqueante: Gitleaks, `npm audit --audit-level=high`, Trivy, Semgrep +
  CodeQL (`security-extended`), dependency review, SBOM, `actions.lock`.
- Detalhes em [`THREAT-MODEL.md`](../THREAT-MODEL.md).

## 5. Testes

- **Unitários (Vitest):** pontuação, recordes, motor do jogo, plano de
  sílabas do áudio, layout do canvas, integridade do catálogo.
- **Adversariais:** localStorage adulterado, prototype pollution, recorde
  forjado, veredito malicioso, checagem estática de `innerHTML`/`eval`.
- **Interface (jsdom):** menu monta, treino joga uma rodada, feedback
  aparece, casos reais e guia de sinais renderizam, links com `noopener`.
- Rodar com `npm test`. Meta: caminho feliz + caminhos de erro cobertos;
  100% de cobertura não é meta — cobertura dos comportamentos que doem é.
