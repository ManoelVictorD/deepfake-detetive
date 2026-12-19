# Deepfake Detetive — É real ou deepfake?

> Treine ouvido e olho contra voz clonada e vídeo falso — com casos brasileiros, em pt-BR.

**Deepfake Detetive** é um jogo educativo: você recebe áudios, vídeos e mensagens e decide se são reais ou falsos — e aprende, em cada rodada, qual sinal entrega o golpe. Tudo em português, tudo 100% no navegador, sem conta e sem enviar dado para lugar nenhum.

A dor que ele resolve: **a voz clonada já roubou mais de R$ 56 mil em Picos/PI, R$ 28 mil em Campo Grande/MS e R$ 16 mil em Feira de Santana/BA em 2026 — e ninguém treina ouvido e olho contra deepfake em pt-BR.** Quem recebe um áudio do "parente" pedindo Pix não tem tempo de pesquisar: ou reconhece o sinal na hora, ou transfere. Este jogo treina exatamente esse reconhecimento.

## Captura de tela

![Captura de tela da interface do projeto](tests/visual-regression/baseline-desktop.png)

## O jogo

| Modo | O quê | Para quem |
|------|-------|-----------|
| **Treino rápido** | 10 rodadas sem relógio, com explicação em cada uma | Quem quer aprender os sinais com calma |
| **Desafio Detetive** | 15 rodadas, 30 segundos cada, pontos + bônus de tempo e de sequência, recorde local | Quem quer testar (e provar) que aprendeu |
| **Casos reais** | Os golpes de 2026 contados como texto, com fontes — e um quiz | Quem quer entender como o golpe acontece de verdade |
| **Guia de sinais** | O que ouvir no áudio, o que olhar no vídeo, o que ler na mensagem — e a regra de ouro | Consulta rápida antes de transferir ou clicar |

### Os 3 tipos de rodada

- **Áudio** — amostras **sintetizadas no navegador** (Web Audio API), claramente rotuladas como simulação. A voz "real" respira, hesita e varia a entonação; a voz "falsa" é plana, metálica e tem glitch. Você ouve e decide.
- **Vídeo** — **ilustrações desenhadas por código** (canvas), nunca foto de pessoa real. O quadro falso traz artefatos visíveis (olhos assimétricos, brincos diferentes, dedo a mais, fundo deformado...); depois da resposta, os artefatos são marcados com círculos numerados.
- **Mensagem** — textos no estilo WhatsApp/SMS. O golpe usa urgência, ameaça e link estranho; a mensagem legítima informa sem pedir nada.

### Regras de pontuação

- Acerto no Treino: 100 pontos.
- Acerto no Desafio: 100 + bônus de tempo (até +50) + bônus de sequência (+10 por acerto consecutivo a partir do segundo, teto +50).
- Dica: revela o primeiro sinal da rodada e custa 25 pontos no Desafio.
- Erro ou tempo esgotado: 0 pontos e a sequência zera.
- Recordes ficam só no `localStorage` do seu navegador — nenhum dado pessoal.

## Casos reais citados (como texto, com fonte)

Nenhum caso real vira áudio ou vídeo jogável — seria fabricar a voz ou a imagem de uma pessoa real. Eles aparecem **só como texto**, na seção "Casos reais" do jogo:

| Caso | Prejuízo | Fonte |
|------|----------|-------|
| Picos/PI, ago/2026 — voz do tio clonada por IA "aprovando" a compra de um carro | mais de R$ 56 mil | g1 Piauí, 13/08/2026 |
| Campo Grande/MS, set/2026 — voz do irmão clonada confirmando a compra de um carro | cerca de R$ 28 mil | g1 MS / TV Morena, 19/09/2026 |
| Feira de Santana/BA, out/2026 — voz do cunhado clonada "aprovando" o negócio | R$ 16 mil | g1 (via Acorda Cidade) |
| Deepfake de Tarcísio de Freitas promovendo a falsa plataforma "Boost 2U Axid", sem registro na CVM | promessa de R$ 3–5 mil/semana com R$ 550 | Agência Lupa, 03/09/2026 |

