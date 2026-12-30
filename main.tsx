import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { crearMapa, fuenteArchivo, fuentePrueba, type Fuente } from './mapa';
import './estilo.css';

function App() {
  const host = useRef<HTMLDivElement>(null);
  const mapa = useRef<Awaited<ReturnType<typeof crearMapa>> | null>(null);
  const [info, setInfo] = useState('Abre una imagen o carga el mapa de prueba.');
  const [listo, setListo] = useState(false);
  const [cargado, setCargado] = useState(false);

  useEffect(() => {
    let id = 0;
    crearMapa(host.current!).then((m) => { mapa.current = m; setListo(true); })
      .catch((e) => setInfo(`No se pudo iniciar el mapa: ${e}`));
    id = window.setInterval(() => {
      const e = mapa.current?.estado();
      if (e && e.teselas) setInfo(`${e.fps} FPS, zoom ${e.zoom} %, ${e.teselas} teselas`);
    }, 500);
    return () => clearInterval(id);
  }, []);

  async function abrir(crear: () => Fuente | Promise<Fuente>) {
    try {
      setInfo('Cargando mapa…');
      mapa.current!.cargar(await crear());
      setCargado(true);
    } catch {
      setInfo('No se pudo leer la imagen. Usa PNG, JPG o WebP, o prueba con una más pequeña.');
    }
  }

  return (
    <>
      <header>
        <h1>Atlas D&amp;D</h1>
        <label className={listo ? 'boton' : 'boton apagado'}>
          Abrir imagen
          <input type="file" accept="image/png,image/jpeg,image/webp" disabled={!listo}
            onChange={(e) => { const f = e.target.files?.[0]; if (f) abrir(() => fuenteArchivo(f)); e.target.value = ''; }} />
        </label>
        <button disabled={!listo} onClick={() => abrir(fuentePrueba)}>Mapa de prueba 16.000 px</button>
        <button disabled={!cargado} onClick={() => mapa.current?.verTodo()}>Ver todo</button>
        <output>{info}</output>
      </header>
      <main ref={host} />
    </>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
