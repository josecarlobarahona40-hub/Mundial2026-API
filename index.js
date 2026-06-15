const express = require('express');
const dotenv = require('dotenv');
const CrudController = require('./CrudController');
const MundialController = require('./MundialController');

dotenv.config();

const app = express();

// Middleware para procesar JSON
app.use(express.json());

const router = express.Router();

// Rutas para Equipos
router.get('/equipos', CrudController.getEquipos);
router.post('/equipos', CrudController.createEquipo);
router.put('/equipos/:id', CrudController.updateEquipo);
router.delete('/equipos/:id', CrudController.deleteEquipo);

// Rutas para Grupos
router.get('/grupos', CrudController.getGrupos);
router.post('/grupos', CrudController.createGrupo);
router.put('/grupos/:id', CrudController.updateGrupo);
router.delete('/grupos/:id', CrudController.deleteGrupo);

// Rutas para Partidos
router.get('/partidos', CrudController.getPartidos);
router.post('/partidos', CrudController.createPartido);
router.put('/partidos/:id', CrudController.updatePartido);
router.delete('/partidos/:id', CrudController.deletePartido);

// Rutas de lógica del Mundial
router.post('/simulacion', MundialController.simularGrupos);
router.get('/posiciones', MundialController.tablaPosiciones);
router.get('/clasificados', MundialController.obtenerClasificados);

app.use('/api', router);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor iniciado en http://localhost:${PORT}`);
});