import {
  BackSide,
  CanvasTexture,
  CylinderGeometry,
  DirectionalLight,
  FrontSide,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  Raycaster,
  SRGBColorSpace,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Material,
  type Object3D
} from 'three';
import type { Tema } from './texturas';

/**
 * Roda de telas do Universo DELLAS em WebGL (Three.js).
 *
 * Cada tela é um trecho de cilindro de verdade (CylinderGeometry com thetaStart/thetaLength), e não um cartão plano
 * girado: a face externa recebe a arte e a interna, logo atrás, faz o vidro visto por dentro. Entre as telas
 * fica um vão estreito. O conjunto gira em torno do eixo Y; a tela da frente é a que está em +Z.
 *
 * As telas são de vidro: a arte tem fundo translúcido e o verso também é transparente, então
 * o fundo da página aparece através delas. Por dentro da roda, cada tela mostra a mesma arte espelhada de volta
 * (lê-se normalmente), mais apagada: através da tela da frente dá para ver as telas de trás.
 * Não há moldura nem base: as telas flutuam soltas sobre o céu da página (Ceu.tsx).
 * As cores acompanham o tema claro ou escuro da Lumina.
 */

export const GEOMETRIA = {
  raio: 5,
  /** com 4 telas de quase 90°, a tela fica com proporção de cerca de 5:3 (antes era quase 3:1) */
  altura: 4.6,
  espessura: 0.1,
  /** vão entre as telas, em radianos (cerca de 2°) */
  vao: 0.035
};

/** Proporção largura/altura da superfície curva de cada tela, para desenhar a textura sem distorção */
export function proporcaoTela(total: number) {
  const arco = GEOMETRIA.raio * ((Math.PI * 2) / total - GEOMETRIA.vao);
  return arco / GEOMETRIA.altura;
}

