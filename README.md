# Atlas D&D: Fase 0 (prueba técnica)

Comprueba dos cosas: que un mapa grande se navega con fluidez y que el instalador funciona sin Internet.

## Opción A: compilar en tu PC
Requisitos: Node 22, Rust (rustup) y "Desarrollo para escritorio con C++" de Visual Studio Build Tools.

    npm ci
    npm run tauri dev      (probar)
    npm run tauri build    (instalador en src-tauri/target/release/bundle/nsis/)

## Opción B: sin instalar herramientas
Sube la carpeta a un repositorio de GitHub. La acción "Instalador de Windows" genera el .exe como artefacto descargable.

## Qué probar
1. Instalar con Internet desconectado.
2. Cargar el mapa de prueba, arrastrar y hacer zoom. Anotar los FPS.
3. Abrir tu mapa más grande. Anotar tamaño en píxeles, tiempo de carga y FPS.
