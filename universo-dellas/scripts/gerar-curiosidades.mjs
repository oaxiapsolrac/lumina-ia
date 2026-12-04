/**
 * Gera src/curiosidades.json, os números do painel "Curiosidades em Dados", a partir das bases do Projeto ELLAS
 * usadas pela Lumina (pasta ../backend):
 *   - base_ellas_ttl_completa.json: a ontologia ELLAS (GraphDB EllasV2): iniciativas, indicadores, fatores...
 *   - base_inep_extraida.json: o Censo da Educação Superior (INEP/MEC) na base ELLAS-INEP.
 *
 * Rodar de novo quando as bases mudarem:  npm run gerar:curiosidades
 * O script para com erro se um item escolhido (curso, indicador, fator) não existir mais na base.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url));
const backend = join(aqui, '..', '..', 'backend');
const saida = join(aqui, '..', 'src', 'curiosidades.json');

const ontologia = JSON.parse(readFileSync(join(backend, 'base_ellas_ttl_completa.json'), 'utf8'));
const inep = JSON.parse(readFileSync(join(backend, 'base_inep_extraida.json'), 'utf8'));

const falhar = (msg) => {
  throw new Error(`gerar-curiosidades: ${msg}`);
};

/** Valor de um campo "Rótulo: valor." dentro do texto `detalhes` */
function campo(registro, rotulo) {
  const texto = registro.detalhes ?? '';
  const i = texto.indexOf(`${rotulo}: `);
  if (i < 0) return null;
  const resto = texto.slice(i + rotulo.length + 2);
  const fim = resto.search(/\. (?=[A-ZÁÉÍÓÚÂÊÔÃÕÇ][\wÀ-ú /]+?: )/);
  return (fim < 0 ? resto : resto.slice(0, fim)).trim().replace(/\.$/, '');
}
const contar = (itens) => {
  const c = new Map();
  for (const item of itens) c.set(item, (c.get(item) ?? 0) + 1);
  return [...c.entries()].sort((a, b) => b[1] - a[1]);
};
const paisesDe = (r) => r.pais.split(', ').map((p) => p.trim());
const porTipo = (tipo) => ontologia.filter((r) => r.tipo === tipo);

// --- Ontologia: o que há na base
const tipos = Object.fromEntries(contar(ontologia.map((r) => r.tipo)));

// Países mais citados (sem o registro regional "América Latina")
const paises = contar(ontologia.flatMap(paisesDe))
  .filter(([p]) => p !== 'América Latina')
  .slice(0, 7)
  .map(([pais, registros]) => ({ pais, registros }));

// --- Fatores contextuais: barreiras (impacto negativo) e facilitadores (positivo)
const fatores = porTipo('ContextualFactor');
const impacto = (r) => campo(r, 'Tipo de impacto') ?? '';
const barreiras = fatores.filter((r) => impacto(r).startsWith('Negative'));
const facilitadores = fatores.filter((r) => impacto(r).startsWith('Positive'));
/** Nomes da base (em inglês) e a tradução mostrada no painel */
const EXEMPLOS_BARREIRAS = {
  'Gender stereotypes': 'Estereótipos de gênero',
  'Hostile male culture': 'Cultura masculina hostil',
  'Impostor syndrome': 'Síndrome da impostora',
  'Lack of female role models': 'Falta de modelos femininos',
  'Lack of belonging': 'Falta de pertencimento',
  'Glass ceiling': 'Teto de vidro',
  'Gender pay gap': 'Diferença salarial',
  'Maternal wall': 'Penalidade da maternidade',
  'Unconscious bias': 'Viés inconsciente',
  'Workplace bullying': 'Assédio no trabalho'
};
const EXEMPLOS_FACILITADORES = {
  'Role models': 'Modelos femininos',
  Mentoring: 'Mentoria',
  'Family support': 'Apoio da família',
  'Peer networking': 'Rede entre colegas',
  'Self confidence': 'Autoconfiança',
  'Workplace support': 'Apoio no trabalho',
  'Educational initiatives for women': 'Iniciativas educacionais',
  'Access to a computer': 'Acesso a computador',
  'Gender equity programs in school': 'Equidade de gênero na escola',
  'Lean in circles': 'Círculos de apoio entre mulheres'
};
function exemplos(lista, traducoes, tipo) {
  const nomes = new Set(lista.map((r) => r.nome.trim()));
  return Object.entries(traducoes).map(([original, pt]) => {
    if (!nomes.has(original)) falhar(`fator "${original}" não está entre os ${tipo}`);
    return pt;
  });
}

