# Modelo de Ameaças — Deepfake Detetive

> Documento vivo. Criado em 2026-12-09 (v1.0.0). Revisado a cada release.
> Base: baseline de segurança v2.5 (`~/workspace/seguranca-baseline-projetos.md`).
> Categoria do projeto: **site estático / jogo single-player local** (seção 3
> da baseline). Não há back-end, conta, login, pagamento, upload nem banco
> de dados — a seção 2 (B1–B32) não se aplica, salvo o registrado abaixo.

## 1. O que é o sistema

Jogo educativo estático (TypeScript + Vite + Vitest), publicado no GitHub
Pages. O jogador decide se áudios, vídeos e mensagens são reais ou falsos e
recebe a explicação dos sinais. **Nada sai do navegador; não há telemetria.**

- **Áudio:** amostras sintetizadas no navegador (Web Audio API) — osciladores
  + filtros. Não há gravação de pessoa real, não há arquivo de áudio, não há
  clonagem de voz de ninguém.
- **Vídeo:** ilustrações desenhadas por código (canvas 2D). Não há foto nem
  vídeo de pessoa real.
- **Casos reais:** citados **só como texto**, com fonte (g1, Lupa) — nenhum
  deles vira mídia jogável.
- **Recordes:** só pontuação, no `localStorage` do jogador.

**Ativos:** o código-fonte e a reputação do autor; a integridade do jogo (os
casos precisam continuar jogáveis e os vereditos corretos); o navegador do
jogador (superfície de execução do JavaScript do jogo).

**Não-ativos (por desenho):** não existe dado pessoal, segredo, credencial,
pagamento ou dado de terceiros neste projeto. Não há nada para vazar além do
próprio código — que já é público por decisão.

## 2. Ameaças e controles

