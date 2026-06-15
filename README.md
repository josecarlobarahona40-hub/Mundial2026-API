# API Mundial 2026 - Gestión y Simulación

Proyecto desarrollado para la simulación del Mundial 2026 (48 equipos).

## Endpoints Principales
- `POST /api/simulacion`: Ejecuta la simulación de partidos.
- `GET /api/posiciones`: Consulta la tabla de posiciones (PJ, PTS, GF, GC, DG).
- `GET /api/clasificados`: Obtiene los equipos clasificados a la ronda de 32.

## Cómo ejecutar
1. `npm install`
2. Configurar `db.js` con tus credenciales de MySQL.
3. `npm run dev`