
const pool = require('../config/db');
const { body } = require('express-validator');


// REGLAS DE VALIDACIÓN
const validarComentario = [
    body('publicacionId').isInt({ min: 1 }).withMessage('publicacionId debe ser un entero positivo'),
    body('comentario').trim().notEmpty().withMessage('El comentario es requerido')
        .isLength({ max: 500 }).withMessage('El comentario no puede exceder 500 caracteres'),
    body('usuarioId').isInt({ min: 1 }).withMessage('usuarioId debe ser un entero positivo')
];


// GET /api/comentarios
// Retorna todos los comentarios con datos de publicación y usuario

const getComentarios = async (req, res, next) => {
    try {
        const [rows] = await pool.query(`
            SELECT c.comentarioId, c.comentario,
                   p.publicacionId, p.titulo AS publicacionTitulo,
                   u.usuarioId, u.nombre AS usuarioNombre, u.apellido AS usuarioApellido
            FROM comentarios c
            INNER JOIN publicaciones p ON c.publicacionId = p.publicacionId
            INNER JOIN usuarios u ON c.usuarioId = u.usuarioId
            ORDER BY c.comentarioId DESC
        `);

        res.json({ success: true, total: rows.length, data: rows });
    } catch (error) {
        next(error);
    }
};


// GET /api/comentarios/:id
// Retorna un comentario por su ID

const getComentarioById = async (req, res, next) => {
    try {
        const { id } = req.params;

        const [rows] = await pool.query(`
            SELECT c.comentarioId, c.comentario,
                   p.publicacionId, p.titulo AS publicacionTitulo,
                   u.usuarioId, u.nombre AS usuarioNombre, u.apellido AS usuarioApellido
            FROM comentarios c
            INNER JOIN publicaciones p ON c.publicacionId = p.publicacionId
            INNER JOIN usuarios u ON c.usuarioId = u.usuarioId
            WHERE c.comentarioId = ?
        `, [id]);

        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Comentario no encontrado' });
        }

        res.json({ success: true, data: rows[0] });
    } catch (error) {
        next(error);
    }
};


// GET /api/comentarios/publicacion/:publicacionId
// Retorna todos los comentarios de una publicación específica
const getComentariosByPublicacion = async (req, res, next) => {
    try {
        const { publicacionId } = req.params;

        const [rows] = await pool.query(`
            SELECT c.comentarioId, c.comentario,
                   u.usuarioId, u.nombre AS usuarioNombre, u.apellido AS usuarioApellido
            FROM comentarios c
            INNER JOIN usuarios u ON c.usuarioId = u.usuarioId
            WHERE c.publicacionId = ?
            ORDER BY c.comentarioId DESC
        `, [publicacionId]);

        res.json({ success: true, total: rows.length, data: rows });
    } catch (error) {
        next(error);
    }
};


// GET /api/comentarios/usuario/:usuarioId
// Retorna todos los comentarios realizados por un usuario específico

const getComentariosByUsuario = async (req, res, next) => {
    try {
        const { usuarioId } = req.params;

        const [rows] = await pool.query(`
            SELECT c.comentarioId, c.comentario,
                   p.publicacionId, p.titulo AS publicacionTitulo
            FROM comentarios c
            INNER JOIN publicaciones p ON c.publicacionId = p.publicacionId
            WHERE c.usuarioId = ?
            ORDER BY c.comentarioId DESC
        `, [usuarioId]);

        res.json({ success: true, total: rows.length, data: rows });
    } catch (error) {
        next(error);
    }
};


// POST /api/comentarios
// Crea un nuevo comentario

const createComentario = async (req, res, next) => {
    try {
        const { publicacionId, comentario, usuarioId } = req.body;

        const [result] = await pool.query(
            'INSERT INTO comentarios (publicacionId, comentario, usuarioId) VALUES (?, ?, ?)',
            [publicacionId, comentario, usuarioId]
        );

        res.status(201).json({
            success: true,
            message: 'Comentario creado exitosamente',
            data: { comentarioId: result.insertId, comentario }
        });
    } catch (error) {
        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(400).json({ success: false, message: 'El publicacionId o usuarioId no existe' });
        }
        next(error);
    }
};

// PUT /api/comentarios/:id
// Actualiza un comentario existente

const updateComentario = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { publicacionId, comentario, usuarioId } = req.body;

        const [result] = await pool.query(
            'UPDATE comentarios SET publicacionId=?, comentario=?, usuarioId=? WHERE comentarioId=?',
            [publicacionId, comentario, usuarioId, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Comentario no encontrado' });
        }

        res.json({ success: true, message: 'Comentario actualizado exitosamente' });
    } catch (error) {
        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(400).json({ success: false, message: 'El publicacionId o usuarioId no existe' });
        }
        next(error);
    }
};


// DELETE /api/comentarios/:id
// Elimina un comentario por ID

const deleteComentario = async (req, res, next) => {
    try {
        const { id } = req.params;

        const [result] = await pool.query(
            'DELETE FROM comentarios WHERE comentarioId = ?', [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Comentario no encontrado' });
        }

        res.json({ success: true, message: 'Comentario eliminado exitosamente' });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    validarComentario,
    getComentarios,
    getComentarioById,
    getComentariosByPublicacion,
    getComentariosByUsuario,
    createComentario,
    updateComentario,
    deleteComentario
};
