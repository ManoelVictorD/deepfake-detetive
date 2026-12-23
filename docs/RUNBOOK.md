# Runbook de operação: Deepfake Detetive

Procedimento de operação derivado do README, dos workflows em
`.github/workflows/` e de `docs/ROLLBACK.md` e `docs/SLO.md` deste
repositório. Sem endpoint, contato ou etapa inventados: o que não
existe aqui não está neste roteiro.

## Escopo

Jogo educativo em pt-BR para treinar ouvido e olho contra voz clonada e video falso, com casos brasileiros, treino rápido, desafio com relógio, casos reais com fontes e guia de sinais. Tudo no navegador, sem conta e sem enviar dado, conforme o README.

## Subida local

- `npm ci --ignore-scripts` e `npm run dev` sobem o desenvolvimento
  com hot reload; `npm run build` gera `dist/` e `npm run preview`
  serve o build em `http://localhost:4173/deepfake-detetive/`.
- Verificação: `npm test`, `npm run lint` e `npm run check:console`,
  que sobe o preview e percorre o jogo, conforme o README.

## Publicação

- Push na `main` dispara `.github/workflows/pages.yml` (Deploy GitHub
  Pages), publicando https://manoelvictord.github.io/deepfake-detetive/ .
- Release sai por tag no padrão `v*.*.*`, pelo workflow `release.yml`.

## Saúde e verificação

- `uptime.yml` roda de hora em hora (cron `0 * * * *`) contra o site
  publicado; `docs/SLO.md` fixa orçamento de erro mensal de 1% das
  verificações de uptime.
- Antes de publicar: suite verde, console silenciosó e conferência do
  veredito de cada rodada em texto, nunca só na cor do banner de
  retorno nem na dos botões real e falso.

## Incidente

- Casó real sem fonte, veredito trocado ou explicação de sinal errada: traté como incidente grave, porque o jogo ensina a decidir antes de transferir; corrija o casó com a fonte citada e teste de regressão, e republique na mesma passada.
- Registre o que foi observado, o commit em produção e o horário
  antes de corrigir; correção entra pelo fluxo normal, com CI verde,
  nunca por edição direta no artefato publicado.
- Vulnerabilidade ou segredo exposto nunca vai para issue pública:
  siga o canal privado de `SECURITY.md` e o roteiro de
  `INCIDENT-RESPONSE.md` quando ele existir na raiz.

## Rollback

- Identifique a última release ou tag boa em GitHub Releases.
- Restaure o artefato dela (no Pages, redeploy do commit da tag; em
  serviço ou binário, a imagem ou o instalador da release), sem tocar
  dado do usuário, conforme `docs/ROLLBACK.md`.
- Verifique depois da restauração: página ou serviço abrindo, console
  limpo e suíte verde no commit restaurado.
- Registre causa e correção no `CHANGELOG.md` antes de nova release.

## Contatos e papéis

- Mantenedor: conta `ManoelVictorD` no GitHub, dona deste repositório.
- Dúvida de uso e bug: templates de issue do repositório, sem dado
  pessoal nem segredo, conforme `SUPPORT.md`.
- Segurança: somente o relato privado descrito em `SECURITY.md`.
- Não há plantão, telefone nem e-mail de suporte publicados neste
  repositório; não prometa prazo de resposta que não esteja em
  `SUPPORT.md` ou `docs/SLO.md`.
