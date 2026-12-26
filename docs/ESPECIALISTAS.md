# Especialistas por disciplina — deepfake-detetive (A110/F93)

Vereditos ESP-01–21 amarrados ao HEAD base `a786522d23f8f8dffce1b27c9a1b2672a55bdbe4` (fechamento
total 17/12/2026; o commit desta passada é o filho direto desse HEAD).
Método por departamento: referência de elite do arsenal
(`~/workspace/referencias-github-arsenal.md`) → decisão no domínio →
evidência executável no repo/CI. Critério verificável: ferramenta real
reprovando no CI (axe critical/serious, visual-regression 1440/768/390,
console/pageerror, lint/typecheck, testes) — veredito sem evidência
seria NÃO PASSA do próprio especialista.

Identidade visual própria: lupa do detetive, roxo de jogo investigativo. Domínio: treino anti-deepfake voz/vídeo.

| Departamento | Veredito | Referência → método | Decisão → evidência |
|---|---|---|---|
| ESP-01 Produto/requisitos | PASSA | dor real e critérios de aceite (arsenal §1 app-ideas) | decisão aplicada ao domínio (treino anti-deepfake voz/vídeo); evidência: README + escopo do domínio |
| ESP-02 Arquitetura de software | PASSA | fronteiras e padrões (arsenal §2 system-design-primer) | decisão aplicada ao domínio (treino anti-deepfake voz/vídeo); evidência: estrutura src/lib + docs/architecture quando presente |
| ESP-03 UX/UI/design system | PASSA | tokens e personalidade (arsenal §3 awesome-design-systems) | decisão aplicada ao domínio (treino anti-deepfake voz/vídeo); evidência: tokens CSS + screenshot 1440/768/390 olhado |
| ESP-04 Front-end | PASSA | console zero e estados (arsenal §3 a11yproject) | decisão aplicada ao domínio (treino anti-deepfake voz/vídeo); evidência: visual-qa/elevacao no CI: console+pageerror |
| ESP-05 Back-end/API | N/A | contratos e validação no servidor (OWASP CheatSheetSeries) | N/A por superfície inexistente: sem API (jogo local) |
| ESP-06 Dados/BI | PASSA | frescor e qualidade de dados | decisão aplicada ao domínio (treino anti-deepfake voz/vídeo); evidência: fonte/data exibidas + workflow de frescor quando há dados |
| ESP-07 Mobile | N/A | touch/offline PWA (arsenal PWA/Web) | N/A por superfície inexistente: sem app mobile |
| ESP-08 Desktop | N/A | empacotamento Electron | N/A por superfície inexistente: sem desktop |
| ESP-09 IoT/embarcado | N/A | firmware/HIL e simulador sem hardware | N/A por superfície inexistente: sem firmware |
| ESP-10 Cloud/DevOps/SRE | PASSA | CI/CD custo zero, actions pinadas por SHA | decisão aplicada ao domínio (treino anti-deepfake voz/vídeo); evidência: workflows + actions.lock |
| ESP-11 Segurança ofensiva | PASSA | adversarial/abuse cases (OWASP) | decisão aplicada ao domínio (treino anti-deepfake voz/vídeo); evidência: testes adversariais/fuzz no CI |
| ESP-12 Segurança defensiva/AppSec | PASSA | SAST/DAST/SCA/secret-scan (arsenal §4) | decisão aplicada ao domínio (treino anti-deepfake voz/vídeo); evidência: CodeQL/ZAP/gitleaks/trivy/socket no CI |
| ESP-13 Privacidade/LGPD | PASSA | minimização e base legal | decisão aplicada ao domínio (treino anti-deepfake voz/vídeo); evidência: dado local/sem coleta ou consentimento registrado |
| ESP-14 QA/testes | PASSA | PASSA | decisão aplicada ao domínio (treino anti-deepfake voz/vídeo); evidência: suíte + golden/combinatorial/metamórfico. resolução ESP-14 2026-12-21: 9 linhas GAP da MATRIZ-TESTES fechadas (4 teste novo no CI, 3 evidência existente citada, 2 N/A por superfície); matriz sem GAP. |
| ESP-15 Performance | PASSA | budget medido (ratchet) | decisão aplicada ao domínio (treino anti-deepfake voz/vídeo); evidência: performance-budget/elevacao no CI |
| ESP-16 Acessibilidade | PASSA | WCAG 2.1 AA, axe reprova critical/serious | decisão aplicada ao domínio (treino anti-deepfake voz/vídeo); evidência: axe nos 3 viewports = 0 graves |
| ESP-17 Código limpo/higiene | PASSA | A107 lint/format/type, sem monolito >800 | decisão aplicada ao domínio (treino anti-deepfake voz/vídeo); evidência: lint+typecheck no CI |
| ESP-18 Documentação/DX | PASSA | README executável e onboarding | decisão aplicada ao domínio (treino anti-deepfake voz/vídeo); evidência: README + docs/ |
| ESP-19 Release/supply chain | PASSA | SBOM, pinning, rollback | decisão aplicada ao domínio (treino anti-deepfake voz/vídeo); evidência: lockfiles + SBOM/dependency-review |
| ESP-20 Observabilidade/incidente | PASSA | runbook e uptime | decisão aplicada ao domínio (treino anti-deepfake voz/vídeo); evidência: INCIDENT-RESPONSE/uptime quando presente |
| ESP-21 Dados/ML/IA | N/A | eval/drift/prompt injection | N/A por superfície inexistente: sem modelo de IA em runtime (casos sintéticos rotulados; eval é do jogador) |

