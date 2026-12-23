# Produto: Deepfake Detetive: É real ou deepfake?

Jogo "é real ou deepfake?" em pt-BR: treine ouvido e olho contra voz clonada e vídeo falso com casos brasileiros.

## Persona
Quem sente a dor que este projeto resolve, no contexto de uso real
descrito no README. Sem persona inventada além do uso documentado.

## Métrica de sucesso
A tarefa principal conclui sem erro e sem vazamento: suíte verde,
console limpo, demonstração abrindo e fluxo principal executável de
ponta a ponta por um usuário novo seguindo o "Como usar".

## Critérios de aceite
- Fluxo principal funciona como documentado, com estados de erro claros.
- Nenhum dado sai do dispositivo/serviço sem necessidade declarada
  (ver PRIVACY.md quando aplicável).
- Acessível por teclado, com foco visível e movimento reduzido.
- Regressão coberta por teste automatizado no CI.

## Árvore de oportunidade e solução (OST, A131)

North Star registrada nesta seção: rodadas em que o jogador distingue real de deepfake e nomeia o sinal que entregou o golpe. É definição registrada a partir da dor e das funcionalidades reais deste repositório, sem telemetria afirmada e sem número de uso inventado.

Resultado buscado, ligado à North Star: Quem recebe áudio do parente pedindo Pix reconhece o sinal na hora, porque treinou ouvido e olho antes da urgência real.

Oportunidades, a partir da dor real:

1. Voz clonada já causou prejuízos de dezenas de milhares de reais em casos brasileiros de 2026, sempre com urgência e pedido de Pix.
2. Ninguém treina reconhecimento de deepfake em português, com casos e canais do Brasil.
3. Na hora do golpe não há tempo de pesquisar; ou o sinal é reconhecido de imediato, ou a transferência sai.

Soluções comparadas:

| Solução | Veredito | Motivo |
|---|---|---|
| Jogo com treino rápido, desafio cronometrado, casos reais em texto com fonte e guia de sinais (adotada) | Adotada | Treina áudio, vídeo e mensagem com explicação por rodada e sem fabricar voz de pessoa real. |
| Detector automático em que a pessoa envia o áudio e recebe veredito | Descartada | Prometeria certeza que a técnica não garante e exigiria enviar mídia sensível. |
| Vídeos jogáveis recriando vítimas reais | Descartada | Fabricar voz e imagem de pessoa real repete a violência do golpe. |
| Curso longo em vídeo sobre inteligência artificial generativa | Adiada | Ensina conceito, mas não treina o reflexo de reconhecer o sinal sob pressão. |

Teste de suposição: Suposição: a explicação dos sinais após cada rodada transfere para rodadas novas do mesmo tipo. Teste: medir acerto na primeira metade e na segunda metade do treino rápido em jogadores novos. Limiar declarado como hipótese: segunda metade pelo menos 15 pontos percentuais acima da primeira. Abaixo disso, os sinais são apresentados antes da decisão em modo de aprendizagem.

## Classificação de Kano (A158)

Origem declarada: hipótese registrada a partir do README e das funcionalidades reais do repositório, sem amostra de clientes e sem coeficiente de satisfação ou de insatisfação inventado. Coeficiente só entra quando houver o par de perguntas funcional e disfuncional aplicado a amostra real. Regra: funcionalidade Obrigatória incompleta reprova o lançamento; Indiferente ou Reversa não entram sem justificativa registrada.

| Funcionalidade | Classe de Kano | Justificativa |
|---|---|---|
| Rótulo claro de simulação em áudio sintetizado e ilustração desenhada | Obrigatória | Sem rótulo, o treino fabricaria evidência falsa e confundiria o jogador. |
| Explicação dos sinais depois de cada resposta | Obrigatória | Acertar sem saber por quê não protege no golpe real. |
| Casos reais somente em texto, com fonte | Obrigatória | Caso real virando mídia jogável seria fabricação sobre vítima real. |
| Três tipos de rodada: áudio, vídeo e mensagem | Unidimensional | Cobertura dos canais reais aumenta a transferência do treino. |
| Desafio com tempo, bônus de sequência e recorde local | Unidimensional | Pressão de tempo aproxima o treino da urgência do golpe. |
| Dica que revela o primeiro sinal custando pontos | Atrativa | Ajuda quem travou sem entregar a resposta, mantendo o aprendizado. |
| Guia de sinais para consulta rápida antes de transferir | Atrativa | Vira referência no momento real de dúvida. |
| Coleção de troféus decorativos por modo | Indiferente | Não melhora reconhecimento de sinal. |
| Upload de áudio de familiar para testar clonagem | Reversa | Criaria material de voz real e risco de abuso, o oposto da proteção. |
