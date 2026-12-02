const estado = {
  categorias: ["Todos", "Juegos PS5", "Juegos PC", "Mandos y Controles", "Ediciones y Merch"],
  categoriaActiva: "Todos",
  productos: [],
  clientes: [],
  clienteActualId: null,
  carritosPorCliente: {}
};

const el = {
  alerta: document.getElementById("alertaEstado"),
  filtros: document.getElementById("filtrosCategoria"),
  grid: document.getElementById("gridProductos"),
  selectCliente: document.getElementById("selectCliente"),
  contador: document.getElementById("contadorCarrito"),
  itemsCarrito: document.getElementById("itemsCarrito"),
  total: document.getElementById("totalCarrito"),
  btnComprar: document.getElementById("btnComprar")
};

function mostrarAlerta(mensaje) {
  el.alerta.textContent = mensaje;
  el.alerta.classList.remove("d-none");
}

function limpiarAlerta() {
  el.alerta.textContent = "";
  el.alerta.classList.add("d-none");
}

function formatearEuros(valor) {
  return Number(valor || 0).toFixed(2).replace(".", ",") + " €";
}

function getCarritoActual() {
  if (!estado.clienteActualId) return [];
  if (!estado.carritosPorCliente[estado.clienteActualId]) {
    estado.carritosPorCliente[estado.clienteActualId] = [];
  }
  return estado.carritosPorCliente[estado.clienteActualId];
}

async function cargarJSON(ruta) {
  const resp = await fetch(ruta);
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  return await resp.json();
}

async function initParte2() {
  limpiarAlerta();
  renderFiltros();

  try {
    const dataCat = await cargarJSON("./catalogo.json");
    estado.productos = Array.isArray(dataCat) ? dataCat : (dataCat.productos || []);
  } catch {
    mostrarAlerta("No se ha podido cargar el catálogo.");
  }

  try {
    const dataCli = await cargarJSON("./clientes.json");
    estado.clientes = Array.isArray(dataCli) ? dataCli : (dataCli.clientes || []);
    if (estado.clientes.length > 0) {
      estado.clienteActualId = estado.clientes[0].id;
      renderClientes();
    }
  } catch {
    mostrarAlerta("No se ha podido cargar los clientes.");
  }

  renderProductos();
  renderCarrito();
}

function renderFiltros() {
  el.filtros.innerHTML = "";
  estado.categorias.forEach((cat) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `btn btn-sm ${estado.categoriaActiva === cat ? "btn-primary" : "btn-outline-primary"}`;
    btn.textContent = cat;
    btn.onclick = () => {
      estado.categoriaActiva = cat;
      renderFiltros();
      renderProductos();
    };
    el.filtros.appendChild(btn);
  });
}

function renderClientes() {
  el.selectCliente.innerHTML = "";
  estado.clientes.forEach((cli) => {
    const opt = document.createElement("option");
    opt.value = cli.id;
    opt.textContent = cli.nombre;
    if (cli.id === estado.clienteActualId) opt.selected = true;
    el.selectCliente.appendChild(opt);
  });
  el.selectCliente.onchange = (e) => {
    estado.clienteActualId = Number(e.target.value) || e.target.value;
    renderCarrito();
  };
}

function renderProductos() {
  el.grid.innerHTML = "";
  const filtrados = estado.productos.filter((p) => {
    const catNombre = p.categoria || p.categoria_nombre || "";
    return estado.categoriaActiva === "Todos" || catNombre === estado.categoriaActiva;
  });

  filtrados.forEach((prod) => {
    const col = document.createElement("div");
    col.className = "col";
    const agotado = Number(prod.stock) <= 0;

    col.innerHTML = `
      <div class="card producto-card shadow-sm p-2">
        <div class="card-body p-2">
          <h6 class="card-title mb-1">${prod.nombre}</h6>
          <p class="card-text text-muted small mb-2">${prod.descripcion || ""}</p>
          <div class="precio-texto mb-2">${formatearEuros(prod.precio)}</div>
          <button class="btn btn-sm ${agotado ? "btn-secondary" : "btn-primary"}" ${agotado ? "disabled" : ""}>
            Añadir
          </button>
          ${agotado ? '<div class="text-danger aviso-stock mt-1">Agotado</div>' : ""}
          <div class="text-danger aviso-stock mt-1 d-none"></div>
        </div>
      </div>
    `;

    const avisoProd = col.querySelectorAll(".aviso-stock")[agotado ? 1 : 0];
    const btnAdd = col.querySelector("button");
    if (!agotado) {
      btnAdd.onclick = () => agregarAlCarrito(prod, avisoProd);
    }

    el.grid.appendChild(col);
  });
}

