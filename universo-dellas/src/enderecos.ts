import type { Tema } from './texturas';

/**
 * Endereço da Lumina (projeto novodesign). Os dois sites são separados; o tema claro ou escuro vai junto no
 * endereço (?tema=claro ou ?tema=escuro), porque cada site guarda a própria preferência no navegador.
 */
const PADRAO = import.meta.env.DEV ? 'http://localhost:5173' : 'https://lumina-ia-nu.vercel.app';
const BASE = (import.meta.env.VITE_LUMINA_URL?.trim() || PADRAO).replace(/\/+$/, '');

export function urlDaLumina(tema: Tema) {
  const url = new URL(`${BASE}/`);
  url.searchParams.set('tema', tema === 'dark' ? 'escuro' : 'claro');
  return url.toString();
}
