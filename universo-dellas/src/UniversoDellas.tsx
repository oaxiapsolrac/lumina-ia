import { ArrowLeft, ArrowUpRight, ChevronLeft, ChevronRight, Clock, MessageCircle, Moon, PanelRightOpen, Sun } from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Tooltip } from 'radix-ui';
import { useCallback, useEffect, useRef, useState, type PointerEvent as EventoPonteiro } from 'react';
import { Ceu } from './Ceu';
import { CuriosidadesDados } from './CuriosidadesDados';
import { DESTINOS, type Destino } from './destinos';
import { urlDaLumina } from './enderecos';
import { PainelLateral } from './PainelLateral';
import { PerfisStem } from './PerfisStem';
import { RodaTelas, proporcaoTela, rolagemEmPassos } from './RodaTelas';
import { carregarRecursos, desenharTela, type Tema } from './texturas';
import { BotaoIcone, LogoLumina, cn } from './ui';
import { useMediaQuery } from './useMediaQuery';
import { useTema } from './useTema';

const TOTAL = DESTINOS.length;
const mod = (n: number) => ((n % TOTAL) + TOTAL) % TOTAL;

/** Largura da arte em pixels: 2048 nas telas grandes, 1536 nos celulares (economiza memória de vídeo) */
function tamanhoArte(): [number, number] {
  const largura = Math.min(window.screen.width, window.screen.height) < 600 ? 1536 : 2048;
  return [largura, Math.round(largura / proporcaoTela(TOTAL))];
}

/**
 * Universo DELLAS: página de entrada com a roda de telas 3D, que ocupa toda a área abaixo do título.
 * A roda é só visual (aria-hidden). Para leitores de tela e teclado, a tela da frente é descrita em texto oculto,
 * as setas laterais giram a roda e o botão de ação aparece quando recebe o foco do teclado.
 * Telas com ação `painel` (Mulheres Inspiradoras em STEM e Curiosidades em Dados) abrem um painel à direita; a roda encolhe para a esquerda e continua girável.
 */
