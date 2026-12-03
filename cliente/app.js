// Envía peticiones a la API REST de Supabase y controla fallos de red o códigos HTTP
async function supabaseFetch(endpoint, options = {}) {
  // Cabeceras obligatorias que exige la API REST de Supabase
  const headers = {
    apikey: SUPABASE_KEY,
    Authorization: `Bearer ${SUPABASE_KEY}`,
    'Content-Type': 'application/json',
    ...options.headers
  };

  let response;
  try {
    // Intenta hacer la petición HTTP
    response = await fetch(`${REST_URL}${endpoint}`, {
      ...options,
      headers
    });
  } catch (networkError) {
    // Si fetch falla por red o URL incorrecta, devolvemos un error controlado
    throw { status: 0, message: 'No hay conexión' };
  }

  // Comprueba si el servidor devolvió un error HTTP (por ejemplo 401, 404, 500)
  if (!response.ok) {
    if (response.status === 401) {
      throw { status: 401, message: 'No se ha podido conectar con la tienda (401).' };
    }
    throw { status: response.status, message: `Error HTTP (${response.status})` };
  }

  // En respuestas 204 (No Content) no hay cuerpo JSON que parsear
  if (response.status === 204) return null;
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

// Muestra un mensaje de alerta en la zona superior sin lanzar errores no capturados
function mostrarAlerta(mensaje, tipo = 'error', autoOcultarMs = 0) {
  const zona = document.getElementById('zona-alertas');

  // Selecciona el estilo y el icono según el tipo de aviso ('ok', 'warn' o 'error')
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

  // Crea el elemento de alerta y permite cerrarlo manualmente
  const div = document.createElement('div');
  div.className = `alert ${claseBootstrap} d-flex align-items-center justify-content-between py-2 px-3 mb-2 shadow-sm rounded-3`;
  div.innerHTML = `
    <div><i class="bi ${icono} me-2"></i><span>${mensaje}</span></div>
    <button type="button" class="btn-close btn-sm" aria-label="Cerrar"></button>
  `;

  div.querySelector('button').addEventListener('click', () => div.remove());
  zona.appendChild(div);

  // Si se indica un tiempo, oculta la alerta automáticamente tras ese plazo
  if (autoOcultarMs > 0) {
    setTimeout(() => {
      if (div.parentNode) div.remove();
    }, autoOcultarMs);
  }
}

// Borra todas las alertas que haya en pantalla
function limpiarAlertas() {
  document.getElementById('zona-alertas').innerHTML = '';
}

// Formatea un importe numérico al formato de moneda en euros (ej: 54,70 €)
function formatearPrecio(valor) {
  return Number(valor || 0).toLocaleString('es-ES', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }) + ' €';
}

// Convierte una fecha ISO o Date en fecha y hora legibles en formato español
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

// Decide si un producto va en la sección de Videojuegos o en Cosas Gaming
function esVideojuego(prod, nombreCat = '') {
  const cat = nombreCat.toLowerCase();
  const nombre = (prod.nombre || '').toLowerCase();

  // Descarta categorías que son hardware, periféricos, audio, accesorios o merchandising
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

  // Descarta artículos concretos que no son juegos aunque coincidan con alguna palabra
  if (
    nombre.includes('llavero') ||
    nombre.includes('artbook') ||
    nombre.includes('libro') ||
    nombre.includes('mando')
  ) {
    return false;
  }

  // Comprueba si el nombre o la categoría corresponden a un videojuego
  const texto = `${nombre} ${cat}`.toLowerCase();
  const palabrasJuego = [
    'juego', 'videojuego', 'juegos pc', 'videojuegos',
    'red dead', 'rdr2', 'rdr', 'cyber', 'elden', 'gta', 'fifa', 'fc ', 'zelda', 'mario', 'witcher', 'hades', 'baldur'
  ];
  return palabrasJuego.some((p) => texto.includes(p));
}

