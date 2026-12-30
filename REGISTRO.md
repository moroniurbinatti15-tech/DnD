# Registro

## Fase 0 (en curso)
Hecho: proyecto Tauri 2 + React; visor con teselas por nivel de zoom en PixiJS; mapa de prueba de 16.000 px; configuración NSIS con WebView2 sin conexión; flujo de GitHub Actions.
Probado (Linux, 2026-12-30): `npm run build` (tipos y empaquetado de la interfaz).
Sin probar: compilación de Rust, instalador, ejecución en Windows, FPS.
Pendiente: medir en Windows. La imagen abierta se decodifica entera en memoria; los mosaicos en disco desde Rust llegan en la Fase 2.
Decisión: en esta prueba las teselas se generan en la interfaz, para medir el renderizador antes de escribir el backend.
