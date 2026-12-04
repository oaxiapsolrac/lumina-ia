import { camadasDoAvatar, type Avatar } from './avatar';
import type { Destino, Ilustracao } from './destinos';
import { PERFIS } from './perfis';
import urlLogoEllas from './assets/logo-ellas.png';
import urlLogoLumina from './assets/logo-lumina.png';

/**
 * Arte das telas, desenhada em canvas: vira textura da superfície curva no WebGL e imagem plana sem WebGL.
 * Nada é baixado de fora (sem imagens de terceiros e sem canvas "contaminado" por CORS).
 *
 * O fundo é translúcido (vidro): no WebGL, o que está atrás da tela aparece através dela.
 * Há uma versão para o tema escuro e outra para o claro, como na Lumina.
 *
 * A tela cobre quase 90° do cilindro: vista de frente, as bordas laterais ficam comprimidas pela curvatura.
 * Por isso tudo fica centralizado: a ilustração em cima e o texto embaixo, entre 24% e 76% da largura.
 */

export type Tema = 'light' | 'dark';

const COR = {
  plum: '#6c567b',
  plumClaro: '#9a83ab',
  mauve: '#c06c84',
  coral: '#f67280',
  coralClaro: '#f8a0aa',
  teal: '#355c7d',
  tealClaro: '#6f9cc4',
  brand1: '#6c567b',
  brand2: '#a9557a',
  brand3: '#d0566b'
};

interface Paleta {
  claro: boolean;
  /** Traços finos, órbitas e brilhos pequenos: branco no escuro, ameixa no claro */
  traco: (alfa: number) => string;
  /** Vidro: alto, meio e base do degradê de fundo, com transparência */
  fundo: [string, string, string];
  pontos: string;
  texto: string;
  textoSuave: string;
  sobretitulo: string;
  emBreve: { fundo: string; borda: string; texto: string };
  sombra: string;
}

/** Contraste do texto (WCAG 1.4.3) medido sobre o vidro já misturado ao fundo da página de cada tema */
const PALETAS: Record<Tema, Paleta> = {
  dark: {
    claro: false,
    traco: (a) => `rgba(255, 255, 255, ${a})`,
    fundo: ['rgba(116, 98, 146, 0.06)', 'rgba(84, 68, 110, 0.1)', 'rgba(56, 44, 78, 0.26)'],
    pontos: 'rgba(255, 255, 255, 0.07)',
    texto: '#f3f1f6',
    textoSuave: 'rgba(236, 236, 241, 0.82)',
    sobretitulo: '#f8a0aa',
    emBreve: { fundo: 'rgba(255, 255, 255, 0.06)', borda: 'rgba(255, 255, 255, 0.45)', texto: '#ffffff' },
    sombra: 'rgba(0, 0, 0, 0.55)'
  },
  light: {
    claro: true,
    traco: (a) => `rgba(108, 86, 123, ${Math.min(1, a * 1.8)})`,
    fundo: ['rgba(255, 255, 255, 0.28)', 'rgba(250, 247, 252, 0.48)', 'rgba(246, 242, 250, 0.68)'],
    pontos: 'rgba(108, 86, 123, 0.08)',
    texto: '#1c1a21',
    textoSuave: '#4f4a5a',
    sobretitulo: '#a63d58',
    emBreve: { fundo: 'rgba(108, 86, 123, 0.06)', borda: 'rgba(90, 86, 101, 0.6)', texto: '#4f4a5a' },
    sombra: 'rgba(60, 40, 80, 0.28)'
  }
};

const imagens: { ellas: HTMLImageElement | null; lumina: HTMLImageElement | null } = { ellas: null, lumina: null };

/** Baixa um logo (mesma origem do site, então o canvas não fica "contaminado" e pode virar imagem) */
function carregarLogo(chave: keyof typeof imagens, url: string) {
  if (imagens[chave]) return Promise.resolve();
  const img = new Image();
  img.src = url;
  return img.decode().then(
    () => {
      imagens[chave] = img;
    },
    () => {
      /* sem o logo, a tela fica só com o brilho */
    }
  );
}

/**
 * Espera as fontes da interface (Lora e Inter), para o canvas não desenhar com a fonte reserva, e os logos da Lumina
 * e do ELLAS. Desiste em 2,5 s.
 */
