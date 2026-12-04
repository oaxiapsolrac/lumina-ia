import type { Avatar } from './avatar';

/**
 * Perfis do painel "Mulheres Inspiradoras em STEM", em ordem de nascimento.
 * Textos escritos para o Universo DELLAS a partir de fontes públicas (Wikipédia, Prêmio Nobel, NASA, Embrapa, BBC).
 * Links conferidos em dezembro de 2026. Para incluir alguém, acrescente um item: a grade monta as linhas de três.
 */
export interface Perfil {
  id: string;
  nome: string;
  /** Anos de vida, ou o de nascimento; fica de fora quando as fontes não concordam */
  anos?: string;
  pais: string;
  area: string;
  /** Uma frase, no cartão da grade */
  resumo: string;
  /** Parágrafos da biografia */
  biografia: string[];
  /** Página sobre ela, aberta em nova aba */
  link?: { rotulo: string; url: string };
  avatar: Avatar;
}

const PELE = { clara: '#f2d3c0', clara2: '#ecc9a8', media: '#d6a27c', morena: '#c8916b', escura: '#8a5a3e', escura2: '#7a4b33', escura3: '#6e4630' };
const FUNDO = {
  ameixa: ['#c06c84', '#6c567b'],
  azul: ['#6f9cc4', '#355c7d'],
  coral: ['#f8a0aa', '#c06c84'],
  lilas: ['#9a83ab', '#6c567b'],
  mar: ['#355c7d', '#6c567b']
} satisfies Record<string, [string, string]>;

