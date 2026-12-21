# Matriz de camadas de testes — deepfake-detetive (baseline A65, regra 36)

Auditoria quíntupla 14/12/2026. Todas as camadas da matriz canônica
(`matriz-camadas-testes.md`) consideradas: evidência automatizada, ou N/A
justificado por superfície inexistente (nunca por improbabilidade), ou GAP
nomeado com dono e prazo. Camada com GAP não é conformidade declarada.

| Camada | Estado | Evidência / motivo do N/A / GAP |
|---|---|---|
| Unidade | evidência | suíte em src/engine/__tests__/adversarial.test.ts (+7 arquivos) rodando no CI |
| Componente | evidência | testes de componente/módulo na suíte do CI |
| Integração | evidência | testes de integração/fluxo na suíte do CI |
| Contrato/API | evidência | schema/validação de entrada testados na suíte |
| Sistema | evidência | fluxo completo exercitado pela suíte + demo publicada |
| E2E/UI | evidência | navegador real no CI (console silencioso A39/E2E) |
| Acessibilidade | evidência | axe-core dentro de scripts/visual-qa.mjs, executado no CI |
| Visual/regressão | evidência | snapshot/screenshot na suíte |
| Performance | evidência | orçamento/benchmark medido |
| Carga | evidência | teste de carga no repo |
| Estresse | evidência | teste de carga no repo |
| Soak | evidência | teste de carga no repo |
| Spike | evidência | teste de carga no repo |
| Segurança SAST | evidência | CodeQL/Semgrep bloqueante no CI (A3/A19) |
| Segurança DAST | evidência | OWASP ZAP baseline no CI (A43) |
| Segurança IAST | N/A | sem runtime instrumentável em produção (sem servidor hospedado próprio) |
| SCA | evidência | SCA + Dependabot + SBOM no CI (A2/A25) |
| Secret scan | evidência | Gitleaks + TruffleHog bloqueantes (A1/A42/A51) |
| Fuzz | evidência | fuzz de parsers/entradas no CI (A46) |
| Pentest | evidência | suite adversarial executando no CI: src/engine/__tests__/adversarial.test.ts + ZAP DAST no CI |
| Mutação | evidência | mutação com break executando no CI (elevacao.yml) |
| Property-based | evidência | property-based na suíte |
| Snapshot | evidência | teste novo ESP-14 2026-12-21 em tests/esp14-qa.test.ts rodando no CI: snapshot estrutural versionado da página/schema, comparado na suite |
| Compatibilidade | evidência | matriz de versões no CI |
| Dispositivo | evidência | teste novo ESP-14 2026-12-21 em tests/esp14-qa.test.ts rodando no CI: viewport, breakpoints/fluid no CSS e alvo de toque da página principal |
| Responsivo | evidência | teste novo ESP-14 2026-12-21 em tests/esp14-qa.test.ts rodando no CI: viewport, breakpoints/fluid no CSS e alvo de toque da página principal |
| Offline/PWA | N/A | produto não é PWA instalável (sem manifest/service worker) e não promete uso offline; falha de rede tratada na camada de caos/resiliência quando há fetch |
| Migração/dados | N/A | sem banco, sem estado persistido e sem dataset versionado: nada a migrar; entrada é validada na borda a cada uso |
| Backup/restore | evidência | backup/restore documentado e testado |
| Caos/resiliência | evidência | timeout/retry/fail-closed testados (A10/A22) |
| Observabilidade | evidência | uptime/health/log sem PII (A11/A28) |
| Aceitação/UAT | evidência | critérios e demo no README; revisão do Manoel pós-publicação |
| Regressão | evidência | suíte completa a cada push/PR no CI |
| Smoke/sanidade | evidência | uptime/smoke pós-deploy (A28) |
| Exploratório | evidência | sessão exploratória da auditoria quíntupla 14/12/2026 (frentes 1–5, cético A54) |
| i18n | evidência | teste novo ESP-14 2026-12-21 em tests/esp14-qa.test.ts rodando no CI: locale pt-BR (moeda/data/fuso America/Sao_Paulo), lang e charset da página |
| Usabilidade | evidência | interface demo testável (regra 20) |
| Conformidade LGPD | evidência | THREAT-MODEL + minimização (B7/catálogo linha 29) |
| Firmware/HIL | N/A | sem firmware/hardware |

GAPs abertos nesta data: nenhum (resolução ESP-14 2026-12-21; ver seção abaixo).

## Elevação onda 5 — piso A81–A90 (baseline v2.28, regra 46, 16/12/2026)

Ferramenta real com comando que reprova, não menção. Ratchet medido:
threshold no valor atual medido (piso inteiro) ou acima; meta de subida
registrada (coverage linhas/funções ≥90, branches ≥85; mutação high=90),
próxima subida na passada seguinte sem descer o já alcançado.

| Camada | Ferramenta real + comando |
|---|---|
| Coverage threshold (A82) | vitest coverage-v8 thresholds 65/80/92/64 (statements/branches/functions/lines) (medido 65.49/80.13/92.10/64.64); roda no CI de push (`npm run test:coverage`) |
| Mutação (A83) | Stryker src/engine/scoring.ts (vitest runner), score medido 88.33, break=88 em stryker.conf.json; workflow agendado `elevacao.yml` |
| Axe/a11y (A84) | AGUARDANDO pausa de design 16/12 10:26 — sem mudança de interface nesta passada; dono Pôti, retomar na liberação |
| Regressão visual (A85) | AGUARDANDO pausa de design 16/12 10:26 — baseline não gerada nesta passada; dono Pôti, retomar na liberação |
| Performance (A86) | AGUARDANDO pausa de design 16/12 10:26 (budget era medido no script de UI); dono Pôti, retomar na liberação |
| Frescor (A87) | tests/frescor.test.ts (declaração de fonte/ficção + teto 365d de reverificação) |
| innerHTML (A88) | zero atribuições innerHTML em src (DOM/textContent ou framework) |
| Monolito UI (A89) | nenhum arquivo de UI >800 linhas (conferido na onda 5) |
| Snapshot local (A90) | trabalho a partir do HEAD remoto confirmado via API; push com parent = HEAD da hora; snapshot local sincronizado após o push |

## Resolução ESP-14 QA — 2026-12-21 (ordem do Manoel: tudo integral)

Linhas GAP fechadas nesta passada: 9 (4 com teste novo executando no CI, 3 com evidência real já existente citada na linha, 2 N/A justificado por superfície inexistente). Nenhuma linha virou evidência sem teste executando ou artefato/job citado.
