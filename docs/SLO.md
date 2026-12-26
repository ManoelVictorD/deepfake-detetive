# SLO e recuperação — Deepfake Detetive — É real ou deepfake?

- **Objetivo:** demonstração/serviço disponível e íntegro; orçamento
  de erro mensal de 1% das verificações de uptime (quando há uptime).
- **Detecção:** workflow de uptime/console do CI; falha abre alerta e
  só fecha com recuperação verificada, nunca por silêncio.
- **Recuperação:** rollback pela release anterior (docs/ROLLBACK.md);
  dado local do usuário não é tocado pela recuperação.
- **Revisão:** SLO e orçamento revistos a cada rotação de especialistas.
## Orçamento de erro e consequência (ESP-10, 2026-12-26)

Aqui o serviço é a sessão de treino no navegador: caso que não carrega,
áudio que não toca ou veredito que pontua errado quebram a lição do
mesmo jeito que página fora do ar. SLO de 99,5% em janela móvel de 30
dias sobre as verificações de disponibilidade e a suíte do motor
(`src/engine`), com orçamento de 0,5% para falha. O mantenedor apura o
consumo a cada rotação de especialistas e anota o número neste arquivo.

Estourado o orçamento, congela o catálogo: nenhum caso novo de áudio,
vídeo ou texto entra, e nenhum ajuste de pontuação é publicado, até a
janela voltar ao limite. Exceções nomeadas: correção urgente de caso
que ensina o sinal errado e correção de segurança. Quem libera a volta
é o mantenedor, com a apuração registrada; monitor quieto não libera.
