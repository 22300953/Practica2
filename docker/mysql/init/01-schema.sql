CREATE DATABASE IF NOT EXISTS backedbliss;
USE backedbliss;

CREATE TABLE IF NOT EXISTS sucursales (
    id_suc INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    domicilio VARCHAR(255) NOT NULL,
    telefono VARCHAR(20) NOT NULL,
    horario VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS postre (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    tipo VARCHAR(60) NOT NULL,
    porciones VARCHAR(60) NOT NULL,
    precio DECIMAL(10, 2) NOT NULL,
    imagen VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS postresucursal (
    id INT NOT NULL,
    id_suc INT NOT NULL,
    PRIMARY KEY (id, id_suc),
    CONSTRAINT fk_postresucursal_postre
        FOREIGN KEY (id) REFERENCES postre(id)
        ON DELETE CASCADE,
    CONSTRAINT fk_postresucursal_sucursal
        FOREIGN KEY (id_suc) REFERENCES sucursales(id_suc)
        ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS pedido (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    telefono VARCHAR(20) NOT NULL,
    nota TEXT,
    tipo_entrega VARCHAR(80) NOT NULL,
    domicilio VARCHAR(255),
    tipo_pago VARCHAR(80) NOT NULL,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS carrito (
    id INT AUTO_INCREMENT PRIMARY KEY,
    pedido_id INT NOT NULL,
    items JSON NOT NULL,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_carrito_pedido
        FOREIGN KEY (pedido_id) REFERENCES pedido(id)
        ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS usuario (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario VARCHAR(80) NOT NULL UNIQUE,
    contrasenia VARCHAR(120) NOT NULL
);

INSERT INTO sucursales (nombre, domicilio, telefono, horario)
SELECT *
FROM (
    SELECT 'Baked Bliss - Sucursal Sur', 'Av. de las Flores 101, Col. Primavera Sur, Guadalajara', '(555) 456-7890', 'Lunes a Viernes 9:00 a 18:00 | Sabado 9:00 a 14:00' UNION ALL
    SELECT 'Baked Bliss - Sucursal Plaza del Lago', 'Local 22, Plaza del Lago, Blvd. Costero 789, Guadalajara', '(555) 345-6789', 'Todos los dias 10:00 a 21:00' UNION ALL
    SELECT 'Baked Bliss - Sucursal Norte', 'Calle de los Aromas 456, Col. Jardines del Norte, Zapopan', '(555) 234-5678', 'Lunes a Viernes 7:30 a 19:00 | Sabado 8:00 a 16:00'
) AS datos
WHERE NOT EXISTS (SELECT 1 FROM sucursales);

INSERT INTO postre (nombre, tipo, porciones, precio, imagen)
SELECT *
FROM (
    SELECT 'Pastel de Chocolate Supremo', 'Pastel', '12 porciones', 420.00, 'pastel1.jpeg' UNION ALL
    SELECT 'Pastel de Fresas con Crema', 'Pastel', '10 porciones', 395.00, 'pastel2.jpeg' UNION ALL
    SELECT 'Pastel Tres Leches', 'Pastel', '14 porciones', 450.00, 'pastel3.jpeg' UNION ALL
    SELECT 'Chocoflan Artesanal', 'Pastel', '8 porciones', 320.00, 'chocoflan.webp' UNION ALL
    SELECT 'Gelatina de Mango', 'Gelatinas', '8 porciones', 180.00, 'gelatinamango.webp' UNION ALL
    SELECT 'Pay de Frambuesa', 'Tarta', '8 porciones', 260.00, 'paydeframbuesa.webp' UNION ALL
    SELECT 'Pay de Fruta', 'Tarta', '8 porciones', 250.00, 'paydefruta.webp' UNION ALL
    SELECT 'Galletas Macarrons', 'Galletas', '6 piezas', 150.00, 'macarrons.webp' UNION ALL
    SELECT 'Rol de Canela Premium', 'Otro', '4 piezas', 140.00, 'roldecanela.webp' UNION ALL
    SELECT 'Pan Artesanal Dulce', 'Otro', '6 piezas', 110.00, 'pan.png'
) AS datos
WHERE NOT EXISTS (SELECT 1 FROM postre);

INSERT INTO postresucursal (id, id_suc)
SELECT p.id, s.id_suc
FROM postre p
CROSS JOIN sucursales s
WHERE NOT EXISTS (SELECT 1 FROM postresucursal);

INSERT INTO usuario (usuario, contrasenia)
SELECT *
FROM (
    SELECT 'admin', '1234' UNION ALL
    SELECT 'cliente_demo', 'demo123'
) AS datos
WHERE NOT EXISTS (SELECT 1 FROM usuario);