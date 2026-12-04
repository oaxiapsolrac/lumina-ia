import { ArrowRight, MessageCircle, TrendingDown, TrendingUp } from 'lucide-react';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import dados from './curiosidades.json';
import { cn } from './ui';

/**
 * Conteúdo do painel "Curiosidades em Dados": perguntas que a base do Projeto ELLAS responde, com os números da
 * ontologia ELLAS e do Censo da Educação Superior na base ELLAS-INEP. Os números vêm de src/curiosidades.json,
 * gerado por scripts/gerar-curiosidades.mjs a partir das bases da Lumina (npm run gerar:curiosidades).
 * Os gráficos são decorativos: cada valor também aparece escrito ao lado.
 */
export function CuriosidadesDados({ urlLumina }: { urlLumina: string }) {
  const { ontologia, paises, censo, fatores, iniciativas, comunidades, indicadores } = dados;
  const t = ontologia.tipos;
  const brasil = paises[0];
  const [, segundo, terceiro] = paises;
  const instagram = Math.round((100 * iniciativas.encontradasNoInstagram) / iniciativas.total);
  const peruComunidades = comunidades.porPais.find((p) => p.pais === 'Peru')?.quantidade ?? 0;
  const proporcao = Math.round(fatores.barreiras / fatores.facilitadores);
  const presidencia = indicadores.presidencia.serie;
  const fonteCenso = 'Censo da Educação Superior (INEP/MEC) na base ELLAS-INEP. Estimativa de um ano típico: a base não identifica o ano de cada registro.';

  return (
    <div className="flex h-full flex-col">
      <div className="shrink-0 px-5 pr-16 pt-4 md:px-7 md:pt-6">
        <p className={SOBRETITULO}>Curiosidades em dados</p>
        <h2 className="mt-1 font-display text-xl font-semibold leading-tight sm:text-2xl md:text-[28px]">O que os dados do ELLAS revelam</h2>
        <p className="mt-1 hidden text-sm text-muted sm:block">Perguntas que a base do Projeto ELLAS responde.</p>
      </div>

      <div className="rolagem-fina min-h-0 flex-1 space-y-3 overflow-y-auto px-4 pb-6 pt-3 md:space-y-4 md:px-6 md:pt-4">
        <Secao pergunta="O que a base do ELLAS reúne?" fonte="Ontologia do Projeto ELLAS (GraphDB EllasV2).">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Numero valor={t.Initiative} rotulo="iniciativas" />
            <Numero valor={t.Indicator} rotulo="indicadores" />
            <Numero valor={t.ContextualFactor + t.Factor} rotulo="fatores que afastam ou aproximam" />
            <Numero valor={t.Policy} rotulo="políticas" />
          </div>
          <p>
            São {ontologia.registros} registros sobre mulheres em STEM na América Latina. Entre eles também há {t.Article} artigos científicos,{' '}
            {t.Organization} organizações e {t.Community} comunidades.
          </p>
        </Secao>

        <Secao pergunta="De quais países a base mais fala?" fonte="Ontologia do Projeto ELLAS. Um registro pode citar mais de um país.">
          <p>
            O Brasil aparece em {brasil.registros} dos {ontologia.registros} registros ({Math.round((100 * brasil.registros) / ontologia.registros)}%).
            Depois vêm {segundo.pais} ({segundo.registros}) e {terceiro.pais} ({terceiro.registros}).
          </p>
          <Barras itens={paises.map((p) => ({ rotulo: p.pais, valor: p.registros }))} maximo={brasil.registros} formatar={String} />
        </Secao>

        <Secao pergunta="Quantas mulheres estudam tecnologia no Brasil?" fonte={fonteCenso}>
          <Destaque valor={pct(censo.maiorCursoDeTecnologia.mulheres)}>
            das matrículas em {censo.maiorCursoDeTecnologia.curso}, o maior curso de STEM do Censo, com cerca de{' '}
            {mil(censo.maiorCursoDeTecnologia.matriculas)} matrículas. Menos de 1 em cada 5.
          </Destaque>
          <Barras
            itens={censo.destaque.map((c) => ({ rotulo: c.curso, valor: c.mulheres }))}
            maximo={100}
            formatar={pct}
            metade
          />
          <p className="text-xs text-muted">Parcela de mulheres nas matrículas. A linha marca a metade (50%).</p>
          <p>
            Somando os {censo.cursos} cursos de STEM da base, as mulheres são {pct(censo.mulheres)} das matrículas, e são maioria em só{' '}
            {censo.cursosComMaioriaFeminina} deles.
          </p>
        </Secao>

        <Secao
          pergunta="Elas chegam até a formatura?"
          fonte={`${fonteCenso} Quem entra e quem conclui no mesmo ano são de turmas diferentes: a comparação é uma pista, não uma medida de evasão.`}
        >
          <p>Em alguns cursos, a parcela de mulheres é maior entre quem conclui do que entre quem entra. Em outros, acontece o contrário.</p>
          <ul className="divide-y divide-fg/10">
            <li className="flex items-center justify-between gap-3 pb-1.5 text-xs text-muted">
              <span>Curso</span>
              <span className="inline-flex items-center gap-1.5">
                Mulheres ao entrar <ArrowRight className="size-3.5" aria-hidden /> ao concluir
              </span>
            </li>
            {censo.percurso.map((c) => {
              const sobe = c.concluintes > c.ingressantes;
              const Icone = sobe ? TrendingUp : TrendingDown;
              return (
                <li key={c.curso} className="flex items-center justify-between gap-3 py-1.5">
                  <span>{c.curso}</span>
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <span className="sr-only">Ao entrar:</span>
                    {pct(c.ingressantes)}
                    <ArrowRight className="size-3.5 text-muted" aria-hidden />
                    <span className="sr-only">ao concluir:</span>
                    <strong className="font-semibold">{pct(c.concluintes)}</strong>
                    <Icone className={cn('size-4', sobe ? 'text-[#355c7d] dark:text-[#8db6da]' : 'text-ring')} aria-hidden />
                  </span>
                </li>
              );
            })}
          </ul>
        </Secao>

        <Secao
          pergunta="O que afasta e o que aproxima as mulheres da STEM?"
          fonte="Fatores contextuais da ontologia do Projeto ELLAS, levantados em estudos sobre a região. Nomes traduzidos do inglês."
        >
          <p>
            Nos estudos catalogados pelo ELLAS, há {fatores.barreiras} fatores que afastam as mulheres e {fatores.facilitadores} que ajudam: cerca de{' '}
            {proporcao} para 1.
          </p>
          <div aria-hidden="true" className="flex h-3 gap-0.5 overflow-hidden rounded-full">
            <motion.span
              className="rounded-l-full bg-brand-3"
              initial={{ flexGrow: 0 }}
              animate={{ flexGrow: fatores.barreiras }}
              transition={{ duration: 0.8, ease: FACIL }}
            />
            <motion.span
              className="rounded-r-full bg-[#6f9cc4]"
              initial={{ flexGrow: 0 }}
              animate={{ flexGrow: fatores.facilitadores }}
              transition={{ duration: 0.8, ease: FACIL }}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Etiquetas titulo={`Barreiras (${fatores.barreiras})`} itens={fatores.exemplosBarreiras} cor="barreira" />
            <Etiquetas titulo={`Facilitadores (${fatores.facilitadores})`} itens={fatores.exemplosFacilitadores} cor="facilitador" />
          </div>
        </Secao>

        <Secao pergunta="Quem está agindo para mudar isso?" fonte="Iniciativas e comunidades da ontologia do Projeto ELLAS.">
          <p>
            A base mapeia {iniciativas.total} iniciativas e {comunidades.total} comunidades que levam meninas e mulheres para a ciência e a tecnologia.
          </p>
          <Barras
            itens={iniciativas.porPais.slice(0, 3).map((p) => ({ rotulo: p.pais, valor: p.quantidade }))}
            maximo={iniciativas.porPais[0].quantidade}
            formatar={String}
          />
          <p className="text-xs text-muted">Iniciativas por país.</p>
          <ul className="space-y-1.5">
            <Fato>
              {iniciativas.meninasDigitais} iniciativas fazem parte do programa Meninas Digitais, da Sociedade Brasileira de Computação.
            </Fato>
            <Fato>
              {iniciativas.coordenacaoComMulheres === iniciativas.coordenacaoInformada ? 'Todas as' : `${iniciativas.coordenacaoComMulheres} das`}{' '}
              {iniciativas.coordenacaoInformada} iniciativas que informam a coordenação têm mulheres à frente; {iniciativas.coordenacaoSoDeMulheres} são
              coordenadas só por mulheres.
            </Fato>
            <Fato>
              {iniciativas.encontradasNoInstagram} delas ({instagram}%) foram encontradas pelo Instagram: as redes sociais são a principal vitrine.
            </Fato>
            <Fato>
              Das {comunidades.total} comunidades, {peruComunidades} estão no Peru.
            </Fato>
          </ul>
        </Secao>

        <Secao pergunta="O que dizem os estudos catalogados pelo ELLAS?" fonte="Indicadores da ontologia do Projeto ELLAS, cada um com a fonte original.">
          <div className="grid gap-2 sm:grid-cols-2">
            <Indicador valor={String(parseInt(indicadores.poli.valor ?? '', 10))} fonte={`${indicadores.poli.fonte}; pesquisa Poligen, 2013`}>
              mulheres negras se formaram na Escola Politécnica da USP em 120 anos.
            </Indicador>
            <Indicador valor={indicadores.presidencia.valor ?? ''} fonte={indicadores.presidencia.fonte ?? ''}>
              das presidências de empresas no Brasil são de mulheres, na pesquisa feita depois da pandemia.
              <Serie pontos={presidencia} />
            </Indicador>
            <Indicador valor={indicadores.tic.valor ?? ''} fonte={indicadores.ticNegras.fonte ?? ''}>
              das pessoas no setor de tecnologia da informação e comunicação no Brasil são mulheres. Mulheres negras são {indicadores.ticNegras.valor}.
            </Indicador>
            <Indicador valor={indicadores.informal.valor ?? ''} fonte={indicadores.informal.fonte ?? ''}>
              das jovens negras de 17 a 24 anos que trabalham com tecnologia começaram de maneira informal. Entre as de 25 anos ou mais, são {indicadores.informal.adultas}.
            </Indicador>
          </div>
        </Secao>

        <section className="rounded-2xl px-1 pt-1">
          <p className="text-sm">Quer ir além desses números? A Lumina responde perguntas usando os dados do Projeto ELLAS.</p>
          <a
            href={urlLumina}
            className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full bg-linear-to-r from-brand-1 to-brand-2 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_10px_30px_-12px] shadow-mauve/70 transition hover:brightness-110"
          >
            <MessageCircle className="size-4" aria-hidden />
            Perguntar à Lumina
          </a>
          <p className="mt-4 text-xs leading-relaxed text-muted">
            Fontes: ontologia do Projeto ELLAS ({ontologia.registros} registros) e Censo da Educação Superior na base ELLAS-INEP ({censo.cursos} cursos de
            STEM). Números calculados em {data(dados.geradoEm)}.
          </p>
        </section>
      </div>
    </div>
  );
}

