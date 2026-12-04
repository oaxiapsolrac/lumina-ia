import { Moon, PanelLeftOpen, Sun } from 'lucide-react';
import globoUniverso from '../assets/globo-universo.png';
import { ControleVoz } from './ControleVoz';
import { BotaoIcone, LogoLumina } from './ui';

/**
 * Endereço do Universo DELLAS, um site separado (pasta universo-dellas/ do repositório). Sem VITE_UNIVERSO_URL,
 * usa http://localhost:5175 no desenvolvimento e esconde o link no build de produção.
 */
const configurado = import.meta.env.VITE_UNIVERSO_URL?.trim();
const URL_UNIVERSO = (configurado || (import.meta.env.DEV ? 'http://localhost:5175' : '')).replace(/\/+$/, '');

/** O tema vai junto no endereço (?tema=claro ou ?tema=escuro), porque cada site guarda a própria preferência */
function linkDoUniverso(tema: 'light' | 'dark') {
  const url = new URL(`${URL_UNIVERSO}/`);
  url.searchParams.set('tema', tema === 'dark' ? 'escuro' : 'claro');
  return url.toString();
}

interface Props {
  barraAberta: boolean;
  onAbrirBarra: () => void;
  vozAtiva: boolean;
  setVozAtiva: (v: boolean) => void;
  voz: string;
  setVoz: (v: string) => void;
  falando: boolean;
  tema: 'light' | 'dark';
  alternarTema: () => void;
}

export function Cabecalho(p: Props) {
  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-2 px-2 sm:px-3">
      <div className="flex min-w-0 items-center gap-1.5">
        {!p.barraAberta && (
          <>
            <BotaoIcone rotulo="Abrir barra lateral" aria-expanded={false} aria-controls="barra-lateral" onClick={p.onAbrirBarra} ladoDica="right">
              <PanelLeftOpen className="size-5" aria-hidden />
            </BotaoIcone>
            <div className="flex items-center gap-2 pl-1">
              <LogoLumina tamanho={24} />
              <span className="font-semibold tracking-tight">Lumina</span>
            </div>
          </>
        )}
      </div>

      <div className="flex items-center gap-0.5">
        {/* Link para o Universo DELLAS. No celular só o ícone aparece; o nome continua para leitores de tela */}
        {URL_UNIVERSO && (
          <a
            href={linkDoUniverso(p.tema)}
            className="mr-1 inline-flex min-h-10 items-center gap-2 rounded-full border border-line bg-surface/70 p-1.5 text-sm font-medium text-fg backdrop-blur transition hover:border-mauve/60 hover:shadow-[0_8px_24px_-10px] hover:shadow-mauve/50 sm:pr-3.5"
          >
            {/* Globo com as Américas, no mesmo tamanho (28 px) do ícone anterior. Decorativo: o nome do link vem do texto */}
            <img src={globoUniverso} alt="" width={28} height={28} draggable={false} className="size-7 shrink-0 select-none" />
            <span className="sr-only sm:not-sr-only">Universo DELLAS</span>
          </a>
        )}
        <ControleVoz ativa={p.vozAtiva} setAtiva={p.setVozAtiva} voz={p.voz} setVoz={p.setVoz} falando={p.falando} />
        <BotaoIcone rotulo={p.tema === 'dark' ? 'Usar tema claro' : 'Usar tema escuro'} onClick={p.alternarTema} ladoDica="bottom">
          {p.tema === 'dark' ? <Sun className="size-5" aria-hidden /> : <Moon className="size-5" aria-hidden />}
        </BotaoIcone>
      </div>
    </header>
  );
}