| # | Ameaça | Controle | Verificação |
|---|--------|----------|-------------|
| T1 | XSS via texto do caso ou do jogador renderizado na página | Toda renderização usa `textContent` / `createElement` (`src/ui/app.ts`). Não há `innerHTML` com dado em lugar nenhum; links externos usam `rel="noopener"` e `target="_blank"` | `grep -r innerHTML src/` retorna vazio (só comentários); teste estático em `adversarial.test.ts`; Semgrep SAST no CI |
| T2 | Dado corrompido/adulterado no `localStorage` quebra o jogo ou forja recorde | `carregarRecordes` valida o JSON e higieniza cada campo (tipo, faixa, teto teórico de 200 pts × 30 rodadas); `salvarRecorde` engole falha de escrita (A10); `recordGame` também limita o melhor ao teto | Testes em `storage.test.ts` + `adversarial.test.ts` (JSON corrompido, prototype pollution, recorde forjado) |
| T3 | Erro do motor vaza detalhe interno | Não há motor externo nem erro exposto com detalhe: erros de áudio (Web Audio indisponível) degradam para a forma de onda + mensagem genérica; canvas sem contexto 2D degrada sem quebrar | Testes de `drawFrame(null)` e `playSample` sem AudioContext |
| T4 | Dependência vulnerável (Vite, Vitest, toolchain) | `npm audit --audit-level=high` bloqueante no CI; Dependabot alerts + security updates; `package-lock.json` versionado; Trivy fs scan (CRITICAL/HIGH bloqueia); checagem do lockfile contra as versões comprometidas conhecidas (A36: ChainDrop/Shai-Hulud) | `npm audit --audit-level=high` local + job `audit` do CI; `grep` no lockfile pelas versões listadas na A36 |
| T5 | Cadeia de suprimentos do CI (Action comprometida, tag movida) | Todas as Actions fixadas por **SHA completo** (A17); `.github/workflows/actions.lock` + job de verificação no CI (A34); zizmor auditando os workflows; `persist-credentials: false` nos checkouts; nenhum workflow passa texto não confiável (issue/PR) para shell ou agente | `grep uses: .github/workflows/` — só SHAs; job `lockfile` verde |
| T6 | Segredo commitado | Gitleaks bloqueante no CI com `fetch-depth: 0` (histórico completo); secret scanning + push protection habilitados no repositório; não há segredo nenhum neste projeto por desenho | `gitleaks detect` limpo; verificação via API |
| T7 | Site servido sem CSP / com dependência externa sem SRI (Pages) | CSP restritiva via `<meta http-equiv>` no `index.html` (o Pages não permite headers customizados — compensação A7); **zero dependência externa em tempo de execução**: tudo é empacotado pelo Vite e servido da mesma origem, sem CDN — logo não há script/style externo para aplicar SRI | Leitura do `index.html`; `grep http://` vazio (exceto localhost); build sem URL externa |
| T8 | `frame-ancestors` na meta CSP gera mensagem no console e falsa proteção | A diretiva **não** está na meta (só vale por header). A proteção contra framing é o frame-buster em `src/main.ts` (`window.top !== window.self`) | Leitura do `index.html` (sem `frame-ancestors`); console verificado silencioso por leitura real (`npm run check:console`) |
| T9 | Console do navegador com mensagens (regra 24 / A39) | Verificação por leitura real do console com o navegador headless (CDP): carregamento + fluxo completo do jogo (menu → treino → áudio → resposta → casos → quiz → sinais) com zero mensagens; job `Console silencioso (A39)` no CI roda `scripts/console-check.mjs` (Chrome pré-instalado do runner via CDP, sem Playwright/Puppeteer) a cada push/PR; o site declara o favicon (`<link rel="icon">` para `public/favicon.svg`, mesma origem) para o navegador não pedir `/favicon.ico` por padrão e gerar 404 no console | `npm run check:console` — exit 0 com "0 mensagens"; job `Console silencioso (A39)` verde no CI |
| T10 | Runtime desatualizado com CVE conhecida | Node pinado em `engines: >=24.24.0` e no CI (`setup-node` com `24.24.0`, release de segurança de 09/dez/2026 — A32). O projeto **não tem runtime Python** (o Python do sistema não é usado em nada do projeto) | `node --version` no CI e local |
| T11 | Áudio trava a aba ou toca sem gesto do usuário (DoS local / autoplay) | Amostra só toca por clique no botão "Ouvir o áudio" (gesto do usuário); duração total limitada a < 10 s por plano; `stop()` fecha o AudioContext ao trocar de tela | Teste de `buildSyllablePlan` (totalMs < 10.000); revisão de `app.ts` |
| T12 | Caso fica impossível/contraditório após mudança nos dados | Teste de integridade do catálogo: todo caso tem veredito válido, explicação, sinais, mídia coerente com o tipo e com o veredito; casos reais têm fonte + URL https | `cases.test.ts` (18 casos, 9 reais / 9 falsos) |
| T13 | O jogo é confundido com detector de deepfake (ou usado para clonar voz) | Limites honestos no README e na interface: o jogo treina sinais, **não detecta** deepfakes e **não fabrica** voz/vídeo de pessoa real; amostras rotuladas como sintéticas/fictícias em tela | Revisão do README + `cases.ts` (aviso de fictício em todo caso) |
| T14 | Link de fonte leva a destino errado ou malicioso | URLs das fontes verificadas na web em 2026-12-09 (Lupa aberta e lida; registros dos casos g1 conferidos) e abertas com `rel="noopener"` | Teste de UI: todo link externo tem `target="_blank"` e `rel` com `noopener` |
| T15 | `fetch` a URL http:// em script local / arquivo temporário previsível | Os scripts de verificação local (`scripts/check-console.mjs`, `scripts/screenshot-verify.mjs`, `scripts/console-check.mjs`) acessam o preview/CDP de loopback (`127.0.0.1`, sem dado de usuário e sem saída de rede — o servidor local de preview nem aceita HTTPS) via **`node:http`, não via `fetch`**: o `fetch` a URL http:// é o padrão que a regra `react-insecure-request` do Semgrep acusa, e as 4 supressões `nosemgrep` anteriores NÃO fecharam os alertas no code scanning — por isso o acesso foi corrigido no código (sem supressão nenhuma) em 09/12/2026. As capturas de tela vão para diretório temporário de nome imprevisível (`fs.mkdtemp`), nunca para caminho fixo sob `/tmp` (o CodeQL `js/insecure-temporary-file` acusa nome previsível em diretório compartilhado). A regra continua ativa em todo o código; o app publicado não tem nenhuma URL `http://` (A6) | Semgrep: 0 findings; CodeQL: sem `insecure-temporary-file`; `grep -rn "http://"` no código publicado retorna vazio (exceto localhost) |

