
CREATE DATABASE IF NOT EXISTS blogDB;
USE blogDB;


CREATE TABLE roles (
    rolId   INT          PRIMARY KEY AUTO_INCREMENT,
    rol     VARCHAR(50)  NOT NULL
);


CREATE TABLE usuarios (
    usuarioId      INT          PRIMARY KEY AUTO_INCREMENT,
    rolId          INT          NOT NULL,
    nombreUsuario  VARCHAR(50)  NOT NULL UNIQUE,
    clave          VARCHAR(255) NOT NULL,
    nombre         VARCHAR(100) NOT NULL,
    apellido       VARCHAR(100) NOT NULL,
    FOREIGN KEY (rolId) REFERENCES roles(rolId)
);


CREATE TABLE publicaciones (
    publicacionId  INT          PRIMARY KEY AUTO_INCREMENT,
    titulo         VARCHAR(200) NOT NULL,
    descripcion    TEXT         NOT NULL,
    usuarioId      INT          NOT NULL,
    FOREIGN KEY (usuarioId) REFERENCES usuarios(usuarioId)
);


CREATE TABLE comentarios (
    comentarioId   INT          PRIMARY KEY AUTO_INCREMENT,
    publicacionId  INT          NOT NULL,
    comentario     VARCHAR(500) NOT NULL,
    usuarioId      INT          NOT NULL,
    FOREIGN KEY (publicacionId) REFERENCES publicaciones(publicacionId),
    FOREIGN KEY (usuarioId)     REFERENCES usuarios(usuarioId)
);


CREATE TABLE calificaciones (
    calificacionId  INT  PRIMARY KEY AUTO_INCREMENT,
    publicacionId   INT  NOT NULL,
    usuarioId       INT  NOT NULL,
    calificacion    INT  NOT NULL,
    FOREIGN KEY (publicacionId) REFERENCES publicaciones(publicacionId),
    FOREIGN KEY (usuarioId)     REFERENCES usuarios(usuarioId)
);

-
INSERT INTO roles (rol) VALUES ('Administrador'), ('Editor'), ('Lector');

INSERT INTO usuarios (rolId, nombreUsuario, clave, nombre, apellido) VALUES
(1, 'admin01',  'admin123',  'Carlos',  'García'),
(2, 'editor01', 'edit123',   'María',   'López'),
(3, 'lector01', 'lect123',   'Juan',    'Martínez');

INSERT INTO publicaciones (titulo, descripcion, usuarioId) VALUES
('Introducción a Node.js',   'Node.js es un entorno de ejecución de JavaScript...', 1),
('REST API con Express',     'Express es un framework minimalista para Node.js...', 2),
('MySQL con Node.js',        'Cómo conectar MySQL con Node usando mysql2...',        1);

INSERT INTO comentarios (publicacionId, comentario, usuarioId) VALUES
(1, 'Excelente artículo!',          3),
(1, 'Muy útil para principiantes.', 2),
(2, 'Me ayudó mucho, gracias!',     3),
(3, 'Justo lo que necesitaba.',     3);

INSERT INTO calificaciones (publicacionId, usuarioId, calificacion) VALUES
(1, 3, 5),
(2, 3, 4),
(3, 2, 5);
