/**
 * Dados do Deepfake Detetive.
 *
 * REGRA DE OURO DESTE ARQUIVO: tudo que é jogável é FICTÍCIO — pessoas,
 * vozes, vídeos e mensagens inventados para treino. Nenhum áudio ou vídeo
 * de pessoa real é fabricado, clonado ou reproduzido aqui: as amostras de
 * áudio são sintetizadas no navegador (Web Audio API) e os "quadros de
 * vídeo" são ilustrações desenhadas por código (canvas). Os casos reais
 * aparecem SÓ COMO TEXTO, citados com fonte, na seção "Casos reais".
 *
 * Números citados aqui têm fonte (ver `FACTS` e `REAL_CASES`). Nada é
 * inventado: onde não há verificação, não há número.
 */

export type RoundKind = 'audio' | 'video' | 'texto';
export type Verdict = 'real' | 'fake';

export interface Signal {
  title: string;
  text: string;
}

export interface AudioProfile {
  /** Faixa de voz da amostra sintética. */
  voice: 'grave' | 'aguda';
  /** Contorno de entonação: natural varia, plana é monótona. */
  prosody: 'natural' | 'plana';
  /** Respiração audível entre as frases (só voz real tem). */
  breath: boolean;
  /** Ressonância metálica — artefato típico de voz sintetizada. */
  metallic: boolean;
  /** Sílaba repetida / corte abrupto no fim — artefato típico de clone. */
  glitch: boolean;
}

export type VideoArtifact =
  | 'olhos-assimetricos'
  | 'brincos-diferentes'
  | 'dentes-borrados'
  | 'dedo-extra'
  | 'fundo-deformado'
  | 'pele-plastificada'
  | 'boca-dessincronizada';

export const VIDEO_ARTIFACT_LABELS: Record<VideoArtifact, string> = {
  'olhos-assimetricos': 'Olhos assimétricos',
  'brincos-diferentes': 'Brincos diferentes',
  'dentes-borrados': 'Dentes borrados',
  'dedo-extra': 'Dedo a mais na mão',
  'fundo-deformado': 'Fundo deformado',
  'pele-plastificada': 'Pele plastificada demais',
  'boca-dessincronizada': 'Boca fora de sincronia',
};

export interface PlayableCase {
  id: string;
  kind: RoundKind;
  difficulty: 1 | 2 | 3;
  title: string;
  context: string;
  prompt: string;
  answer: Verdict;
  explanation: string;
  signals: Signal[];
  audioProfile?: AudioProfile;
  artifacts?: VideoArtifact[];
  /** Semente do desenho sintético (varia a ilustração sem mudar o veredito). */
  seed: number;
}

export const FICTIONAL_NOTICE =
  'Caso fictício — situação inventada para treino. Nenhuma pessoa real.';