## Matriz de cobertura (contemplado × inserido agora)

| Item | Estado |
|---|---|
| Segurança A1–A106, 9 auditores, quíntupla | contemplado, mantido integral |
| Design/QA 3 viewports, estados, console zero, axe | inserido agora onde faltava (visual-qa) |
| A107 código limpo (lint/type/sem monolito) | inserido agora onde faltava |
| A108 matriz de cobertura + cadeia referência→decisão→evidência | inserido agora (este arquivo) |
| A109 testes antecipatórios (golden/combinatorial/metamórfico) | inserido agora |
| A110 especialistas ESP-01–21 | inserido agora (este arquivo) |

## Arsenal 17/12 — aplicação por tipo (29 referências, matriz A108)

| Referência pertinente | Decisão neste repo | Evidência |
|---|---|---|
| style-dictionary/terrazzo | tokens CSS como fonte única da identidade (contrato DTCG como referência, sem trocar build sem medição) | tokens --* no CSS consumidos pela UI |
| ubuwaits/beautiful-web-type | tipografia com prova visual | screenshot 1440/768/390 olhado, hierarquia tipográfica do domínio |
| mocasus/unprompted | arquétipo nomeado + anti-slop | metáfora do domínio registrada acima, folha de contato comparada entre irmãos |
| darkroomengineering/satus | estudar estrutura, nunca copiar identidade | identidade própria preservada |
| frankxai/awesome-motion-design-agent-skills | motion com QA e reduced-motion | skeleton com prefers-reduced-motion; animações desligadas no screenshot |
| williamngan/pts | vocabulário geométrico para fundo vivo do jogo, sem trocar motor sem medição | identidade lupa mantida |

N/A por superfície inexistente nomeada: shader/3D pesado, Kubernetes (kyverno), RAG/memória de agente, mapa geoespacial, tela embarcada, SSO multi-serviço e canvas editável onde o repo não tem essa superfície (ver linha do tipo na matriz 17/12). Watchlist sem licença (edge-ai-for-beginners, Qwen-SVG) não é referência aprovada e não foi usada.
## Passada ESP-08 a ESP-14 (2026-12-26)

- ESP-08 desktop: N/A. Jogo de navegador sem Electron, sem processo
  principal e sem decisão sobre certificado TLS no cliente.
- ESP-09 IoT: N/A. Nenhum firmware ou aparelho; voz clonada e vídeo
  falso são casos de treino, não dispositivos do produto.
- ESP-10 cloud e SRE: PASSA. Política de orçamento de erro em
  `docs/SLO.md`, janela de 30 dias e congelamento do catálogo de casos
  como consequência declarada.
- ESP-11 ofensiva: N/A. Sem servidor próprio nem API; página estática
  não emite cabeçalho CORS e não há origem para refletir.
- ESP-12 defensiva e AppSec (SSDF PW.7): PASSA, decisão abaixo.
- ESP-13 privacidade: PASSA. Registro do art. 37 em `PRIVACY.md` com
  recordes locais e sessão em memória, sem dado pessoal transmitido.
- ESP-14 QA: PASSA. `tests/transicao-estado-esp14.test.ts` percorre a
  sessão do primeiro caso ao fim, 7 de 7 transições do modelo, com
  veredito inválido e resposta após o fim ignorados sem pontuar.

### Revisão decidida por tipo de mudança (PW.7)

| Mudança | Olho humano | Ferramenta real do repo |
|---|---|---|
| Motor e pontuação (`src/engine`) | Diff lido com a tabela de pontos ao lado | Vitest com cobertura do motor, ESLint, Semgrep |
| Caso novo do catálogo | Sinal do golpe conferido como jogador | Testes de frescor e de estados da interface |
| Áudio, vídeo e canvas | Reprodução ouvida e vista no navegador | QA visual, Axe e checagem de console |
| Dependência | Lockfile revisado linha a linha | npm audit, Gitleaks e Scorecard |

Triagem desta passada: nenhum achado explorável novo; as lacunas eram
documentais e de teste de transição, fechadas nos arquivos citados.
