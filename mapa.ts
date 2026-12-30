import 'pixi.js/unsafe-eval';
import { Application, Container, Sprite, Texture } from 'pixi.js';
import { Viewport } from 'pixi-viewport';

const TESELA = 512;
const MAX_CACHE = 300;

export interface Fuente {
  ancho: number; alto: number;
  tesela(sx: number, sy: number, sw: number, sh: number, dw: number, dh: number): Promise<ImageBitmap>;
  cerrar(): void;
}

export async function fuenteArchivo(f: File): Promise<Fuente> {
  const img = await createImageBitmap(f);
  return {
    ancho: img.width, alto: img.height,
    tesela: (sx, sy, sw, sh, dw, dh) => createImageBitmap(img, sx, sy, sw, sh, { resizeWidth: dw, resizeHeight: dh }),
    cerrar: () => img.close(),
  };
}

/** Mapa sintético de 16000 × 16000 px: se dibuja por teselas, sin una imagen gigante. */
export function fuentePrueba(): Fuente {
  return {
    ancho: 16000, alto: 16000,
    async tesela(sx, sy, sw, sh, dw, dh) {
      const c = new OffscreenCanvas(dw, dh);
      const g = c.getContext('2d')!;
      g.scale(dw / sw, dh / sh);
      g.translate(-sx, -sy);
      for (let y = Math.floor(sy / 1000); y * 1000 < sy + sh; y++)
        for (let x = Math.floor(sx / 1000); x * 1000 < sx + sw; x++) {
          g.fillStyle = (x + y) % 2 ? '#35594a' : '#2b4a5e';
          g.fillRect(x * 1000, y * 1000, 1000, 1000);
          g.fillStyle = '#e8dfc4';
          g.font = '120px serif';
          g.fillText(`${x},${y}`, x * 1000 + 60, y * 1000 + 160);
        }
      return c.transferToImageBitmap();
    },
    cerrar() {},
  };
}

export async function crearMapa(host: HTMLElement) {
  const app = new Application();
  await app.init({ resizeTo: host, background: '#17202a', antialias: true, preference: 'webgl' });
  host.appendChild(app.canvas);
  const vp = new Viewport({ events: app.renderer.events, screenWidth: host.clientWidth, screenHeight: host.clientHeight });
  app.stage.addChild(vp);
  vp.drag().pinch().wheel().decelerate();

  let fuente: Fuente | null = null;
  let version = 0;
  const capa = new Container();
  vp.addChild(capa);
  const cache = new Map<string, Sprite | null>(); // null = en carga

  function quitar(clave: string) {
    cache.get(clave)?.destroy({ texture: true, textureSource: true });
    cache.delete(clave);
  }

  function pedir(nivel: number, x: number, y: number, visibles: Set<string>) {
    const f = fuente!, clave = `${nivel}/${x}/${y}`, v = version;
    visibles.add(clave);
    if (cache.has(clave)) return;
    cache.set(clave, null);
    const paso = TESELA * 2 ** nivel;
    const sx = x * paso, sy = y * paso;
    const sw = Math.min(paso, f.ancho - sx), sh = Math.min(paso, f.alto - sy);
    f.tesela(sx, sy, sw, sh, Math.max(1, Math.ceil(sw / 2 ** nivel)), Math.max(1, Math.ceil(sh / 2 ** nivel)))
      .then((bmp) => {
        if (v !== version) return bmp.close();
        const s = new Sprite(Texture.from(bmp));
        s.position.set(sx, sy);
        s.setSize(sw, sh);
        s.zIndex = -nivel; // el detalle se dibuja encima
        capa.addChild(s);
        cache.set(clave, s);
      })
      .catch(() => cache.delete(clave));
  }

  capa.sortableChildren = true;

  function actualizar() {
    if (!fuente) return;
    const max = Math.max(0, Math.ceil(Math.log2(Math.max(fuente.ancho, fuente.alto) / TESELA)));
    const nivel = Math.min(max, Math.max(0, Math.floor(Math.log2(1 / vp.scale.x))));
    const visibles = new Set<string>();
    pedir(max, 0, 0, visibles); // vista general siempre presente
    const paso = TESELA * 2 ** nivel;
    const r = vp.getVisibleBounds();
    const x1 = Math.min(r.x + r.width, fuente.ancho), y1 = Math.min(r.y + r.height, fuente.alto);
    for (let y = Math.max(0, Math.floor(r.y / paso)); y * paso < y1; y++)
      for (let x = Math.max(0, Math.floor(r.x / paso)); x * paso < x1; x++) pedir(nivel, x, y, visibles);
    for (const [clave, s] of cache) {
      if (visibles.has(clave)) { if (s) s.visible = true; continue; }
      if (s) s.visible = Number(clave.split('/')[0]) > nivel;
      if (cache.size > MAX_CACHE && s) quitar(clave);
    }
  }

  function verTodo() {
    if (!fuente) return;
    vp.resize(host.clientWidth, host.clientHeight);
    vp.setZoom(Math.min(host.clientWidth / fuente.ancho, host.clientHeight / fuente.alto));
    vp.moveCenter(fuente.ancho / 2, fuente.alto / 2);
  }

  let pendiente = true;
  vp.on('moved', () => (pendiente = true));
  app.renderer.on('resize', (w: number, h: number) => { vp.resize(w, h); pendiente = true; });
  app.ticker.add(() => { if (pendiente) { pendiente = false; actualizar(); } });

  return {
    cargar(nueva: Fuente) {
      version++;
      for (const k of [...cache.keys()]) quitar(k);
      fuente?.cerrar();
      fuente = nueva;
      verTodo();
      pendiente = true;
    },
    verTodo() { verTodo(); pendiente = true; },
    estado: () => ({ fps: Math.round(app.ticker.FPS), teselas: cache.size, zoom: Math.round(vp.scale.x * 100) }),
  };
}
