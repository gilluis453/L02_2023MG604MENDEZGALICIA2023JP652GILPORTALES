
const pool = require('../config/db');
const { body } = require('express-validator');

// REGLAS DE VALIDACIÓN
// Se exportan para usarse en las rutas antes del controlador
const validarUsuario = [
    body('rolId').isInt({ min: 1 }).withMessage('rolId debe ser un entero positivo'),
    body('nombreUsuario').trim().notEmpty().withMessage('nombreUsuario es requerido'),
    body('clave').isLength({ min: 6 }).withMessage('La clave debe tener al menos 6 caracteres'),
    body('nombre').trim().notEmpty().withMessage('nombre es requerido'),
    body('apellido').trim().notEmpty().withMessage('apellido es requerido')
];

// GET /api/usuarios
// Retorna todos los usuarios registrados
const getUsuarios = async (req, res, next) => {
    try {
        // JOIN con roles para mostrar el nombre del rol en vez del ID
        const [rows] = await pool.query(`
            SELECT u.usuarioId, u.nombreUsuario, u.nombre, u.apellido,
                   r.rolId, r.rol
            FROM usuarios u
            INNER JOIN roles r ON u.rolId = r.rolId
        `);

        res.json({ success: true, data: rows });
    } catch (error) {
        next(error); 
    }
};

// GET /api/usuarios/:id
// Retorna un usuario por su ID
const getUsuarioById = async (req, res, next) => {
    try {
        const { id } = req.params;

        const [rows] = await pool.query(`
            SELECT u.usuarioId, u.nombreUsuario, u.nombre, u.apellido,
                   r.rolId, r.rol
            FROM usuarios u
            INNER JOIN roles r ON u.rolId = r.rolId
            WHERE u.usuarioId = ?
        `, [id]);

        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Usuario no encontrado' });
        }

        res.json({ success: true, data: rows[0] });
    } catch (error) {
        next(error);
    }
};

// GET /api/usuarios/filtrar/nombre?valor=Carlos
// Retorna usuarios filtrados por nombre (búsqueda parcial)
const getUsuariosByNombre = async (req, res, next) => {
    try {
        const { valor } = req.query;

        if (!valor) {
            return res.status(400).json({ success: false, message: 'El parámetro "valor" es requerido' });
        }

        // LIKE con % para búsqueda parcial (ej: "Car" encuentra "Carlos")
        const [rows] = await pool.query(`
            SELECT u.usuarioId, u.nombreUsuario, u.nombre, u.apellido, r.rol
            FROM usuarios u
            INNER JOIN roles r ON u.rolId = r.rolId
            WHERE u.nombre LIKE ?
        `, [`%${valor}%`]);

        res.json({ success: true, total: rows.length, data: rows });
    } catch (error) {
        next(error);
    }
};

// GET /api/usuarios/filtrar/apellido?valor=Garcia
// Retorna usuarios filtrados por apellido
const getUsuariosByApellido = async (req, res, next) => {
    try {
        const { valor } = req.query;

        if (!valor) {
            return res.status(400).json({ success: false, message: 'El parámetro "valor" es requerido' });
        }

        const [rows] = await pool.query(`
            SELECT u.usuarioId, u.nombreUsuario, u.nombre, u.apellido, r.rol
            FROM usuarios u
            INNER JOIN roles r ON u.rolId = r.rolId
            WHERE u.apellido LIKE ?
        `, [`%${valor}%`]);

        res.json({ success: true, total: rows.length, data: rows });
    } catch (error) {
        next(error);
    }
};

// GET /api/usuarios/filtrar/rol/:rolId
// Retorna usuarios filtrados por ID de rol
const getUsuariosByRol = async (req, res, next) => {
    try {
        const { rolId } = req.params;

        const [rows] = await pool.query(`
            SELECT u.usuarioId, u.nombreUsuario, u.nombre, u.apellido, r.rol
            FROM usuarios u
            INNER JOIN roles r ON u.rolId = r.rolId
            WHERE u.rolId = ?
        `, [rolId]);

        res.json({ success: true, total: rows.length, data: rows });
    } catch (error) {
        next(error);
    }
};

// POST /api/usuarios
// Crea un nuevo usuario
const createUsuario = async (req, res, next) => {
    try {
        const { rolId, nombreUsuario, clave, nombre, apellido } = req.body;

        const [result] = await pool.query(
            'INSERT INTO usuarios (rolId, nombreUsuario, clave, nombre, apellido) VALUES (?, ?, ?, ?, ?)',
            [rolId, nombreUsuario, clave, nombre, apellido]
        );

        res.status(201).json({
            success: true,
            message: 'Usuario creado exitosamente',
            data: { usuarioId: result.insertId, nombreUsuario, nombre, apellido }
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ success: false, message: 'El nombreUsuario ya está en uso' });
        }
        next(error);
    }
};

// PUT /api/usuarios/:id
// Actualiza un usuario existente
const updateUsuario = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { rolId, nombreUsuario, clave, nombre, apellido } = req.body;

        const [result] = await pool.query(
            'UPDATE usuarios SET rolId=?, nombreUsuario=?, clave=?, nombre=?, apellido=? WHERE usuarioId=?',
            [rolId, nombreUsuario, clave, nombre, apellido, id]
        );

        // affectedRows = 0 significa que no existe ese usuario 
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Usuario no encontrado' });
        }

        res.json({ success: true, message: 'Usuario actualizado exitosamente' });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ success: false, message: 'El nombreUsuario ya está en uso' });
        }
        next(error);
    }
};

// DELETE /api/usuarios/:id
// Elimina un usuario por ID
const deleteUsuario = async (req, res, next) => {
    try {
        const { id } = req.params;

        const [result] = await pool.query(
            'DELETE FROM usuarios WHERE usuarioId = ?', [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Usuario no encontrado' });
        }

        res.json({ success: true, message: 'Usuario eliminado exitosamente' });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    validarUsuario,
    getUsuarios,
    getUsuarioById,
    getUsuariosByNombre,
    getUsuariosByApellido,
    getUsuariosByRol,
    createUsuario,
    updateUsuario,
    deleteUsuario
};