export async function carregarRecursos() {
  const pedidos: Promise<unknown>[] = [carregarLogo('ellas', urlLogoEllas), carregarLogo('lumina', urlLogoLumina)];
  if ('fonts' in document) pedidos.push(...['600 96px Lora', '400 32px Inter', '600 32px Inter'].map((f) => document.fonts.load(f)));
  await Promise.race([Promise.allSettled(pedidos), new Promise((r) => setTimeout(r, 2500))]);
}

type Ctx = CanvasRenderingContext2D;

function retanguloArredondado(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) {
  const raio = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + raio, y);
  ctx.arcTo(x + w, y, x + w, y + h, raio);
  ctx.arcTo(x + w, y + h, x, y + h, raio);
  ctx.arcTo(x, y + h, x, y, raio);
  ctx.arcTo(x, y, x + w, y, raio);
  ctx.closePath();
}

function brilho(ctx: Ctx, x: number, y: number, raio: number, cor: string, alfa: number) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, raio);
  g.addColorStop(0, comAlfa(cor, alfa));
  g.addColorStop(1, comAlfa(cor, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - raio, y - raio, raio * 2, raio * 2);
}

function comAlfa(hex: string, alfa: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alfa})`;
}

function quebrarLinhas(ctx: Ctx, texto: string, larguraMax: number, maxLinhas: number) {
  const palavras = texto.split(/\s+/);
  const linhas: string[] = [];
  let atual = '';
  for (const p of palavras) {
    const teste = atual ? `${atual} ${p}` : p;
    if (ctx.measureText(teste).width <= larguraMax || !atual) atual = teste;
    else {
      linhas.push(atual);
      atual = p;
    }
  }
  if (atual) linhas.push(atual);
  if (linhas.length > maxLinhas) {
    const cortadas = linhas.slice(0, maxLinhas);
    let ultima = cortadas[maxLinhas - 1];
    while (ultima.length > 1 && ctx.measureText(`${ultima}…`).width > larguraMax) ultima = ultima.slice(0, -1);
    cortadas[maxLinhas - 1] = `${ultima.trimEnd()}…`;
    return cortadas;
  }
  return linhas;
}

function espacarLetras(ctx: Ctx, px: number) {
  if ('letterSpacing' in ctx) (ctx as Ctx & { letterSpacing: string }).letterSpacing = `${px}px`;
}

// --- Ilustrações (centro cx, cy; tamanho de referência r) ---

/**
 * Logo da Lumina (src/assets/logo-lumina.png): o emblema neon da cabeça com circuitos, com o fundo escuro trocado
 * por transparência para servir aos dois temas.
 */
function ilustrarLumina(ctx: Ctx, cx: number, cy: number, r: number, p: Paleta) {
  brilho(ctx, cx, cy, r * 1.6, '#b05fe0', p.claro ? 0.2 : 0.34);
  const logo = imagens.lumina;
  if (!logo) return;
  const h = r * 2.35;
  const w = h * (logo.naturalWidth / logo.naturalHeight);
  ctx.drawImage(logo, cx - w / 2, cy - h / 2, w, h);
}

/**
 * Logo oficial do Projeto ELLAS (src/assets/logo-ellas.png, fundo transparente), com um brilho malva atrás.
 * O logo fica sobre uma placa branca nos dois temas: no escuro, para as letras ameixa e cinza-escuro continuarem
 * legíveis; no claro, para o texto das telas de trás, visto através do vidro, não aparecer por cima dele.
 */
function ilustrarEllas(ctx: Ctx, cx: number, cy: number, r: number, p: Paleta) {
  brilho(ctx, cx, cy, r * 1.7, COR.mauve, p.claro ? 0.22 : 0.32);
  const logo = imagens.ellas;
  if (!logo) return;
  const w = r * 3.7;
  const h = w * (logo.naturalHeight / logo.naturalWidth);
  const pw = w * 1.12;
  const ph = h * 1.24;
  ctx.shadowColor = p.claro ? 'rgba(60, 40, 80, 0.18)' : 'rgba(0, 0, 0, 0.45)';
  ctx.shadowBlur = p.claro ? 36 : 50;
  ctx.fillStyle = p.claro ? 'rgba(255, 255, 255, 0.9)' : 'rgba(255, 255, 255, 0.94)';
  retanguloArredondado(ctx, cx - pw / 2, cy - ph / 2, pw, ph, 40);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.drawImage(logo, cx - w / 2, cy - h / 2, w, h);
}

/**
 * Três avatares femininos (os mesmos desenhos dos perfis, em avatar.ts), o do meio maior e na frente.
 * Cada um num círculo com anel claro, como os cartões do painel.
 */
function ilustrarPerfis(ctx: Ctx, cx: number, cy: number, r: number, p: Paleta) {
  brilho(ctx, cx, cy, r * 1.7, COR.mauve, p.claro ? 0.3 : 0.42);
  brilho(ctx, cx + r * 0.9, cy - r * 0.5, r * 0.8, COR.coral, 0.22);
  const [esquerda, meio, direita] = AVATARES_DA_TELA;
  avatarNoCanvas(ctx, esquerda, cx - r * 1.05, cy + r * 0.16, r * 0.62, p);
  avatarNoCanvas(ctx, direita, cx + r * 1.05, cy + r * 0.16, r * 0.62, p);
  avatarNoCanvas(ctx, meio, cx, cy - r * 0.04, r * 0.82, p);
}
const AVATARES_DA_TELA = ['ada-lovelace', 'jaqueline-goes', 'aracely-quispe'].map((id) => PERFIS.find((x) => x.id === id)!.avatar);

function avatarNoCanvas(ctx: Ctx, a: Avatar, x: number, y: number, raio: number, p: Paleta) {
  ctx.save();
  ctx.shadowColor = p.sombra;
  ctx.shadowBlur = 40;
  ctx.fillStyle = p.claro ? 'rgba(255, 255, 255, 0.95)' : 'rgba(255, 255, 255, 0.22)';
  ctx.beginPath();
  ctx.arc(x, y, raio + 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.arc(x, y, raio, 0, Math.PI * 2);
  ctx.clip();
  // Desenho em 80 x 80 (avatar.ts), levado ao tamanho do círculo
  ctx.translate(x - raio, y - raio);
  ctx.scale((raio * 2) / 80, (raio * 2) / 80);
  const fundo = ctx.createLinearGradient(0, 0, 80, 80);
  fundo.addColorStop(0, a.fundo[0]);
  fundo.addColorStop(1, a.fundo[1]);
  ctx.fillStyle = fundo;
  ctx.fillRect(0, 0, 80, 80);
  for (const c of camadasDoAvatar(a)) {
    ctx.fillStyle = c.cor;
    ctx.fill(new Path2D(c.d));
  }
  ctx.restore();
}

/**
 * Emblema de dados: um disco de vidro com anel claro (como os avatares da tela de perfis), com barras subindo,
 * uma linha de tendência e uma lupa no canto, de "explorar os dados".
 */
function ilustrarCuriosidades(ctx: Ctx, cx: number, cy: number, r: number, p: Paleta) {
  brilho(ctx, cx, cy, r * 1.7, COR.teal, p.claro ? 0.3 : 0.45);
  brilho(ctx, cx + r * 0.8, cy - r * 0.5, r * 0.8, COR.coral, 0.2);
  const R = r * 0.9;
  const volta = Math.PI * 2;
  ctx.save();
  ctx.shadowColor = p.sombra;
  ctx.shadowBlur = 40;
  ctx.fillStyle = p.claro ? 'rgba(255, 255, 255, 0.95)' : 'rgba(255, 255, 255, 0.22)';
  ctx.beginPath();
  ctx.arc(cx, cy, R + 8, 0, volta);
  ctx.fill();
  ctx.shadowBlur = 0;
  const disco = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
  disco.addColorStop(0, COR.tealClaro);
  disco.addColorStop(0.55, COR.teal);
  disco.addColorStop(1, COR.plum);
  ctx.fillStyle = disco;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, volta);
  ctx.fill();
  ctx.clip();
  // Barras subindo, sobre uma linha de base
  const alturas = [0.34, 0.52, 0.44, 0.74];
  const largura = R * 0.21;
  const vao = R * 0.11;
  const base = cy + R * 0.5;
  const x0 = cx - (alturas.length * largura + (alturas.length - 1) * vao) / 2;
  const topos: [number, number][] = [];
  alturas.forEach((a, i) => {
    const x = x0 + i * (largura + vao);
    const h = a * R;
    const g = ctx.createLinearGradient(0, base - h, 0, base);
    g.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    g.addColorStop(1, 'rgba(255, 255, 255, 0.5)');
    ctx.fillStyle = g;
    retanguloArredondado(ctx, x, base - h, largura, h, largura * 0.28);
    ctx.fill();
    topos.push([x + largura / 2, base - h - R * 0.13]);
  });
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.fillRect(cx - R * 0.68, base + R * 0.04, R * 1.36, R * 0.025);
  // Linha de tendência com pontos
  ctx.strokeStyle = COR.coralClaro;
  ctx.lineWidth = R * 0.045;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  topos.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
  for (const [x, y] of topos) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x, y, R * 0.055, 0, volta);
    ctx.fill();
    ctx.fillStyle = COR.coral;
    ctx.beginPath();
    ctx.arc(x, y, R * 0.03, 0, volta);
    ctx.fill();
  }
  ctx.restore();
  // Lupa no canto de baixo, à direita, por cima do anel
  const lx = cx + R * 0.74;
  const ly = cy + R * 0.7;
  const lr = R * 0.3;
  const traco = p.claro ? COR.plum : '#ffffff';
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = traco;
  ctx.lineWidth = R * 0.11;
  ctx.beginPath();
  ctx.moveTo(lx + lr * 0.72, ly + lr * 0.72);
  ctx.lineTo(lx + lr * 1.45, ly + lr * 1.45);
  ctx.stroke();
  ctx.shadowColor = p.sombra;
  ctx.shadowBlur = 24;
  ctx.fillStyle = p.claro ? 'rgba(255, 255, 255, 0.6)' : 'rgba(255, 255, 255, 0.16)';
  ctx.beginPath();
  ctx.arc(lx, ly, lr, 0, volta);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = R * 0.07;
  ctx.stroke();
  ctx.restore();
}

const ILUSTRACOES: Record<Ilustracao, (ctx: Ctx, cx: number, cy: number, r: number, p: Paleta) => void> = {
  lumina: ilustrarLumina,
  ellas: ilustrarEllas,
  perfis: ilustrarPerfis,
  curiosidades: ilustrarCuriosidades
};

/** Desenha a tela de um destino em um canvas de `largura` x `altura` pixels, no tema pedido. */
export function desenharTela(d: Destino, indice: number, largura: number, altura: number, tema: Tema): HTMLCanvasElement {
  const p = PALETAS[tema];
  const canvas = document.createElement('canvas');
  canvas.width = largura;
  canvas.height = altura;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  const W = largura;
  const H = altura;

  // Vidro: bem transparente no alto (deixa ver as telas de trás) e mais denso embaixo, onde fica o texto
  const fundo = ctx.createLinearGradient(0, 0, 0, H);
  fundo.addColorStop(0, p.fundo[0]);
  fundo.addColorStop(0.5, p.fundo[1]);
  fundo.addColorStop(1, p.fundo[2]);
  ctx.fillStyle = fundo;
  ctx.fillRect(0, 0, W, H);
  brilho(ctx, W * 0.5, H * 1.05, W * 0.32, d.cores[1], p.claro ? 0.16 : 0.12);
  ctx.fillStyle = p.pontos;
  for (let y = 18; y < H; y += 34) for (let x = 18; x < W; x += 34) ctx.fillRect(x, y, 2, 2);

  // Texto centralizado na parte de baixo (o centro da tela é a parte menos curva)
  const cx = W / 2;
  const larguraTexto = W * 0.52;
  const margem = H * 0.075;

  let tamTitulo = 96;
  let linhasTitulo: string[];
  for (;;) {
    ctx.font = `600 ${tamTitulo}px Lora, Georgia, serif`;
    espacarLetras(ctx, 0);
    linhasTitulo = quebrarLinhas(ctx, d.titulo, larguraTexto, 3);
    if (linhasTitulo.length <= 2 || tamTitulo <= 70) break;
    tamTitulo -= 6;
  }
  const alturaLinhaTitulo = tamTitulo * 1.08;
  ctx.font = '400 32px Inter, sans-serif';
  const linhasDesc = quebrarLinhas(ctx, d.descricao, larguraTexto, 3);
  const alturaLinhaDesc = 46;
  const alturaBotao = 70;
  const total = 26 + 30 + linhasTitulo.length * alturaLinhaTitulo + 20 + linhasDesc.length * alturaLinhaDesc + 40 + alturaBotao;
  let y = H - margem - total;

  // Ilustração no espaço que sobra em cima
  const espaco = y - margem - 24;
  const r = Math.max(120, Math.min(espaco / 2.5, H * 0.2, W * 0.13));
  ILUSTRACOES[d.ilustracao](ctx, cx, margem + espaco / 2 + 12, r, p);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = '600 26px Inter, sans-serif';
  espacarLetras(ctx, 5);
  ctx.fillStyle = p.sobretitulo;
  y += 26;
  ctx.fillText(`${String(indice + 1).padStart(2, '0')}  ·  ${d.sobretitulo.toUpperCase()}`, cx, y);
  y += 30;

  ctx.font = `600 ${tamTitulo}px Lora, Georgia, serif`;
  espacarLetras(ctx, 0);
  ctx.fillStyle = p.texto;
  for (const linha of linhasTitulo) {
    y += alturaLinhaTitulo * 0.86;
    ctx.fillText(linha, cx, y);
    y += alturaLinhaTitulo * 0.14;
  }
  y += 20;

  ctx.font = '400 32px Inter, sans-serif';
  ctx.fillStyle = p.textoSuave;
  for (const linha of linhasDesc) {
    y += alturaLinhaDesc * 0.78;
    ctx.fillText(linha, cx, y);
    y += alturaLinhaDesc * 0.22;
  }
  y += 40;

  // Botão de ação (ou "Em breve")
  ctx.font = '600 30px Inter, sans-serif';
  const emBreve = d.acao.tipo === 'em-breve';
  const rotulo = emBreve ? 'Em breve' : `${d.chamada}  →`;
  const larguraBotao = ctx.measureText(rotulo).width + 72;
  const x0 = cx - larguraBotao / 2;
  retanguloArredondado(ctx, x0, y, larguraBotao, alturaBotao, alturaBotao / 2);
  if (emBreve) {
    ctx.fillStyle = p.emBreve.fundo;
    ctx.fill();
    ctx.setLineDash([10, 8]);
    ctx.strokeStyle = p.emBreve.borda;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = p.emBreve.texto;
  } else {
    const g = ctx.createLinearGradient(x0, 0, x0 + larguraBotao, 0);
    g.addColorStop(0, COR.brand1);
    g.addColorStop(1, COR.brand2);
    ctx.fillStyle = g;
    ctx.shadowColor = comAlfa(COR.mauve, p.claro ? 0.35 : 0.55);
    ctx.shadowBlur = 30;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffffff';
  }
  ctx.textBaseline = 'middle';
  ctx.fillText(rotulo, cx, y + alturaBotao / 2 + 1);
  ctx.textAlign = 'left';

  // As bordas da tela vão sumindo aos poucos (sem moldura nem linha marcando onde uma tela encontra a outra)
  ctx.globalCompositeOperation = 'destination-out';
  const lados = ctx.createLinearGradient(0, 0, W, 0);
  lados.addColorStop(0, 'rgba(0, 0, 0, 0.75)');
  lados.addColorStop(0.07, 'rgba(0, 0, 0, 0)');
  lados.addColorStop(0.93, 'rgba(0, 0, 0, 0)');
  lados.addColorStop(1, 'rgba(0, 0, 0, 0.75)');
  ctx.fillStyle = lados;
  ctx.fillRect(0, 0, W, H);
  const cimaBaixo = ctx.createLinearGradient(0, 0, 0, H);
  cimaBaixo.addColorStop(0, 'rgba(0, 0, 0, 0.85)');
  cimaBaixo.addColorStop(0.12, 'rgba(0, 0, 0, 0)');
  cimaBaixo.addColorStop(0.95, 'rgba(0, 0, 0, 0)');
  cimaBaixo.addColorStop(1, 'rgba(0, 0, 0, 0.6)');
  ctx.fillStyle = cimaBaixo;
  ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'source-over';

  return canvas;
}