/** Todos os casos jogáveis são fictícios por desenho. */
export const PLAYABLE_CASES: PlayableCase[] = [
  // ---------------- ÁUDIO ----------------
  {
    id: 'a1',
    kind: 'audio',
    difficulty: 1,
    title: 'Áudio da mãe: "filho, me liga quando puder"',
    context:
      'Você recebe um áudio no WhatsApp da sua mãe, Dona Lúcia (personagem fictícia), ' +
      'pedindo para você ligar quando puder. Ela fala devagar, como sempre.',
    prompt: 'Ouça o áudio com fone de ouvido e decida: é a voz real dela ou uma voz clonada?',
    answer: 'real',
    explanation:
      'É real. A voz respira entre as frases, a entonação sobe e desce conforme o sentido ' +
      'e há uma pequena hesitação no meio — marcas de uma pessoa falando de verdade, ' +
      'não de um modelo lendo um texto. Voz clonada costuma ser plana demais ou perfeita demais.',
    signals: [
      { title: 'Respiração', text: 'Dá para ouvir a respiração entre as frases.' },
      { title: 'Entonação natural', text: 'A voz sobe no começo da pergunta e desce no fim.' },
      { title: 'Hesitação', text: 'Uma pausa no meio da frase, como quem pensa enquanto fala.' },
    ],
    audioProfile: { voice: 'aguda', prosody: 'natural', breath: true, metallic: false, glitch: false },
    seed: 11,
  },
  {
    id: 'a2',
    kind: 'audio',
    difficulty: 1,
    title: 'Áudio do "chefe": "preciso de um Pix urgente"',
    context:
      'Chega um áudio de um número novo, com a foto do seu chefe, Seu Carlos (personagem fictício). ' +
      'A voz diz que está numa reunião e precisa que você faça um Pix urgente para um fornecedor.',
    prompt: 'Ouça o áudio e decida: é a voz real do chefe ou uma voz clonada?',
    answer: 'fake',
    explanation:
      'É falso. A voz é plana do começo ao fim — não há variação de entonação, não há ' +
      'respiração e o áudio termina num corte seco, sem despedida. Some a isso o contexto: ' +
      'número novo + pedido de dinheiro com pressa. É exatamente o roteiro do golpe da voz clonada. ' +
      'Regra de ouro: desligue e confirme por outro canal.',
    signals: [
      { title: 'Voz plana', text: 'A entonação não muda — nem em pergunta, nem em pedido urgente.' },
      { title: 'Sem respiração', text: 'Nenhuma pausa para respirar entre as frases.' },
      { title: 'Corte abrupto', text: 'O áudio termina de repente, sem despedida natural.' },
      { title: 'Contexto', text: 'Número novo + foto conhecida + pedido de Pix com pressa.' },
    ],
    audioProfile: { voice: 'grave', prosody: 'plana', breath: false, metallic: true, glitch: true },
    seed: 22,
  },
  {
    id: 'a3',
    kind: 'audio',
    difficulty: 2,
    title: 'Áudio do "irmão": "o carro tá ótimo, pode transferir"',
    context:
      'Você está negociando um carro anunciado na internet. Um contato com a foto do seu irmão, ' +
      'Paulo (personagem fictício), manda um áudio dizendo que viu o carro e que está tudo certo — ' +
      'é só transferir o valor.',
    prompt: 'Ouça com atenção: a voz confirma o negócio. É real ou clonada?',
    answer: 'fake',
    explanation:
      'É falso. Repare na sílaba repetida no meio da frase e no timbre metálico, como se a voz ' +
      'passasse por um cano. É o mesmo roteiro dos casos reais de 2026: o golpista usa a voz de ' +
      'um parente para "aprovar" a compra do carro e a vítima transfere. Nunca transfira com base ' +
      'só num áudio — ligue para o número que você já tem da pessoa.',
    signals: [
      { title: 'Sílaba repetida', text: 'Uma sílaba se repete no meio da frase — falha de síntese.' },
      { title: 'Timbre metálico', text: 'A voz tem um eco metálico, artificial.' },
      { title: 'Pressa para transferir', text: 'O áudio existe só para empurrar a transferência.' },
    ],
    audioProfile: { voice: 'grave', prosody: 'plana', breath: false, metallic: true, glitch: true },
    seed: 33,
  },
  {
    id: 'a4',
    kind: 'audio',
    difficulty: 2,
    title: 'Áudio da professora avisando da reunião',
    context:
      'A professora Ana (personagem fictícia) manda um áudio no grupo da escola avisando que a ' +
      'reunião de pais mudou de horário. Ela fala rápido, corrige a si mesma no meio e ri.',
    prompt: 'Ouça: é a voz real da professora ou uma imitação?',
    answer: 'real',
    explanation:
      'É real. Ela se corrige no meio da frase ("quinta... quer dizer, sexta"), ri de si mesma ' +
      'e a velocidade varia — a voz acelera no aviso e desacelera no final. Modelos de voz ' +
      'têm dificuldade com autocorreção e riso espontâneo: o que sai é sempre "certinho demais".',
    signals: [
      { title: 'Autocorreção', text: 'Ela erra e corrige a si mesma no meio da frase.' },
      { title: 'Riso espontâneo', text: 'Um riso curto e natural no fim.' },
      { title: 'Ritmo variável', text: 'A velocidade muda conforme o trecho.' },
    ],
    audioProfile: { voice: 'aguda', prosody: 'natural', breath: true, metallic: false, glitch: false },
    seed: 44,
  },
  {
    id: 'a5',
    kind: 'audio',
    difficulty: 3,
    title: 'Ligação do "banco": "confirme seus dados"',
    context:
      'Você atende uma ligação. A voz se apresenta como atendente do seu banco e pede que você ' +
      'confirme seus dados para "desbloquear" a conta. A voz parece profissional e calma.',
    prompt: 'A voz parece convincente. É um atendente real ou uma voz gerada?',
    answer: 'fake',
    explanation:
      'É falso. A voz é calma e profissional, mas é perfeita demais: cada frase tem exatamente ' +
      'o mesmo ritmo, não há ruído de ambiente de call center e não há respiração. E o conteúdo ' +
      'entrega: banco de verdade não pede confirmação de dados por ligação — é o golpe do falso ' +
      'atendente. Desligue e ligue você para o número oficial do banco.',
    signals: [
      { title: 'Ritmo perfeito', text: 'Todas as frases têm a mesma duração e o mesmo ritmo.' },
      { title: 'Silêncio limpo demais', text: 'Nenhum ruído de fundo — nem teclado, nem outras vozes.' },
      { title: 'Pedido indevido', text: 'Banco não pede dado sensível por ligação.' },
    ],
    audioProfile: { voice: 'grave', prosody: 'plana', breath: false, metallic: true, glitch: false },
    seed: 55,
  },
  {
    id: 'a6',
    kind: 'audio',
    difficulty: 3,
    title: 'Áudio do amigo contando do churrasco',
    context:
      'Seu amigo Rafael (personagem fictício) manda um áudio animado convidando para o churrasco ' +
      'de sábado. Ele fala alto, interrompe a si mesmo para lembrar do endereço e há barulho de ' +
      'rua ao fundo.',
    prompt: 'É o Rafael de verdade ou uma voz montada?',
    answer: 'real',
    explanation:
      'É real. O áudio tem tudo o que a síntese ainda erra: barulho de rua ao fundo, volume que ' +
      'sobe e desce, uma interrupção no meio da frase para lembrar o endereço e a respiração ' +
      'ofegante de quem fala andando. Golpista não se dá ao trabalho de simular ambiente — e o ' +
      'modelo também não consegue com naturalidade.',
    signals: [
      { title: 'Ambiente real', text: 'Barulho de rua ao fundo, variando com o movimento.' },
      { title: 'Volume irregular', text: 'A voz fica mais alta e mais baixa conforme ele anda.' },
      { title: 'Interrupção natural', text: 'Ele para no meio para lembrar do endereço.' },
    ],
    audioProfile: { voice: 'grave', prosody: 'natural', breath: true, metallic: false, glitch: false },
    seed: 66,
  },

  // ---------------- VÍDEO ----------------
  {
    id: 'v1',
    kind: 'video',
    difficulty: 1,
    title: 'Vídeo do "especialista" prometendo investimento',
    context:
      'Um vídeo circula no Instagram: um "especialista" promete ganhos de R$ 3 mil por semana ' +
      'com uma plataforma nova. O rosto parece conhecido, mas a fala não combina com a boca.',
    prompt: 'Observe o quadro do vídeo: é uma gravação real ou um deepfake?',
    answer: 'fake',
    explanation:
      'É falso. Olhe os detalhes: um olho está mais baixo que o outro, os brincos são diferentes ' +
      'um do outro e o quadro atrás da pessoa está torto, como se tivesse derretido. Deepfake ' +
      'erra nos detalhes que ninguém olha — e o roteiro é clássico: promessa de ganho fácil com ' +
      'investimento. Autoridade de verdade não vende retorno garantido em rede social.',
    signals: [
      { title: 'Olhos assimétricos', text: 'Um olho está mais baixo e maior que o outro.' },
      { title: 'Brincos diferentes', text: 'Cada orelha tem um brinco de formato diferente.' },
      { title: 'Fundo deformado', text: 'O quadro na parede está torto e derretido nas bordas.' },
    ],
    artifacts: ['olhos-assimetricos', 'brincos-diferentes', 'fundo-deformado'],
    seed: 101,
  },
  {
    id: 'v2',
    kind: 'video',
    difficulty: 1,
    title: 'Vídeo da vizinha mostrando a feira',
    context:
      'Sua vizinha, Dona Marta (personagem fictícia), grava um vídeo curto mostrando as frutas ' +
      'da feira e chamando todo mundo para aproveitar a promoção do dia.',
    prompt: 'É uma gravação real ou um vídeo gerado?',
    answer: 'real',
    explanation:
      'É real. Tudo é consistente: os dois olhos estão alinhados, os brincos são iguais, o fundo ' +
      'está reto e a pele tem textura — poros, sombras, imperfeições leves. Vídeo gerado tende a ' +
      'ser "perfeito demais": pele plastificada, simetria estranha e fundo que derrete nas bordas.',
    signals: [
      { title: 'Simetria natural', text: 'Olhos alinhados e brincos iguais.' },
      { title: 'Pele com textura', text: 'Dá para ver poros e sombras naturais.' },
      { title: 'Fundo consistente', text: 'As linhas do fundo estão retas e firmes.' },
    ],
    seed: 102,
  },
  {
    id: 'v3',
    kind: 'video',
    difficulty: 2,
    title: 'Vídeo de "autoridade" anunciando auxílio',
    context:
      'Um vídeo mostra uma autoridade anunciando um novo auxílio do governo, com link para cadastro. ' +
      'A imagem é nítida, mas alguma coisa na boca e na pele incomoda.',
    prompt: 'Observe a boca e a pele: é real ou manipulado?',
    answer: 'fake',
    explanation:
      'É falso. Os dentes estão borrados — o modelo não sabe desenhar dente —, a boca não ' +
      'acompanha a fala e a pele parece plástico, sem um poro sequer. E o conteúdo entrega: ' +
      'auxílio de governo não é anunciado por vídeo com link de cadastro em rede social; o canal ' +
      'oficial é o site do governo. Confira sempre no canal oficial antes de clicar.',
    signals: [
      { title: 'Dentes borrados', text: 'Os dentes estão desfocados e sem forma definida.' },
      { title: 'Boca dessincronizada', text: 'O movimento da boca não acompanha as palavras.' },
      { title: 'Pele plastificada', text: 'Pele lisa demais, sem textura nenhuma.' },
    ],
    artifacts: ['dentes-borrados', 'boca-dessincronizada', 'pele-plastificada'],
    seed: 103,
  },
  {
    id: 'v4',
    kind: 'video',
    difficulty: 2,
    title: 'Vídeo do professor explicando a lição',
    context:
      'O professor João (personagem fictício) grava um vídeo curto explicando a lição de casa. ' +
      'Ele gesticula com as mãos enquanto fala e o fundo é a estante da sala dele.',
    prompt: 'Observe as mãos e o fundo: é real ou gerado?',
    answer: 'real',
    explanation:
      'É real. As mãos têm cinco dedos cada, com articulações naturais; os livros da estante ' +
      'têm lombadas legíveis e retas; a pele tem textura e a luz cai de forma consistente. ' +
      'Mãos são o calcanhar de Aquiles do vídeo gerado — dedo a mais, dedo fundido ou mão ' +
      'deformada aparecem com frequência.',
    signals: [
      { title: 'Mãos corretas', text: 'Cinco dedos, articulações naturais.' },
      { title: 'Fundo legível', text: 'Livros com lombadas retas e texto coerente.' },
      { title: 'Luz consistente', text: 'Sombras caem para o mesmo lado no rosto e no fundo.' },
    ],
    seed: 104,
  },
  {
    id: 'v5',
    kind: 'video',
    difficulty: 3,
    title: 'Vídeo da "influenciadora" vendendo curso',
    context:
      'Uma influenciadora anuncia um curso que "muda sua vida em 30 dias", com depoimento em vídeo. ' +
      'A imagem é bonita e profissional — mas olhe com calma.',
    prompt: 'A imagem é bonita. Mas é real ou gerada?',
    answer: 'fake',
    explanation:
      'É falso — e este é o nível difícil: à primeira vista, parece perfeito. Mas a mão levantada ' +
      'tem seis dedos, um olho está deslocado e os brincos não combinam. Vídeo gerado bom engana ' +
      'no primeiro olhar; o treino é parar o dedo e olhar os detalhes: mãos, olhos, orelhas, fundo. ' +
      'E desconfiar do roteiro: promessa de transformação rápida + link de pagamento = sinal de alerta.',
    signals: [
      { title: 'Dedo a mais', text: 'A mão levantada tem seis dedos.' },
      { title: 'Olhos assimétricos', text: 'Um olho está deslocado em relação ao outro.' },
      { title: 'Brincos diferentes', text: 'Os brincos não combinam entre si.' },
    ],
    artifacts: ['dedo-extra', 'olhos-assimetricos', 'brincos-diferentes'],
    seed: 105,
  },
  {
    id: 'v6',
    kind: 'video',
    difficulty: 3,
    title: 'Vídeo da avó mandando parabéns',
    context:
      'Sua avó, Dona Cida (personagem fictícia), grava um vídeo de parabéns para o neto. Ela está ' +
      'na cozinha, com a luz da janela, e o vídeo treme um pouco porque ela segura o celular com ' +
      'a mão.',
    prompt: 'É a avó de verdade ou um vídeo montado?',
    answer: 'real',
    explanation:
      'É real. O vídeo treme levemente, a luz da janela muda conforme uma nuvem passa, as mãos ' +
      'têm cinco dedos e as rugas são assimétricas e naturais. Vídeo gerado é estável demais, ' +
      'iluminado demais e simétrico demais. A imperfeição — tremor, luz que muda, ruga torta — ' +
      'é, aqui, a prova de realidade.',
    signals: [
      { title: 'Imperfeição natural', text: 'Tremor leve de quem segura o celular.' },
      { title: 'Luz que muda', text: 'A claridade varia como a luz de uma janela real.' },
      { title: 'Rugas assimétricas', text: 'As marcas do rosto não são simétricas.' },
    ],
    seed: 106,
  },

  // ---------------- TEXTO ----------------
  {
    id: 't1',
    kind: 'texto',
    difficulty: 1,
    title: 'Mensagem do "banco": conta bloqueada',
    context:
      'Mensagem no WhatsApp: "BANCO ALERTA: sua conta será BLOQUEADA em 2h por movimentação ' +
      'suspeita. Regularize agora: bit.ly/banco-seguro-99. Não responda esta mensagem."',
    prompt: 'Leia a mensagem: é do banco de verdade ou golpe?',
    answer: 'fake',
    explanation:
      'É golpe. Três sinais juntos: urgência ("em 2h"), ameaça ("será BLOQUEADA") e link ' +
      'encurtado que não é o site do banco. Banco de verdade não manda link por WhatsApp para ' +
      'desbloquear conta — ele pede para você abrir o aplicativo oficial. Regra: nunca clique ' +
      'em link de mensagem; abra o app você mesmo.',
    signals: [
      { title: 'Urgência', text: '"em 2h" — pressa é a ferramenta do golpista.' },
      { title: 'Link encurtado', text: 'O link não mostra o endereço real do banco.' },
      { title: 'Ameaça', text: '"BLOQUEADA" em maiúsculas para assustar.' },
    ],
    seed: 201,
  },
  {
    id: 't2',
    kind: 'texto',
    difficulty: 1,
    title: 'Mensagem da escola: reunião remarcada',
    context:
      'Mensagem no grupo da escola: "Bom dia, famílias! A reunião de pais foi remarcada para ' +
      'quinta-feira, às 19h, no auditório. Qualquer dúvida, falem com a secretaria. — Equipe Escola Horizonte"',
    prompt: 'É uma mensagem legítima ou golpe?',
    answer: 'real',
    explanation:
      'É legítima. Não há link, não há pedido de dado ou de dinheiro, não há urgência e a ' +
      'mensagem indica um canal oficial (a secretaria) para tirar dúvida. Mensagem real informa; ' +
      'mensagem de golpe pressiona e pede clique.',
    signals: [
      { title: 'Sem link', text: 'Nenhum endereço para clicar.' },
      { title: 'Sem pedido', text: 'Não pede dado, senha nem dinheiro.' },
      { title: 'Canal oficial', text: 'Indica a secretaria para confirmar.' },
    ],
    seed: 202,
  },
  {
    id: 't3',
    kind: 'texto',
    difficulty: 2,
    title: 'Mensagem: "você ganhou R$ 5 mil"',
    context:
      'SMS: "PARABÉNS! Você foi selecionado(a) para receber R$ 5.000,00 do programa de fidelidade. ' +
      'Resgate em: premio-rapido.site/resgate. Válido só hoje!"',
    prompt: 'Prêmio ou golpe?',
    answer: 'fake',
    explanation:
      'É golpe. Prêmio que você não disputou, valor redondo, prazo de "só hoje" e um domínio ' +
      'estranho (.site) que não é de nenhuma empresa conhecida. O roteiro é sempre o mesmo: ' +
      'a promessa de dinheiro fácil faz a pessoa clicar sem pensar — e o link rouba dados ou ' +
      'instala algo no celular.',
    signals: [
      { title: 'Prêmio sem disputa', text: 'Você não participou de sorteio nenhum.' },
      { title: 'Domínio estranho', text: '".site" não é o site de nenhuma empresa conhecida.' },
      { title: 'Prazo falso', text: '"Só hoje" para você não ter tempo de pensar.' },
    ],
    seed: 203,
  },
  {
    id: 't4',
    kind: 'texto',
    difficulty: 2,
    title: 'Mensagem da farmácia: entrega confirmada',
    context:
      'Mensagem da farmácia do bairro: "Olá, seu pedido nº 4821 saiu para entrega e chega hoje ' +
      'até as 18h. Acompanhe pelo nosso aplicativo. Obrigado!"',
    prompt: 'É a farmácia de verdade ou golpe?',
    answer: 'real',
    explanation:
      'É legítima. A mensagem cita um pedido com número, dá um horário, não tem link e não pede ' +
      'nada — nem dado, nem pagamento, nem código. Golpe de entrega sempre pede alguma coisa: ' +
      'uma "taxa", um código, um clique. Mensagem que só informa, sem pedir nada, é o padrão do ' +
      'comércio real.',
    signals: [
      { title: 'Número do pedido', text: 'Cita um pedido específico que você consegue conferir.' },
      { title: 'Sem link', text: 'Manda acompanhar pelo aplicativo oficial, sem endereço clicável.' },
      { title: 'Nada pedido', text: 'Não pede dado, código nem pagamento.' },
    ],
    seed: 204,
  },
  {
    id: 't5',
    kind: 'texto',
    difficulty: 3,
    title: '"Oi, mãe, troquei de número" — pedido de Pix',
    context:
      'WhatsApp de um número novo, com a foto do seu filho: "Oi mãe, troquei de número, salva aí. ' +
      'Preciso de um Pix de R$ 800 agora, depois te explico. Não liga, tô sem sinal."',
    prompt: 'É seu filho ou golpe?',
    answer: 'fake',
    explanation:
      'É golpe — o famoso golpe do falso parente. Os sinais: número novo, pedido de dinheiro com ' +
      'pressa e a proibição de ligar ("não liga"). É assim que o golpista evita que você confirme ' +
      'a voz. A defesa é simples: ligue para o número antigo do seu filho, ou pergunte algo que ' +
      'só ele saberia. Combine uma palavra-chave com a família para estes casos.',
    signals: [
      { title: 'Número novo', text: 'O contato chega por um número que você não conhece.' },
      { title: '"Não liga"', text: 'O golpista proíbe a confirmação por voz.' },
      { title: 'Pressa', text: '"agora" — sem tempo para pensar ou conferir.' },
    ],
    seed: 205,
  },
  {
    id: 't6',
    kind: 'texto',
    difficulty: 3,
    title: 'Aviso do condomínio: manutenção da água',
    context:
      'Aviso no grupo do condomínio: "Prezados moradores, haverá manutenção na caixa d\'água ' +
      'nesta sexta-feira, das 8h às 12h. Reservem água. Dúvidas com o síndico, Sr. Antônio, no ' +
      'apartamento 102. — Administração"',
    prompt: 'É um aviso real ou golpe?',
    answer: 'real',
    explanation:
      'É real. O aviso é específico (dia, horário, motivo), indica uma pessoa e um lugar para ' +
      'confirmar (síndico, apartamento 102) e não pede clique, dado ou pagamento. Golpe precisa ' +
      'que você aja sem conferir — por isso ele nunca indica um caminho de confirmação offline.',
    signals: [
      { title: 'Detalhe verificável', text: 'Dia, horário e local que você pode conferir.' },
      { title: 'Confirmação offline', text: 'Indica o síndico e o apartamento — dá para bater na porta.' },
      { title: 'Nada pedido', text: 'Não pede clique, dado nem dinheiro.' },
    ],
    seed: 206,
  },
];

