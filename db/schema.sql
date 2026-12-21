SET NAMES utf8mb4;
CREATE DATABASE IF NOT EXISTS vuelos_db CHARACTER SET utf8mb4;
USE vuelos_db;
CREATE TABLE IF NOT EXISTS vuelos(
 id INT AUTO_INCREMENT PRIMARY KEY,
 numero_vuelo VARCHAR(6) NOT NULL UNIQUE,
 aerolinea VARCHAR(60) NOT NULL,
 origen CHAR(3) NOT NULL,
 destino CHAR(3) NOT NULL,
 fecha_salida DATETIME NOT NULL,
 fecha_llegada DATETIME NOT NULL,
 estado ENUM('programado','en_vuelo','aterrizado','cancelado') NOT NULL DEFAULT 'programado',
 capacidad INT NOT NULL,
 precio_base DECIMAL(10,2) NOT NULL,
 creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CHECK (origen<>destino), CHECK (fecha_llegada>fecha_salida),
 CHECK (capacidad>0), CHECK (precio_base>=0),
 INDEX(fecha_salida)
);
INSERT IGNORE INTO vuelos(numero_vuelo,aerolinea,origen,destino,fecha_salida,fecha_llegada,estado,capacidad,precio_base) VALUES
('LA1401','LATAM','UIO','GYE','2026-12-20 07:00','2026-12-20 07:55','aterrizado',174,68.50),
('AV1632','Avianca','UIO','BOG','2026-12-20 09:30','2026-12-20 11:10','aterrizado',150,189),
('EQ0302','Equair','GYE','UIO','2026-12-20 12:00','2026-12-20 12:55','cancelado',160,59.90),
('CM0209','Copa','GYE','PTY','2026-12-21 06:15','2026-12-21 08:30','aterrizado',166,245),
('LA1415','LATAM','GYE','UIO','2026-12-21 11:00','2026-12-21 11:55','en_vuelo',174,72),
('AV1675','Avianca','UIO','GPS','2026-12-21 13:20','2026-12-21 16:00','programado',150,210.75),
('LA1420','LATAM','UIO','CUE','2026-12-22 08:00','2026-12-22 08:50','programado',144,55),
('AA0932','American','UIO','MIA','2026-12-22 23:45','2026-12-23 04:50','programado',172,412),
('IB0138','Iberia','UIO','MAD','2026-12-23 18:00','2026-12-24 10:30','programado',288,780),
('KL0751','KLM','GYE','AMS','2026-12-24 15:10','2026-12-25 09:40','programado',294,810.40),
('LA2451','LATAM','UIO','LIM','2026-12-26 10:05','2026-12-26 12:20','programado',174,230),
('AV1680','Avianca','GPS','GYE','2026-12-27 14:00','2026-12-27 16:50','programado',150,198);
