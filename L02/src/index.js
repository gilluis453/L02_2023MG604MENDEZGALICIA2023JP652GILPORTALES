
const express = require('express');
require('dotenv').config(); 

const app = express();


app.use(express.json());

app.use(express.urlencoded({ extended: true }));

const usuariosRoutes     = require('./routes/usuariosRoutes');
const publicacionesRoutes = require('./routes/publicacionesRoutes');
const comentariosRoutes  = require('./routes/comentariosRoutes');

app.use('/api/usuarios',      usuariosRoutes);
app.use('/api/publicaciones', publicacionesRoutes);
app.use('/api/comentarios',   comentariosRoutes);

app.get('/', (req, res) => {
    res.json({
        mensaje: 'Blog API funcionando correctamente',
        version: '1.0.0',
        endpoints: {
            usuarios:      '/api/usuarios',
            publicaciones: '/api/publicaciones',
            comentarios:   '/api/comentarios'
        }
    });
});


app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Ruta no encontrada: ${req.method} ${req.originalUrl}`
    });
});


const errorHandler = require('./middlewares/errorHandler');
app.use(errorHandler);


const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`
==================================================
  Blog API iniciada
  Servidor corriendo en: http://localhost:${PORT}
  Ambiente: ${process.env.NODE_ENV || 'development'}
==================================================
    `);
});

module.exports = app;