// Actualiza la etiqueta con el nombre del cliente activo dentro del panel de la cesta
function actualizarNombreClienteEnCesta() {
  const badge = document.getElementById('badge-cliente-cesta');
  const cliente = state.clientes.find((c) => c.id === state.clienteActualId);
  badge.textContent = cliente ? cliente.nombre : 'Sin cliente';
}

// Carga los clientes desde Supabase, rellena el selector y carga el carrito y pedidos del primero
async function cargarClientes() {
  const select = document.getElementById('select-cliente');
  try {
    const clientes = await supabaseFetch('/clientes?select=*&order=id.asc');
    state.clientes = Array.isArray(clientes) ? clientes : [];

    if (state.clientes.length === 0) {
      select.innerHTML = '<option value="">Sin clientes</option>';
      renderizarPedidosCliente();
      return;
    }

    select.innerHTML = state.clientes
      .map((c) => `<option value="${c.id}">${c.nombre}</option>`)
      .join('');

    // Selecciona el primer cliente por defecto
    state.clienteActualId = state.clientes[0].id;
    select.value = String(state.clienteActualId);
    actualizarNombreClienteEnCesta();

    await Promise.allSettled([
      cargarCarritoCliente(state.clienteActualId),
      cargarPedidosCliente(state.clienteActualId)
    ]);
  } catch (err) {
    select.innerHTML = '<option value="">No disponible</option>';
    renderizarPedidosCliente();
    if (err.status === 0 || err.status === 401) {
      mostrarAlerta(err.message, 'error');
    } else {
      mostrarAlerta(`Error al cargar clientes (${err.status || 'red'}).`, 'error');
    }
  }
}

// Descarga todas las valoraciones desde la tabla valoraciones de Supabase
async function cargarValoraciones() {
  try {
    const vals = await supabaseFetch('/valoraciones?select=*');
    state.valoraciones = Array.isArray(vals) ? vals : [];
  } catch (err) {
    state.valoraciones = [];
    if (err.status === 0 || err.status === 401) {
      mostrarAlerta(err.message, 'error');
    } else {
      mostrarAlerta(`No se han podido cargar las valoraciones (${err.status || 'red'}).`, 'error');
    }
  }
}

// Carga categorías, productos y valoraciones en paralelo y refresca la vista del catálogo y pedidos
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
    renderizarRecomendados();
    renderizarCatalogo();

    if (state.clienteActualId) {
      await cargarPedidosCliente(state.clienteActualId);
    } else {
      renderizarPedidosCliente();
    }
  } catch (err) {
    contJuegos.innerHTML = '';
    contGaming.innerHTML = '';
    contRec.innerHTML = '';
    if (err.status === 0 || err.status === 401) {
      mostrarAlerta(err.message, 'error');
    } else {
      mostrarAlerta(`No se ha podido cargar el catálogo (${err.status || 'red'}).`, 'error');
    }
  }
}

// Calcula la media (con un decimal y coma) y el total de votos de un producto
function obtenerResumenValoracion(productoId) {
  const deProducto = state.valoraciones.filter((v) => Number(v.producto_id) === Number(productoId));
  if (deProducto.length === 0) {
    return { count: 0, mediaTexto: null };
  }
  const suma = deProducto.reduce((acc, v) => acc + Number(v.puntuacion || 0), 0);
  const media = (suma / deProducto.length).toFixed(1).replace('.', ',');
  return { count: deProducto.length, mediaTexto: media };
}

// Busca la puntuación que ya dio un cliente concreto a un producto (o devuelve 0 si no existe)
function obtenerValoracionClienteProducto(clienteId, productoId) {
  const encontrada = state.valoraciones.find(
    (v) => Number(v.cliente_id) === Number(clienteId) && Number(v.producto_id) === Number(productoId)
  );
  return encontrada ? Number(encontrada.puntuacion) : 0;
}

