import { useEffect, useState } from 'react';

/** Acompanha uma media query, como (min-width: 768px), e atualiza quando a janela muda de tamanho. */
export function useMediaQuery(consulta: string) {
  const [casa, setCasa] = useState(() => window.matchMedia(consulta).matches);
  useEffect(() => {
    const mq = window.matchMedia(consulta);
    const aoMudar = () => setCasa(mq.matches);
    aoMudar();
    mq.addEventListener('change', aoMudar);
    return () => mq.removeEventListener('change', aoMudar);
  }, [consulta]);
  return casa;
}
