/** Telas da roda do Universo DELLAS. A ordem aqui é a ordem na roda (a primeira começa na frente). */

/**
 * O que acontece ao abrir a tela:
 * - `lumina`: vai para a Lumina (VITE_LUMINA_URL), levando o tema claro ou escuro atual;
 * - `link`: vai para o endereço, na mesma aba;
 * - `em-breve`: a página ainda não existe. Para ativar, troque por `{ tipo: 'link', url: '...' }`.
 */
export type AcaoDestino = { tipo: 'lumina' } | { tipo: 'link'; url: string } | { tipo: 'em-breve' };

export type Ilustracao = 'lumina' | 'ellas' | 'oportunidades' | 'curiosidades';

export interface Destino {
  id: string;
  /** Linha pequena acima do título, na tela */
  sobretitulo: string;
  titulo: string;
  descricao: string;
  /** Texto do botão de ação */
  chamada: string;
  acao: AcaoDestino;
  ilustracao: Ilustracao;
  /** Duas cores da paleta ELLAS para o brilho de fundo da tela */
  cores: [string, string];
}

export const DESTINOS: Destino[] = [
  {
    id: 'lumina',
    sobretitulo: 'Assistente de IA',
    titulo: 'Lumina',
    descricao: 'Pergunte sobre igualdade de gênero em STEM na América Latina, com respostas baseadas nos dados do Projeto ELLAS.',
    chamada: 'Conversar com a Lumina',
    acao: { tipo: 'lumina' },
    ilustracao: 'lumina',
    cores: ['#c06c84', '#f67280']
  },
  {
    id: 'ellas',
    sobretitulo: 'Rede de pesquisa',
    titulo: 'Projeto ELLAS',
    descricao: 'Dados abertos sobre mulheres na liderança em STEM, com pesquisadoras do Brasil, da Bolívia e do Peru.',
    chamada: 'Conhecer o ELLAS',
    acao: { tipo: 'link', url: 'https://ellas.ufmt.br/pt/inicio/' },
    ilustracao: 'ellas',
    cores: ['#6c567b', '#c06c84']
  },
  {
    id: 'oportunidades',
    sobretitulo: 'Carreira em tecnologia',
    titulo: 'Oportunidades Tech para Mulheres',
    descricao: 'Bolsas, cursos, eventos e vagas na área de tecnologia, reunidos em um só lugar.',
    chamada: 'Ver oportunidades',
    acao: { tipo: 'em-breve' },
    ilustracao: 'oportunidades',
    cores: ['#355c7d', '#f67280']
  },
  {
    id: 'curiosidades',
    sobretitulo: 'Painel interativo',
    titulo: 'Curiosidades em Dados',
    descricao: 'Um painel para explorar curiosidades sobre as mulheres na ciência e na tecnologia.',
    chamada: 'Explorar o painel',
    acao: { tipo: 'em-breve' },
    ilustracao: 'curiosidades',
    cores: ['#355c7d', '#6c567b']
  }
];