// Guarda una nueva valoración (POST) o actualiza la existente (PATCH) para un producto comprado
async function valorarProducto(productoId, puntuacion) {
  if (!state.clienteActualId) {
    mostrarAlerta('Selecciona un cliente para valorar productos.', 'warn', 3500);
    return;
  }

  // Solo se permite puntuar productos que aparezcan en compras anteriores del cliente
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

    // Recarga valoraciones y vuelve a pintar catálogo y pedidos para ver la media actualizada
    await cargarValoraciones();
    renderizarRecomendados();
    renderizarCatalogo();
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

// Obtiene la URL de imagen del producto buscando en campos propios, reglas de nombre o categoría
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

  // Imagen por defecto si no hay coincidencia
  return 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=800&q=80';
}

// Devuelve el HTML con la valoración media del producto o el texto "Sin valoraciones"
function renderHtmlValoracionCatalogo(productoId) {
  const { count, mediaTexto } = obtenerResumenValoracion(productoId);
  if (count === 0) {
    return `<span class="cex-rating-empty">Sin valoraciones</span>`;
  }
  return `<span class="cex-rating-line"><i class="bi bi-star-fill"></i> ${mediaTexto} (${count})</span>`;
}

// Construye el HTML de la tarjeta de un producto para el catálogo o recomendados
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

// Añade el evento de clic al botón "Añadir" y el fallback si falla la carga de la imagen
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

// Pinta los botones de categorías en el menú superior y gestiona el filtrado por categoría
function renderizarCategorias() {
  const cont = document.getElementById('contenedor-categorias');
  const inicioActivo = state.categoriaSeleccionada === 'todos' && state.zonaFiltro === 'todos' ? 'active' : '';

  let html = `
    <button type="button" class="cex-cat-link ${inicioActivo}" data-cat="todos">
      Inicio
    </button>
  `;

  for (const cat of state.categorias) {
    // Se omite Videojuegos aquí porque tiene su propio acceso directo en el banner y sección propia
    if (cat.nombre.toLowerCase().includes('videojuego')) continue;

    const activa = String(state.categoriaSeleccionada) === String(cat.id) ? 'active' : '';
    html += `
      <button type="button" class="cex-cat-link ${activa}" data-cat="${cat.id}">
        ${cat.nombre}
      </button>
    `;
  }

  cont.innerHTML = html;

  cont.querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.categoriaSeleccionada = btn.dataset.cat;
      state.zonaFiltro = 'todos';
      renderizarCategorias();
      renderizarCatalogo();
    });
  });
}

// Renderiza la fila horizontal de recomendados, o la oculta si hay algún filtro activo
function renderizarRecomendados() {
  const contRec = document.getElementById('contenedor-recomendados');
  const secRec = document.getElementById('seccion-recomendados');

  const hayFiltroActivo =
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

// Filtra los productos según categoría, texto del buscador y filtro de stock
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

// Separa los productos filtrados en Videojuegos y Cosas Gaming y pinta cada bloque
function renderizarCatalogo() {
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

  document.getElementById('badge-total-juegos').textContent = `${juegos.length} juego${juegos.length === 1 ? '' : 's'}`;
  document.getElementById('badge-total-gaming').textContent = `${cosasGaming.length} artículo${cosasGaming.length === 1 ? '' : 's'}`;

  if (state.productos.length === 0) {
    bloqueJuegos.style.display = 'block';
    bloqueGaming.style.display = 'none';
    contJuegos.innerHTML = `
      <div class="col-12">
        <div class="bg-white border rounded-4 p-5 text-center">
          <i class="bi bi-box-seam fs-1 text-muted mb-2"></i>
          <p class="mb-0 text-muted fs-5 fw-semibold">No hay productos</p>
        </div>
      </div>
    `;
    return;
  }

  // Controla qué bloques se muestran según el filtro activo
  if (state.zonaFiltro === 'videojuegos') {
    bloqueJuegos.style.display = 'block';
    bloqueGaming.style.display = 'none';
  } else if (state.zonaFiltro === 'gaming') {
    bloqueJuegos.style.display = 'none';
    bloqueGaming.style.display = 'block';
  } else if (state.categoriaSeleccionada !== 'todos') {
    bloqueJuegos.style.display = juegos.length > 0 ? 'block' : 'none';
    bloqueGaming.style.display = cosasGaming.length > 0 ? 'block' : 'none';
  } else {
    bloqueJuegos.style.display = 'block';
    bloqueGaming.style.display = 'block';
  }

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

// Carga los carritos con estado 'comprado' del cliente y sus líneas para formar el historial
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

    // Ordena del pedido más reciente al más antiguo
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
    if (err.status === 0 || err.status === 401) {
      mostrarAlerta(err.message, 'error');
    } else {
      mostrarAlerta(`No se han podido cargar los pedidos (${err.status || 'red'}).`, 'error');
    }
  }
}