const SOBRETITULO = 'text-xs font-semibold uppercase tracking-[0.18em] text-ring';
const FACIL = [0.16, 1, 0.3, 1] as const;
const numero = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
const pct = (n: number) => `${numero.format(n)}%`;
const mil = (n: number) => `${numero.format(Math.round(n / 1000))} mil`;
const data = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });

function Secao({ pergunta, fonte, children }: { pergunta: string; fonte: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-white/60 bg-white/30 p-4 dark:border-white/10 dark:bg-white/[0.04] md:p-5">
      <h3 className="font-display text-lg font-semibold leading-snug">{pergunta}</h3>
      <div className="mt-3 space-y-3 text-sm leading-relaxed">{children}</div>
      <p className="mt-3 text-xs leading-relaxed text-muted">Fonte: {fonte}</p>
    </section>
  );
}

function Numero({ valor, rotulo }: { valor: number; rotulo: string }) {
  return (
    <div className="rounded-xl bg-white/35 px-3 py-2.5 dark:bg-white/[0.04]">
      <p className="numero-destaque font-display text-2xl font-semibold leading-none md:text-3xl">{valor}</p>
      <p className="mt-1 text-xs leading-snug text-muted">{rotulo}</p>
    </div>
  );
}

function Destaque({ valor, children }: { valor: string; children: ReactNode }) {
  return (
    <p className="flex items-baseline gap-3">
      <span className="numero-destaque shrink-0 font-display text-4xl font-semibold leading-none">{valor}</span>
      <span>{children}</span>
    </p>
  );
}