Contexto (todos com fonte, ver "Fontes" abaixo): os golpes digitais causaram R$ 21,2 bilhões de prejuízo no Brasil, com 16,5 milhões de vítimas e média de R$ 1.287 por pessoa (GASA 2026); 64% das abordagens chegam pelo WhatsApp; as fraudes com deepfake cresceram 126% no Brasil (Sumsub 2025–2026).

## Como jogar

Abra o jogo no GitHub Pages: **https://manoelvictord.github.io/deepfake-detetive/**

1. Escolha um modo no menu.
2. Examine a evidência (ouça o áudio, olhe o quadro, leia a mensagem).
3. Decida: **É REAL** ou **É DEEPFAKE**.
4. Leia a explicação e os sinais da rodada — é ali que fica o aprendizado.
5. No fim, veja seu resultado e seu recorde.

### Como rodar localmente

Pré-requisitos: **Node.js ≥ 24.24.0** (versão com o patch de segurança vigente — ver `THREAT-MODEL.md`).

```bash
npm ci
npm test        # 91 testes (Vitest) — engine, casos, áudio, canvas, adversarial, interface
npm run lint    # ESLint
npm run build   # tsc + Vite → dist/
npm run preview # serve o build em http://localhost:4173/deepfake-detetive/
npm run dev     # desenvolvimento com hot reload
```

O jogo é 100% estático: depois do build, basta servir `dist/` em qualquer host estático.

### Verificação de console silencioso (regra 24)

Todo projeto web do programa abre com o console do navegador **totalmente silencioso** (zero mensagens). A verificação é por leitura real do console, com o navegador headless:

```bash
npm run check:console   # scripts/check-console.mjs — sobe o preview e percorre o jogo via CDP
```

Resultado esperado: `CONSOLE SILENCIOSO: 0 mensagens em todo o fluxo`.

## Stack

- **TypeScript + Vite + Vitest** — sem dependência de runtime; o jogo é um único bundle.
- **Web Audio API** — síntese das amostras de voz (nenhum arquivo de áudio, nenhuma gravação).
- **Canvas 2D** — desenho dos quadros de vídeo (nenhuma foto, nenhuma imagem externa).
- **localStorage** — só recordes (pontuação), sem dado pessoal.
- **GitHub Pages** — hospedagem estática, HTTPS.
- **GitHub Actions** — CI com lint, typecheck, testes, build, Gitleaks, auditoria de dependências, Trivy, Semgrep + CodeQL (SAST), dependency review, SBOM e verificação de `actions.lock` (ver `.github/workflows/`).

## Segurança

- **Nenhum segredo no código** — Gitleaks bloqueante no CI (histórico completo) + secret scanning e push protection habilitados no repositório.
- **Nenhuma dependência com vulnerabilidade HIGH/CRITICAL** — `npm audit --audit-level=high` bloqueante no CI + Dependabot alerts e security updates habilitados.
- **SAST bloqueante** — Semgrep (`--severity ERROR --error`) com envio de SARIF ao code scanning + CodeQL com `security-extended`.
- **CSP restritiva via `<meta>`** (o Pages não permite headers): `default-src 'self'` e afins, sem `unsafe-inline`/`unsafe-eval`; **zero dependência externa em tempo de execução** — nada de CDN, nada para aplicar SRI.
- **Sem `frame-ancestors` na meta CSP** — a diretiva só vale por header; na meta, é ignorada e gera mensagem no console. A proteção contra framing é o frame-buster em `src/main.ts`.
- **Toda renderização usa `textContent`/`createElement`** — não há `innerHTML` com dado em lugar nenhum (verificado por teste).
- **Recordes validados** — dado corrompido ou adulterado no `localStorage` nunca quebra o jogo e nunca vira recorde absurdo (teto teórico aplicado).
- Detalhes e mapa OWASP em [`THREAT-MODEL.md`](THREAT-MODEL.md); canal de reporte em [`SECURITY.md`](SECURITY.md).
- **Canary token (A49):** tripwire de detecção — https://canarytokens.com/traffic/stuff/tags/q25nux2c7dvtw731b79p96fnb/index.html — se alguém acessar essa URL, um alerta vai para o e-mail de monitoramento do mantenedor.

## Limites honestos

