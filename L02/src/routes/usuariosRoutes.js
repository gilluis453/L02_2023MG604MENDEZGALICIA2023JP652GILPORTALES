

const express = require('express');
const router = express.Router();

const {
    validarUsuario,
    getUsuarios,
    getUsuarioById,
    getUsuariosByNombre,
    getUsuariosByApellido,
    getUsuariosByRol,
    createUsuario,
    updateUsuario,
    deleteUsuario
} = require('../controllers/usuariosController');

const validate = require('../middlewares/validate');


router.get('/filtrar/nombre', getUsuariosByNombre);

router.get('/filtrar/apellido', getUsuariosByApellido);

router.get('/filtrar/rol/:rolId', getUsuariosByRol);


router.route('/')
    .get(getUsuarios)
    .post(validarUsuario, validate, createUsuario);

router.route('/:id')
    .get(getUsuarioById)
    .put(validarUsuario, validate, updateUsuario)
    .delete(deleteUsuario);

module.exports = router;