export default function UniversoDellas() {
  // Tema claro ou escuro: chega da Lumina pelo endereço (?tema=) e volta para ela do mesmo jeito
  const { tema, alternar: alternarTema } = useTema();
  const temaInicial = useRef(tema);
  const temaRef = useRef(tema);
  const [ativa, setAtiva] = useState(0);
  const [direcao, setDirecao] = useState(1);
  const [estado, setEstado] = useState<'carregando' | 'pronto' | 'sem-webgl'>('carregando');
  const [imagens, setImagens] = useState<string[]>([]);
  const [anuncio, setAnuncio] = useState('');
  // Painel lateral aberto (id da tela) e o que estava focado antes de abrir, para devolver o foco ao fechar
  const [painel, setPainel] = useState<string | null>(null);
  const painelRef = useRef<HTMLElement>(null);
  const origemFoco = useRef<HTMLElement | null>(null);
  const largo = useMediaQuery('(min-width: 768px)');
  const areaRef = useRef<HTMLDivElement>(null);
  const palcoRef = useRef<HTMLDivElement>(null);
  const rodaRef = useRef<RodaTelas | null>(null);
  const ativaRef = useRef(0);
  const toque = useRef<{ x: number; y: number } | null>(null);
  const deslizou = useRef(false);
  // Arte das telas já desenhada, por tema (desenhar as quatro telas leva alguns décimos de segundo)
  const telasRef = useRef<Partial<Record<Tema, HTMLCanvasElement[]>>>({});
  const telasDoTema = useCallback((t: Tema) => {
    const [w, h] = tamanhoArte();
    return (telasRef.current[t] ??= DESTINOS.map((d, i) => desenharTela(d, i, w, h, t)));
  }, []);
  useEffect(() => {
    ativaRef.current = ativa;
  }, [ativa]);
  useEffect(() => {
    temaRef.current = tema;
  }, [tema]);

  const anunciar = useCallback((texto: string) => {
    setAnuncio('');
    window.setTimeout(() => setAnuncio(texto), 60);
  }, []);

  // Usa o tema por referência: assim a função não muda quando o tema muda, e a roda não é montada de novo
  const abrir = useCallback(
    (indice: number) => {
      const d = DESTINOS[indice];
      if (d.acao.tipo === 'lumina') window.location.assign(urlDaLumina(temaRef.current));
      else if (d.acao.tipo === 'link') window.location.assign(d.acao.url);
      else if (d.acao.tipo === 'painel') {
        const atual = document.activeElement;
        if (!painelRef.current?.contains(atual)) origemFoco.current = atual instanceof HTMLElement && atual !== document.body ? atual : null;
        setPainel(d.id);
      } else anunciar(`${d.titulo}: esta seção ainda está em construção.`);
    },
    [anunciar]
  );

  // Fechar devolve o foco a quem abriu o painel. Aberto pela roda (clique ou Enter, sem nada focado), o foco vai para
  // o botão de ação da tela, que controla o painel (SC 2.4.3); ele só aparece quando o foco vem do teclado
  const fecharPainel = useCallback(() => {
    const focoDentro = !!painelRef.current?.contains(document.activeElement);
    setPainel(null);
    if (!focoDentro) return;
    const origem = origemFoco.current?.isConnected ? origemFoco.current : document.querySelector<HTMLElement>('[data-chamada]');
    origem?.focus({ preventScroll: true });
  }, []);

  // Ao abrir, o foco vai para o painel (o leitor de tela anuncia o nome dele)
  useEffect(() => {
    if (painel) requestAnimationFrame(() => painelRef.current?.focus({ preventScroll: true }));
  }, [painel]);

  // Girar a roda para outra tela fecha o painel, quando a roda para nela
  useEffect(() => {
    if (!painel || DESTINOS[ativa].id === painel) return;
    const t = window.setTimeout(fecharPainel, 350);
    return () => window.clearTimeout(t);
  }, [ativa, painel, fecharPainel]);

  const passo = useCallback((d: number) => {
    const sentido = Math.sign(d);
    if (rodaRef.current) rodaRef.current.passo(sentido);
    else {
      setDirecao(sentido);
      setAtiva((a) => mod(a + sentido));
    }
  }, []);

  // Monta a roda depois que as fontes (Lora e Inter) e o logo do ELLAS chegam: a arte das telas usa os dois
  useEffect(() => {
    let cancelado = false;
    let roda: RodaTelas | null = null;
    void (async () => {
      await carregarRecursos();
      if (cancelado || !palcoRef.current) return;
      const t = temaInicial.current;
      try {
        roda = new RodaTelas(palcoRef.current, { telas: telasDoTema(t), tema: t, aoMudarAtiva: setAtiva, aoAbrir: abrir });
        rodaRef.current = roda;
        setEstado('pronto');
      } catch {
        // Sem WebGL (navegador antigo, aceleração desligada): mostra a arte plana da tela ativa
        setEstado('sem-webgl');
      }
    })();
    return () => {
      cancelado = true;
      roda?.destruir();
      rodaRef.current = null;
    };
  }, [abrir, telasDoTema]);

  // Tema claro ou escuro: a roda troca cores e arte; a versão plana troca as imagens (PNG, para manter a transparência)
  useEffect(() => {
    if (estado === 'pronto') rodaRef.current?.definirTema(tema, telasDoTema(tema));
    else if (estado === 'sem-webgl') setImagens(telasDoTema(tema).map((c) => c.toDataURL('image/png')));
  }, [tema, estado, telasDoTema]);

  // Versão plana: rolar sobre a figura também troca a tela (a roda 3D trata a própria rolagem).
  // Rolar dentro do painel lateral rola o painel, sem girar a roda
  useEffect(() => {
    const area = areaRef.current;
    if (estado !== 'sem-webgl' || !area) return;
    const girar = rolagemEmPassos(passo);
    const aoRolar = (e: WheelEvent) => {
      if (!painelRef.current?.contains(e.target as Node)) girar(e);
    };
    area.addEventListener('wheel', aoRolar, { passive: false });
    return () => area.removeEventListener('wheel', aoRolar);
  }, [estado, passo]);

  // Anuncia a tela da frente quando a roda para (sem repetir a cada tela que passa durante o arraste)
  const primeiraVez = useRef(true);
  useEffect(() => {
    if (primeiraVez.current) {
      primeiraVez.current = false;
      return;
    }
    const t = window.setTimeout(() => anunciar(`Tela ${ativa + 1} de ${TOTAL}: ${DESTINOS[ativa].titulo}.`), 450);
    return () => window.clearTimeout(t);
  }, [ativa, anunciar]);

  // Teclado em qualquer ponto da página: setas giram, Enter abre a tela da frente e Esc fecha o painel lateral
  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => {
      // Antes do defaultPrevented: com a dica do botão Fechar aberta, o Radix trata o Esc, e um só Esc deve fechar tudo
      if (e.key === 'Escape' && painelRef.current) {
        fecharPainel();
        return;
      }
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      const alvo = e.target instanceof HTMLElement ? e.target : null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        passo(e.key === 'ArrowRight' ? 1 : -1);
      } else if (e.key === 'Enter' && !alvo?.closest('a, button, input, select, textarea')) {
        e.preventDefault();
        abrir(ativaRef.current);
      }
    };
    window.addEventListener('keydown', aoTeclar);
    return () => window.removeEventListener('keydown', aoTeclar);
  }, [abrir, passo, fecharPainel]);

  // Versão plana: arrastar o mouse ou deslizar o dedo para o lado troca a tela, como na roda 3D
  const aoPressionarPlano = (e: EventoPonteiro) => {
    // Arrastar dentro do painel lateral (selecionar texto, rolar) não gira a roda
    if (painelRef.current?.contains(e.target as Node)) return;
    toque.current = { x: e.clientX, y: e.clientY };
    deslizou.current = false;
  };
  const aoSoltarPlano = (e: EventoPonteiro) => {
    const inicio = toque.current;
    toque.current = null;
    if (!inicio) return;
    const dx = e.clientX - inicio.x;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(e.clientY - inicio.y)) return;
    deslizou.current = true;
    passo(dx < 0 ? 1 : -1);
  };

  const plano = estado === 'sem-webgl';
  const destino = DESTINOS[ativa];
  const destinoPainel = DESTINOS.find((d) => d.id === painel);

  return (
    <Tooltip.Provider delayDuration={350}>
    <MotionConfig reducedMotion="user">
      <div className="fundo-universo relative min-h-dvh overflow-x-hidden text-fg">
        <Ceu tema={tema} />
        <div className="relative mx-auto flex min-h-dvh w-full max-w-[1920px] flex-col">
          <header className="flex min-h-14 flex-wrap items-center justify-between gap-2 px-3 pt-2 sm:px-5">
            <a
              href={urlDaLumina(tema)}
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line bg-surface/70 px-3.5 py-1.5 text-sm font-medium text-fg backdrop-blur transition hover:bg-surface-2"
            >
              <ArrowLeft className="size-4" aria-hidden />
              Ir para a Lumina
            </a>
            <div className="flex items-center gap-1">
              <p className="mr-1 flex items-center gap-2 text-sm text-muted">
                <LogoLumina tamanho={22} />
                Projeto ELLAS
              </p>
              <BotaoIcone rotulo={tema === 'dark' ? 'Usar tema claro' : 'Usar tema escuro'} onClick={alternarTema} ladoDica="bottom">
                {tema === 'dark' ? <Sun className="size-5" aria-hidden /> : <Moon className="size-5" aria-hidden />}
              </BotaoIcone>
            </div>
          </header>

          <main className="flex flex-1 flex-col">
            <div className="px-4 pt-1 text-center sm:pt-2">
              <h1 className="font-display text-4xl font-medium tracking-tight sm:text-5xl">
                <span className="texto-gradiente motion-safe:animate-shimmer">Universo</span> DELLAS
              </h1>
              <p className="mt-1.5 text-sm text-muted sm:text-base">Gire a roda e escolha por onde começar.</p>
            </div>

            <section aria-roledescription="carrossel" aria-label="Telas do Universo DELLAS" className="relative flex flex-1 flex-col pb-2 sm:pb-4">
              {/* Palco da roda: ocupa toda a altura que sobra abaixo do título */}
              <div
                ref={areaRef}
                onPointerDown={plano ? aoPressionarPlano : undefined}
                onPointerUp={plano ? aoSoltarPlano : undefined}
                style={plano ? { touchAction: 'pan-y' } : undefined}
                className="relative min-h-[320px] flex-1 sm:min-h-[460px]"
              >
                {/* Moldura da roda: ocupa o palco todo; com o painel aberto, encolhe para a esquerda (embaixo do título,
                    no celular), e a roda reenquadra a câmera no espaço menor */}
                <div
                  className="absolute inset-0 transition-[right,bottom] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  style={{ right: painel && largo ? '54%' : '0%', bottom: painel && !largo ? '58%' : '0%' }}
                >
                  <div ref={palcoRef} aria-hidden="true" className="absolute inset-0 select-none" />

                  {estado === 'carregando' && (
                    <p role="status" className="absolute inset-0 grid place-items-center text-sm text-muted">
                      Montando a roda…
                    </p>
                  )}
                  {plano && imagens[ativa] && (
                    // Sem WebGL: a arte da tela da frente, do maior tamanho que cabe no palco
                    <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
                      <motion.img
                        key={ativa}
                        src={imagens[ativa]}
                        alt=""
                        draggable={false}
                        initial={{ opacity: 0, x: direcao * 56 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                        onClick={() => {
                          if (deslizou.current) {
                            deslizou.current = false;
                            return;
                          }
                          abrir(ativa);
                        }}
                        className={cn(
                          'block max-h-[78%] max-w-[88%] select-none sm:max-w-[66%] rounded-3xl shadow-2xl backdrop-blur-md',
                          destino.acao.tipo !== 'em-breve' && 'cursor-pointer'
                        )}
                      />
                    </div>
                  )}

                  <BotaoSeta lado="esquerda" onClick={() => passo(-1)} />
                  <BotaoSeta lado="direita" onClick={() => passo(1)} />

                  {/* Tela da frente em texto para leitores de tela. O botão de ação fica invisível e só aparece
                      quando recebe o foco do teclado (como um link de "pular para o conteúdo") */}
                  <div id="painel-destino" role="group" aria-roledescription="tela" aria-label={`${ativa + 1} de ${TOTAL}: ${destino.titulo}`}>
                    <div className="sr-only">
                      <h2>{destino.titulo}</h2>
                      <p>
                        {destino.sobretitulo}. {destino.descricao}
                      </p>
                      <p>Use as setas do teclado ou os botões Tela anterior e Próxima tela para girar a roda.</p>
                    </div>
                    <div className="pointer-events-none absolute inset-x-0 bottom-6 z-20 flex justify-center sm:bottom-10">
                      <Chamada destino={destino} expandido={painel === destino.id} onAbrir={() => abrir(ativa)} />
                    </div>
                  </div>
                </div>

                <AnimatePresence>
                  {destinoPainel && (
                    <PainelLateral
                      key={destinoPainel.id}
                      ref={painelRef}
                      id={`painel-${destinoPainel.id}`}
                      titulo={destinoPainel.titulo}
                      largo={largo}
                      onFechar={fecharPainel}
                    >
                      {destinoPainel.id === 'perfis' && <PerfisStem />}
                      {destinoPainel.id === 'curiosidades' && <CuriosidadesDados urlLumina={urlDaLumina(tema)} />}
                    </PainelLateral>
                  )}
                </AnimatePresence>
              </div>
            </section>
          </main>
        </div>

        <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
          {anuncio}
        </div>
      </div>
    </MotionConfig>
    </Tooltip.Provider>
  );
}

function BotaoSeta({ lado, onClick }: { lado: 'esquerda' | 'direita'; onClick: () => void }) {
  const Icone = lado === 'esquerda' ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      aria-label={lado === 'esquerda' ? 'Tela anterior' : 'Próxima tela'}
      aria-controls="painel-destino"
      onClick={onClick}
      className={cn(
        'absolute top-1/2 z-10 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-surface/60 text-fg opacity-80 shadow-lg backdrop-blur transition hover:bg-surface-2 hover:opacity-100',
        lado === 'esquerda' ? 'left-2 sm:left-6' : 'right-2 sm:right-6'
      )}
    >
      <Icone className="size-5" aria-hidden />
    </button>
  );
}

