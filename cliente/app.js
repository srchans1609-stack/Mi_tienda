// Credenciales y endpoint REST de Supabase
const SUPABASE_URL = 'https://jsodmppdancsigilmulr.supabase.co';
const SUPABASE_KEY = 'sb_publishable_5oEWj1ZuhLPDskS90W5TGQ_HqwQ9AtB';
const REST_URL = `${SUPABASE_URL.replace(/\/$/, '')}/rest/v1`;

// Reglas de imágenes según palabras clave del producto
const IMAGENES_POR_NOMBRE = [
  { match: ['red dead', 'rdr2', 'rdr'], url: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1174180/header.jpg' },
  { match: ['baldur', 'gate 3'], url: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1086940/header.jpg' },
  { match: ['hades ii', 'hades 2', 'hades'], url: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1145350/header.jpg' },
  { match: ['witcher 3', 'witcher'], url: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/292030/header.jpg' },
  { match: ['cyber odyssey', 'cyberpunk', 'cyber'], url: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1091500/header.jpg' },
  { match: ['elden ring', 'elden'], url: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1245620/header.jpg' },
  { match: ['gta', 'grand theft auto'], url: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/271590/header.jpg' },
  { match: ['zelda'], url: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80' },
  { match: ['llavero', 'espada', 'keychain'], url: 'https://images.unsplash.com/photo-1622473590773-f588134b6917?auto=format&fit=crop&w=800&q=80' },
  { match: ['artbook', 'libro', 'arte', 'guía', 'guia', 'comic', 'cómic', 'manga'], url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80' },
  { match: ['mando', 'xbox', 'controller', 'gamepad', 'dualshock', 'dualsense', 'joy-con'], url: 'https://images.unsplash.com/photo-1592840496694-26d035ef52b3?auto=format&fit=crop&w=800&q=80' },
  { match: ['raton', 'ratón', 'mouse'], url: 'https://images.unsplash.com/photo-1527814050087-379315479db?auto=format&fit=crop&w=800&q=80' },
  { match: ['teclado', 'keyboard', 'mecánico', 'mecanico'], url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80' },
  { match: ['monitor', 'pantalla', 'hz'], url: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80' },
  { match: ['auricular', 'casco', 'cascos', 'headset', 'diadema'], url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80' },
  { match: ['micrófono', 'microfono', 'mic'], url: 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=800&q=80' },
  { match: ['altavoz', 'altavoces', 'speaker'], url: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=800&q=80' },
  { match: ['alfombrilla', 'pad'], url: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=800&q=80' },
  { match: ['webcam', 'camara', 'cámara'], url: 'https://images.unsplash.com/photo-1587614382346-4ec70e388b28?auto=format&fit=crop&w=800&q=80' },
  { match: ['ssd', 'nvme', 'disco', 'usb', 'almacenamiento'], url: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&w=800&q=80' },
  { match: ['soporte', 'portátil', 'portatil'], url: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80' },
  { match: ['juego', 'videojuego', 'ps5', 'switch', 'mario'], url: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80' }
];

// Imágenes por defecto según categoría
const IMAGENES_POR_CATEGORIA = {
  perif: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80',
  almacen: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&w=800&q=80',
  audio: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
  acces: 'https://images.unsplash.com/photo-1592840496694-26d035ef52b3?auto=format&fit=crop&w=800&q=80',
  merch: 'https://images.unsplash.com/photo-1622473590773-f588134b6917?auto=format&fit=crop&w=800&q=80',
  juego: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80'
};

// Estado global de la aplicación
const state = {
  categorias: [],
  productos: [],
  clientes: [],
  valoraciones: [],
  pedidosCliente: [],
  productosCompradosIds: new Set(),
  vistaActiva: 'tienda', // 'tienda' o 'pedidos'
  zonaFiltro: 'todos', // 'todos', 'videojuegos' o 'gaming'
  categoriaSeleccionada: 'todos',
  textoBusqueda: '',
  soloConStock: false,
  clienteActualId: null,
  carritoActualId: null,
  itemsCarrito: [],
  descuentoPorcentaje: 0,
  cuponAplicado: '',
  datosEnvioPorPedido: JSON.parse(localStorage.getItem('mitienda_envios') || '{}')
};

// Petición genérica a la API REST de Supabase con control de red y errores HTTP
async function supabaseFetch(endpoint, options = {}) {
  const headers = {
    apikey: SUPABASE_KEY,
    Authorization: `Bearer ${SUPABASE_KEY}`,
    'Content-Type': 'application/json',
    ...options.headers
  };

  let response;
  try {
    response = await fetch(`${REST_URL}${endpoint}`, {
      ...options,
      headers
    });
  } catch (networkError) {
    throw { status: 0, message: 'No hay conexión' };
  }

  if (!response.ok) {
    if (response.status === 401) {
      throw { status: 401, message: 'No se ha podido conectar con la tienda (401).' };
    }
    throw { status: response.status, message: `Error HTTP (${response.status})` };
  }

  if (response.status === 204) return null;
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

// Muestra un aviso controlado en pantalla sin lanzar excepciones
function mostrarAlerta(mensaje, tipo = 'error', autoOcultarMs = 0) {
  const zona = document.getElementById('zona-alertas');
  if (!zona) return;

  const claseBootstrap =
    tipo === 'ok'
      ? 'alert-success'
      : tipo === 'warn'
      ? 'alert-warning'
      : 'alert-danger';

  const icono =
    tipo === 'ok'
      ? 'bi-check-circle-fill'
      : tipo === 'warn'
      ? 'bi-exclamation-triangle-fill'
      : 'bi-x-octagon-fill';

  const div = document.createElement('div');
  div.className = `alert ${claseBootstrap} d-flex align-items-center justify-content-between py-2 px-3 mb-2 shadow-sm rounded-3`;
  div.innerHTML = `
    <div><i class="bi ${icono} me-2"></i><span>${mensaje}</span></div>
    <button type="button" class="btn-close btn-sm" aria-label="Cerrar"></button>
  `;

  div.querySelector('button').addEventListener('click', () => div.remove());
  zona.appendChild(div);

  if (autoOcultarMs > 0) {
    setTimeout(() => {
      if (div.parentNode) div.remove();
    }, autoOcultarMs);
  }
}

// Limpia las alertas visibles
function limpiarAlertas() {
  const zona = document.getElementById('zona-alertas');
  if (zona) zona.innerHTML = '';
}

// Formatea un importe numérico a euros en formato español
function formatearPrecio(valor) {
  return Number(valor || 0).toLocaleString('es-ES', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }) + ' €';
}

// Formatea fecha y hora de compra en formato español
function formatearFechaHora(isoOrDate) {
  if (!isoOrDate) return 'Fecha no registrada';
  const fecha = new Date(isoOrDate);
  if (Number.isNaN(fecha.getTime())) return String(isoOrDate);
  return fecha.toLocaleString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

// Clasifica un producto en Videojuegos o Cosas Gaming
function esVideojuego(prod, nombreCat = '') {
  const cat = nombreCat.toLowerCase();
  const nombre = (prod.nombre || '').toLowerCase();

  if (
    cat.includes('merch') ||
    cat.includes('ediciones') ||
    cat.includes('mando') ||
    cat.includes('control') ||
    cat.includes('perif') ||
    cat.includes('audio') ||
    cat.includes('almacen') ||
    cat.includes('acces')
  ) {
    return false;
  }

  if (
    nombre.includes('llavero') ||
    nombre.includes('artbook') ||
    nombre.includes('libro') ||
    nombre.includes('mando')
  ) {
    return false;
  }

  const texto = `${nombre} ${cat}`.toLowerCase();
  const palabrasJuego = [
    'juego', 'videojuego', 'juegos pc', 'videojuegos',
    'red dead', 'rdr2', 'rdr', 'cyber', 'elden', 'gta', 'fifa', 'fc ', 'zelda', 'mario', 'witcher', 'hades', 'baldur'
  ];
  return palabrasJuego.some((p) => texto.includes(p));
}

// Alterna entre la vista de tienda ('tienda') y la pestaña 'Mis pedidos' ('pedidos')
function cambiarVista(vista) {
  state.vistaActiva = vista;

  const secHero = document.getElementById('heroCarousel');
  const secRec = document.getElementById('seccion-recomendados');
  const bloqueJuegos = document.getElementById('bloque-videojuegos');
  const bloqueGaming = document.getElementById('bloque-gaming');
  const secPedidos = document.getElementById('seccion-mis-pedidos');

  if (vista === 'pedidos') {
    if (secHero) secHero.style.display = 'none';
    if (secRec) secRec.style.display = 'none';
    if (bloqueJuegos) bloqueJuegos.style.display = 'none';
    if (bloqueGaming) bloqueGaming.style.display = 'none';
    if (secPedidos) secPedidos.style.display = 'block';
    renderizarCategorias();
    renderizarPedidosCliente();
  } else {
    if (secHero) secHero.style.display = 'block';
    if (secPedidos) secPedidos.style.display = 'none';
    renderizarCategorias();
    renderizarCatalogo();
  }
}

// Inicialización de eventos del DOM
document.addEventListener('DOMContentLoaded', async () => {
  limpiarAlertas();

  await Promise.allSettled([cargarCatalogo(), cargarClientes()]);

  // Cambio de cliente activo
  document.getElementById('select-cliente')?.addEventListener('change', async (e) => {
    const id = Number(e.target.value);
    if (id) {
      state.clienteActualId = id;
      actualizarNombreClienteEnCesta();
      await Promise.allSettled([cargarCarritoCliente(id), cargarPedidosCliente(id)]);
    }
  });

  // Acceso desde el enlace superior "Mis pedidos"
  document.querySelectorAll('a[href="#seccion-mis-pedidos"], #btn-header-pedidos').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      cambiarVista('pedidos');
    });
  });

  // Botón volver a la tienda dentro de Mis pedidos
  document.getElementById('btn-volver-tienda')?.addEventListener('click', () => {
    cambiarVista('tienda');
  });

  // Buscador de productos en tiempo real
  const inputBuscador = document.getElementById('input-buscador');
  inputBuscador?.addEventListener('input', (e) => {
    state.textoBusqueda = e.target.value.trim().toLowerCase();
    if (state.vistaActiva !== 'tienda') {
      cambiarVista('tienda');
    } else {
      renderizarCatalogo();
    }
  });

  // Botón limpiar búsqueda
  document.getElementById('btn-limpiar-busqueda')?.addEventListener('click', () => {
    if (inputBuscador && inputBuscador.value) {
      inputBuscador.value = '';
      state.textoBusqueda = '';
      if (state.vistaActiva !== 'tienda') {
        cambiarVista('tienda');
      } else {
        renderizarCatalogo();
      }
    }
    inputBuscador?.focus();
  });

  // Filtro "Con stock"
  const btnStock = document.getElementById('btn-solo-stock');
  btnStock?.addEventListener('click', () => {
    state.soloConStock = !state.soloConStock;
    btnStock.classList.toggle('active', state.soloConStock);
    if (state.vistaActiva !== 'tienda') {
      cambiarVista('tienda');
    } else {
      renderizarCatalogo();
    }
  });

  // Filtro rápido solo Videojuegos
  document.getElementById('btn-filtro-solo-juegos')?.addEventListener('click', () => {
    state.zonaFiltro = 'videojuegos';
    state.categoriaSeleccionada = 'todos';
    cambiarVista('tienda');
    document.getElementById('bloque-videojuegos')?.scrollIntoView({ behavior: 'smooth' });
  });

  // Filtro rápido solo Cosas Gaming
  document.getElementById('btn-filtro-solo-gaming')?.addEventListener('click', () => {
    state.zonaFiltro = 'gaming';
    state.categoriaSeleccionada = 'todos';
    cambiarVista('tienda');
    document.getElementById('bloque-gaming')?.scrollIntoView({ behavior: 'smooth' });
  });

  // Volver al estado inicial completo al pulsar el logo
  document.getElementById('btn-logo-inicio')?.addEventListener('click', (e) => {
    e.preventDefault();
    state.zonaFiltro = 'todos';
    state.categoriaSeleccionada = 'todos';
    state.textoBusqueda = '';
    state.soloConStock = false;
    if (inputBuscador) inputBuscador.value = '';
    btnStock?.classList.remove('active');
    cambiarVista('tienda');
  });

  // Flechas horizontales de Recomendado para ti
  const recRow = document.getElementById('contenedor-recomendados');
  document.getElementById('rec-prev')?.addEventListener('click', () => {
    recRow?.scrollBy({ left: -480, behavior: 'smooth' });
  });
  document.getElementById('rec-next')?.addEventListener('click', () => {
    recRow?.scrollBy({ left: 480, behavior: 'smooth' });
  });

  // Aplicar cupón de descuento en el carrito
  document.getElementById('btn-aplicar-cupon')?.addEventListener('click', () => {
    const input = document.getElementById('input-cupon');
    const info = document.getElementById('info-cupon');
    const codigo = (input?.value || '').trim().toUpperCase();

    if (codigo === 'GAMER10') {
      state.descuentoPorcentaje = 10;
      state.cuponAplicado = 'GAMER10';
      if (info) {
        info.style.display = 'block';
        info.textContent = 'Cupón GAMER10 aplicado: 10 % de descuento.';
      }
      renderizarCarrito();
    } else if (codigo === 'BIENVENIDO5') {
      state.descuentoPorcentaje = 5;
      state.cuponAplicado = 'BIENVENIDO5';
      if (info) {
        info.style.display = 'block';
        info.textContent = 'Cupón BIENVENIDO5 aplicado: 5 % de descuento.';
      }
      renderizarCarrito();
    } else {
      state.descuentoPorcentaje = 0;
      state.cuponAplicado = '';
      if (info) info.style.display = 'none';
      mostrarAlerta('Cupón no válido. Prueba con GAMER10 o BIENVENIDO5.', 'warn', 3000);
      renderizarCarrito();
    }
  });

  // Abrir modal de dirección, teléfono y DNI al pulsar Comprar
  document.getElementById('btn-comprar')?.addEventListener('click', () => {
    if (!state.carritoActualId || state.itemsCarrito.length === 0) return;

    const totalEl = document.getElementById('total-carrito');
    const modalTotal = document.getElementById('modal-total-pagar');
    if (totalEl && modalTotal) modalTotal.textContent = totalEl.textContent;

    const modalEl = document.getElementById('modalCheckout');
    if (modalEl && window.bootstrap) {
      bootstrap.Modal.getOrCreateInstance(modalEl).show();
    } else {
      finalizarCompra();
    }
  });

  // Confirmar compra tras rellenar el formulario de envío y facturación
  document.getElementById('form-checkout')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const direccion = document.getElementById('checkout-direccion').value.trim();
    const telefono = document.getElementById('checkout-telefono').value.trim();
    const dni = document.getElementById('checkout-dni').value.trim().toUpperCase();

    const modalEl = document.getElementById('modalCheckout');
    if (modalEl && window.bootstrap) {
      bootstrap.Modal.getInstance(modalEl)?.hide();
    }

    await finalizarCompra({ direccion, telefono, dni });
    e.target.reset();
  });
});

// Actualiza el nombre del cliente activo en la cesta
function actualizarNombreClienteEnCesta() {
  const badge = document.getElementById('badge-cliente-cesta');
  if (!badge) return;
  const cliente = state.clientes.find((c) => c.id === state.clienteActualId);
  badge.textContent = cliente ? cliente.nombre : 'Sin cliente';
}

// Carga los clientes desde Supabase y selecciona el primero por defecto
async function cargarClientes() {
  const select = document.getElementById('select-cliente');
  try {
    const clientes = await supabaseFetch('/clientes?select=*&order=id.asc');
    state.clientes = Array.isArray(clientes) ? clientes : [];

    if (!select) return;

    if (state.clientes.length === 0) {
      select.innerHTML = '<option value="">Sin clientes</option>';
      renderizarPedidosCliente();
      return;
    }

    select.innerHTML = state.clientes
      .map((c) => `<option value="${c.id}">${c.nombre}</option>`)
      .join('');

    state.clienteActualId = state.clientes[0].id;
    select.value = String(state.clienteActualId);
    actualizarNombreClienteEnCesta();

    await Promise.allSettled([
      cargarCarritoCliente(state.clienteActualId),
      cargarPedidosCliente(state.clienteActualId)
    ]);
  } catch (err) {
    if (select) select.innerHTML = '<option value="">Sin conexión</option>';
    renderizarPedidosCliente();
    if (err.status === 0 || err.status === 401) {
      mostrarAlerta(err.message, 'error');
    } else {
      mostrarAlerta(`Error al cargar clientes (${err.status || 'red'}).`, 'error');
    }
  }
}

// Carga todas las valoraciones desde Supabase
async function cargarValoraciones() {
  try {
    const vals = await supabaseFetch('/valoraciones?select=*');
    state.valoraciones = Array.isArray(vals) ? vals : [];
  } catch (err) {
    state.valoraciones = [];
  }
}

// Carga categorías, productos y valoraciones y refresca el catálogo
async function cargarCatalogo() {
  const contJuegos = document.getElementById('contenedor-videojuegos');
  const contGaming = document.getElementById('contenedor-gaming');
  const contRec = document.getElementById('contenedor-recomendados');

  try {
    const [categorias, productos] = await Promise.all([
      supabaseFetch('/categorias?select=*&order=id.asc'),
      supabaseFetch('/productos?select=*&order=id.asc')
    ]);

    state.categorias = Array.isArray(categorias) ? categorias : [];
    state.productos = Array.isArray(productos) ? productos : [];

    await cargarValoraciones();

    renderizarCategorias();
    renderizarCatalogo();

    if (state.clienteActualId) {
      await cargarPedidosCliente(state.clienteActualId);
    } else {
      renderizarPedidosCliente();
    }
  } catch (err) {
    if (contJuegos) contJuegos.innerHTML = '';
    if (contGaming) contGaming.innerHTML = '';
    if (contRec) contRec.innerHTML = '';
    if (err.status === 0 || err.status === 401) {
      mostrarAlerta(err.message, 'error');
    } else {
      mostrarAlerta(`No se ha podido cargar el catálogo (${err.status || 'red'}).`, 'error');
    }
  }
}

// Calcula la media y número de valoraciones de un producto
function obtenerResumenValoracion(productoId) {
  const deProducto = state.valoraciones.filter((v) => Number(v.producto_id) === Number(productoId));
  if (deProducto.length === 0) {
    return { count: 0, mediaTexto: null };
  }
  const suma = deProducto.reduce((acc, v) => acc + Number(v.puntuacion || 0), 0);
  const media = (suma / deProducto.length).toFixed(1).replace('.', ',');
  return { count: deProducto.length, mediaTexto: media };
}

// Obtiene la valoración previa del cliente para un producto (0 si no existe)
function obtenerValoracionClienteProducto(clienteId, productoId) {
  const encontrada = state.valoraciones.find(
    (v) => Number(v.cliente_id) === Number(clienteId) && Number(v.producto_id) === Number(productoId)
  );
  return encontrada ? Number(encontrada.puntuacion) : 0;
}

// Crea o actualiza una valoración de 1 a 5 estrellas para un producto comprado
async function valorarProducto(productoId, puntuacion) {
  if (!state.clienteActualId) {
    mostrarAlerta('Selecciona un cliente para valorar productos.', 'warn', 3500);
    return;
  }

  if (!state.productosCompradosIds.has(Number(productoId))) {
    mostrarAlerta('Solo puedes valorar productos que ya hayas comprado.', 'warn', 3500);
    return;
  }

  try {
    const existente = state.valoraciones.find(
      (v) =>
        Number(v.cliente_id) === Number(state.clienteActualId) &&
        Number(v.producto_id) === Number(productoId)
    );

    if (existente) {
      await supabaseFetch(`/valoraciones?id=eq.${existente.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ puntuacion: Number(puntuacion) })
      });
    } else {
      await supabaseFetch('/valoraciones', {
        method: 'POST',
        body: JSON.stringify({
          cliente_id: Number(state.clienteActualId),
          producto_id: Number(productoId),
          puntuacion: Number(puntuacion)
        })
      });
    }

    await cargarValoraciones();
    if (state.vistaActiva === 'tienda') {
      renderizarCatalogo();
    }
    renderizarPedidosCliente();
    mostrarAlerta(`Valoración guardada: ${puntuacion} estrella${puntuacion === 1 ? '' : 's'}.`, 'ok', 2500);
  } catch (err) {
    if (err.status === 0 || err.status === 401) {
      mostrarAlerta(err.message, 'error');
    } else {
      mostrarAlerta(`No se pudo guardar la valoración (${err.status || 'red'}).`, 'error');
    }
  }
}

// Resuelve la URL de imagen del producto
function obtenerImagenProducto(prod, nombreCat = '') {
  if (prod.imagen_url) return prod.imagen_url;
  if (prod.imagen) return prod.imagen;

  const texto = `${prod.nombre || ''} ${prod.descripcion || ''}`.toLowerCase();
  for (const regla of IMAGENES_POR_NOMBRE) {
    if (regla.match.some((palabra) => texto.includes(palabra))) {
      return regla.url;
    }
  }

  const catLower = nombreCat.toLowerCase();
  for (const [clave, url] of Object.entries(IMAGENES_POR_CATEGORIA)) {
    if (catLower.includes(clave)) return url;
  }

  return 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=800&q=80';
}

// Genera el bloque de valoración media para las tarjetas del catálogo
function renderHtmlValoracionCatalogo(productoId) {
  const { count, mediaTexto } = obtenerResumenValoracion(productoId);
  if (count === 0) {
    return `<span class="cex-rating-empty">Sin valoraciones</span>`;
  }
  return `<span class="cex-rating-line"><i class="bi bi-star-fill"></i> ${mediaTexto} (${count})</span>`;
}

// Construye la tarjeta HTML de un producto
function crearHtmlTarjetaProducto(prod, esRecomendado = false) {
  const cat = state.categorias.find((c) => c.id === prod.categoria_id);
  const nombreCat = cat ? cat.nombre : 'Gaming';
  const imgUrl = obtenerImagenProducto(prod, nombreCat);
  const sinStock = Number(prod.stock) <= 0;

  return `
    <div class="card cex-product-card h-100 ${sinStock ? 'agotado' : ''}">
      <div class="cex-img-area">
        <img src="${imgUrl}" alt="${prod.nombre}" class="producto-img" loading="lazy" />
      </div>

      <div class="card-body d-flex flex-column p-3">
        <div class="d-flex justify-content-between align-items-center gap-1 mb-2">
          <span class="cex-cat-chip">${nombreCat}</span>
          ${renderHtmlValoracionCatalogo(prod.id)}
        </div>

        <h6 class="fw-bold text-dark mb-1 text-truncate" title="${prod.nombre}">${prod.nombre}</h6>
        
        ${
          esRecomendado
            ? ''
            : `<p class="text-muted small flex-grow-1 mb-2" style="display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">
                ${prod.descripcion || 'Producto disponible en tienda.'}
              </p>`
        }

        <div class="d-flex justify-content-between align-items-center mt-auto pt-2 mb-2">
          <span class="cex-price">${formatearPrecio(prod.precio)}</span>
          ${
            sinStock
              ? '<span class="badge bg-secondary">Agotado</span>'
              : `<span class="small text-success fw-semibold">Stock: ${prod.stock}</span>`
          }
        </div>

        <button 
          type="button" 
          class="btn btn-cex-add w-100" 
          data-prod-id="${prod.id}"
          ${sinStock ? 'disabled' : ''}>
          <i class="bi bi-basket2 me-1"></i> ${sinStock ? 'Sin stock' : 'Añadir'}
        </button>
      </div>
    </div>
  `;
}

// Enlaza eventos de imagen de respaldo y botón "Añadir"
function enlazarEventosTarjetas(contenedor) {
  contenedor.querySelectorAll('.producto-img').forEach((img) => {
    img.addEventListener(
      'error',
      () => {
        img.src = 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=800&q=80';
      },
      { once: true }
    );
  });

  contenedor.querySelectorAll('.btn-cex-add').forEach((btn) => {
    btn.addEventListener('click', () => {
      agregarAlCarrito(Number(btn.dataset.prodId));
    });
  });
}

// Pinta las pestañas del menú superior (Inicio, categorías y Mis pedidos)
function renderizarCategorias() {
  const cont = document.getElementById('contenedor-categorias');
  if (!cont) return;

  const inicioActivo =
    state.vistaActiva === 'tienda' &&
    state.categoriaSeleccionada === 'todos' &&
    state.zonaFiltro === 'todos'
      ? 'active'
      : '';

  let html = `
    <button type="button" class="cex-cat-link ${inicioActivo}" data-cat="todos">
      Inicio
    </button>
  `;

  for (const cat of state.categorias) {
    if (cat.nombre.toLowerCase().includes('videojuego')) continue;

    const activa =
      state.vistaActiva === 'tienda' &&
      String(state.categoriaSeleccionada) === String(cat.id)
        ? 'active'
        : '';

    html += `
      <button type="button" class="cex-cat-link ${activa}" data-cat="${cat.id}">
        ${cat.nombre}
      </button>
    `;
  }

  const pedidosActivo = state.vistaActiva === 'pedidos' ? 'active' : '';
  html += `
    <button type="button" class="cex-cat-link ${pedidosActivo}" data-vista="pedidos">
      <i class="bi bi-receipt-cutoff me-1"></i>Mis pedidos
    </button>
  `;

  cont.innerHTML = html;

  cont.querySelectorAll('button[data-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.categoriaSeleccionada = btn.dataset.cat;
      state.zonaFiltro = 'todos';
      cambiarVista('tienda');
    });
  });

  cont.querySelector('button[data-vista="pedidos"]')?.addEventListener('click', () => {
    cambiarVista('pedidos');
  });
}

// Renderiza la fila horizontal de recomendados cuando no hay filtros activos
function renderizarRecomendados() {
  const contRec = document.getElementById('contenedor-recomendados');
  const secRec = document.getElementById('seccion-recomendados');
  if (!contRec || !secRec) return;

  const hayFiltroActivo =
    state.vistaActiva !== 'tienda' ||
    state.zonaFiltro !== 'todos' ||
    state.categoriaSeleccionada !== 'todos' ||
    state.textoBusqueda !== '' ||
    state.soloConStock;

  if (state.productos.length === 0 || hayFiltroActivo) {
    secRec.style.display = 'none';
    return;
  }

  secRec.style.display = 'block';
  const recomendados = [...state.productos]
    .sort((a, b) => Number(b.stock > 0) - Number(a.stock > 0))
    .slice(0, 8);

  contRec.innerHTML = recomendados
    .map((prod) => `<div class="cex-rec-item">${crearHtmlTarjetaProducto(prod, true)}</div>`)
    .join('');

  enlazarEventosTarjetas(contRec);
}

// Filtra productos según categoría, texto buscado y disponibilidad de stock
function filtrarProductosBase() {
  let filtrados = [...state.productos];

  if (state.categoriaSeleccionada !== 'todos') {
    filtrados = filtrados.filter(
      (p) => String(p.categoria_id) === String(state.categoriaSeleccionada)
    );
  }

  if (state.textoBusqueda) {
    filtrados = filtrados.filter(
      (p) =>
        (p.nombre || '').toLowerCase().includes(state.textoBusqueda) ||
        (p.descripcion || '').toLowerCase().includes(state.textoBusqueda)
    );
  }

  if (state.soloConStock) {
    filtrados = filtrados.filter((p) => Number(p.stock) > 0);
  }

  return filtrados;
}

// Renderiza las secciones de Videojuegos y Cosas Gaming
function renderizarCatalogo() {
  if (state.vistaActiva !== 'tienda') return;

  const contJuegos = document.getElementById('contenedor-videojuegos');
  const contGaming = document.getElementById('contenedor-gaming');
  const bloqueJuegos = document.getElementById('bloque-videojuegos');
  const bloqueGaming = document.getElementById('bloque-gaming');

  renderizarRecomendados();

  const base = filtrarProductosBase();

  const juegos = base.filter((p) => {
    const cat = state.categorias.find((c) => c.id === p.categoria_id);
    return esVideojuego(p, cat ? cat.nombre : '');
  });

  const cosasGaming = base.filter((p) => {
    const cat = state.categorias.find((c) => c.id === p.categoria_id);
    return !esVideojuego(p, cat ? cat.nombre : '');
  });

  const badgeJuegos = document.getElementById('badge-total-juegos');
  const badgeGaming = document.getElementById('badge-total-gaming');
  if (badgeJuegos) badgeJuegos.textContent = `${juegos.length} juego${juegos.length === 1 ? '' : 's'}`;
  if (badgeGaming) badgeGaming.textContent = `${cosasGaming.length} artículo${cosasGaming.length === 1 ? '' : 's'}`;

  if (state.productos.length === 0) {
    if (bloqueJuegos) bloqueJuegos.style.display = 'block';
    if (bloqueGaming) bloqueGaming.style.display = 'none';
    if (contJuegos) {
      contJuegos.innerHTML = `
        <div class="col-12">
          <div class="bg-white border rounded-4 p-5 text-center">
            <i class="bi bi-box-seam fs-1 text-muted mb-2"></i>
            <p class="mb-0 text-muted fs-5 fw-semibold">No hay productos</p>
          </div>
        </div>
      `;
    }
    return;
  }

  if (state.zonaFiltro === 'videojuegos') {
    if (bloqueJuegos) bloqueJuegos.style.display = 'block';
    if (bloqueGaming) bloqueGaming.style.display = 'none';
  } else if (state.zonaFiltro === 'gaming') {
    if (bloqueJuegos) bloqueJuegos.style.display = 'none';
    if (bloqueGaming) bloqueGaming.style.display = 'block';
  } else if (state.categoriaSeleccionada !== 'todos') {
    if (bloqueJuegos) bloqueJuegos.style.display = juegos.length > 0 ? 'block' : 'none';
    if (bloqueGaming) bloqueGaming.style.display = cosasGaming.length > 0 ? 'block' : 'none';
  } else {
    if (bloqueJuegos) bloqueJuegos.style.display = 'block';
    if (bloqueGaming) bloqueGaming.style.display = 'block';
  }

  if (contJuegos) {
    if (juegos.length === 0) {
      contJuegos.innerHTML = `
        <div class="col-12">
          <div class="bg-white border rounded-3 p-4 text-center text-muted small">
            No hay videojuegos con los filtros actuales.
          </div>
        </div>
      `;
    } else {
      contJuegos.innerHTML = juegos
        .map((prod) => `<div class="col">${crearHtmlTarjetaProducto(prod, false)}</div>`)
        .join('');
      enlazarEventosTarjetas(contJuegos);
    }
  }

  if (contGaming) {
    if (cosasGaming.length === 0) {
      contGaming.innerHTML = `
        <div class="col-12">
          <div class="bg-white border rounded-3 p-4 text-center text-muted small">
            No hay artículos de Cosas Gaming con los filtros actuales.
          </div>
        </div>
      `;
    } else {
      contGaming.innerHTML = cosasGaming
        .map((prod) => `<div class="col">${crearHtmlTarjetaProducto(prod, false)}</div>`)
        .join('');
      enlazarEventosTarjetas(contGaming);
    }
  }
}

// Carga los pedidos comprados del cliente activo ordenados del más reciente al más antiguo
async function cargarPedidosCliente(clienteId) {
  if (!clienteId) {
    state.pedidosCliente = [];
    state.productosCompradosIds = new Set();
    renderizarPedidosCliente();
    return;
  }

  try {
    const carritosComprados = await supabaseFetch(
      `/carritos?cliente_id=eq.${clienteId}&estado=eq.comprado&select=*&order=id.desc`
    );

    const pedidosArr = Array.isArray(carritosComprados) ? carritosComprados : [];
    const compradosIds = new Set();
    const pedidosFormateados = [];

    for (const pedido of pedidosArr) {
      const lineas = await supabaseFetch(
        `/carrito_productos?carrito_id=eq.${pedido.id}&select=*&order=id.asc`
      );
      const lineasArr = Array.isArray(lineas) ? lineas : [];

      let totalPedido = 0;
      const detallesLineas = lineasArr.map((l) => {
        const prod = state.productos.find((p) => Number(p.id) === Number(l.producto_id));
        const nombre = prod ? prod.nombre : `Producto #${l.producto_id}`;
        const precio = prod ? Number(prod.precio || 0) : 0;
        const cantidad = Number(l.cantidad || 1);
        const subtotal = precio * cantidad;
        totalPedido += subtotal;
        compradosIds.add(Number(l.producto_id));

        return {
          producto_id: Number(l.producto_id),
          nombre,
          precio,
          cantidad,
          subtotal
        };
      });

      pedidosFormateados.push({
        id: pedido.id,
        fecha_compra: pedido.fecha_compra || pedido.created_at || null,
        total: totalPedido,
        lineas: detallesLineas
      });
    }

    pedidosFormateados.sort((a, b) => {
      const da = a.fecha_compra ? new Date(a.fecha_compra).getTime() : 0;
      const db = b.fecha_compra ? new Date(b.fecha_compra).getTime() : 0;
      if (da && db && da !== db) return db - da;
      return Number(b.id) - Number(a.id);
    });

    state.pedidosCliente = pedidosFormateados;
    state.productosCompradosIds = compradosIds;

    renderizarPedidosCliente();
  } catch (err) {
    state.pedidosCliente = [];
    state.productosCompradosIds = new Set();
    renderizarPedidosCliente();
  }
}

// Genera el selector de 1 a 5 estrellas para valorar un producto comprado
function renderHtmlEstrellasValoracion(productoId) {
  const actual = obtenerValoracionClienteProducto(state.clienteActualId, productoId);
  let html = `<div class="d-inline-flex align-items-center gap-1" data-val-prod="${productoId}">`;
  for (let n = 1; n <= 5; n++) {
    const activa = n <= actual ? 'active' : '';
    html += `
      <button 
        type="button" 
        class="cex-star-btn ${activa}" 
        data-prod-id="${productoId}" 
        data-stars="${n}" 
        title="Valorar con ${n} estrella${n === 1 ? '' : 's'}">
        <i class="bi ${n <= actual ? 'bi-star-fill' : 'bi-star'}"></i>
      </button>
    `;
  }
  html += actual > 0
    ? `<span class="small text-muted ms-1">(${actual}/5)</span>`
    : `<span class="small text-muted ms-1">Sin puntuar</span>`;
  html += `</div>`;
  return html;
}

// Renderiza el historial de pedidos del cliente en la pestaña Mis pedidos
function renderizarPedidosCliente() {
  const cont = document.getElementById('contenedor-mis-pedidos');
  const badge = document.getElementById('badge-total-pedidos');
  const subtitulo = document.getElementById('subtitulo-pedidos');
  if (!cont) return;

  const cliente = state.clientes.find((c) => Number(c.id) === Number(state.clienteActualId));
  if (subtitulo) {
    subtitulo.textContent = cliente
      ? `Pedidos de ${cliente.nombre}`
      : 'Pedidos del cliente seleccionado';
  }

  if (badge) {
    badge.textContent = `${state.pedidosCliente.length} pedido${state.pedidosCliente.length === 1 ? '' : 's'}`;
  }

  if (!state.clienteActualId) {
    cont.innerHTML = `<div class="cex-order-card text-muted small">Selecciona un cliente para ver sus pedidos.</div>`;
    return;
  }

  if (state.pedidosCliente.length === 0) {
    cont.innerHTML = `
      <div class="cex-order-card text-center py-4">
        <i class="bi bi-bag fs-2 text-muted mb-2 d-block"></i>
        <p class="mb-0 fw-semibold text-dark">Todavía no has hecho ningún pedido.</p>
      </div>
    `;
    return;
  }

  cont.innerHTML = state.pedidosCliente
    .map((pedido) => {
      const fechaTexto = formatearFechaHora(pedido.fecha_compra);
      const envio = state.datosEnvioPorPedido[pedido.id];
      const envioHtml = envio
        ? `<div class="small text-muted bg-light rounded-3 px-3 py-2 mt-2 border">
            <i class="bi bi-geo-alt-fill text-cex-red me-1"></i>
            <strong>Envío:</strong> ${envio.direccion} · <strong>Tel:</strong> ${envio.telefono} · <strong>DNI:</strong> ${envio.dni}
          </div>`
        : '';

      const lineasHtml = pedido.lineas
        .map(
          (l) => `
          <li class="list-group-item d-flex flex-wrap justify-content-between align-items-center gap-2 px-0 py-2 bg-transparent">
            <div>
              <span class="fw-semibold text-dark small">${l.cantidad} x ${l.nombre}</span>
              <span class="text-muted small ms-1">(${formatearPrecio(l.subtotal)})</span>
            </div>
            <div class="d-flex align-items-center gap-2">
              <span class="small text-muted">Valoración:</span>
              ${renderHtmlEstrellasValoracion(l.producto_id)}
            </div>
          </li>
        `
        )
        .join('');

      return `
        <div class="cex-order-card">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 pb-2 mb-2 border-bottom">
            <div>
              <span class="fw-extrabold text-dark">Pedido #${pedido.id}</span>
              <span class="text-muted small ms-2"><i class="bi bi-clock me-1"></i>${fechaTexto}</span>
            </div>
            <div class="d-flex align-items-center gap-3">
              <span class="fw-extrabold text-cex-red fs-6">${formatearPrecio(pedido.total)}</span>
              <button type="button" class="btn btn-sm btn-outline-dark rounded-pill fw-bold btn-repetir-pedido" data-pedido-id="${pedido.id}">
                <i class="bi bi-arrow-repeat me-1"></i> Repetir pedido
              </button>
            </div>
          </div>

          <ul class="list-group list-group-flush mb-0">
            ${lineasHtml}
          </ul>
          ${envioHtml}
        </div>
      `;
    })
    .join('');

  cont.querySelectorAll('.btn-repetir-pedido').forEach((btn) => {
    btn.addEventListener('click', () => repetirPedido(Number(btn.dataset.pedidoId)));
  });

  cont.querySelectorAll('.cex-star-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      valorarProducto(Number(btn.dataset.prodId), Number(btn.dataset.stars));
    });
  });
}

// Repite un pedido en el carrito abierto comprobando el stock disponible
async function repetirPedido(pedidoId) {
  const pedido = state.pedidosCliente.find((p) => Number(p.id) === Number(pedidoId));
  if (!pedido || !state.clienteActualId || !state.carritoActualId) return;

  const faltantes = [];
  let anadidoAlgo = false;

  try {
    for (const linea of pedido.lineas) {
      const prodActual = state.productos.find((p) => Number(p.id) === Number(linea.producto_id));
      const stockDisp = prodActual ? Number(prodActual.stock || 0) : 0;

      const itemEnCarrito = state.itemsCarrito.find(
        (i) => Number(i.producto_id) === Number(linea.producto_id)
      );
      const yaEnCarrito = itemEnCarrito ? Number(itemEnCarrito.cantidad || 0) : 0;
      const huecoDisponible = Math.max(0, stockDisp - yaEnCarrito);

      const cantidadAAnadir = Math.min(Number(linea.cantidad || 1), huecoDisponible);

      if (cantidadAAnadir > 0) {
        anadidoAlgo = true;
        if (itemEnCarrito) {
          await supabaseFetch(`/carrito_productos?id=eq.${itemEnCarrito.id}`, {
            method: 'PATCH',
            body: JSON.stringify({ cantidad: yaEnCarrito + cantidadAAnadir })
          });
        } else {
          await supabaseFetch('/carrito_productos', {
            method: 'POST',
            body: JSON.stringify({
              carrito_id: state.carritoActualId,
              producto_id: Number(linea.producto_id),
              cantidad: cantidadAAnadir
            })
          });
        }
      }

      if (cantidadAAnadir < Number(linea.cantidad || 1)) {
        faltantes.push(
          `${linea.nombre} (querías ${linea.cantidad}, añadidos ${cantidadAAnadir}, stock disponible: ${stockDisp})`
        );
      }
    }

    await cargarCarritoCliente(state.clienteActualId);

    if (faltantes.length > 0) {
      mostrarAlerta(
        `No hay stock suficiente para completar todo el pedido. Faltan: ${faltantes.join('; ')}.`,
        'warn',
        5000
      );
    } else if (anadidoAlgo) {
      mostrarAlerta('Pedido añadido a la cesta.', 'ok', 3000);
    }
  } catch (err) {
    if (err.status === 0 || err.status === 401) {
      mostrarAlerta(err.message, 'error');
    } else {
      mostrarAlerta(`No se pudo repetir el pedido (${err.status || 'red'}).`, 'error');
    }
  }
}

// Carga o crea el carrito abierto del cliente y recupera sus líneas
async function cargarCarritoCliente(clienteId) {
  try {
    const carritos = await supabaseFetch(
      `/carritos?cliente_id=eq.${clienteId}&estado=eq.abierto&select=*`
    );

    let carrito = Array.isArray(carritos) && carritos.length > 0 ? carritos[0] : null;

    if (!carrito) {
      const creados = await supabaseFetch('/carritos', {
        method: 'POST',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify({ cliente_id: clienteId, estado: 'abierto' })
      });
      carrito = Array.isArray(creados) ? creados[0] : creados;
    }

    state.carritoActualId = carrito.id;

    const lineas = await supabaseFetch(
      `/carrito_productos?carrito_id=eq.${carrito.id}&select=*&order=id.asc`
    );

    state.itemsCarrito = (Array.isArray(lineas) ? lineas : []).map((linea) => {
      const prod = state.productos.find((p) => Number(p.id) === Number(linea.producto_id)) || {
        id: linea.producto_id,
        nombre: `Producto #${linea.producto_id}`,
        precio: 0,
        stock: 99
      };
      return {
        id: linea.id,
        producto_id: linea.producto_id,
        cantidad: linea.cantidad,
        producto: prod
      };
    });

    renderizarCarrito();
  } catch (err) {
    state.itemsCarrito = [];
    renderizarCarrito();
  }
}

// Añade una unidad del producto al carrito abierto comprobando stock
async function agregarAlCarrito(productoId) {
  if (!state.clienteActualId || !state.carritoActualId) {
    mostrarAlerta('Selecciona un cliente válido antes de añadir productos.', 'warn', 3500);
    return;
  }

  const producto = state.productos.find((p) => Number(p.id) === Number(productoId));
  if (!producto) return;

  const existente = state.itemsCarrito.find((item) => Number(item.producto_id) === Number(productoId));
  const cantidadActual = existente ? Number(existente.cantidad) : 0;

  if (cantidadActual + 1 > Number(producto.stock)) {
    mostrarAlerta(`Solo quedan ${producto.stock} unidades de "${producto.nombre}".`, 'warn', 3500);
    return;
  }

  try {
    if (existente) {
      await supabaseFetch(`/carrito_productos?id=eq.${existente.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ cantidad: cantidadActual + 1 })
      });
    } else {
      await supabaseFetch('/carrito_productos', {
        method: 'POST',
        body: JSON.stringify({
          carrito_id: state.carritoActualId,
          producto_id: Number(productoId),
          cantidad: 1
        })
      });
    }

    await cargarCarritoCliente(state.clienteActualId);
  } catch (err) {
    mostrarAlerta(`Error al actualizar el carrito (${err.status || 'red'}).`, 'error');
  }
}

// Modifica la cantidad de una línea del carrito o la elimina si llega a 0
async function cambiarCantidad(lineaId, delta) {
  const item = state.itemsCarrito.find((i) => Number(i.id) === Number(lineaId));
  if (!item) return;

  const nuevaCantidad = Number(item.cantidad) + Number(delta);

  if (nuevaCantidad > Number(item.producto.stock)) {
    mostrarAlerta(
      `Solo quedan ${item.producto.stock} unidades de "${item.producto.nombre}".`,
      'warn',
      3500
    );
    return;
  }

  try {
    if (nuevaCantidad <= 0) {
      await supabaseFetch(`/carrito_productos?id=eq.${lineaId}`, {
        method: 'DELETE'
      });
    } else {
      await supabaseFetch(`/carrito_productos?id=eq.${lineaId}`, {
        method: 'PATCH',
        body: JSON.stringify({ cantidad: nuevaCantidad })
      });
    }

    await cargarCarritoCliente(state.clienteActualId);
  } catch (err) {
    mostrarAlerta(`Error al modificar cantidad (${err.status || 'red'}).`, 'error');
  }
}

// Renderiza la cesta lateral, el descuento aplicado y el total
function renderizarCarrito() {
  const lista = document.getElementById('lista-carrito');
  const totalEl = document.getElementById('total-carrito');
  const badgeEl = document.getElementById('contador-carrito');
  const btnComprar = document.getElementById('btn-comprar');
  if (!lista || !totalEl || !badgeEl || !btnComprar) return;

  const totalUnidades = state.itemsCarrito.reduce((acc, item) => acc + Number(item.cantidad), 0);
  const subtotalImporte = state.itemsCarrito.reduce(
    (acc, item) => acc + Number(item.cantidad) * Number(item.producto.precio || 0),
    0
  );
  const totalImporte = subtotalImporte * (1 - state.descuentoPorcentaje / 100);

  badgeEl.textContent = totalUnidades;
  totalEl.textContent = formatearPrecio(totalImporte);
  btnComprar.disabled = state.itemsCarrito.length === 0;

  if (state.itemsCarrito.length === 0) {
    lista.innerHTML = `<p class="text-muted text-center my-4 small">Tu carrito está vacío</p>`;
    return;
  }

  lista.innerHTML = state.itemsCarrito
    .map((item) => {
      const subtotal = Number(item.cantidad) * Number(item.producto.precio || 0);
      return `
        <div class="cex-cart-item">
          <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
            <span class="fw-bold small text-dark">${item.producto.nombre}</span>
            <span class="fw-extrabold small text-cex-red text-nowrap">${formatearPrecio(subtotal)}</span>
          </div>
          <div class="d-flex justify-content-between align-items-center">
            <div class="d-flex align-items-center gap-2">
              <button type="button" class="btn-qty btn-menos" data-id="${item.id}">-</button>
              <span class="fw-bold small px-1">${item.cantidad}</span>
              <button type="button" class="btn-qty btn-mas" data-id="${item.id}">+</button>
            </div>
            <span class="text-muted" style="font-size: 0.74rem;">
              ${formatearPrecio(item.producto.precio)} / ud
            </span>
          </div>
        </div>
      `;
    })
    .join('');

  lista.querySelectorAll('.btn-menos').forEach((btn) => {
    btn.addEventListener('click', () => cambiarCantidad(Number(btn.dataset.id), -1));
  });

  lista.querySelectorAll('.btn-mas').forEach((btn) => {
    btn.addEventListener('click', () => cambiarCantidad(Number(btn.dataset.id), 1));
  });
}

// Descuenta stock, guarda datos de envío y marca el carrito como 'comprado'
async function finalizarCompra(datosEnvio = null) {
  if (!state.carritoActualId || state.itemsCarrito.length === 0) return;

  const pedidoCompletadoId = state.carritoActualId;

  try {
    for (const item of state.itemsCarrito) {
      const nuevoStock = Math.max(0, Number(item.producto.stock) - Number(item.cantidad));
      await supabaseFetch(`/productos?id=eq.${item.producto_id}`, {
        method: 'PATCH',
        body: JSON.stringify({ stock: nuevoStock })
      });
    }

    try {
      await supabaseFetch(`/carritos?id=eq.${pedidoCompletadoId}`, {
        method: 'PATCH',
        body: JSON.stringify({
          estado: 'comprado',
          fecha_compra: new Date().toISOString()
        })
      });
    } catch (fechaErr) {
      if (fechaErr.status === 0 || fechaErr.status === 401) {
        throw fechaErr;
      }
      await supabaseFetch(`/carritos?id=eq.${pedidoCompletadoId}`, {
        method: 'PATCH',
        body: JSON.stringify({ estado: 'comprado' })
      });
    }

    if (datosEnvio && pedidoCompletadoId) {
      state.datosEnvioPorPedido[pedidoCompletadoId] = datosEnvio;
      localStorage.setItem('mitienda_envios', JSON.stringify(state.datosEnvioPorPedido));
    }

    state.descuentoPorcentaje = 0;
    state.cuponAplicado = '';
    const infoCupon = document.getElementById('info-cupon');
    const inputCupon = document.getElementById('input-cupon');
    if (infoCupon) infoCupon.style.display = 'none';
    if (inputCupon) inputCupon.value = '';

    mostrarAlerta(
      'Compra realizada correctamente. Ya aparece en Mis pedidos y el stock está actualizado.',
      'ok',
      4000
    );

    await cargarCatalogo();
    await cargarCarritoCliente(state.clienteActualId);
  } catch (err) {
    if (err.status === 0 || err.status === 401) {
      mostrarAlerta(err.message, 'error');
    } else {
      mostrarAlerta(`Error al procesar la compra (${err.status || 'red'}).`, 'error');
    }
  }
}