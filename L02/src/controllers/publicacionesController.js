
const pool = require('../config/db');
const { body } = require('express-validator');

// REGLAS DE VALIDACIÓN

const validarPublicacion = [
    body('titulo').trim().notEmpty().withMessage('El título es requerido')
        .isLength({ max: 200 }).withMessage('El título no puede exceder 200 caracteres'),
    body('descripcion').trim().notEmpty().withMessage('La descripción es requerida'),
    body('usuarioId').isInt({ min: 1 }).withMessage('usuarioId debe ser un entero positivo')
];


// GET /api/publicaciones
// Retorna todas las publicaciones con info del autor

const getPublicaciones = async (req, res, next) => {
    try {
        const [rows] = await pool.query(`
            SELECT p.publicacionId, p.titulo, p.descripcion,
                   u.usuarioId, u.nombre, u.apellido
            FROM publicaciones p
            INNER JOIN usuarios u ON p.usuarioId = u.usuarioId
            ORDER BY p.publicacionId DESC
        `);

        res.json({ success: true, total: rows.length, data: rows });
    } catch (error) {
        next(error);
    }
};


// GET /api/publicaciones/:id
// Retorna una publicación por su ID

const getPublicacionById = async (req, res, next) => {
    try {
        const { id } = req.params;

        const [rows] = await pool.query(`
            SELECT p.publicacionId, p.titulo, p.descripcion,
                   u.usuarioId, u.nombre, u.apellido
            FROM publicaciones p
            INNER JOIN usuarios u ON p.usuarioId = u.usuarioId
            WHERE p.publicacionId = ?
        `, [id]);

        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Publicación no encontrada' });
        }

        res.json({ success: true, data: rows[0] });
    } catch (error) {
        next(error);
    }
};


// GET /api/publicaciones/usuario/:usuarioId
// Retorna todas las publicaciones de un usuario específico

const getPublicacionesByUsuario = async (req, res, next) => {
    try {
        const { usuarioId } = req.params;

        const [rows] = await pool.query(`
            SELECT p.publicacionId, p.titulo, p.descripcion,
                   u.usuarioId, u.nombre, u.apellido
            FROM publicaciones p
            INNER JOIN usuarios u ON p.usuarioId = u.usuarioId
            WHERE p.usuarioId = ?
            ORDER BY p.publicacionId DESC
        `, [usuarioId]);

        res.json({ success: true, total: rows.length, data: rows });
    } catch (error) {
        next(error);
    }
};


// GET /api/publicaciones/top/:n
// Retorna las N publicaciones con más comentarios
// Ejemplo: /api/publicaciones/top/5 → top 5

const getTopPublicaciones = async (req, res, next) => {
    try {
        const n = parseInt(req.params.n);

        // Validar que N sea un número positivo
        if (isNaN(n) || n < 1) {
            return res.status(400).json({ success: false, message: 'N debe ser un número entero positivo' });
        }

        // COUNT + GROUP BY para contar comentarios por publicación
        // ORDER BY DESC + LIMIT N para obtener el top
        const [rows] = await pool.query(`
            SELECT p.publicacionId, p.titulo, p.descripcion,
                   u.nombre AS autorNombre, u.apellido AS autorApellido,
                   COUNT(c.comentarioId) AS totalComentarios
            FROM publicaciones p
            INNER JOIN usuarios u ON p.usuarioId = u.usuarioId
            LEFT JOIN comentarios c ON p.publicacionId = c.publicacionId
            GROUP BY p.publicacionId
            ORDER BY totalComentarios DESC
            LIMIT ?
        `, [n]);

        res.json({
            success: true,
            mensaje: `Top ${n} publicaciones con más comentarios`,
            data: rows
        });
    } catch (error) {
        next(error);
    }
};


// POST /api/publicaciones
// Crea una nueva publicación
const createPublicacion = async (req, res, next) => {
    try {
        const { titulo, descripcion, usuarioId } = req.body;

        const [result] = await pool.query(
            'INSERT INTO publicaciones (titulo, descripcion, usuarioId) VALUES (?, ?, ?)',
            [titulo, descripcion, usuarioId]
        );

        res.status(201).json({
            success: true,
            message: 'Publicación creada exitosamente',
            data: { publicacionId: result.insertId, titulo }
        });
    } catch (error) {
        // Error 1452 = FK violation (el usuarioId no existe)
        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(400).json({ success: false, message: 'El usuarioId no existe' });
        }
        next(error);
    }
};

// PUT /api/publicaciones/:id
// Actualiza una publicación existente
const updatePublicacion = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { titulo, descripcion, usuarioId } = req.body;

        const [result] = await pool.query(
            'UPDATE publicaciones SET titulo=?, descripcion=?, usuarioId=? WHERE publicacionId=?',
            [titulo, descripcion, usuarioId, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Publicación no encontrada' });
        }

        res.json({ success: true, message: 'Publicación actualizada exitosamente' });
    } catch (error) {
        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(400).json({ success: false, message: 'El usuarioId no existe' });
        }
        next(error);
    }
};

// DELETE /api/publicaciones/:id
// Elimina una publicación
const deletePublicacion = async (req, res, next) => {
    try {
        const { id } = req.params;

        const [result] = await pool.query(
            'DELETE FROM publicaciones WHERE publicacionId = ?', [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Publicación no encontrada' });
        }

        res.json({ success: true, message: 'Publicación eliminada exitosamente' });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    validarPublicacion,
    getPublicaciones,
    getPublicacionById,
    getPublicacionesByUsuario,
    getTopPublicaciones,
    createPublicacion,
    updatePublicacion,
    deletePublicacion
};