function agregarAlCarrito(prod, avisoEl) {
  const carrito = getCarritoActual();
  const linea = carrito.find((item) => item.producto.id === prod.id);
  const actualCant = linea ? linea.cantidad : 0;

  if (actualCant + 1 > Number(prod.stock)) {
    if (avisoEl) {
      avisoEl.textContent = `Solo quedan ${prod.stock} unidades`;
      avisoEl.classList.remove("d-none");
    }
    return;
  }

  if (avisoEl) avisoEl.classList.add("d-none");
  if (linea) {
    linea.cantidad += 1;
  } else {
    carrito.push({ producto: prod, cantidad: 1 });
  }
  renderCarrito();
}

function cambiarCantidad(productoId, delta) {
  const carrito = getCarritoActual();
  const idx = carrito.findIndex((item) => item.producto.id === productoId);
  if (idx === -1) return;

  const item = carrito[idx];
  const nuevaCant = item.cantidad + delta;

  if (nuevaCant > Number(item.producto.stock)) {
    mostrarAlerta(`Solo quedan ${item.producto.stock} unidades`);
    return;
  }

  limpiarAlerta();
  if (nuevaCant <= 0) {
    carrito.splice(idx, 1);
  } else {
    item.cantidad = nuevaCant;
  }
  renderCarrito();
}

function renderCarrito() {
  const carrito = getCarritoActual();
  el.itemsCarrito.innerHTML = "";

  let totalUnidades = 0;
  let totalEuros = 0;

  if (carrito.length === 0) {
    el.itemsCarrito.innerHTML = '<p class="text-muted small mb-0">Tu carrito está vacío</p>';
  } else {
    carrito.forEach(({ producto, cantidad }) => {
      const subtotal = Number(producto.precio) * cantidad;
      totalUnidades += cantidad;
      totalEuros += subtotal;

      const fila = document.createElement("div");
      fila.className = "d-flex justify-content-between align-items-center mb-2 small";
      fila.innerHTML = `
        <span class="me-2">${producto.nombre}</span>
        <div class="d-flex align-items-center gap-1">
          <button class="btn btn-outline-secondary btn-sm py-0 px-1 btn-menos">-</button>
          <span>${cantidad}</span>
          <button class="btn btn-outline-secondary btn-sm py-0 px-1 btn-mas">+</button>
          <span class="ms-2 fw-semibold">${formatearEuros(subtotal)}</span>
          <button class="btn btn-link text-danger text-decoration-none p-0 ms-1 btn-borrar">×</button>
        </div>
      `;

      fila.querySelector(".btn-menos").onclick = () => cambiarCantidad(producto.id, -1);
      fila.querySelector(".btn-mas").onclick = () => cambiarCantidad(producto.id, 1);
      fila.querySelector(".btn-borrar").onclick = () => {
        const c = getCarritoActual();
        const i = c.findIndex((x) => x.producto.id === producto.id);
        if (i !== -1) c.splice(i, 1);
        renderCarrito();
      };

      el.itemsCarrito.appendChild(fila);
    });
  }

  el.contador.textContent = totalUnidades;
  el.total.textContent = formatearEuros(totalEuros);
}

el.btnComprar.onclick = () => {
  const carrito = getCarritoActual();
  if (carrito.length === 0) return;
  carrito.forEach(({ producto, cantidad }) => {
    producto.stock = Math.max(0, Number(producto.stock) - cantidad);
  });
  estado.carritosPorCliente[estado.clienteActualId] = [];
  renderProductos();
  renderCarrito();
};

initParte2();