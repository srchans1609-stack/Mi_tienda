INSERT INTO categorias (id, nombre) VALUES
  (1, 'Periféricos'),
  (2, 'Almacenamiento'),
  (3, 'Audio'),
  (4, 'Accesorios');

INSERT INTO productos (id, nombre, descripcion, precio, stock, categoria_id) VALUES
  (1, 'Ratón inalámbrico', 'Ratón óptico de 2,4 GHz con receptor USB', 19.90, 10, 1),
  (2, 'Teclado mecánico', 'Interruptores rojos y retroiluminación', 59.90, 8, 1),
  (3, 'Monitor 24 pulgadas', 'Full HD, panel IPS a 75 Hz', 139.00, 5, 1),
  (4, 'Webcam Full HD', '1080p con micrófono integrado', 34.50, 0, 1),
  (5, 'Disco SSD 1 TB', 'NVMe M.2, hasta 3500 MB/s', 79.90, 12, 2),
  (6, 'Memoria USB 64 GB', 'USB 3.2 con tapa', 9.95, 25, 2),
  (7, 'Disco externo 2 TB', 'USB-C, formato de 2,5 pulgadas', 74.00, 7, 2),
  (8, 'Auriculares con micro', 'Diadema con cable USB', 29.90, 15, 3),
  (9, 'Altavoces 2.0', '20 W con conexión jack', 24.50, 9, 3),
  (10, 'Micrófono USB', 'Cardioide, para clases y streaming', 49.00, 6, 3),
  (11, 'Alfombrilla XL', '90 x 40 cm con base antideslizante', 14.90, 20, 4),
  (12, 'Soporte para portátil', 'Aluminio, altura regulable', 27.50, 11, 4);

INSERT INTO clientes (id, nombre, email) VALUES
  (1, 'Lucía Martín', 'lucia.martin@example.com'),
  (2, 'Carlos Ruiz', 'carlos.ruiz@example.com'),
  (3, 'Elena Gómez', 'elena.gomez@example.com'),
  (4, 'Javier Pérez', 'javier.perez@example.com');

INSERT INTO carritos (id, estado, cliente_id) VALUES
  (1, 'activo', 1),
  (2, 'activo', 2);

INSERT INTO carrito_productos (id, carrito_id, producto_id, cantidad) VALUES
  (1, 1, 1, 2),
  (2, 1, 11, 1),
  (3, 2, 5, 1),
  (4, 2, 6, 2);

SELECT setval(pg_get_serial_sequence('categorias', 'id'), (SELECT MAX(id) FROM categorias));
SELECT setval(pg_get_serial_sequence('productos', 'id'), (SELECT MAX(id) FROM productos));
SELECT setval(pg_get_serial_sequence('clientes', 'id'), (SELECT MAX(id) FROM clientes));
SELECT setval(pg_get_serial_sequence('carritos', 'id'), (SELECT MAX(id) FROM carritos));
SELECT setval(pg_get_serial_sequence('carrito_productos', 'id'), (SELECT MAX(id) FROM carrito_productos));