// Genera el selector de 1 a 5 estrellas para puntuar un producto de un pedido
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

// Pinta los pedidos del cliente en la sección Mis pedidos y enlaza botones de repetir y valorar
function renderizarPedidosCliente() {
  const cont = document.getElementById('contenedor-mis-pedidos');
  const badge = document.getElementById('badge-total-pedidos');
  const subtitulo = document.getElementById('subtitulo-pedidos');

  const cliente = state.clientes.find((c) => Number(c.id) === Number(state.clienteActualId));
  subtitulo.textContent = cliente
    ? `Pedidos de ${cliente.nombre}`
    : 'Pedidos del cliente seleccionado';

  badge.textContent = `${state.pedidosCliente.length} pedido${state.pedidosCliente.length === 1 ? '' : 's'}`;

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

// Vuelve a añadir los artículos de un pedido comprado al carrito abierto según el stock disponible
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

      // Limita la cantidad a añadir para no superar el stock real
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

// Busca el carrito abierto del cliente en Supabase (o crea uno nuevo) y carga sus productos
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
    mostrarAlerta(`No se pudo cargar el carrito (${err.status || 'red'}).`, 'error');
  }
}

// Añade 1 unidad de un producto al carrito abierto si hay stock disponible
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

// Suma o resta unidades de una línea del carrito, o la elimina si queda en 0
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

// Dibuja los productos de la cesta, calcula el importe total y activa o bloquea el botón Comprar
function renderizarCarrito() {
  const lista = document.getElementById('lista-carrito');
  const totalEl = document.getElementById('total-carrito');
  const badgeEl = document.getElementById('contador-carrito');
  const btnComprar = document.getElementById('btn-comprar');

  const totalUnidades = state.itemsCarrito.reduce((acc, item) => acc + Number(item.cantidad), 0);
  const totalImporte = state.itemsCarrito.reduce(
    (acc, item) => acc + Number(item.cantidad) * Number(item.producto.precio || 0),
    0
  );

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

// Actualiza el stock de los productos comprados y marca el carrito como 'comprado'
async function finalizarCompra() {
  if (!state.carritoActualId || state.itemsCarrito.length === 0) return;

  try {
    // Resta las unidades compradas del stock de cada producto
    for (const item of state.itemsCarrito) {
      const nuevoStock = Math.max(0, Number(item.producto.stock) - Number(item.cantidad));
      await supabaseFetch(`/productos?id=eq.${item.producto_id}`, {
        method: 'PATCH',
        body: JSON.stringify({ stock: nuevoStock })
      });
    }

    // Guarda estado 'comprado' y fecha_compra (con respaldo a solo estado si falta la columna)
    try {
      await supabaseFetch(`/carritos?id=eq.${state.carritoActualId}`, {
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
      await supabaseFetch(`/carritos?id=eq.${state.carritoActualId}`, {
        method: 'PATCH',
        body: JSON.stringify({ estado: 'comprado' })
      });
    }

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