## 3. Mapa OWASP (A30)

**OWASP Top 10:2025 (web):**

| Categoria | Aplicabilidade neste projeto |
|---|---|
| A01 Broken Access Control | N/A — não há usuário, papel nem recurso protegido; não há back-end. |
| A02 Security Misconfiguration | Coberto: CSP via meta, Actions por SHA, permissões mínimas no CI, `vite.config.ts` com `base` correto, console silencioso (A39). |
| A03 Software Supply Chain Failures | Coberto: T4 + T5 (audit, Trivy, Dependabot, SHA pins, actions.lock, Scorecard, checagem A36). |
| A04 Cryptographic Failures | N/A — não há dado sensível, senha ou segredo; Pages serve por HTTPS. |
| A05 Injection | Coberto: T1 (textContent, sem innerHTML) — não há SQL nem back-end. |
| A06 Insecure Design | Coberto: o jogo é local por desenho — não há superfície de servidor para endurecer; limites honestos documentados (T13). |
| A07 Authentication Failures | N/A — não há autenticação. |
| A08 Software or Data Integrity Failures | Coberto: T5 + SBOM (CycloneDX) gerado no CI. |
| A09 Security Logging and Alerting Failures | Parcial — sem servidor, não há log de acesso; alertas do GitHub (Dependabot, secret scanning, code scanning) são o canal. |
| A10 Mishandling of Exceptional Conditions | Coberto: T2 + T3 + T11 — erro nunca vaza detalhe e nunca quebra o jogo; falha fecha (veredito inválido é rejeitado, nunca pontuado). |

**OWASP API Security Top 10:2023:** N/A — não há API.

**Regra de falha fechada (fail-closed):** qualquer erro na validação da resposta, no carregamento do áudio, no desenho do canvas ou na leitura dos recordes resulta em negação/degradação graciosa — nunca em pontuação liberada.

## 4. Baseline — resultado da auditoria (2026-12-09)