- **As amostras de áudio e vídeo são simulações, não gravações reais.** Elas ensinam os *sinais* (entonação plana, artefatos visuais, urgência no texto), mas um deepfake real de alta qualidade pode não ter nenhum sinal visível — e uma voz real pode soar estranha (ligação ruim, nervosismo, doença). O jogo treina o olhar; a defesa real é o hábito: **desligue e confirme por outro canal**.
- **O jogo não detecta deepfakes.** Ele não analisa arquivos seus e não diz se um áudio que você recebeu é falso — ele treina você a reconhecer os sinais.
- **Os casos jogáveis são fictícios.** Pessoas, vozes, vídeos e mensagens do jogo foram inventados para treino. Qualquer semelhança com a realidade é coincidência.
- **Números e casos reais têm fonte e data** (ver seção "Fontes"). Nada aqui foi inventado: onde não há verificação, não há número.

## Fontes

- g1 Piauí, 13/08/2026 — voz clonada em Picos/PI (mais de R$ 56 mil). Registro do caso: https://nope.net/incidents/2026-picos-piaui-ai-voice-clone-uncle-car-purchase-fraud
- g1 MS / TV Morena, 19/09/2026 — voz clonada em Campo Grande/MS (cerca de R$ 28 mil). Registro do caso: https://nope.net/incidents/2026-campo-grande-ms-ai-voice-clone-brother-car-purchase-pix-fraud
- g1 (via Acorda Cidade), out/2026 — voz clonada em Feira de Santana/BA (R$ 16 mil). Relato compilado: https://www.aigc.com.br/blog/golpes-com-ia-voz-clonada-video-falso
- Agência Lupa, 03/09/2026 — "Deepfake de Tarcísio é usado para promover falsa plataforma de investimento": https://www.agencialupa.org/verificacao/2026/09/03/deepfake-de-tarcisio-e-usado-para-promover-falsa-plataforma-de-investimento/
- GASA, "O Estado dos Golpes no Brasil 2026" (mar/2025–fev/2026, divulgado ago/2026) — R$ 21,2 bilhões, 16,5 milhões de vítimas, média de R$ 1.287, 64% via WhatsApp, 40% só perceberam quando avisados, 42% confiam em reconhecer fraude.
- Sumsub, Identity Fraud Report 2025–2026 — fraudes com deepfake +126% no Brasil.
- ANPD, Radar Tecnológico nº 6 (deepfakes, 2026).

## Referências do arsenal usadas

- **vitest-dev/vitest** — testes unitários (o padrão de testes do programa).
- **shadcn-ui/ui + tailwindlabs/tailwindcss** — referência de design system e tokens (o jogo usa tokens próprios em CSS, sem dependência externa, seguindo o modelo de componentes com estados definidos e acessibilidade).
- **OWASP/CheatSheetSeries** — referência de aceitação de segurança (CSP, XSS, segredos, logs).
- **gitleaks/gitleaks**, **semgrep/semgrep**, **aquasecurity/trivy** — ferramentas do pipeline de CI.
- Concorrentes verificados (em inglês, sem versão em pt-BR): Deepfake Detective (Saruplay) e whichoneisreal.com — o Deepfake Detetive é a versão brasileira, com casos do Brasil e explicação pedagógica em linguagem simples.

## Próximos passos / Roadmap

- Mais rodadas (novos cenários: golpe do falso advogado, ligação muda, vídeo de famoso vendendo curso).
- Modo "você recebe" — sequência de mensagens encadeadas como um golpe real se desenrola.
- Estatísticas por tipo de sinal (onde você mais erra: áudio, vídeo ou texto).
- Versão PWA offline (service worker só com assets públicos versionados).
- Novos casos reais de 2026, sempre citados como texto e com fonte.

## Licença

MIT — ver [LICENSE](LICENSE).


Matriz de camadas de testes (baseline A65): [docs/MATRIZ-TESTES.md](docs/MATRIZ-TESTES.md).

## Como usar

```bash
npm ci --ignore-scripts
npm run dev
```

Testes: rode a suíte do repositório antes de qualquer mudança (comando no `package.json`/CI). Contribuição: veja `CONTRIBUTING.md`.