// --- Iniciativas e comunidades
function resumoDeGrupo(registros) {
  const coord = registros.map((r) => campo(r, 'Gênero da coordenação')).filter(Boolean);
  return {
    total: registros.length,
    porPais: contar(registros.flatMap(paisesDe))
      .filter(([p]) => p !== 'América Latina')
      .slice(0, 4)
      .map(([pais, quantidade]) => ({ pais, quantidade })),
    // "Feminine" ou "Feminine, masculine": quantas têm mulheres na coordenação e quantas só mulheres
    coordenacaoInformada: coord.length,
    coordenacaoComMulheres: coord.filter((c) => /feminine/i.test(c)).length,
    coordenacaoSoDeMulheres: coord.filter((c) => /^feminine$/i.test(c)).length,
    encontradasNoInstagram: registros.filter((r) => /instagram/i.test(campo(r, 'Onde a informação foi encontrada') ?? '')).length
  };
}
const iniciativas = porTipo('Initiative');
const meninasDigitais = iniciativas.filter((r) => /meninas digitais/i.test(campo(r, 'Comunidade') ?? '')).length;

// --- Indicadores escolhidos (valor e fonte vêm da base)
const INDICADORES = {
  poli: 'n_mero_20de_20mulheres_20negras_20que_20se_20formaram_20na_20escola_20polit_cnica_20da_20usp',
  presidencia: 'cargos_20de_20presid_ncia_20de_20empresas_20ocupadas_20por_20mulheres',
  tic: 'ellas_mulheres_20no_20setor_20de_20tic_20no_20brasil',
  ticNegras: 'ellas_mulheres_20negras_20no_20setor_20de_20tic_20no_20brasil',
  informal: 'mulheres_20negras_20jovens_20_2817_20a_2024_20_20anos_29_20da_20_rea_20de_20tecnologia_20que_20iniciaram'
};
const indicadores = Object.fromEntries(
  Object.entries(INDICADORES).map(([chave, trecho]) => {
    const achados = porTipo('Indicator').filter((r) => r.id.includes(trecho));
    if (achados.length !== 1) falhar(`indicador "${chave}" encontrado ${achados.length} vezes`);
    const r = achados[0];
    return [chave, { nome: r.nome, valor: campo(r, 'Valor do indicador'), fonte: campo(r, 'Fonte'), observacao: campo(r, 'Observação do estudo') }];
  })
);
// A série da presidência está na observação do estudo ("Nas pesquisas de 2019 e 2017, as taxas foram ... 13% e 8%")
const serie = indicadores.presidencia.observacao?.match(/2019 e 2017[^\d]*(\d+)% e (\d+)%/);
if (!serie) falhar('a observação do indicador de presidência mudou');
indicadores.presidencia.serie = [
  { rotulo: '2017', valor: Number(serie[2]) },
  { rotulo: '2019', valor: Number(serie[1]) },
  { rotulo: 'Pós-pandemia', valor: parseFloat(indicadores.presidencia.valor) }
];

// A taxa de quem tem 25 anos ou mais está na observação do indicador ("... onde a taxa foi de 52%")
const adultas = indicadores.informal.observacao?.match(/taxa foi de (\d+)%/);
if (!adultas) falhar('a observação do indicador de iniciação informal mudou');
indicadores.informal.adultas = `${adultas[1]}%`;

