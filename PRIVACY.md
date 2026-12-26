# Privacidade — Deepfake Detetive — É real ou deepfake?

- **Telemetria de terceiros: nenhuma.** Sem analytics, pixel ou fonte
  externa rastreável na demonstração.
- **Dado local fica local.** O que a interface guarda no navegador
  (localStorage/IndexedDB, quando usa) serve só ao funcionamento no
  próprio dispositivo, com expiração e caminho de apagar/exportar na
  própria interface quando há dado do usuário.
- **Minimização:** só o campo necessário à tarefa; nada de CPF, senha
  ou dado sensível em log, URL ou armazenamento em claro.
- **Base legal e finalidade:** execução da tarefa pedida pelo usuário;
  nenhum compartilhamento com terceiros além do serviço que o próprio
  usuário configurar explicitamente.
- **Direitos:** apagar os dados locais do navegador encerra o
  tratamento local; dúvidas pelo canal do SECURITY.md.

## Registro de tratamento (LGPD, ESP-13)
- Finalidade: executar a tarefa pedida pelo usuário neste produto.
- Base legal: execução de contrato/legítimo interesse conforme o uso;
  dado sensível só com base legal específica declarada na interface.
- Retenção: dado local expira/apaga pelo próprio usuário; sem cópia
  em servidor além do que o serviço configurado por ele exigir.
- Direitos: acesso, correção, exportação e eliminação pelo canal do
  SECURITY.md; encarregado/DPO responde por esse canal.
- IA Aplicada: quando houver modelo/IA, a interface declara uso,
  limites e revisão humana para decisão sobre pessoa.
## Registro do art. 37 conferido no código (ESP-13, 2026-12-26)

Conferência em `src/engine/storage.ts` e `src/engine/game.ts`: o jogo
não pede nome, foto, voz nem conta, e nenhum caso sai do navegador.

| Operação | O que guarda | Para quê | Base legal | Sai do aparelho? | Quanto tempo |
|---|---|---|---|---|---|
| Recordes por modo | Melhor pontuação, acertos e rodadas do treino e do desafio | Mostrar evolução ao jogador | Tarefa pedida pelo jogador (art. 7º, V) | Não, `localStorage` local | Até limpar os dados do site |
| Sessão em andamento | Vereditos e pontos da partida atual, só em memória | Pontuar a rodada | Tarefa pedida pelo jogador (art. 7º, V) | Não | Some ao fechar a aba |

Como não há identificador nem envio, não existe tratamento de dado
pessoal por controlador externo neste produto; o registro declara o
fluxo real em vez de prometer política genérica. Valores lidos do
armazenamento são saneados antes do uso, para recorde adulterado não
virar pontuação impossível.