/** Casos reais citados COMO TEXTO, com fonte. Nenhum deles vira mídia jogável. */
export interface RealCase {
  id: string;
  city: string;
  date: string;
  amount: string;
  summary: string;
  source: string;
  url: string;
}

export const REAL_CASES: RealCase[] = [
  {
    id: 'picos',
    city: 'Picos/PI',
    date: 'ago/2026 (reportado pelo g1 Piauí em 13/08/2026)',
    amount: 'mais de R$ 56 mil',
    summary:
      'Um influenciador negociava um carro anunciado na internet e pediu ao tio, que mora em ' +
      'Fortaleza, para vistoriar o veículo. Criminosos entraram em contato por um número novo, ' +
      'com a foto do tio, e mandaram áudios com a voz dele — gerada por IA — dizendo que o carro ' +
      'estava em bom estado e que era para transferir o dinheiro. Ele transferiu e só depois, ' +
      'ligando para o número verdadeiro do tio, descobriu o golpe.',
    source: 'g1 Piauí, 13/08/2026 (registro do caso)',
    url: 'https://nope.net/incidents/2026-picos-piaui-ai-voice-clone-uncle-car-purchase-fraud',
  },
  {
    id: 'campo-grande',
    city: 'Campo Grande/MS',
    date: 'set/2026 (reportado pelo g1 MS e TV Morena em 19/09/2026)',
    amount: 'cerca de R$ 28 mil',
    summary:
      'O dono de uma oficina negociava um carro e passou o contato do irmão para vistoriar o ' +
      'veículo. Os golpistas se passaram pelo irmão, mandaram mensagens e áudios com a voz dele ' +
      'clonada por IA confirmando a compra — e um vídeo. Ele fez o Pix de cerca de R$ 28 mil e ' +
      'o contato foi bloqueado. Uma segunda família escapou do mesmo golpe conferindo direto ' +
      'com a filha.',
    source: 'g1 MS / TV Morena, 19/09/2026 (registro do caso)',
    url: 'https://nope.net/incidents/2026-campo-grande-ms-ai-voice-clone-brother-car-purchase-pix-fraud',
  },
  {
    id: 'feira-de-santana',
    city: 'Feira de Santana/BA',
    date: 'out/2026 (relatado ao g1)',
    amount: 'R$ 16 mil',
    summary:
      'Um pastor tentava comprar um carro anunciado no Facebook. O golpista pediu ao cunhado dele ' +
      'que mandasse áudios, com a desculpa de que não conseguia ler mensagens, e usou essas ' +
      'gravações para imitar a voz do cunhado e "aprovar" o negócio. A vítima transferiu R$ 16 mil. ' +
      'A clonagem por IA é a suspeita relatada pela vítima; a Polícia Civil investiga.',
    source: 'g1 (via Acorda Cidade); relato compilado em aigc.com.br',
    url: 'https://www.aigc.com.br/blog/golpes-com-ia-voz-clonada-video-falso',
  },
  {
    id: 'lupa-tarcisio',
    city: 'Brasil (anúncios no Facebook e Instagram)',
    date: '03/09/2026',
    amount: 'promessa de R$ 3 mil a R$ 5 mil por semana, com R$ 550 iniciais',
    summary:
      'A Agência Lupa verificou um deepfake do governador de São Paulo, Tarcísio de Freitas, ' +
      'usado em anúncios pagos para promover uma falsa plataforma de investimento, a "Boost 2U Axid". ' +
      'O vídeo original era uma entrevista à CNN Brasil de 12/08/2022, que não menciona investimento. ' +
      'A plataforma não tem registro na CVM e a página que imitava uma reportagem do g1 usava um ' +
      'domínio criado em 21/04/2026, diferente do oficial.',
    source: 'Agência Lupa, 03/09/2026',
    url: 'https://www.agencialupa.org/verificacao/2026/09/03/deepfake-de-tarcisio-e-usado-para-promover-falsa-plataforma-de-investimento/',
  },
];