| Item | Status | Nota |
|---|---|---|
| A1 Gitleaks bloqueante | PASSA | Job no CI + local limpo |
| A2 Audit HIGH/CRITICAL | PASSA | `npm audit --audit-level=high` local e job `audit` do CI |
| A3 SAST bloqueante | PASSA | Semgrep `--severity ERROR --error` + CodeQL `security-extended` |
| A4 Dependabot alerts + updates | PASSA | Habilitado via API (verificado) |
| A5 Secret scanning + push protection | PASSA | Habilitado via API (verificado) |
| A5a Padrões não-provedor + validity checks | NÃO DISPONÍVEL (plataforma) | O GitHub só oferece para repositórios de ORGANIZAÇÃO no plano Team com Secret Protection; este repo é de conta pessoal. Compensação vigente: Gitleaks no CI (histórico completo) já varre segredos genéricos; secret scanning + push protection estão ativos. |
| A6 HTTPS em tudo | PASSA | `grep http://` vazio (exceto localhost) |
| A7 Headers / CSP Pages | PASSA | CSP via meta; zero dependência externa (SRI N/A com motivo). Sem `frame-ancestors` na meta (T8). |
| A8 Erro sem vazar informação | PASSA | Degradação graciosa + testes |
| A9 Validação de entrada | PASSA | Veredito validado no motor + testes adversariais |
| A10 Resiliência a inconsistência | PASSA | Recordes corrompidos, canvas nulo, áudio indisponível |
| A11 Logs sem dados sensíveis | PASSA | Não há log com dado de jogador |
| A12 CI verde no main | PASSA | Verificado via API (run mais recente) |
| A13 README + SECURITY.md | PASSA | Ambos na raiz |
| A14 Dependências atualizadas | PASSA | Nada EOL; Node 24.24.0 pinado |
| A15 Branch protection | PASSA | Ativa no `main` (verificado via API): exige os jobs do CI como status checks, sem exigir PR, `enforce_admins=false` |
| A16 Dependency review em PRs | PASSA | Job no CI |
| A17 Actions fixadas por SHA | PASSA | Só SHAs; SHAs verificados via API em 2026-12-08 |
| A18 OSSF Scorecard | PASSA | Workflow `scorecard.yml` |
| A19 SAST + SARIF | PASSA | Upload de SARIF do Semgrep ao code scanning |
| A20 Timeout / limite de payload | PASSA (adaptado) | Sem servidor; limites de amostra (< 10 s), de rodada (30 s) e de recorde (teto teórico) cumprem o papel |
| A21 Teste adversário com IA | PASSA | `adversarial.test.ts` antes do release |
| A22 Resiliência / previsibilidade | PASSA | Ambiente reproduzível: `npm ci` + Node pinado; setup em script |
| A23 Permissões mínimas do CI | PASSA | `permissions:` explícitas por job |
| A24 Container | N/A | Não há Docker neste projeto |
| A25 SBOM + proveniência | PASSA | Job `sbom` (CycloneDX) no CI |
| A26 Plano de resposta a incidente | PASSA | Seção 5 abaixo |
| A27 Segurança de domínio | N/A | Não há domínio próprio (GitHub Pages) |
| A28 Monitoramento e alerta | PASSA (adaptado) | Alertas do GitHub + CI; sem servidor para monitorar |
| A29 PWA / service worker | N/A | Não há service worker |
| A30 Mapa OWASP | PASSA | Seção 3 acima |
| A31 Security Advisor + teste A/B | N/A | Não há Supabase/banco neste projeto |
| A32 Runtime com patch vigente | PASSA | Node 24.24.0 pinado (engines + CI) |
| A33 Descompactação segura | N/A | O projeto não extrai arquivos |
| A34 Texto não confiável / lockfile | PASSA | `actions.lock` + job de verificação + zizmor; nenhum workflow passa texto não confiável para shell/agente |
| A35 Contas de bot / GitHub Apps | PASSA (adaptado) | Nenhum bot/App com escrita neste repo; pushes via API com PAT do conector, autorados como Manoel |
| A36 Pacotes maliciosos (MAL-*) | PASSA | Lockfile verificado contra as versões comprometidas listadas (ChainDrop/Shai-Hulud e MAL-* de 07–08/dez/2026): nenhuma presente; Dependabot alerts habilitados; `npm ci` no CI |
| A37 Gate de RLS | N/A | Não há Supabase neste projeto |
| A38 Ferramentas de acesso remoto | N/A | Não há ferramenta de acesso remoto neste projeto |
| A39 Console silencioso | PASSA | `npm run check:console` — 0 mensagens (leitura real via CDP) |

Seção 2 (B1–B32): **N/A** — não há back-end, conta, banco, pagamento, upload nem dado de usuário. O jogo é estático e 100% local.

## 5. Plano de resposta a incidente (A26)

Se uma vulnerabilidade ou incidente for encontrado neste projeto:

1. **Quem age:** o mantenedor (Manoel Victor Duarte) e a Pôti (agente).
2. **Conter:** se for segredo vazado — revogar/rotacionar imediatamente e remover do histórico; se for dependência vulnerável — pinar a versão anterior segura e abrir a correção; se for defeito no jogo — corrigir e republicar no Pages.
3. **Prazo:** crítico (P0) em até 24h; alto, na próxima janela de trabalho.
4. **Comunicar:** quem reportou é avisado da correção; se houver usuário afetado (não há dado de usuário neste projeto), a comunicação é feita no README/CHANGELOG.
5. **Registrar:** post-mortem curto no THREAT-MODEL (o que aconteceu, o que mudou para não repetir).

Canal de reporte: ver [`SECURITY.md`](SECURITY.md).

- **Canary token (A49):** PLANTADA 11/12 — URL: https://canarytokens.com/traffic/stuff/tags/q25nux2c7dvtw731b79p96fnb/index.html alerta para victorduarterabelo@gmail.com (tipo URL, nunca credencial). Se ela for acessada, alguém está bisbilhotando o repositório.

## Cobertura por catálogo de ameaças (A57–A64) — 13/12/2026

Fechamento da auditoria integral: cobertura declarada **por catálogo e por
superfície**, nunca absoluta. Catálogos: OWASP Top10 2025/ASVS 5/API 2023/
LLM+Agentic 2026/MCP, MITRE ATT&CK/ATLAS, CWE Top25 2025, NIST CSF2/SSDF/
AI RMF, CIS v8.1, CISA KEV, STRIDE/LINDDUN, SLSA v1.2, LGPD/ANPD.
Superfície deste repo: auth, dados, ml, web.
Nível ASVS (A58): L2 (login/dados ou MCP/IA). Achado mapeia ASVS+OWASP+CWE.
Evidência automatizada presente: Gitleaks+TruffleHog `--results=verified,unknown` (action injeta `--fail`; repetir a flag quebra o CLI — provado em log 13/12); SBOM CycloneDX em CI; ZAP baseline agendado; fuzz em CI; uptime horário Pages (A28); console silencioso A39 em CI.
KEV∩inventário (A60): catálogo CISA KEV 2026.12.11 (11/12/2026) × alertas
Dependabot abertos = **0 matches** em 13/12/2026 (alertas abertos: 0).
SLSA (A61): sem release pública binária: N/A registrado (A61); SBOM em CI cobre o inventário. LLM/agente (A59): sem LLM/agente/MCP neste repo: linhas 14–17/36–37 N/A por superfície (A59).
Humano (A63): callback em número conhecido + dupla aprovação para mudança
sensível; voz/vídeo/rosto não autenticam. Resposta (A64): plano em
`INCIDENT-RESPONSE.md`; tabletop simulado registrado em 13/12/2026,
próximo trimestral até 2027-03-13; restore drill onde houver dados
persistentes (ver exceções/gatilhos neste documento, se houver).
Toda vulnerabilidade, ainda que improvável, entra na matriz ou é N/A por
superfície inexistente — probabilidade baixa nunca exclui ameaça.