function Barras({
  itens,
  maximo,
  formatar,
  metade
}: {
  itens: { rotulo: string; valor: number }[];
  maximo: number;
  formatar: (n: number) => string;
  /** Marca 50% na barra (só para porcentagens) */
  metade?: boolean;
}) {
  return (
    <ul className="space-y-1.5">
      {itens.map((item, i) => (
        <li key={item.rotulo} className="flex items-center gap-2 text-xs sm:text-[13px]">
          <span className="w-[38%] shrink-0 leading-tight text-muted sm:w-40">{item.rotulo}</span>
          <span aria-hidden="true" className="relative h-2.5 flex-1 overflow-hidden rounded-full bg-fg/[0.08]">
            <motion.span
              className="absolute inset-y-0 left-0 rounded-full bg-linear-to-r from-brand-1 via-brand-2 to-brand-3"
              initial={{ width: 0 }}
              animate={{ width: `${(100 * item.valor) / maximo}%` }}
              transition={{ duration: 0.7, delay: 0.04 * i, ease: FACIL }}
            />
            {metade && <span className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-fg/45" />}
          </span>
          <span className="w-12 shrink-0 text-right font-semibold tabular-nums">{formatar(item.valor)}</span>
        </li>
      ))}
    </ul>
  );
}

function Etiquetas({ titulo, itens, cor }: { titulo: string; itens: string[]; cor: 'barreira' | 'facilitador' }) {
  return (
    <div>
      <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold">
        <span aria-hidden="true" className={cn('size-2.5 rounded-full', cor === 'barreira' ? 'bg-brand-3' : 'bg-[#6f9cc4]')} />
        {titulo}
      </p>
      <ul className="flex flex-wrap gap-1.5">
        {itens.map((item) => (
          <li
            key={item}
            className={cn(
              'rounded-full border px-2.5 py-1 text-xs leading-tight',
              cor === 'barreira' ? 'border-brand-3/35 bg-brand-3/10' : 'border-[#6f9cc4]/45 bg-[#6f9cc4]/15'
            )}
          >
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Fato({ children }: { children: ReactNode }) {
  return (
    <li className="flex gap-2">
      <span aria-hidden="true" className="mt-[0.55em] size-1.5 shrink-0 rounded-full bg-brand-2" />
      <span>{children}</span>
    </li>
  );
}

function Indicador({ valor, fonte, children }: { valor: string; fonte: string; children: ReactNode }) {
  return (
    <div className="flex flex-col rounded-xl bg-white/35 p-3 dark:bg-white/[0.04]">
      <p className="numero-destaque font-display text-3xl font-semibold leading-none">{valor}</p>
      <div className="mt-1.5 flex-1 text-[13px] leading-snug">{children}</div>
      <p className="mt-2 text-[11px] leading-snug text-muted">{fonte}</p>
    </div>
  );
}

/** Colunas pequenas de uma série (por exemplo, 2017, 2019 e a pesquisa mais recente) */
function Serie({ pontos }: { pontos: { rotulo: string; valor: number }[] }) {
  const maximo = Math.max(...pontos.map((p) => p.valor));
  return (
    <ul className="mt-2 flex items-end gap-3">
      {pontos.map((p, i) => (
        <li key={p.rotulo} className="flex flex-1 flex-col items-center gap-1">
          <span className="text-[11px] font-semibold tabular-nums">{p.valor}%</span>
          <span aria-hidden="true" className="flex h-12 w-full items-end">
            <motion.span
              className="w-full rounded-t-md bg-linear-to-t from-brand-1 to-brand-3"
              initial={{ height: 0 }}
              animate={{ height: `${(100 * p.valor) / maximo}%` }}
              transition={{ duration: 0.7, delay: 0.08 * i, ease: FACIL }}
            />
          </span>
          <span className="text-[10px] leading-tight text-muted">{p.rotulo}</span>
        </li>
      ))}
    </ul>
  );
}