/** Números de contexto — todos com fonte. Usados no jogo e no README. */
export interface Fact {
  text: string;
  source: string;
}

export const FACTS: Fact[] = [
  {
    text: 'Os golpes digitais causaram R$ 21,2 bilhões de prejuízo no Brasil, com 16,5 milhões de vítimas e média de R$ 1.287 por pessoa.',
    source: 'GASA, "O Estado dos Golpes no Brasil 2026" (mar/2025–fev/2026, divulgado ago/2026)',
  },
  {
    text: '64% das abordagens de golpe chegam pelo WhatsApp; 40% das vítimas só perceberam o golpe quando alguém as avisou.',
    source: 'GASA, "O Estado dos Golpes no Brasil 2026"',
  },
  {
    text: 'Só 42% dos brasileiros confiam na própria capacidade de reconhecer uma fraude.',
    source: 'GASA, "O Estado dos Golpes no Brasil 2026"',
  },
  {
    text: 'As fraudes com deepfake cresceram 126% no Brasil.',
    source: 'Sumsub, Identity Fraud Report 2025–2026',
  },
  {
    text: 'A ANPD publicou o Radar Tecnológico nº 6 sobre deepfakes em 2026.',
    source: 'ANPD, Radar Tecnológico nº 6 (deepfakes, 2026)',
  },
];