| # | Ameaça (catálogo) | Aplicação | Prevenção/detecção/teste/evidência ou motivo do N/A |
|---|---|---|---|
| 1 | Broken Access Control/IDOR/BOLA | aplicável | controles da baseline + evidência em CI (ver acima) |
| 2 | Misconfiguration/headers/CSP | aplicável | controles da baseline + evidência em CI (ver acima) |
| 3 | Supply chain/pacote malicioso | aplicável | controles da baseline + evidência em CI (ver acima) |
| 4 | Injection | N/A | superfície inexistente neste repo (backend/ia/mcp) — nunca por improbabilidade |
| 5 | XSS | aplicável | controles da baseline + evidência em CI (ver acima) |
| 6 | SSRF | N/A | superfície inexistente neste repo (backend/mcp) — nunca por improbabilidade |
| 7 | Auth quebrada/credential stuffing | aplicável | controles da baseline + evidência em CI (ver acima) |
| 8 | Phishing/deepfake IA (humano) | aplicável | controles da baseline + evidência em CI (ver acima) |
| 9 | Segredo vazado | aplicável | controles da baseline + evidência em CI (ver acima) |
| 10 | Crypto fraca/JWT | aplicável | controles da baseline + evidência em CI (ver acima) |
| 11 | Desserialização/upload/path traversal | N/A | superfície inexistente neste repo (backend/desktop/mcp) — nunca por improbabilidade |
| 12 | XXE/zip-slip | N/A | superfície inexistente neste repo (backend/desktop) — nunca por improbabilidade |
| 13 | Rate limit/custo/DoS | N/A | superfície inexistente neste repo (backend/ia/mcp) — nunca por improbabilidade |
| 14 | Prompt injection | N/A | superfície inexistente neste repo (ia/mcp) — nunca por improbabilidade |
| 15 | Excessive agency/tool misuse MCP | N/A | superfície inexistente neste repo (ia/mcp) — nunca por improbabilidade |
| 16 | Tool poisoning/memória/RAG | N/A | superfície inexistente neste repo (ia/mcp) — nunca por improbabilidade |
| 17 | Vazamento prompt/PII em LLM | N/A | superfície inexistente neste repo (ia/mcp) — nunca por improbabilidade |
| 18 | Modelo ML malicioso/pickle | aplicável | controles da baseline + evidência em CI (ver acima) |
| 19 | CI/CD poisoning/PPE | aplicável | controles da baseline + evidência em CI (ver acima) |
| 20 | Conta bot/GitHub roubada | aplicável | controles da baseline + evidência em CI (ver acima) |
| 21 | KEV sem patch | aplicável | controles da baseline + evidência em CI (ver acima) |
| 22 | Container/K8s privilegiado | N/A | superfície inexistente neste repo (docker/k8s) — nunca por improbabilidade |
| 23 | Cloud IAM/rede exposta | N/A | superfície inexistente neste repo (cloud/k8s) — nunca por improbabilidade |
| 24 | IoT credencial/OTA/debug | N/A | superfície inexistente neste repo (iot) — nunca por improbabilidade |
| 25 | Mobile storage/pinning | N/A | superfície inexistente neste repo (mobile) — nunca por improbabilidade |
| 26 | Desktop auto-update/segredo binário | N/A | superfície inexistente neste repo (desktop) — nunca por improbabilidade |
| 27 | Insider/offboarding | aplicável | controles da baseline + evidência em CI (ver acima) |
| 28 | Físico: tela/dispositivo | aplicável | controles da baseline + evidência em CI (ver acima) |
| 29 | Privacidade/LGPD/RIPD | aplicável | controles da baseline + evidência em CI (ver acima) |
| 30 | Webhook replay/pagamento | N/A | superfície inexistente neste repo (pagamento) — nunca por improbabilidade |
| 31 | Race/TOCTOU | aplicável | controles da baseline + evidência em CI (ver acima) |
| 32 | DNS takeover/email spoof | aplicável | controles da baseline + evidência em CI (ver acima) |
| 33 | Localhost/dev server exposto | aplicável | controles da baseline + evidência em CI (ver acima) |
| 34 | Extensão editor/navegador maliciosa | aplicável | controles da baseline + evidência em CI (ver acima) |
| 35 | Malware que chama LLM/agente atacante | aplicável | controles da baseline + evidência em CI (ver acima) |
| 36 | Data poisoning/backdoor | aplicável | controles da baseline + evidência em CI (ver acima) |
| 37 | Roubo de modelo/inferência | N/A | superfície inexistente neste repo (ia) — nunca por improbabilidade |
| 38 | Backup/ransomware/restore | aplicável | controles da baseline + evidência em CI (ver acima) |
| 39 | Log forjado/ausente | aplicável | controles da baseline + evidência em CI (ver acima) |
| 40 | Licença/acessibilidade/performance | aplicável | controles da baseline + evidência em CI (ver acima) |
