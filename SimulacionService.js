const db = require('./db');

class SimulacionService {
    static async obtenerTablaPorGrupo(grupoNombre) {
        const query = `
            SELECT e.nombre as equipo, tp.puntos, tp.goles_favor as gf, 
                   tp.goles_contra as gc, tp.diferencia_goles as dg,
                   RANK() OVER (ORDER BY tp.puntos DESC, tp.diferencia_goles DESC, tp.goles_favor DESC) as posicion
            FROM tabla_posiciones tp
            JOIN equipos e ON tp.equipo_id = e.id
            JOIN grupos g ON e.grupo_id = g.id
            WHERE g.nombre = ?
        `;
        const [rows] = await db.query(query, [grupoNombre]);
        return rows;
    }

    static async actualizarTablas() {
        // Lógica para resetear y recalcular la tabla_posiciones basada en los partidos jugados
        // En una arquitectura profesional, esto se haría con un Stored Procedure o una transacción pesada
        await db.query('UPDATE tabla_posiciones SET puntos=0, pj=0, gf=0, gc=0, dg=0');
        
        const [partidos] = await db.query('SELECT * FROM partidos WHERE estado = "jugado"');
        
        for (const p of partidos) {
            // Update local
            const pLocal = (p.goles_local > p.goles_visitante) ? 3 : (p.goles_local === p.goles_visitante ? 1 : 0);
            await db.query(`
                UPDATE tabla_posiciones SET 
                puntos = puntos + ?, pj = pj + 1, gf = gf + ?, gc = gc + ?, dg = gf - gc
                WHERE equipo_id = ?`, [pLocal, p.goles_local, p.goles_visitante, p.equipo_local_id]);

            // Update visitante
            const pVis = (p.goles_visitante > p.goles_local) ? 3 : (p.goles_local === p.goles_visitante ? 1 : 0);
            await db.query(`
                UPDATE tabla_posiciones SET 
                puntos = puntos + ?, pj = pj + 1, gf = gf + ?, gc = gc + ?, dg = gf - gc
                WHERE equipo_id = ?`, [pVis, p.goles_visitante, p.goles_local, p.equipo_visitante_id]);
        }
    }

    static async obtenerTodaLaTabla() {
        const [grupos] = await db.query('SELECT nombre FROM grupos');
        const res = {};
        for (const g of grupos) {
            res[g.nombre] = await this.obtenerTablaPorGrupo(g.nombre);
        }
        return res;
    }
}

module.exports = SimulacionService;