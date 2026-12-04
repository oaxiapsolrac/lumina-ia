import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { AvatarFeminino } from './AvatarFeminino';
import { PERFIS, type Perfil } from './perfis';
import { cn } from './ui';

/**
 * Conteúdo do painel "Mulheres Inspiradoras em STEM": os perfis em grade, de três em três, e a biografia de cada uma,
 * que abre no mesmo painel. Ao abrir a biografia, o foco vai para o nome dela; ao voltar, para o cartão de onde saiu.
 */
export function PerfisStem() {
  const [aberta, setAberta] = useState<Perfil | null>(null);
  const [ultima, setUltima] = useState<string | null>(null);
  return (
    <AnimatePresence mode="wait" initial={false}>
      {aberta ? (
        <motion.div key={aberta.id} {...transicao(1)} className="flex h-full flex-col">
          <Biografia perfil={aberta} onVoltar={() => setAberta(null)} />
        </motion.div>
      ) : (
        <motion.div key="grade" {...transicao(-1)} className="flex h-full flex-col">
          <Grade
            focar={ultima}
            onAbrir={(p) => {
              setUltima(p.id);
              setAberta(p);
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** A grade sai para a esquerda e a biografia entra pela direita (e o contrário ao voltar) */
const transicao = (lado: number) => ({
  initial: { opacity: 0, x: 24 * lado },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: 24 * lado },
  transition: { duration: 0.25, ease: [0.16, 1, 0.3, 1] as const }
});

const SOBRETITULO = 'text-xs font-semibold uppercase tracking-[0.18em] text-ring';

function Grade({ focar, onAbrir }: { focar: string | null; onAbrir: (p: Perfil) => void }) {
  const lista = useRef<HTMLUListElement>(null);
  useEffect(() => {
    if (focar) lista.current?.querySelector<HTMLButtonElement>(`[data-perfil="${focar}"]`)?.focus();
  }, [focar]);
  return (
    <>
      {/* No celular o painel é baixo: título menor e sem a frase de instrução, para sobrar espaço para os cartões */}
      <div className="shrink-0 px-5 pr-16 pt-4 md:px-7 md:pt-6">
        <p className={SOBRETITULO}>Perfis</p>
        <h2 className="mt-1 font-display text-xl font-semibold leading-tight sm:text-2xl md:text-[28px]">Mulheres Inspiradoras em STEM</h2>
        <p className="mt-1 hidden text-sm text-muted sm:block">Escolha um perfil para ler a biografia.</p>
      </div>
      <ul ref={lista} className="rolagem-fina grid min-h-0 flex-1 auto-rows-max grid-cols-3 gap-2.5 overflow-y-auto px-4 pb-5 pt-3 md:gap-3 md:px-6 md:pt-4">
        {PERFIS.map((p) => (
          <li key={p.id}>
            <button
              type="button"
              data-perfil={p.id}
              onClick={() => onAbrir(p)}
              className={cn(
                'group flex h-full w-full flex-col items-center gap-1.5 rounded-2xl border p-2.5 text-center transition-colors sm:gap-2 sm:p-3',
                'border-white/60 bg-white/30 hover:bg-white/55',
                'dark:border-white/10 dark:bg-white/[0.04] dark:hover:bg-white/[0.09]'
              )}
            >
              <AvatarFeminino
                avatar={p.avatar}
                className="size-14 ring-2 ring-white/70 transition-transform duration-300 group-hover:scale-105 dark:ring-white/15 md:size-16"
              />
              <span className="font-display text-[13px] font-semibold leading-tight sm:text-sm md:text-[15px]">{p.nome}</span>
              <span className="text-[10px] font-semibold uppercase leading-tight tracking-wider text-ring sm:text-[11px]">{p.area}</span>
              <span className="hidden text-xs leading-snug text-muted sm:block">{p.resumo}</span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

function Biografia({ perfil, onVoltar }: { perfil: Perfil; onVoltar: () => void }) {
  const titulo = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    titulo.current?.focus({ preventScroll: true });
  }, []);
  const detalhes = [perfil.anos, perfil.pais].filter(Boolean).join(' · ');
  return (
    <>
      <div className="shrink-0 px-3 pr-16 pt-3 md:px-4">
        <button
          type="button"
          onClick={onVoltar}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-muted transition-colors hover:bg-surface-2/70 hover:text-fg"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Todos os perfis
        </button>
      </div>
      <article aria-labelledby={`bio-${perfil.id}`} className="rolagem-fina min-h-0 flex-1 overflow-y-auto px-5 pb-7 pt-2 md:px-8">
        <header className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
          <AvatarFeminino avatar={perfil.avatar} className="size-24 ring-2 ring-white/70 dark:ring-white/15 md:size-28" />
          <div>
            <p className={SOBRETITULO}>{perfil.area}</p>
            <h2
              ref={titulo}
              id={`bio-${perfil.id}`}
              tabIndex={-1}
              className="mt-1 font-display text-2xl font-semibold leading-tight focus:outline-none md:text-3xl"
            >
              {perfil.nome}
            </h2>
            <p className="mt-1 text-sm text-muted">{detalhes}</p>
          </div>
        </header>
        <div className="mt-5 max-w-prose space-y-3 text-[15px] leading-relaxed">
          {perfil.biografia.map((paragrafo, i) => (
            <p key={i}>{paragrafo}</p>
          ))}
        </div>
        {perfil.link && (
          <a
            href={perfil.link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-linear-to-r from-brand-1 to-brand-2 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_10px_30px_-12px] shadow-mauve/70 transition hover:brightness-110"
          >
            {perfil.link.rotulo}
            <ArrowUpRight className="size-4" aria-hidden />
            <span className="sr-only"> (abre em nova aba)</span>
          </a>
        )}
      </article>
    </>
  );
}
