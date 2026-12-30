# Atlas D&D
App de escritorio (Tauri 2, React, TypeScript, SQLite) para mundos y combates de D&D 5e 2014. Plan aprobado el 2026-12-30.
Los jugadores solo miran una segunda ventana; el DM controla todo. Sin red.

## Reglas
- No reducir el alcance; fases cerradas y probadas en Windows antes de avanzar.
- Datos y permisos en Rust (rusqlite, FTS5); la interfaz no ejecuta SQL. Nada de localStorage.
- Visibilidad oculta por defecto. La ventana de jugadores recibe solo campos permitidos; la niebla se enmascara en Rust.
- Instancias de combate con copia de estadísticas. Posiciones en medias casillas.
- Desde Fase 1: backups, recuperación, deshacer e i18n.
- No inventar resultados de pruebas. Mantener docs/REGISTRO.md.

## Fases
0 prueba técnica · 1 base, mundos, backups · 2 mapas · 3 fichas y relaciones · 4 submapas y dibujo · 5 campaña · 6 privacidad y niebla · 7 motor táctico · 8 encuentros · 9 integración · 10 complementos · 11 entrega
