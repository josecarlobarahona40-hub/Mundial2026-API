const express = require('express');
const dotenv = require('dotenv');
dotenv.config(); // Debe ir antes de los controladores

const CrudController = require('./CrudController');
const MundialController = require('./MundialController');
const app = express();

// Middleware para procesar JSON
app.use(express.json());

const router = express.Router();

// --- Rutas de Lógica del Mundial ---
router.post('/simulacion', MundialController.simularGrupos);
router.get('/posiciones', MundialController.getTablas);
router.get('/clasificados', MundialController.getClasificados);

// --- Rutas CRUD (Mantenimiento) ---
// Equipos
router.get('/equipos', CrudController.getEquipos);
router.post('/equipos', CrudController.createEquipo);
router.put('/equipos/:id', CrudController.updateEquipo);
router.delete('/equipos/:id', CrudController.deleteEquipo);

// Grupos
router.get('/grupos', CrudController.getGrupos);
router.post('/grupos', CrudController.createGrupo);
router.put('/grupos/:id', CrudController.updateGrupo);
router.delete('/grupos/:id', CrudController.deleteGrupo);

// Partidos
router.get('/partidos', CrudController.getPartidos);
router.post('/partidos', CrudController.createPartido);
router.put('/partidos/:id', CrudController.updatePartido);
router.delete('/partidos/:id', CrudController.deletePartido);

app.use('/api', router);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor de Simulación Mundial 2026 corriendo en http://localhost:${PORT}`);
});