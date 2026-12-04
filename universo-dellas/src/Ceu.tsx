import { useEffect, useRef } from 'react';
import type { Tema } from './texturas';

/**
 * Céu do Universo DELLAS em canvas 2D, atrás da roda: estrelas que cintilam, brilhos de quatro pontas (a estrela da
 * Lumina) e, de vez em quando, uma estrela cadente. Funciona com e sem WebGL.
 * No tema escuro, as estrelas são brancas; no claro, ameixa, malva e azul-petróleo, para o "universo" continuar
 * visível sobre o fundo lilás. Com "movimento reduzido" no sistema, o céu fica parado.
 */

interface Estrela {
  x: number;
  y: number;
  r: number;
  alfa: number;
  fase: number;
  ritmo: number;
  cor: string;
}

const CORES: Record<Tema, { estrelas: string[]; brilhos: string[]; cadente: string }> = {
  dark: { estrelas: ['#ffffff', '#ffffff', '#ffffff', '#f8a0aa', '#9ec3e6'], brilhos: ['#ffffff', '#f8a0aa', '#c9b8e0'], cadente: '255, 255, 255' },
  light: { estrelas: ['#6c567b', '#6c567b', '#8a5a7a', '#a63d58', '#355c7d'], brilhos: ['#a9557a', '#6c567b', '#355c7d'], cadente: '169, 85, 122' }
};

function aleatorio(semente: number) {
  let s = semente;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function estrelaQuatroPontas(ctx: CanvasRenderingContext2D, x: number, y: number, raio: number) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 4;
    const r = i % 2 === 0 ? raio : raio * 0.3;
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  ctx.closePath();
}

export function Ceu({ tema }: { tema: Tema }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cores = CORES[tema];
    const claro = tema === 'light';
    let largura = 0;
    let altura = 0;
    let estrelas: Estrela[] = [];
    let brilhos: Estrela[] = [];
    let cadente: { x: number; y: number; vx: number; vy: number; vida: number } | null = null;
    let proximaCadente = performance.now() + 2500;
    let quadro = 0;

    const semear = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      largura = canvas.clientWidth;
      altura = canvas.clientHeight;
      canvas.width = Math.round(largura * dpr);
      canvas.height = Math.round(altura * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const rnd = aleatorio(20261204);
      const total = Math.round((largura * altura) / 4200);
      const nova = (rMin: number, rVar: number): Estrela => ({
        x: rnd() * largura,
        y: rnd() * altura,
        r: rMin + rnd() ** 3 * rVar,
        alfa: claro ? 0.35 + rnd() * 0.5 : 0.3 + rnd() * 0.7,
        fase: rnd() * Math.PI * 2,
        ritmo: 0.5 + rnd() * 1.5,
        cor: cores.estrelas[Math.floor(rnd() * cores.estrelas.length)]
      });
      estrelas = Array.from({ length: total }, () => nova(0.45, 1.6));
      brilhos = Array.from({ length: Math.max(5, Math.round(total / 30)) }, () => {
        const b = nova(5, 7);
        b.cor = cores.brilhos[Math.floor(rnd() * cores.brilhos.length)];
        return b;
      });
    };

    const desenhar = (agora: number) => {
      ctx.clearRect(0, 0, largura, altura);
      const t = agora / 1000;
      for (const e of estrelas) {
        ctx.globalAlpha = reduzido ? e.alfa : e.alfa * (0.6 + 0.4 * Math.sin(t * e.ritmo + e.fase));
        ctx.fillStyle = e.cor;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const b of brilhos) {
        const pulso = reduzido ? 1 : 0.7 + 0.3 * Math.sin(t * b.ritmo * 0.8 + b.fase);
        ctx.globalAlpha = Math.min(1, b.alfa + 0.2) * pulso;
        ctx.fillStyle = b.cor;
        ctx.shadowColor = b.cor;
        ctx.shadowBlur = claro ? 6 : 12;
        estrelaQuatroPontas(ctx, b.x, b.y, b.r * pulso);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
      if (!reduzido) {
        if (!cadente && agora > proximaCadente) {
          const rnd = Math.random;
          cadente = { x: largura * (0.15 + rnd() * 0.7), y: altura * (0.05 + rnd() * 0.25), vx: 520 + rnd() * 260, vy: 170 + rnd() * 120, vida: 0 };
          if (rnd() < 0.5) cadente.vx *= -1;
        }
        if (cadente) {
          cadente.vida += 1 / 60;
          const progresso = cadente.vida / 0.9;
          const x = cadente.x + cadente.vx * cadente.vida;
          const y = cadente.y + cadente.vy * cadente.vida;
          const cauda = 0.16;
          const g = ctx.createLinearGradient(x - cadente.vx * cauda, y - cadente.vy * cauda, x, y);
          const intensidade = Math.sin(Math.min(1, progresso) * Math.PI);
          g.addColorStop(0, `rgba(${cores.cadente}, 0)`);
          g.addColorStop(1, `rgba(${cores.cadente}, ${0.85 * intensidade})`);
          ctx.globalAlpha = 1;
          ctx.strokeStyle = g;
          ctx.lineWidth = 2;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(x - cadente.vx * cauda, y - cadente.vy * cauda);
          ctx.lineTo(x, y);
          ctx.stroke();
          if (progresso >= 1) {
            cadente = null;
            proximaCadente = agora + 5000 + Math.random() * 6000;
          }
        }
      }
      ctx.globalAlpha = 1;
    };

    const laco = (agora: number) => {
      desenhar(agora);
      quadro = requestAnimationFrame(laco);
    };

    const observador = new ResizeObserver(() => {
      semear();
      if (reduzido) desenhar(performance.now());
    });
    observador.observe(canvas);
    semear();
    if (reduzido) desenhar(performance.now());
    else quadro = requestAnimationFrame(laco);

    return () => {
      cancelAnimationFrame(quadro);
      observador.disconnect();
    };
  }, [tema]);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />;
}
