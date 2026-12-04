import type { Destino, Ilustracao } from './destinos';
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

/** Janela escura de "tela dentro da tela" (código ou painel), igual nos dois temas */
function janela(ctx: Ctx, x: number, y: number, w: number, h: number, raio: number, p: Paleta) {
  ctx.shadowColor = p.sombra;
  ctx.shadowBlur = 40;
  ctx.fillStyle = 'rgba(20, 20, 26, 0.94)';
  retanguloArredondado(ctx, x, y, w, h, raio);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function ilustrarOportunidades(ctx: Ctx, cx: number, cy: number, r: number, p: Paleta) {
  brilho(ctx, cx, cy, r * 1.5, COR.teal, p.claro ? 0.35 : 0.55);
  brilho(ctx, cx + r * 0.8, cy - r * 0.6, r * 0.8, COR.coral, 0.25);
  // Janela de código
  const w = r * 1.9;
  const h = r * 1.3;
  const x = cx - w / 2;
  const y = cy - h / 2;
  janela(ctx, x, y, w, h, 22, p);
  [COR.coral, COR.mauve, COR.tealClaro].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(x + 32 + i * 28, y + 30, 8, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.fillRect(x, y + 58, w, 2);
  const linhas: [number, [number, string][]][] = [
    [0, [[0.22, COR.coral], [0.3, COR.tealClaro]]],
    [1, [[0.18, COR.mauve], [0.36, 'rgba(255,255,255,0.45)']]],
    [1, [[0.28, COR.tealClaro], [0.14, COR.coralClaro]]],
    [2, [[0.4, 'rgba(255,255,255,0.4)']]],
    [1, [[0.16, COR.mauve], [0.22, COR.tealClaro]]],
    [0, [[0.12, COR.coral]]]
  ];
  linhas.forEach(([recuo, partes], i) => {
    let lx = x + 36 + recuo * 34;
    const ly = y + 86 + i * ((h - 110) / linhas.length);
    partes.forEach(([frac, cor]) => {
      const lw = frac * w;
      ctx.fillStyle = cor;
      retanguloArredondado(ctx, lx, ly, lw, 14, 7);
      ctx.fill();
      lx += lw + 14;
    });
  });
  // Seta de crescimento sobre a janela
  const seta = ctx.createLinearGradient(x, y + h, x + w, y);
  seta.addColorStop(0, comAlfa(COR.coral, 0.2));
  seta.addColorStop(1, COR.coral);
  ctx.strokeStyle = seta;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const trilha: [number, number][] = [
    [x - r * 0.15, y + h * 0.95],
    [x + w * 0.35, y + h * 0.6],
    [x + w * 0.55, y + h * 0.72],
    [x + w + r * 0.1, y + h * 0.12]
  ];
  ctx.beginPath();
  trilha.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
  ctx.stroke();
  const [ax, ay] = trilha[3];
  const ang = Math.atan2(ay - trilha[2][1], ax - trilha[2][0]);
  ctx.fillStyle = COR.coral;
  ctx.beginPath();
  ctx.moveTo(ax + Math.cos(ang) * 26, ay + Math.sin(ang) * 26);
  ctx.lineTo(ax + Math.cos(ang + 2.4) * 26, ay + Math.sin(ang + 2.4) * 26);
  ctx.lineTo(ax + Math.cos(ang - 2.4) * 26, ay + Math.sin(ang - 2.4) * 26);
  ctx.closePath();
  ctx.fill();
  // Etiquetas
  ctx.font = '600 26px Inter, sans-serif';
  espacarLetras(ctx, 0);
  const etiqueta = (texto: string, ex: number, ey: number, cor: string) => {
    const lw = ctx.measureText(texto).width + 44;
    ctx.fillStyle = cor;
    retanguloArredondado(ctx, ex - lw / 2, ey - 24, lw, 48, 24);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.fillText(texto, ex, ey + 1);
    ctx.textAlign = 'left';
  };
  etiqueta('Bolsas', x + w * 0.88, y - 6, COR.brand2);
  etiqueta('Cursos', x - r * 0.08, y + h * 0.3, COR.teal);
  etiqueta('Vagas', x + w * 0.74, y + h + 6, COR.brand1);
}

function ilustrarCuriosidades(ctx: Ctx, cx: number, cy: number, r: number, p: Paleta) {
  brilho(ctx, cx, cy, r * 1.5, COR.teal, p.claro ? 0.32 : 0.5);
  brilho(ctx, cx - r * 0.7, cy + r * 0.5, r * 0.9, COR.plum, p.claro ? 0.25 : 0.4);
  const w = r * 2.1;
  const h = r * 1.42;
  const x = cx - w / 2;
  const y = cy - h / 2;
  janela(ctx, x, y, w, h, 24, p);
  // Rosca com "?" no centro (ilustrativa: sem números, para não parecer dado real)
  const dx = x + w * 0.27;
  const dy = cy;
  const dr = r * 0.4;
  const fatias: [number, string][] = [
    [0.36, COR.coral],
    [0.26, COR.mauve],
    [0.22, COR.plumClaro],
    [0.16, COR.tealClaro]
  ];
  let inicio = -Math.PI / 2;
  ctx.lineWidth = r * 0.15;
  ctx.lineCap = 'butt';
  fatias.forEach(([frac, cor]) => {
    const fim = inicio + frac * Math.PI * 2;
    ctx.strokeStyle = cor;
    ctx.beginPath();
    ctx.arc(dx, dy, dr, inicio + 0.03, fim - 0.03);
    ctx.stroke();
    inicio = fim;
  });
  ctx.fillStyle = '#ffffff';
  ctx.font = `600 ${Math.round(r * 0.42)}px Lora, Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('?', dx, dy + 4);
  ctx.textAlign = 'left';
  // Barras
  const bx = x + w * 0.52;
  const bw = w * 0.4;
  const base = y + h * 0.52;
  const alturas = [0.35, 0.6, 0.45, 0.8, 0.55, 0.95];
  const larg = bw / alturas.length - 12;
  alturas.forEach((a, i) => {
    const bh = a * h * 0.34;
    const g = ctx.createLinearGradient(0, base - bh, 0, base);
    g.addColorStop(0, COR.coral);
    g.addColorStop(1, COR.brand2);
    ctx.fillStyle = g;
    retanguloArredondado(ctx, bx + i * (larg + 12), base - bh, larg, bh, 6);
    ctx.fill();
  });
  ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
  ctx.fillRect(bx, base + 6, bw, 2);
  // Linha de tendência
  const ly = y + h * 0.8;
  const valores = [0.4, 0.62, 0.5, 0.75, 0.66, 0.9];
  ctx.strokeStyle = COR.tealClaro;
  ctx.lineWidth = 6;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  valores.forEach((v, i) => {
    const px = bx + (i / (valores.length - 1)) * bw;
    const py = ly - (v - 0.4) * h * 0.3;
    if (i) ctx.lineTo(px, py);
    else ctx.moveTo(px, py);
  });
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  valores.forEach((v, i) => {
    ctx.beginPath();
    ctx.arc(bx + (i / (valores.length - 1)) * bw, ly - (v - 0.4) * h * 0.3, 6, 0, Math.PI * 2);
    ctx.fill();
  });
  // Lâmpada da curiosidade, fora do cartão
  const lx = x + w + 8;
  const lyl = y + 4;
  brilho(ctx, lx, lyl, 90, COR.coral, 0.5);
  ctx.fillStyle = p.claro ? COR.coral : COR.coralClaro;
  ctx.beginPath();
  ctx.arc(lx, lyl - 8, 34, Math.PI * 0.8, Math.PI * 2.2);
  ctx.lineTo(lx + 16, lyl + 30);
  ctx.lineTo(lx - 16, lyl + 30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = p.traco(0.85);
  ctx.fillRect(lx - 15, lyl + 36, 30, 7);
  ctx.fillRect(lx - 12, lyl + 47, 24, 7);
}

const ILUSTRACOES: Record<Ilustracao, (ctx: Ctx, cx: number, cy: number, r: number, p: Paleta) => void> = {
  lumina: ilustrarLumina,
  ellas: ilustrarEllas,
  oportunidades: ilustrarOportunidades,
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