/** Rolagem (roda do mouse ou trackpad) em passos: cada gesto gira uma tela. Usada pela roda 3D e pela versão plana. */
export function rolagemEmPassos(aoPasso: (direcao: number) => void) {
  let acumulado = 0;
  let ultima = 0;
  let bloqueadaAte = 0;
  return (e: WheelEvent) => {
    e.preventDefault();
    const agora = performance.now();
    if (agora - ultima > 220) acumulado = 0;
    ultima = agora;
    if (agora < bloqueadaAte) return;
    const escala = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1;
    acumulado += (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * escala;
    if (Math.abs(acumulado) >= 40) {
      aoPasso(Math.sign(acumulado));
      acumulado = 0;
      bloqueadaAte = agora + 450;
    }
  };
}

export interface OpcoesRoda {
  telas: HTMLCanvasElement[];
  tema: Tema;
  aoMudarAtiva: (indice: number) => void;
  aoAbrir: (indice: number) => void;
}

interface Painel {
  grupo: Group;
  /** Malhas da tela com a ordem de desenho dentro dela (vidro, quinas, arte, filetes) */
  malhas: { malha: Mesh; ordem: number }[];
  face: Mesh;
  materialFace: MeshBasicMaterial;
  /** Arte vista por dentro da roda (espelhada para ler normalmente) */
  materialVerso: MeshBasicMaterial;
  centro: number;
}

const DOIS_PI = Math.PI * 2;
const mod = (n: number, m: number) => ((n % m) + m) % m;
/** Ângulo em (-π, π] */
const normalizar = (a: number) => mod(a + Math.PI, DOIS_PI) - Math.PI;
const suavizar = (x: number) => x * x * (3 - 2 * x);


export class RodaTelas {
  private readonly palco: HTMLElement;
  private readonly opcoes: OpcoesRoda;
  private readonly renderer: WebGLRenderer;
  private readonly cena = new Scene();
  private readonly camera = new PerspectiveCamera(30, 1, 0.1, 200);
  private readonly roda = new Group();
  private readonly paineis: Painel[] = [];
  private readonly raycaster = new Raycaster();
  private readonly ponteiro = new Vector2();
  private readonly observador: ResizeObserver;
  private readonly movimentoReduzido: MediaQueryList;
  private readonly materialVidro = new MeshStandardMaterial({ transparent: true, depthWrite: false, side: FrontSide, roughness: 0.15, metalness: 0.1 });
  private telasAtuais: HTMLCanvasElement[];

  private readonly total: number;
  private readonly passoAngular: number;
  private readonly larguraFace: number;

  private angulo: number;
  private velocidade = 0;
  private alvo: number;
  private ativa = -1;
  private sobre = -1;
  private largura = 1;

  private arrastando = false;
  private moveu = false;
  private idPonteiro = -1;
  private inicioX = 0;
  private inicioY = 0;
  private ultimoX = 0;
  private ultimoT = 0;

  private quadroId = 0;
  private ultimoQuadro = 0;

  constructor(palco: HTMLElement, opcoes: OpcoesRoda) {
    this.palco = palco;
    this.opcoes = opcoes;
    this.total = opcoes.telas.length;
    this.telasAtuais = opcoes.telas;
    this.passoAngular = DOIS_PI / this.total;
    this.larguraFace = this.passoAngular - GEOMETRIA.vao;
    this.movimentoReduzido = window.matchMedia('(prefers-reduced-motion: reduce)');

    // Lança erro sem WebGL; quem chama mostra a versão plana
    this.renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.outputColorSpace = SRGBColorSpace;
    const canvas = this.renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.touchAction = 'none';
    canvas.style.cursor = 'grab';
    palco.appendChild(canvas);

    this.montarLuzes();
    this.montarPaineis();
    this.cena.add(this.roda);
    this.definirTema(opcoes.tema);

    // Começa com a primeira tela na frente; sem "movimento reduzido", entra girando um pouco
    this.alvo = 0;
    this.angulo = this.movimentoReduzido.matches ? 0 : 1.1;

    canvas.addEventListener('pointerdown', this.aoPressionar);
    canvas.addEventListener('pointermove', this.aoMover);
    canvas.addEventListener('pointerup', this.aoSoltar);
    canvas.addEventListener('pointercancel', this.aoCancelar);
    canvas.addEventListener('pointerleave', this.aoSair);
    canvas.addEventListener('wheel', this.aoRolar, { passive: false });
    canvas.addEventListener('webglcontextlost', this.aoPerderContexto);

    this.observador = new ResizeObserver(() => this.redimensionar());
    this.observador.observe(palco);
    this.redimensionar();

    this.ultimoQuadro = performance.now();
    this.quadroId = requestAnimationFrame(this.quadro);
  }

  // --- API usada pela página ---

  /** Gira até a tela `indice` pelo caminho mais curto */
  irPara(indice: number) {
    const base = -mod(indice, this.total) * this.passoAngular;
    this.alvo = base + Math.round((this.alvo - base) / DOIS_PI) * DOIS_PI;
  }

  /** +1 traz para a frente a tela da direita; -1, a da esquerda */
  passo(direcao: number) {
    this.alvo = this.encaixar(this.alvo) - Math.sign(direcao) * this.passoAngular;
  }

  /** Troca as cores do vidro, dos aros e do fundo, e a arte das telas (cada tema tem a sua) */
  definirTema(tema: Tema, telas?: HTMLCanvasElement[]) {
    const claro = tema === 'light';
    this.materialVidro.color.set(claro ? '#efe8f7' : '#76649a');
    this.materialVidro.opacity = claro ? 0.1 : 0.05;
    // Verso das telas (visto por dentro da roda): no escuro, mais apagado, para as camadas de vidro não clarearem demais
    this.paineis.forEach((painel) => {
      painel.materialVerso.opacity = claro ? 0.55 : 0.42;
    });
    if (!telas || telas === this.telasAtuais) return;
    this.telasAtuais = telas;
    this.paineis.forEach((painel, i) => {
      const [frente, verso] = this.criarTexturas(telas[i]);
      painel.materialFace.map?.dispose();
      painel.materialFace.map = frente;
      painel.materialFace.needsUpdate = true;
      painel.materialVerso.map?.dispose();
      painel.materialVerso.map = verso;
      painel.materialVerso.needsUpdate = true;
    });
  }

  /** Textura da face de fora e cópia espelhada para a de dentro (as duas usam a mesma imagem na placa de vídeo) */
  private criarTexturas(tela: HTMLCanvasElement): [CanvasTexture, CanvasTexture] {
    const frente = new CanvasTexture(tela);
    frente.colorSpace = SRGBColorSpace;
    frente.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
    const verso = frente.clone();
    verso.repeat.set(-1, 1);
    verso.offset.set(1, 0);
    verso.needsUpdate = true;
    return [frente, verso];
  }

  destruir() {
    cancelAnimationFrame(this.quadroId);
    this.observador.disconnect();
    const canvas = this.renderer.domElement;
    canvas.removeEventListener('pointerdown', this.aoPressionar);
    canvas.removeEventListener('pointermove', this.aoMover);
    canvas.removeEventListener('pointerup', this.aoSoltar);
    canvas.removeEventListener('pointercancel', this.aoCancelar);
    canvas.removeEventListener('pointerleave', this.aoSair);
    canvas.removeEventListener('wheel', this.aoRolar);
    canvas.removeEventListener('webglcontextlost', this.aoPerderContexto);
    this.cena.traverse((obj: Object3D) => {
      const malha = obj as Mesh;
      if (malha.geometry) malha.geometry.dispose();
      const materiais = (Array.isArray(malha.material) ? malha.material : [malha.material]).filter(Boolean) as Material[];
      materiais.forEach((m) => {
        (m as MeshBasicMaterial).map?.dispose();
        m.dispose();
      });
    });
    this.renderer.dispose();
    canvas.remove();
  }

  // --- Montagem da cena ---

  private montarLuzes() {
    this.cena.add(new HemisphereLight('#ffffff', '#1c1a21', 1.1));
    const principal = new DirectionalLight('#ffffff', 1.6);
    principal.position.set(3, 6, 8);
    this.cena.add(principal);
    const contraluz = new DirectionalLight('#f67280', 0.9);
    contraluz.position.set(-4, 2, -6);
    this.cena.add(contraluz);
  }

  private montarPaineis() {
    const { raio, altura, espessura } = GEOMETRIA;

    this.opcoes.telas.forEach((tela, i) => {
      const centro = i * this.passoAngular;
      const inicio = centro - this.larguraFace / 2;
      const grupo = new Group();
      const malhas: Painel['malhas'] = [];
      const adicionar = (malha: Mesh, ordem: number) => {
        grupo.add(malha);
        malhas.push({ malha, ordem });
        return malha;
      };

      const [frente, verso] = this.criarTexturas(tela);
      // Face de fora: a arte, vista de fora da roda
      const materialFace = new MeshBasicMaterial({ map: frente, transparent: true, depthWrite: false, side: FrontSide, toneMapped: false });
      const face = adicionar(new Mesh(new CylinderGeometry(raio, raio, altura, 96, 1, true, inicio, this.larguraFace), materialFace), 2);
      face.userData.indice = i;

      // Face de dentro: vidro visto de fora (FrontSide) e, visto de dentro da roda (BackSide), a arte espelhada
      // de volta e mais apagada. É ela que aparece através da tela da frente quando a tela está atrás.
      const interno = raio - espessura;
      const geometriaInterna = new CylinderGeometry(interno, interno, altura, 96, 1, true, inicio, this.larguraFace);
      adicionar(new Mesh(geometriaInterna, this.materialVidro), 0);
      const materialVerso = new MeshBasicMaterial({ map: verso, transparent: true, opacity: 0.55, depthWrite: false, side: BackSide, toneMapped: false });
      adicionar(new Mesh(geometriaInterna, materialVerso), 0);

      this.roda.add(grupo);
      this.paineis.push({ grupo, malhas, face, materialFace, materialVerso, centro });
    });
  }

  // --- Câmera ---

  private redimensionar() {
    const largura = Math.max(1, this.palco.clientWidth);
    const altura = Math.max(1, this.palco.clientHeight);
    this.largura = largura;
    this.renderer.setSize(largura, altura, false);
    this.camera.aspect = largura / altura;
    this.enquadrar(largura, altura);
  }

  /**
   * Afasta a câmera até a tela da frente ocupar cerca de 60% da largura do palco (82% no celular em pé) e o anel
   * inteiro, com as telas de trás, caber em 78% da altura. Sobra espaço em volta da roda. A câmera fica cerca
   * de 14° acima (vista 3/4).
   */
  private enquadrar(largura: number, altura: number) {
    const { raio } = GEOMETRIA;
    const alturaTela = GEOMETRIA.altura;
    const elevacao = 0.27;
    const yAlvo = -0.05;
    const limiteX = this.camera.aspect < 1.2 ? 0.82 : 0.6;
    const limiteY = 0.78;
    const limiteFrente = Math.cos(this.larguraFace / 2 + 0.02);
    const pontos: { p: Vector3; frente: boolean }[] = [];
    for (let k = 0; k < 64; k++) {
      const t = (k / 64) * DOIS_PI;
      const r = raio + 0.22;
      for (const y of [-alturaTela / 2 - 0.1, alturaTela / 2 + 0.1]) {
        pontos.push({ p: new Vector3(Math.sin(t) * r, y, Math.cos(t) * r), frente: Math.cos(t) >= limiteFrente });
      }
    }
    const p = new Vector3();
    const medir = (d: number) => {
      this.camera.position.set(0, yAlvo + Math.sin(elevacao) * d, Math.cos(elevacao) * d);
      this.camera.lookAt(0, yAlvo, 0);
      this.camera.updateProjectionMatrix();
      this.camera.updateMatrixWorld();
      let minY = Infinity;
      let maxY = -Infinity;
      let maxX = 0;
      for (const { p: ponto, frente } of pontos) {
        p.copy(ponto).project(this.camera);
        minY = Math.min(minY, p.y);
        maxY = Math.max(maxY, p.y);
        if (frente) maxX = Math.max(maxX, Math.abs(p.x));
      }
      return { cabe: maxY - minY <= 2 * limiteY && maxX <= limiteX, centro: (maxY + minY) / 2 };
    };
    this.camera.clearViewOffset();
    let perto = 6;
    let longe = 120;
    for (let i = 0; i < 28; i++) {
      const meio = (perto + longe) / 2;
      if (medir(meio).cabe) longe = meio;
      else perto = meio;
    }
    // Vista de cima, a borda de baixo fica mais perto da câmera e a roda sai mais baixa que o centro.
    // O deslocamento de lente (view offset) a centraliza na vertical sem mudar o ângulo de visão.
    const { centro } = medir(longe);
    this.camera.setViewOffset(largura, altura, 0, (-centro * altura) / 2, largura, altura);
  }

  // --- Animação ---

  private encaixar(a: number) {
    return Math.round(a / this.passoAngular) * this.passoAngular;
  }

  private readonly quadro = (agora: number) => {
    const dt = Math.min(0.05, Math.max(0.001, (agora - this.ultimoQuadro) / 1000));
    this.ultimoQuadro = agora;
    const reduzido = this.movimentoReduzido.matches;

    if (!this.arrastando) {
      if (reduzido) {
        this.angulo = this.alvo;
        this.velocidade = 0;
      } else {
        // Mola levemente subamortecida: a tela chega à frente com um pequeno "encaixe"
        const k = 42;
        const c = 2 * Math.sqrt(k) * 0.9;
        const aceleracao = k * (this.alvo - this.angulo) - c * this.velocidade;
        this.velocidade += aceleracao * dt;
        this.angulo += this.velocidade * dt;
        if (Math.abs(this.alvo - this.angulo) < 1e-4 && Math.abs(this.velocidade) < 1e-3) {
          this.angulo = this.alvo;
          this.velocidade = 0;
        }
      }
    }
    this.roda.rotation.y = this.angulo;

    // Destaque da tela da frente: arte mais nítida e um leve avanço para fora do anel.
    // As telas transparentes são desenhadas de trás para a frente (renderOrder pela profundidade).
    this.paineis.forEach((painel, i) => {
      const rel = Math.abs(normalizar(painel.centro + this.angulo));
      const foco = suavizar(1 - Math.min(1, rel / (this.passoAngular * 0.85)));
      const realce = this.sobre === i && !this.arrastando ? 0.1 : 0;
      painel.materialFace.opacity = Math.min(1, 0.42 + 0.58 * foco + realce);
      const profundidade = Math.round((Math.cos(painel.centro + this.angulo) + 1) * 50) * 4;
      for (const { malha, ordem } of painel.malhas) malha.renderOrder = profundidade + ordem;
      const avanco = 0.2 * foco;
      painel.grupo.position.set(Math.sin(painel.centro) * avanco, 0, Math.cos(painel.centro) * avanco);
    });


    const referencia = this.arrastando ? this.angulo : this.alvo;
    const ativa = mod(Math.round(-referencia / this.passoAngular), this.total);
    if (ativa !== this.ativa) {
      this.ativa = ativa;
      this.opcoes.aoMudarAtiva(ativa);
    }

    this.renderer.render(this.cena, this.camera);
    this.quadroId = requestAnimationFrame(this.quadro);
  };

  // --- Interação ---

  private telaSob(x: number, y: number) {
    const ret = this.renderer.domElement.getBoundingClientRect();
    this.ponteiro.set(((x - ret.left) / ret.width) * 2 - 1, -((y - ret.top) / ret.height) * 2 + 1);
    this.raycaster.setFromCamera(this.ponteiro, this.camera);
    const [acerto] = this.raycaster.intersectObjects(
      this.paineis.map((p) => p.face),
      false
    );
    return acerto ? (acerto.object.userData.indice as number) : -1;
  }

  private readonly aoPressionar = (e: PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    this.renderer.domElement.setPointerCapture(e.pointerId);
    this.idPonteiro = e.pointerId;
    this.arrastando = true;
    this.moveu = false;
    this.inicioX = this.ultimoX = e.clientX;
    this.inicioY = e.clientY;
    this.ultimoT = performance.now();
    // Segurar a roda em movimento a faz parar
    this.velocidade = 0;
    this.renderer.domElement.style.cursor = 'grabbing';
  };

  private readonly aoMover = (e: PointerEvent) => {
    if (!this.arrastando || e.pointerId !== this.idPonteiro) {
      if (e.pointerType === 'mouse') {
        this.sobre = this.telaSob(e.clientX, e.clientY);
        this.renderer.domElement.style.cursor = this.sobre >= 0 ? 'pointer' : 'grab';
      }
      return;
    }
    const agora = performance.now();
    const dx = e.clientX - this.ultimoX;
    // Arrastar cerca de 55% da largura do palco gira uma tela
    const delta = dx * (this.passoAngular / (this.largura * 0.55));
    this.angulo += delta;
    const dt = Math.max(1, agora - this.ultimoT) / 1000;
    this.velocidade = 0.75 * (delta / dt) + 0.25 * this.velocidade;
    this.ultimoX = e.clientX;
    this.ultimoT = agora;
    if (Math.abs(e.clientX - this.inicioX) > 6 || Math.abs(e.clientY - this.inicioY) > 6) this.moveu = true;
  };

  private readonly aoSoltar = (e: PointerEvent) => {
    if (!this.arrastando || e.pointerId !== this.idPonteiro) return;
    this.terminarArraste(e.pointerId);
    if (!this.moveu) {
      this.velocidade = 0;
      const indice = this.telaSob(e.clientX, e.clientY);
      if (indice < 0) {
        this.alvo = this.encaixar(this.angulo);
        return;
      }
      if (indice === this.ativa && Math.abs(this.alvo - this.angulo) < 0.2) {
        this.alvo = this.encaixar(this.angulo);
        this.opcoes.aoAbrir(indice);
      } else this.irPara(indice);
      return;
    }
    // Inércia: projeta onde a roda pararia e encaixa na tela mais próxima desse ponto
    if (performance.now() - this.ultimoT > 120) this.velocidade = 0;
    const velocidade = Math.max(-12, Math.min(12, this.velocidade));
    this.velocidade = velocidade;
    this.alvo = this.encaixar(this.angulo + velocidade * 0.32);
  };

  private readonly aoCancelar = (e: PointerEvent) => {
    if (!this.arrastando || e.pointerId !== this.idPonteiro) return;
    this.terminarArraste(e.pointerId);
    this.alvo = this.encaixar(this.angulo);
  };

  private readonly aoSair = () => {
    if (!this.arrastando) this.sobre = -1;
  };

  private terminarArraste(id: number) {
    this.arrastando = false;
    this.idPonteiro = -1;
    const canvas = this.renderer.domElement;
    if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    canvas.style.cursor = this.sobre >= 0 ? 'pointer' : 'grab';
  }

  private readonly aoRolar = rolagemEmPassos((direcao) => this.passo(direcao));

  private readonly aoPerderContexto = (e: Event) => {
    // Deixa o navegador restaurar o contexto; o Three.js recria os recursos
    e.preventDefault();
  };
}
