
const express = require('express');
const router = express.Router();

const {
    validarComentario,
    getComentarios,
    getComentarioById,
    getComentariosByPublicacion,
    getComentariosByUsuario,
    createComentario,
    updateComentario,
    deleteComentario
} = require('../controllers/comentariosController');

const validate = require('../middlewares/validate');



router.get('/publicacion/:publicacionId', getComentariosByPublicacion);

router.get('/usuario/:usuarioId', getComentariosByUsuario);


router.route('/')
    .get(getComentarios)
    .post(validarComentario, validate, createComentario);

router.route('/:id')
    .get(getComentarioById)
    .put(validarComentario, validate, updateComentario)
    .delete(deleteComentario);

module.exports = router;