export const PERFIS: Perfil[] = [
  {
    id: 'ada-lovelace',
    nome: 'Ada Lovelace',
    anos: '1815–1852',
    pais: 'Reino Unido',
    area: 'Matemática',
    resumo: 'Escreveu o que é considerado o primeiro programa de computador, em 1843.',
    biografia: [
      'Augusta Ada King, condessa de Lovelace, nasceu em Londres. Era filha do poeta Lord Byron e de Annabella Milbanke, que a incentivou a estudar matemática e ciências desde pequena.',
      'Aos 17 anos conheceu o inventor Charles Babbage e se encantou pela Máquina Analítica, um computador mecânico que ele projetava. Em 1843 traduziu um artigo sobre a máquina e acrescentou notas próprias, bem maiores que o texto original. Numa delas descreveu um algoritmo para calcular os números de Bernoulli, considerado o primeiro programa de computador publicado.',
      'Ada também previu que máquinas assim poderiam ir além das contas e trabalhar com símbolos, e até compor música. A linguagem de programação Ada leva o seu nome, e o Dia de Ada Lovelace, na segunda terça-feira de outubro, celebra as mulheres na ciência.'
    ],
    link: { rotulo: 'Ler mais na Wikipédia', url: 'https://pt.wikipedia.org/wiki/Ada_Lovelace' },
    avatar: { penteado: 'coque', pele: PELE.clara, cabelo: '#3b2a20', roupa: '#6c567b', fundo: FUNDO.coral }
  },
  {
    id: 'marie-curie',
    nome: 'Marie Curie',
    anos: '1867–1934',
    pais: 'Polônia e França',
    area: 'Física e química',
    resumo: 'Primeira mulher a ganhar um Nobel e única pessoa premiada em duas ciências diferentes.',
    biografia: [
      'Maria Skłodowska nasceu em Varsóvia, quando a Polônia estava sob domínio russo e as mulheres não podiam entrar na universidade. Estudou em cursos clandestinos e, em 1891, mudou-se para Paris para estudar física e matemática na Sorbonne.',
      'Com o marido, Pierre Curie, pesquisou a radioatividade, nome que ela mesma criou, e descobriu dois elementos químicos: o polônio, batizado em homenagem à Polônia, e o rádio. Recebeu o Nobel de Física em 1903, com Pierre e Henri Becquerel, e o Nobel de Química em 1911.',
      'Foi a primeira mulher a dar aulas como professora na Universidade de Paris. Na Primeira Guerra Mundial, montou unidades móveis de raio X que atenderam soldados feridos perto das frentes de batalha. Morreu em 1934, de uma anemia provavelmente causada pelos anos de exposição à radiação.'
    ],
    link: { rotulo: 'Biografia no site do Prêmio Nobel', url: 'https://www.nobelprize.org/prizes/physics/1903/marie-curie/biographical/' },
    avatar: { penteado: 'coque', pele: PELE.clara, cabelo: '#5a4535', roupa: '#355c7d', fundo: FUNDO.lilas }
  },
  {
    id: 'grace-hopper',
    nome: 'Grace Hopper',
    anos: '1906–1992',
    pais: 'Estados Unidos',
    area: 'Computação',
    resumo: 'Criou o primeiro compilador e abriu caminho para o COBOL, linguagem usada até hoje.',
    biografia: [
      'Grace Brewster Murray Hopper nasceu em Nova York e fez doutorado em matemática na Universidade Yale, em 1934, algo raro para uma mulher na época. Na Segunda Guerra Mundial entrou para a reserva da Marinha dos Estados Unidos e foi programar o Harvard Mark I, um dos primeiros computadores.',
      'Em 1952 criou o A-0, considerado o primeiro compilador: um programa que traduz instruções escritas por pessoas para a linguagem da máquina. Defendia que se programasse com palavras parecidas com o inglês, ideia que levou à linguagem FLOW-MATIC e, depois, ao COBOL, ainda usado por bancos e governos.',
      'Ajudou a popularizar a palavra "bug" para falhas de computador, depois que sua equipe encontrou uma mariposa presa dentro do Mark II, em 1947. Chegou ao posto de contra-almirante e recebeu, depois de morrer, a Medalha Presidencial da Liberdade, em 2016.'
    ],
    link: { rotulo: 'Ler mais na Wikipédia', url: 'https://pt.wikipedia.org/wiki/Grace_Hopper' },
    avatar: { penteado: 'curto', pele: PELE.clara, cabelo: '#c9c4be', roupa: '#355c7d', fundo: FUNDO.azul }
  },
  {
    id: 'hedy-lamarr',
    nome: 'Hedy Lamarr',
    anos: '1914–2000',
    pais: 'Áustria e Estados Unidos',
    area: 'Invenção',
    resumo: 'Atriz de Hollywood que inventou uma técnica de rádio que inspirou o Wi-Fi e o Bluetooth.',
    biografia: [
      'Hedwig Eva Maria Kiesler nasceu em Viena e se tornou uma das atrizes mais famosas de Hollywood nos anos 1930 e 1940. Longe das câmeras, passava o tempo livre inventando.',
      'Na Segunda Guerra Mundial, criou com o compositor George Antheil um sistema de salto de frequência: o sinal de rádio que guiava um torpedo mudava de frequência o tempo todo, para o inimigo não conseguir bloqueá-lo. A patente foi concedida em 1942.',
      'A Marinha dos Estados Unidos não usou a ideia na época, mas o salto de frequência inspirou tecnologias sem fio como o Wi-Fi e o Bluetooth. O reconhecimento veio tarde: em 2014 ela entrou para o Hall da Fama dos Inventores dos Estados Unidos.'
    ],
    link: { rotulo: 'Ler mais na Wikipédia', url: 'https://pt.wikipedia.org/wiki/Hedy_Lamarr' },
    avatar: { penteado: 'ondulado', pele: PELE.clara, cabelo: '#24170f', roupa: '#c06c84', fundo: FUNDO.mar }
  },
  {
    id: 'katherine-johnson',
    nome: 'Katherine Johnson',
    anos: '1918–2020',
    pais: 'Estados Unidos',
    area: 'Matemática',
    resumo: 'Calculou as trajetórias que levaram os primeiros astronautas americanos ao espaço.',
    biografia: [
      'Katherine Coleman Goble Johnson nasceu em White Sulphur Springs, na Virgínia Ocidental. Era tão boa em matemática que terminou o ensino médio aos 14 anos e a faculdade aos 18. Como mulher negra nos Estados Unidos da segregação racial, enfrentou portas fechadas durante a carreira inteira.',
      'Em 1953 entrou no centro de pesquisa Langley, da agência que depois virou a NASA, como "computadora humana". Calculou a trajetória do voo de Alan Shepard, o primeiro americano no espaço, em 1961. No ano seguinte, o astronauta John Glenn pediu que ela conferisse à mão as contas do computador eletrônico antes de seu voo em órbita da Terra.',
      'Também fez cálculos para a Apollo 11, a missão que levou as primeiras pessoas à Lua. Recebeu a Medalha Presidencial da Liberdade em 2015, e sua história foi contada no filme "Estrelas Além do Tempo", de 2016.'
    ],
    link: { rotulo: 'Biografia no site da NASA', url: 'https://www.nasa.gov/centers-and-facilities/langley/katherine-johnson-biography/' },
    avatar: { penteado: 'curto', pele: PELE.escura, cabelo: '#2a1c15', roupa: '#f67280', fundo: FUNDO.ameixa }
  },
  {
    id: 'rosalind-franklin',
    nome: 'Rosalind Franklin',
    anos: '1920–1958',
    pais: 'Reino Unido',
    area: 'Química',
    resumo: 'Sua imagem de raio X, a Foto 51, foi decisiva para revelar a dupla hélice do DNA.',
    biografia: [
      'Rosalind Elsie Franklin nasceu em Londres e estudou química na Universidade de Cambridge. Especialista em cristalografia de raios X, técnica que revela a forma das moléculas, fez pesquisas importantes sobre o carvão antes de estudar o DNA.',
      'No King\'s College de Londres, ela e o estudante Raymond Gosling obtiveram em 1952 a Foto 51, uma imagem do DNA feita com raios X. Sem que ela soubesse, a foto e seus dados foram mostrados a James Watson e Francis Crick, que em 1953 publicaram o modelo da dupla hélice.',
      'Depois estudou a estrutura de vírus, como o do mosaico do tabaco. Morreu de câncer em 1958, aos 37 anos. Em 1962, Watson, Crick e Maurice Wilkins receberam o Nobel pela estrutura do DNA; o prêmio não é dado a quem já morreu.'
    ],
    link: { rotulo: 'Ler mais na Wikipédia', url: 'https://pt.wikipedia.org/wiki/Rosalind_Franklin' },
    avatar: { penteado: 'chanel', pele: PELE.clara, cabelo: '#4a3226', roupa: '#355c7d', fundo: FUNDO.coral }
  },
  {
    id: 'johanna-dobereiner',
    nome: 'Johanna Döbereiner',
    anos: '1924–2000',
    pais: 'Tchecoslováquia e Brasil',
    area: 'Agronomia',
    resumo: 'Pioneira da fixação biológica de nitrogênio, que barateou a soja brasileira.',
    biografia: [
      'Johanna Liesbeth Kubelka nasceu em Aussig, na antiga Tchecoslováquia. Depois da Segunda Guerra Mundial, a família teve de deixar o país, e ela trabalhou no campo na Alemanha antes de se formar em agronomia em Munique. Em 1951 mudou-se para o Brasil, onde se naturalizou em 1956.',
      'Aqui estudou bactérias do solo que captam o nitrogênio do ar e o passam às plantas, processo chamado fixação biológica de nitrogênio. Suas pesquisas mostraram que a soja podia crescer sem adubo nitrogenado, o que deixou a produção mais barata e ajudou o Brasil a se tornar um dos maiores produtores de soja do mundo.',
      'Trabalhou por décadas no centro da Embrapa em Seropédica, no Rio de Janeiro, hoje chamado Embrapa Agrobiologia. Em 1997 foi indicada ao Prêmio Nobel de Química.'
    ],
    link: { rotulo: 'Página da Embrapa sobre ela', url: 'https://www.embrapa.br/johanna-dobereiner' },
    avatar: { penteado: 'curto', pele: PELE.clara, cabelo: '#b8b0a8', roupa: '#6c567b', fundo: FUNDO.azul }
  },
  {
    id: 'tu-youyou',
    nome: 'Tu Youyou',
    anos: 'Nascida em 1930',
    pais: 'China',
    area: 'Química farmacêutica',
    resumo: 'Descobriu a artemisinina, remédio que salvou milhões de pessoas da malária.',
    biografia: [
      'Tu Youyou nasceu em Ningbo, na China, e estudou farmácia na Universidade de Pequim. Fez carreira na Academia Chinesa de Medicina Tradicional, juntando os textos antigos da medicina chinesa à química moderna.',
      'Em 1969 foi chamada para chefiar um grupo do Projeto 523, que buscava um tratamento contra a malária. A equipe analisou milhares de receitas tradicionais. Um texto do século 4 sugeria usar a planta qinghao (Artemisia annua) sem ferver, o que a levou a extrair a substância em baixa temperatura. Assim ela chegou à artemisinina, no início dos anos 1970.',
      'Os remédios à base de artemisinina se tornaram o principal tratamento contra a malária e salvaram milhões de vidas. Em 2015 ela recebeu o Nobel de Fisiologia ou Medicina, a primeira mulher da República Popular da China a ganhar um Nobel.'
    ],
    link: { rotulo: 'Página do Prêmio Nobel', url: 'https://www.nobelprize.org/prizes/medicine/2015/tu/facts/' },
    avatar: { penteado: 'chanel', pele: PELE.clara2, cabelo: '#2a2320', roupa: '#c06c84', fundo: FUNDO.lilas }
  },
  {
    id: 'margaret-hamilton',
    nome: 'Margaret Hamilton',
    anos: 'Nascida em 1936',
    pais: 'Estados Unidos',
    area: 'Engenharia de software',
    resumo: 'Chefiou o software que levou a Apollo 11 à Lua e popularizou o termo engenharia de software.',
    biografia: [
      'Margaret Heafield Hamilton nasceu em Paoli, no estado de Indiana, e se formou em matemática. Começou a programar no MIT, primeiro em previsão do tempo e depois em sistemas de defesa aérea.',
      'No Laboratório de Instrumentação do MIT, chefiou a equipe que escreveu o software de bordo das naves do programa Apollo. No pouso da Apollo 11 na Lua, em 1969, o computador ficou sobrecarregado e disparou alarmes. O software tinha sido feito para dar prioridade às tarefas mais importantes, e o pouso seguiu em segurança.',
      'Ela popularizou a expressão "engenharia de software", para que programar fosse levado tão a sério quanto as outras engenharias. Depois fundou a própria empresa, a Hamilton Technologies, e recebeu a Medalha Presidencial da Liberdade em 2016.'
    ],
    link: { rotulo: 'Ler mais na Wikipédia', url: 'https://pt.wikipedia.org/wiki/Margaret_Hamilton_(cientista_da_computa%C3%A7%C3%A3o)' },
    avatar: { penteado: 'longo', pele: PELE.clara, cabelo: '#7a5236', roupa: '#f67280', fundo: FUNDO.mar }
  },
  {
    id: 'mae-jemison',
    nome: 'Mae Jemison',
    anos: 'Nascida em 1956',
    pais: 'Estados Unidos',
    area: 'Engenharia e astronáutica',
    resumo: 'Engenheira e médica, foi a primeira mulher negra a ir ao espaço, em 1992.',
    biografia: [
      'Mae Carol Jemison nasceu em Decatur, no Alabama, e cresceu em Chicago. Entrou na Universidade Stanford aos 16 anos, formou-se em engenharia química e depois estudou medicina na Universidade Cornell.',
      'Trabalhou como médica do Corpo da Paz em Serra Leoa e na Libéria. Em 1987 foi selecionada pela NASA e, em setembro de 1992, voou no ônibus espacial Endeavour, na missão STS-47, tornando-se a primeira mulher negra no espaço. Passou cerca de oito dias em órbita fazendo experimentos.',
      'Depois de sair da NASA, criou uma empresa de tecnologia e uma fundação que incentiva jovens na ciência. Hoje lidera o projeto 100 Year Starship, que estuda como tornar possíveis as viagens até outras estrelas.'
    ],
    link: { rotulo: 'Ler mais na Wikipédia', url: 'https://pt.wikipedia.org/wiki/Mae_Jemison' },
    avatar: { penteado: 'curto', pele: PELE.escura3, cabelo: '#1d1410', roupa: '#355c7d', fundo: FUNDO.coral }
  },
  {
    id: 'sonia-guimaraes',
    nome: 'Sonia Guimarães',
    pais: 'Brasil',
    area: 'Física',
    resumo: 'Primeira mulher negra brasileira doutora em física e primeira professora negra do ITA.',
    biografia: [
      'Sonia Guimarães nasceu em São Paulo, filha de um tapeceiro e de uma comerciante. Estudou em escola pública, onde se destacava em matemática, e foi a primeira pessoa da família a entrar numa faculdade.',
      'Formou-se e fez mestrado em física aplicada na Universidade Federal de São Carlos (UFSCar). Depois fez doutorado em materiais eletrônicos na Universidade de Manchester, no Reino Unido, e se tornou a primeira mulher negra brasileira doutora em física.',
      'Em 1993 começou a dar aulas no Instituto Tecnológico de Aeronáutica (ITA), quando a instituição ainda nem aceitava alunas, o que só aconteceu em 1996. Primeira professora negra do ITA, dedica a carreira a aumentar a presença de mulheres e de pessoas negras na ciência.'
    ],
    link: { rotulo: 'Ler mais na Wikipédia', url: 'https://pt.wikipedia.org/wiki/Sonia_Guimar%C3%A3es' },
    avatar: { penteado: 'cacheado', pele: PELE.escura2, cabelo: '#3a2a22', roupa: '#f67280', fundo: FUNDO.lilas }
  },
  {
    id: 'maryam-mirzakhani',
    nome: 'Maryam Mirzakhani',
    anos: '1977–2017',
    pais: 'Irã',
    area: 'Matemática',
    resumo: 'Primeira mulher a ganhar a Medalha Fields, um dos prêmios mais importantes da matemática.',
    biografia: [
      'Maryam Mirzakhani nasceu em Teerã, no Irã. Na adolescência ganhou duas medalhas de ouro na Olimpíada Internacional de Matemática, em 1994 e 1995, a segunda com a pontuação máxima.',
      'Fez doutorado na Universidade Harvard e se tornou professora da Universidade Stanford. Estudava a geometria de superfícies curvas, as superfícies de Riemann, e os caminhos mais curtos que se podem traçar sobre elas. Costumava pensar desenhando em grandes folhas de papel espalhadas pelo chão.',
      'Em 2014 recebeu a Medalha Fields, a primeira mulher e a primeira pessoa iraniana a ganhá-la. Morreu em 2017, aos 40 anos, de câncer de mama. Em sua homenagem, o dia do seu aniversário, 12 de maio, é o Dia Internacional das Mulheres na Matemática.'
    ],
    link: { rotulo: 'Ler mais na Wikipédia', url: 'https://pt.wikipedia.org/wiki/Maryam_Mirzakhani' },
    avatar: { penteado: 'curto', pele: PELE.clara, cabelo: '#8a6a4a', roupa: '#c06c84', fundo: FUNDO.azul }
  },
  {
    id: 'aracely-quispe',
    nome: 'Aracely Quispe Neira',
    anos: 'Nascida em 1982',
    pais: 'Peru',
    area: 'Engenharia astronáutica',
    resumo: 'Engenheira da NASA, primeira latino-americana a liderar três missões, entre elas a do telescópio James Webb.',
    biografia: [
      'Irma Aracely Quispe Neira nasceu em Marripón, um povoado sem energia elétrica na região de Lambayeque, no Peru. Ainda criança, uma cena na televisão a fez sonhar em trabalhar na NASA.',
      'Tornou-se engenheira astronáutica da NASA e a primeira mulher latino-americana a liderar três missões da agência: a Missão de Medição de Chuvas Tropicais (TRMM), o Orbitador de Reconhecimento Lunar (LRO) e o Telescópio Espacial James Webb.',
      'Fez parte da equipe que pôs em órbita o James Webb, lançado em 25 de dezembro de 2021, o maior telescópio já enviado ao espaço. Em 2023 foi premiada pela NASA por esse trabalho e virou referência para meninas peruanas que sonham com a ciência.'
    ],
    link: { rotulo: 'Ler mais na Wikipédia (em espanhol)', url: 'https://es.wikipedia.org/wiki/Aracely_Quispe_Neira' },
    avatar: { penteado: 'longo', pele: PELE.morena, cabelo: '#1f1510', roupa: '#355c7d', fundo: FUNDO.ameixa }
  },
  {
    id: 'kathrin-barboza',
    nome: 'Kathrin Barboza Márquez',
    anos: 'Nascida em 1983',
    pais: 'Bolívia',
    area: 'Biologia',
    resumo: 'Bióloga especialista em morcegos, apontada pela BBC como uma das cientistas que lideram a ciência na América Latina.',
    biografia: [
      'Kathrin Barboza Márquez nasceu em Cochabamba, na Bolívia, e estudou biologia. Segurou um morcego pela primeira vez num curso com a pesquisadora alemã Elisabeth Kalko, uma de suas mentoras, e desde então dedica a carreira a esses animais.',
      'Em 2006, ela e uma colega encontraram uma espécie de morcego que se acreditava extinta. Estuda onde os morcegos vivem, os sons que usam para se orientar e como ajudam a natureza, polinizando plantas, espalhando sementes e controlando insetos.',
      'Em 2010 recebeu a bolsa Jovens Exploradores da National Geographic e, em 2012, foi a primeira boliviana a ganhar a bolsa L\'Oréal-UNESCO Para Mulheres na Ciência. Em 2013 a BBC Mundo a incluiu entre as dez mulheres que lideram a ciência na América Latina.'
    ],
    link: { rotulo: 'Ler mais na Wikipédia (em espanhol)', url: 'https://es.wikipedia.org/wiki/Kathrin_Barboza_M%C3%A1rquez' },
    avatar: { penteado: 'ondulado', pele: PELE.media, cabelo: '#3b2618', roupa: '#6c567b', fundo: FUNDO.coral }
  },
  {
    id: 'jaqueline-goes',
    nome: 'Jaqueline Goes de Jesus',
    anos: 'Nascida em 1989',
    pais: 'Brasil',
    area: 'Biomedicina',
    resumo: 'Coordenou a equipe que sequenciou o genoma do coronavírus no Brasil em apenas 48 horas.',
    biografia: [
      'Jaqueline Goes de Jesus nasceu em Salvador, na Bahia. Formou-se em biomedicina pela Escola Bahiana de Medicina e Saúde Pública e fez doutorado em patologia humana. Antes da pandemia, participou do sequenciamento do vírus zika.',
      'Em fevereiro de 2020, como pesquisadora do Instituto de Medicina Tropical da USP, coordenou com a pesquisadora Ester Sabino a equipe que sequenciou o genoma do SARS-CoV-2 apenas 48 horas depois da confirmação do primeiro caso de covid-19 no país. No resto do mundo, isso levava em média 15 dias.',
      'O trabalho ajudou a acompanhar como o vírus chegou e se espalhou pelo Brasil. Em 2021 a Mattel a homenageou com uma boneca Barbie, e ela usa essa visibilidade para defender a presença de mais mulheres e pessoas negras na ciência.'
    ],
    link: { rotulo: 'Ler mais na Wikipédia', url: 'https://pt.wikipedia.org/wiki/Jaqueline_Goes_de_Jesus' },
    avatar: { penteado: 'cacheado', pele: PELE.escura, cabelo: '#24170f', roupa: '#c06c84', fundo: FUNDO.mar }
  }
];
