const db = require('./db');

const MundialController = {
    // 1. Simular resultados de la fase de grupos (4 pts)
    async simularGrupos(req, res) {
        try {
            // Seleccionamos solo los partidos que aún no se han jugado
            const [partidos] = await db.query('SELECT id FROM partidos WHERE jugado = false');
            
            for (const partido of partidos) {
                // Generar goles aleatorios entre 0 y 4
                const golesL = Math.floor(Math.random() * 5);
                const golesV = Math.floor(Math.random() * 5);
                
                await db.query(
                    'UPDATE partidos SET goles_local = ?, goles_visitante = ?, jugado = true WHERE id = ?',
                    [golesL, golesV, partido.id]
                );
            }

            res.json({ status: 'success', message: 'Simulación completada. Todos los partidos han sido procesados.' });
        } catch (error) {
            res.status(500).json({ status: 'error', message: error.message });
        }
    },

    // Método auxiliar para el cálculo de puntos y ordenamiento FIFA
    async _calcularTablaLogic() {
        const [partidos] = await db.query(`
            SELECT p.*, g.nombre as grupo_nombre, el.nombre as local_nombre, ev.nombre as visitante_nombre
            FROM partidos p
            JOIN grupos g ON p.grupo_id = g.id
            JOIN equipos el ON p.equipo_local_id = el.id
            JOIN equipos ev ON p.equipo_visitante_id = ev.id
            WHERE p.jugado = true
        `);

        const grupos = {};

        partidos.forEach(p => {
            if (!grupos[p.grupo_nombre]) grupos[p.grupo_nombre] = {};
            
            const initTeam = (nombre) => {
                if (!grupos[p.grupo_nombre][nombre]) {
                    grupos[p.grupo_nombre][nombre] = { nombre, pj: 0, pts: 0, gf: 0, gc: 0, dg: 0 };
                }
            };

            initTeam(p.local_nombre);
            initTeam(p.visitante_nombre);

            const local = grupos[p.grupo_nombre][p.local_nombre];
            const visitante = grupos[p.grupo_nombre][p.visitante_nombre];

            local.pj++;
            visitante.pj++;
            local.gf += p.goles_local;
            local.gc += p.goles_visitante;
            visitante.gf += p.goles_visitante;
            visitante.gc += p.goles_local;
            local.dg = local.gf - local.gc;
            visitante.dg = visitante.gf - visitante.gc;

            if (p.goles_local > p.goles_visitante) {
                local.pts += 3;
            } else if (p.goles_local < p.goles_visitante) {
                visitante.pts += 3;
            } else {
                local.pts += 1;
                visitante.pts += 1;
            }
        });

        // Ordenar cada grupo bajo criterio FIFA: Puntos, Dif Goles, Goles Favor
        const tablaOrdenada = {};
        Object.keys(grupos).sort().forEach(grupo => {
            tablaOrdenada[grupo] = Object.values(grupos[grupo]).sort((a, b) => {
                return (b.pts - a.pts) || (b.dg - a.dg) || (b.gf - a.gf);
            });
        });

        return tablaOrdenada;
    },

    // 2. Tabla de Posiciones agrupada
    async getTablas(req, res) {
        try {
            const data = await MundialController._calcularTablaLogic();
            res.json({ status: 'success', data });
        } catch (error) {
            res.status(500).json({ status: 'error', message: error.message });
        }
    },

    // 3. Obtener clasificados directos y mejores terceros
    async getClasificados(req, res) {
        try {
            const tabla = await MundialController._calcularTablaLogic();
            let clasificadosDirectos = [];
            let terceros = [];

            Object.values(tabla).forEach(equipos => {
                if (equipos[0]) clasificadosDirectos.push(equipos[0]); // 1er lugar
                if (equipos[1]) clasificadosDirectos.push(equipos[1]); // 2do lugar
                if (equipos[2]) terceros.push(equipos[2]);             // Candidato a mejor 3ro
            });

            // Ordenar terceros globalmente y tomar los 8 mejores
            terceros.sort((a, b) => (b.pts - a.pts) || (b.dg - a.dg) || (b.gf - a.gf));
            const mejoresTerceros = terceros.slice(0, 8);

            res.json({ status: 'success', data: { clasificadosDirectos, mejoresTerceros } });
        } catch (error) {
            res.status(500).json({ status: 'error', message: error.message });
        }
    }
};

module.exports = MundialController;