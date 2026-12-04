import { X } from 'lucide-react';
import { motion } from 'motion/react';
import type { ReactNode, Ref } from 'react';
import { BotaoIcone } from './ui';

interface Props {
  id: string;
  /** Nome do painel para leitores de tela (o título da tela que o abriu) */
  titulo: string;
  /** Tela larga: o painel fica à direita da roda; estreita (celular): embaixo dela */
  largo: boolean;
  onFechar: () => void;
  ref?: Ref<HTMLElement>;
  /** Conteúdo do painel (PerfisStem, CuriosidadesDados) */
  children?: ReactNode;
}

/**
 * Painel lateral de uma tela da roda (Mulheres Inspiradoras em STEM e Curiosidades em Dados), com o mesmo vidro
 * translúcido das telas (classe .vidro-painel, em index.css). O conteúdo vem de quem abre; o botão de fechar fica por cima.
 * Não é modal: a roda continua ao lado e pode ser girada. Girar para outra tela fecha o painel.
 */
export function PainelLateral({ id, titulo, largo, onFechar, ref, children }: Props) {
  const deslocamento = largo ? { x: 56, y: 0 } : { x: 0, y: 56 };
  return (
    <motion.aside
      ref={ref}
      id={id}
      aria-label={titulo}
      // Recebe o foco ao abrir (o leitor de tela anuncia o nome do painel); não entra na ordem do Tab
      tabIndex={-1}
      initial={{ opacity: 0, ...deslocamento }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      exit={{ opacity: 0, ...deslocamento }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="vidro-painel absolute bottom-2 left-3 right-3 top-[44%] z-30 overflow-hidden rounded-3xl focus:outline-none md:bottom-4 md:left-[47%] md:right-5 md:top-3"
    >
      {children}
      <div className="absolute right-3 top-3 z-10">
        <BotaoIcone rotulo="Fechar painel" onClick={onFechar} ladoDica="left">
          <X className="size-5" aria-hidden />
        </BotaoIcone>
      </div>
    </motion.aside>
  );
}
