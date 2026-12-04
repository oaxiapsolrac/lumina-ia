/**
 * Avatar feminino ilustrado (sem foto), usado nos perfis do painel e na arte da tela da roda.
 * Os desenhos são caminhos SVG num quadro de 80 x 80: o mesmo texto serve ao <svg> (AvatarFeminino.tsx) e ao canvas
 * (Path2D, em texturas.ts). Não é retrato: só o penteado e as cores lembram cada mulher.
 */
export type Penteado = 'coque' | 'curto' | 'chanel' | 'longo' | 'ondulado' | 'cacheado';

export interface Avatar {
  penteado: Penteado;
  pele: string;
  cabelo: string;
  roupa: string;
  /** Duas cores do degradê do círculo de fundo */
  fundo: [string, string];
}

const circulo = (cx: number, cy: number, r: number) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

const OMBROS = 'M14 80C14 63 25 56 40 56S66 63 66 80Z';
const PESCOCO = 'M35 44H45V57C45 60 35 60 35 57Z';
const ROSTO = 'M28 34a12 14 0 1 0 24 0a12 14 0 1 0 -24 0Z';
const BRINCOS = circulo(29.4, 42.5, 1.5) + circulo(50.6, 42.5, 1.5);

/** Cabelo atrás da cabeça. O coque fica atrás de tudo; os outros, na frente dos ombros e atrás do rosto */
const ATRAS: Record<Penteado, string> = {
  coque: circulo(40, 15, 7.5),
  curto: '',
  chanel: 'M25 36C24 21 31 16.5 40 16.5S56 21 55 36L55.5 48C52 50 48 50 46 48H34C32 50 28 50 24.5 48Z',
  longo: 'M25 36C24 20 31 16 40 16S56 20 55 36L57.5 63C50 67 30 67 22.5 63Z',
  ondulado: 'M25 34C23 20 31 15.5 40 15.5S57 20 55 34C58 40 54 44 57 50S54 58 55 61C48 64 32 64 25 61C26 58 21 55 23 50S22 40 25 34Z',
  cacheado: [
    circulo(40, 24, 17),
    circulo(26, 31, 10),
    circulo(54, 31, 10),
    circulo(25, 43, 8),
    circulo(55, 43, 8),
    circulo(30, 15, 9),
    circulo(50, 15, 9),
    circulo(40, 11, 9)
  ].join('')
};

/** Cabelo sobre a testa */
const FRENTE: Record<Penteado, string> = {
  coque: 'M27.5 34C27 23 32.5 18.5 40 18.5S53 23 52.5 34C50 27 46 24.5 40 24.5S30 27 27.5 34Z',
  curto: 'M26.5 37C25 22 31.5 17 40 17S55 22 53.5 37C52.5 31 51 28 49 26C45 28.5 36 28.5 31 25.5C29 28.5 27.5 32 26.5 37Z',
  chanel: 'M27 34C27 23 33 18.5 40 18.5S53 23 53 34C49 28 42 25.5 33 27C30.5 28.5 28.5 31 27 34Z',
  longo: 'M27 35C26.5 22 33 17.5 40.5 17.5S53.5 22 53 35C51 27.5 47 23.5 41.5 23C38.5 26.5 33.5 30 27 35Z',
  ondulado: 'M27 35C26.5 22 33 17.5 40 17.5S53.5 22 53 35C46.5 30 41.5 26.5 38.5 23C33 23.5 29 27.5 27 35Z',
  cacheado: [circulo(31, 22, 5), circulo(37, 19.5, 5.5), circulo(43.5, 19.5, 5.5), circulo(49, 22.5, 5)].join('')
};

/** Camadas do desenho, de trás para a frente (o fundo do círculo fica por conta de quem desenha) */
export function camadasDoAvatar(a: Avatar): { d: string; cor: string }[] {
  const camadas: { d: string; cor: string }[] = [];
  if (a.penteado === 'coque') camadas.push({ d: ATRAS.coque, cor: a.cabelo });
  camadas.push({ d: OMBROS, cor: a.roupa });
  if (a.penteado !== 'coque' && ATRAS[a.penteado]) camadas.push({ d: ATRAS[a.penteado], cor: a.cabelo });
  camadas.push(
    { d: PESCOCO, cor: a.pele },
    { d: PESCOCO, cor: 'rgba(0, 0, 0, 0.14)' },
    { d: ROSTO, cor: a.pele },
    { d: FRENTE[a.penteado], cor: a.cabelo },
    { d: BRINCOS, cor: '#f3c969' }
  );
  return camadas;
}
