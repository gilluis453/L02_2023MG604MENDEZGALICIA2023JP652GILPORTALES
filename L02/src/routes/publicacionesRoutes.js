
const express = require('express');
const router = express.Router();

const {
    validarPublicacion,
    getPublicaciones,
    getPublicacionById,
    getPublicacionesByUsuario,
    getTopPublicaciones,
    createPublicacion,
    updatePublicacion,
    deletePublicacion
} = require('../controllers/publicacionesController');

const validate = require('../middlewares/validate');


router.get('/top/:n', getTopPublicaciones);

router.get('/usuario/:usuarioId', getPublicacionesByUsuario);

// ---- RUTAS CRUD ----

router.route('/')
    .get(getPublicaciones)
    .post(validarPublicacion, validate, createPublicacion);

router.route('/:id')
    .get(getPublicacionById)
    .put(validarPublicacion, validate, updatePublicacion)
    .delete(deletePublicacion);

module.exports = router;
