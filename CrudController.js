const db = require('./db');

const CrudController = {
    // --- MÉTODOS PARA GRUPOS ---
    async getGrupos(req, res) {
        try {
            const [rows] = await db.query('SELECT * FROM grupos');
            res.json({ status: 'success', data: rows });
        } catch (error) {
            res.status(500).json({ status: 'error', message: error.message });
        }
    },

    async createGrupo(req, res) {
        const { nombre } = req.body;
        try {
            const [result] = await db.query('INSERT INTO grupos (nombre) VALUES (?)', [nombre]);
            res.json({ status: 'success', data: { id: result.insertId, nombre } });
        } catch (error) {
            res.status(500).json({ status: 'error', message: error.message });
        }
    },

    async updateGrupo(req, res) {
        const { id } = req.params;
        const { nombre } = req.body;
        try {
            await db.query('UPDATE grupos SET nombre = ? WHERE id = ?', [nombre, id]);
            res.json({ status: 'success', message: 'Grupo actualizado correctamente' });
        } catch (error) {
            res.status(500).json({ status: 'error', message: error.message });
        }
    },

    async deleteGrupo(req, res) {
        const { id } = req.params;
        try {
            await db.query('DELETE FROM grupos WHERE id = ?', [id]);
            res.json({ status: 'success', message: 'Grupo eliminado correctamente' });
        } catch (error) {
            res.status(500).json({ status: 'error', message: error.message });
        }
    },

    // --- MÉTODOS PARA EQUIPOS ---
    async getEquipos(req, res) {
        try {
            const [rows] = await db.query('SELECT * FROM equipos');
            res.json({ status: 'success', data: rows });
        } catch (error) {
            res.status(500).json({ status: 'error', message: error.message });
        }
    },

    async createEquipo(req, res) {
        const { nombre, grupo_id } = req.body;
        try {
            const [result] = await db.query(
                'INSERT INTO equipos (nombre, grupo_id) VALUES (?, ?)',
                [nombre, grupo_id]
            );
            res.json({ status: 'success', data: { id: result.insertId, nombre, grupo_id } });
        } catch (error) {
            res.status(500).json({ status: 'error', message: error.message });
        }
    },

    async updateEquipo(req, res) {
        const { id } = req.params;
        const { nombre, grupo_id } = req.body;
        try {
            await db.query(
                'UPDATE equipos SET nombre = ?, grupo_id = ? WHERE id = ?',
                [nombre, grupo_id, id]
            );
            res.json({ status: 'success', message: 'Equipo actualizado correctamente' });
        } catch (error) {
            res.status(500).json({ status: 'error', message: error.message });
        }
    },

    async deleteEquipo(req, res) {
        const { id } = req.params;
        try {
            await db.query('DELETE FROM equipos WHERE id = ?', [id]);
            res.json({ status: 'success', message: 'Equipo eliminado correctamente' });
        } catch (error) {
            res.status(500).json({ status: 'error', message: error.message });
        }
    },

    // --- MÉTODOS PARA PARTIDOS ---
    async getPartidos(req, res) {
        try {
            const query = `
                SELECT p.*, el.nombre as local, ev.nombre as visitante, g.nombre as grupo 
                FROM partidos p
                JOIN equipos el ON p.equipo_local_id = el.id
                JOIN equipos ev ON p.equipo_visitante_id = ev.id
                JOIN grupos g ON p.grupo_id = g.id
            `;
            const [rows] = await db.query(query);
            res.json({ status: 'success', data: rows });
        } catch (error) {
            res.status(500).json({ status: 'error', message: error.message });
        }
    },

    async createPartido(req, res) {
        const { equipo_local_id, equipo_visitante_id, grupo_id } = req.body;
        try {
            const [result] = await db.query(
                'INSERT INTO partidos (equipo_local_id, equipo_visitante_id, grupo_id) VALUES (?, ?, ?)',
                [equipo_local_id, equipo_visitante_id, grupo_id]
            );
            res.json({ status: 'success', data: { id: result.insertId, ...req.body } });
        } catch (error) {
            res.status(500).json({ status: 'error', message: error.message });
        }
    },

    async updatePartido(req, res) {
        const { id } = req.params;
        const { goles_local, goles_visitante, jugado } = req.body;
        try {
            // Actualizamos los campos de resultado y estado
            await db.query(
                'UPDATE partidos SET goles_local = ?, goles_visitante = ?, jugado = ? WHERE id = ?',
                [goles_local, goles_visitante, jugado, id]
            );
            res.json({ status: 'success', message: 'Resultado del partido actualizado' });
        } catch (error) {
            res.status(500).json({ status: 'error', message: error.message });
        }
    },

    async deletePartido(req, res) {
        const { id } = req.params;
        try {
            await db.query('DELETE FROM partidos WHERE id = ?', [id]);
            res.json({ status: 'success', message: 'Partido eliminado correctamente' });
        } catch (error) {
            res.status(500).json({ status: 'error', message: error.message });
        }
    }
};

module.exports = CrudController;