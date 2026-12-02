INSERT INTO categorias (id, nombre) VALUES
  (1, 'Juegos PS5'),
  (2, 'Juegos PC'),
  (3, 'Mandos y Controles'),
  (4, 'Ediciones y Merch');

INSERT INTO productos (id, nombre, descripcion, precio, stock, categoria_id) VALUES
  (1, 'Cyberpunk 2077: Ultimate Edition', 'Edición física para PS5 con expansión Phantom Liberty', 59.90, 12, 1),
  (2, 'Elden Ring Shadow of the Erdtree', 'RPG de acción en mundo abierto para PS5', 54.90, 9, 1),
  (3, 'Red Dead Redemption 2 PS5/PS4', 'Aventura western de mundo abierto de Rockstar', 39.90, 7, 1),
  (4, 'GTA VI Collector Steelbook', 'Reserva edición metálica agotada en tienda', 89.90, 0, 1),
  (5, 'Baldur''s Gate 3 PC Key', 'RPG táctico por turnos en formato digital para PC', 49.90, 20, 2),
  (6, 'Hades II Early Access PC', 'Roguelike de acción y mitología griega para PC', 24.99, 18, 2),
  (7, 'The Witcher 3: Wild Hunt GOTY PC', 'Edición completa con expansiones para PC', 19.95, 15, 2),
  (8, 'Mando DualSense Blanco', 'Control inalámbrico con gatillos adaptativos y háptica', 69.90, 10, 3),
  (9, 'Mando Inalámbrico Xbox Series', 'Compatible con PC y consola con agarre texturizado', 59.90, 8, 3),
  (10, 'Arcade Stick Fightpad', 'Control con palanca y botones de respuesta rápida', 79.90, 5, 3),
  (11, 'Llavero Espada Maestra', 'Réplica metálica de coleccionista de 12 cm', 14.90, 25, 4),
  (12, 'Artbook Ilustrado Gaming', 'Libro de arte a color de 180 páginas en tapa dura', 29.50, 11, 4);

INSERT INTO clientes (id, nombre, email) VALUES
  (1, 'Lucía Martín', 'lucia.martin@example.com'),
  (2, 'Sergio Ramos', 'sergio.ramos@example.com'),
  (3, 'Alba Navarro', 'alba.navarro@example.com'),
  (4, 'Diego Castro', 'diego.castro@example.com');

INSERT INTO carritos (id, estado, cliente_id) VALUES
  (1, 'activo', 1),
  (2, 'activo', 2);

INSERT INTO carrito_productos (id, carrito_id, producto_id, cantidad) VALUES
  (1, 1, 1, 1),
  (2, 1, 11, 1),
  (3, 2, 5, 1),
  (4, 2, 8, 1);

SELECT setval(pg_get_serial_sequence('categorias', 'id'), (SELECT MAX(id) FROM categorias));
SELECT setval(pg_get_serial_sequence('productos', 'id'), (SELECT MAX(id) FROM productos));
SELECT setval(pg_get_serial_sequence('clientes', 'id'), (SELECT MAX(id) FROM clientes));
SELECT setval(pg_get_serial_sequence('carritos', 'id'), (SELECT MAX(id) FROM carritos));
SELECT setval(pg_get_serial_sequence('carrito_productos', 'id'), (SELECT MAX(id) FROM carrito_productos));