/**
 * Botão de ação da tela da frente, para teclado e leitor de tela. É sempre o mesmo <button> (só o texto muda),
 * para o foco não se perder quando as setas giram a roda com ele focado.
 */
function Chamada({ destino, expandido, onAbrir }: { destino: Destino; expandido: boolean; onAbrir: () => void }) {
  const emBreve = destino.acao.tipo === 'em-breve';
  const ehPainel = destino.acao.tipo === 'painel';
  const ICONES = { link: ArrowUpRight, lumina: MessageCircle, painel: PanelRightOpen, 'em-breve': Clock } as const;
  const Icone = ICONES[destino.acao.tipo];
  return (
    <button
      type="button"
      data-chamada
      onClick={onAbrir}
      aria-disabled={emBreve || undefined}
      aria-expanded={ehPainel ? expandido : undefined}
      aria-controls={ehPainel && expandido ? `painel-${destino.id}` : undefined}
      className={cn(
        'pointer-events-none inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold opacity-0 transition focus-visible:pointer-events-auto focus-visible:opacity-100',
        emBreve
          ? 'border border-dashed border-line-strong bg-surface/80 text-muted backdrop-blur'
          : 'bg-linear-to-r from-brand-1 to-brand-2 text-white shadow-[0_10px_30px_-12px] shadow-mauve/70'
      )}
    >
      <Icone className="size-4" aria-hidden />
      {emBreve ? `${destino.titulo}: em breve` : destino.chamada}
    </button>
  );
}