/** Perguntas do quiz "Casos reais" — tudo respondível a partir de REAL_CASES. */
export interface RealCaseQuiz {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const REAL_CASE_QUIZ: RealCaseQuiz[] = [
  {
    question: 'Quanto a vítima de Picos/PI perdeu no golpe da voz clonada?',
    options: ['R$ 1,6 mil', 'R$ 16 mil', 'Mais de R$ 56 mil', 'R$ 560 mil'],
    correctIndex: 2,
    explanation:
      'Mais de R$ 56 mil. O golpe usou áudios com a voz do tio da vítima, gerada por IA, para "aprovar" a compra de um carro.',
  },
  {
    question: 'Como a segunda família de Campo Grande/MS escapou do mesmo golpe?',
    options: [
      'Desligou o celular',
      'Conferiu direto com a filha, por outro canal',
      'Pagou só metade do valor',
      'Denunciou o anúncio',
    ],
    correctIndex: 1,
    explanation:
      'Conferindo direto com a pessoa, por outro canal. É a defesa que funciona: nunca confie só no áudio que chegou.',
  },
  {
    question: 'No caso de Feira de Santana/BA, como o golpista conseguiu a voz do cunhado?',
    options: [
      'Gravou uma ligação',
      'Pediu áudios ao cunhado, dizendo que não conseguia ler mensagens',
      'Copiou áudios do Instagram',
      'Usou uma gravação antiga da família',
    ],
    correctIndex: 1,
    explanation:
      'Ele pediu áudios ao cunhado com a desculpa de que não conseguia ler mensagens — e usou as gravações para imitar a voz.',
  },
  {
    question: 'O que a Lupa descobriu sobre a falsa plataforma "Boost 2U Axid"?',
    options: [
      'Ela tinha registro na CVM',
      'O vídeo original era uma entrevista de 2022, sem menção a investimento',
      'O governador confirmou o investimento',
      'A plataforma devolvia o dinheiro de verdade',
    ],
    correctIndex: 1,
    explanation:
      'O vídeo original era uma entrevista à CNN Brasil de 12/08/2022. A plataforma não tem registro na CVM e a página imitava uma reportagem do g1.',
  },
];

/** Guia de sinais — o que o jogador aprende a observar. */
export interface SignalGroup {
  title: string;
  intro: string;
  items: string[];
}

export const SIGNAL_GUIDE: SignalGroup[] = [
  {
    title: 'No áudio — ouça',
    intro: 'Voz clonada erra no que a voz humana faz sem pensar.',
    items: [
      'Entonação plana: a voz não sobe nem desce conforme o sentido da frase.',
      'Sem respiração: não há pausa para respirar entre as frases.',
      'Timbre metálico ou eco estranho, como se a voz passasse por um cano.',
      'Sílaba repetida ou corte abrupto no meio ou no fim do áudio.',
      'Ritmo perfeito demais: todas as frases com a mesma duração.',
      'Falta o ambiente: nenhum barulho de fundo, nenhuma interrupção natural.',
    ],
  },
  {
    title: 'No vídeo — olhe',
    intro: 'Deepfake erra nos detalhes que ninguém olha.',
    items: [
      'Olhos assimétricos ou que não piscam no ritmo natural.',
      'Brincos, orelhas ou mãos diferentes de um lado para o outro.',
      'Dentes borrados ou boca que não acompanha a fala.',
      'Pele plastificada demais, sem poros nem imperfeições.',
      'Mãos com dedo a mais, dedo fundido ou deformado.',
      'Fundo que derrete: quadros tortos, texto ilegível, linhas que se movem.',
    ],
  },
  {
    title: 'Na mensagem — leia',
    intro: 'O golpe de texto não precisa de IA: precisa de pressa.',
    items: [
      'Urgência: "agora", "em 2h", "só hoje" — pressa é a ferramenta do golpe.',
      'Ameaça: "conta bloqueada", "nome sujo", "processo".',
      'Link que não é o site oficial — encurtado ou com domínio estranho.',
      'Pedido de dado, senha, código ou Pix.',
      'Número novo se passando por alguém que você conhece — e a proibição de ligar.',
    ],
  },
  {
    title: 'A regra de ouro — faça',
    intro: 'Nenhum sinal sozinho prova nada. O que protege é o hábito.',
    items: [
      'Desligue e confirme por outro canal: ligue para o número que você já tem da pessoa.',
      'Combine uma palavra-chave com a família — só vocês sabem.',
      'Nunca transfira dinheiro com base só num áudio ou num vídeo.',
      'Banco e governo não pedem dado, senha ou Pix por ligação ou WhatsApp.',
      'Autoridade de verdade não vende investimento com retorno garantido em rede social.',
    ],
  },
];