// --- Censo da Educação Superior (ELLAS-INEP)
const num = (t) => Number(t.replace(/\./g, ''));
const pct = (t) => Number(t.replace(',', '.'));
const cursos = inep
  .filter((r) => r.tipo === 'Estatística Educacional INEP')
  .map((r) => {
    const d = r.detalhes;
    const mat = d.match(/cerca de ([\d.]+) matrículas, sendo ([\d.]+) de mulheres \(([\d,]+)%\)/);
    const ing = d.match(/Ingressantes: ([\d,]+)% mulheres/);
    const con = d.match(/Concluintes: ([\d,]+)% mulheres/);
    if (!mat || !ing || !con) falhar(`curso sem números: ${r.nome}`);
    return { curso: r.areas, matriculas: num(mat[1]), matriculasMulheres: num(mat[2]), mulheres: pct(mat[3]), ingressantes: pct(ing[1]), concluintes: pct(con[1]) };
  });
const curso = (nome) => cursos.find((c) => c.curso === nome) ?? falhar(`curso "${nome}" não está no Censo`);
const totalMat = cursos.reduce((s, c) => s + c.matriculas, 0);
const totalMulheres = cursos.reduce((s, c) => s + c.matriculasMulheres, 0);
const maiorTecnologia = curso('Sistemas De Informação');

const NOMES_CURSOS = {
  'Engenharia Mecânica': 'Engenharia Mecânica',
  'Engenharia Elétrica': 'Engenharia Elétrica',
  'Ciência Da Computação': 'Ciência da Computação',
  'Engenharia De Software': 'Engenharia de Software',
  'Sistemas De Informação': 'Sistemas de Informação',
  'Ciência De Dados': 'Ciência de Dados',
  Matemática: 'Matemática',
  'Engenharia Química': 'Engenharia Química',
  Biologia: 'Biologia'
};
const PERCURSO = { Estatística: 'Estatística', Geoprocessamento: 'Geoprocessamento', 'Ciência De Dados': 'Ciência de Dados', 'Defesa Cibernética': 'Defesa Cibernética' };
const resumoCurso = (original, nome) => {
  const c = curso(original);
  return { curso: nome, matriculas: c.matriculas, mulheres: c.mulheres, ingressantes: c.ingressantes, concluintes: c.concluintes };
};

const dados = {
  geradoEm: new Date().toISOString().slice(0, 10),
  ontologia: { registros: ontologia.length, tipos },
  paises,
  fatores: {
    barreiras: barreiras.length,
    facilitadores: facilitadores.length,
    exemplosBarreiras: exemplos(barreiras, EXEMPLOS_BARREIRAS, 'barreiras'),
    exemplosFacilitadores: exemplos(facilitadores, EXEMPLOS_FACILITADORES, 'facilitadores')
  },
  iniciativas: { ...resumoDeGrupo(iniciativas), meninasDigitais },
  comunidades: resumoDeGrupo(porTipo('Community')),
  indicadores,
  censo: {
    cursos: cursos.length,
    matriculas: totalMat,
    mulheres: Math.round((1000 * totalMulheres) / totalMat) / 10,
    cursosComMaioriaFeminina: cursos.filter((c) => c.mulheres > 50).length,
    maiorCursoDeTecnologia: { curso: 'Sistemas de Informação', matriculas: maiorTecnologia.matriculas, mulheres: maiorTecnologia.mulheres },
    destaque: Object.entries(NOMES_CURSOS)
      .map(([o, n]) => resumoCurso(o, n))
      .sort((a, b) => a.mulheres - b.mulheres),
    percurso: Object.entries(PERCURSO).map(([o, n]) => resumoCurso(o, n))
  }
};

writeFileSync(saida, `${JSON.stringify(dados, null, 2)}\n`);
console.log(`curiosidades.json: ${ontologia.length} registros da ontologia e ${cursos.length} cursos do Censo`);
