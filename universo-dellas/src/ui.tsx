import { clsx, type ClassValue } from 'clsx';
import { Tooltip } from 'radix-ui';
import { useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react';

/** Componentes visuais iguais aos da Lumina (novodesign/src/components/ui.tsx), copiados para o Universo ser independente. */

export const cn = (...classes: ClassValue[]) => clsx(classes);

/**
 * Devolve o marco (landmark) onde o gatilho está, para usar como `container` dos portais do Radix.
 * Assim as dicas ficam dentro de um marco (regra "region" do axe e SC 1.3.1).
 */
function useMarcoDoGatilho<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [marco, setMarco] = useState<HTMLElement | null>(null);
  useLayoutEffect(() => {
    setMarco(ref.current?.closest<HTMLElement>('[role="dialog"], main, header, nav, aside') ?? null);
  }, []);
  return [ref, marco ?? undefined] as const;
}

/** Dica acessível: aparece no foco do teclado e no hover, sem substituir o aria-label. */
function Dica({ texto, children, lado = 'top' }: { texto: string; children: ReactNode; lado?: 'top' | 'bottom' | 'left' | 'right' }) {
  const [ref, marco] = useMarcoDoGatilho<HTMLButtonElement>();
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild ref={ref}>
        {children}
      </Tooltip.Trigger>
      <Tooltip.Portal container={marco}>
        <Tooltip.Content
          side={lado}
          sideOffset={6}
          className="z-[200] max-w-xs rounded-lg bg-fg px-2.5 py-1.5 text-xs font-medium text-app shadow-lg animate-surgir"
        >
          {texto}
          <Tooltip.Arrow className="fill-fg" />
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

type BotaoIconeProps = ComponentProps<'button'> & { rotulo: string; dica?: string; ladoDica?: 'top' | 'bottom' | 'left' | 'right' };

/** Botão só com ícone: nome acessível via aria-label (SC 4.1.2) e alvo de 40px (SC 2.5.8). */
export function BotaoIcone({ rotulo, dica, ladoDica, className, children, ...props }: BotaoIconeProps) {
  return (
    <Dica texto={dica ?? rotulo} lado={ladoDica}>
      <button
        type="button"
        aria-label={rotulo}
        className={cn(
          'inline-flex size-10 shrink-0 items-center justify-center rounded-full text-muted transition-colors',
          'hover:bg-surface-2 hover:text-fg disabled:pointer-events-none disabled:opacity-40',
          className
        )}
        {...props}
      >
        {children}
      </button>
    </Dica>
  );
}

/** Estrela da Lumina com o gradiente do Projeto ELLAS. */
export function LogoLumina({ tamanho = 32, className }: { tamanho?: number; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn('relative inline-flex shrink-0 items-center justify-center rounded-full', className)}
      style={{ width: tamanho, height: tamanho }}
    >
      <span className="absolute inset-[2px] rounded-full bg-linear-135 from-brand-1 via-brand-2 to-brand-3" />
      <svg viewBox="0 0 24 24" className="relative size-[55%] fill-white" focusable="false">
        <path d="M12 2.5l2.3 6.6 6.7 2.4-6.7 2.4L12 20.5l-2.3-6.6L3 11.5l6.7-2.4z" />
      </svg>
    </span>
  );
}
