# Política de Segurança — Deepfake Detetive

## Como reportar uma vulnerabilidade

**Não abra uma issue pública** para vulnerabilidades de segurança.

Reporte por e-mail para **victorduarterabelo@gmail.com**, com o assunto
`[deepfake-detetive] Vulnerabilidade de segurança`, incluindo:

- descrição do problema e o impacto que você vê;
- passos para reproduzir;
- versão/commit afetado (se souber).

**Prazo de resposta:** até 5 dias úteis para o primeiro retorno.
**Prazo de correção:** vulnerabilidade crítica (P0) em até 24h após a
confirmação; alta, na próxima janela de trabalho. Você será avisado quando
a correção estiver publicada.

## O que este projeto faz com os seus dados

- **Nada.** O jogo é 100% local: não há servidor, conta, cookie de
  rastreamento, telemetria ou envio de dado para lugar nenhum.
- Os áudios do jogo são **sintetizados no seu navegador** (Web Audio API) —
  não há gravação, upload nem envio de voz. Os vídeos são **ilustrações
  desenhadas por código** (canvas) — não há foto nem vídeo de pessoa real.
- Os recordes (pontuação por modo) ficam só no `localStorage` do seu
  navegador. Não há dado pessoal neles — só pontos e contagens.
- Não há upload de arquivo, formulário, login ou qualquer entrada que saia
  do seu navegador.

## O que este projeto NÃO faz

- **Não detecta deepfakes.** O jogo não analisa arquivos seus e não diz se
  um áudio ou vídeo que você recebeu é falso — ele treina você a reconhecer
  os sinais.
- **Não fabrica voz ou vídeo de pessoa real.** Os casos jogáveis são
  fictícios e as amostras são sintéticas; os casos reais aparecem só como
  texto, citados com fonte.

## Segurança do projeto

- Gitleaks bloqueante no CI (histórico completo) + secret scanning e push
  protection habilitados no repositório.
- `npm audit --audit-level=high` bloqueante no CI + Dependabot alerts e
  security updates habilitados.
- SAST bloqueante: Semgrep (ERROR) com SARIF + CodeQL (`security-extended`).
- CSP restritiva via `<meta>`; zero dependência externa em tempo de execução.
- Detalhes e mapa OWASP em [`THREAT-MODEL.md`](THREAT-MODEL.md).
