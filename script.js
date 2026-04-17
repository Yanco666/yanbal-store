// ================= SUPABASE CONFIGURACIÓN =================
// ⚠️ REEMPLAZA CON TUS DATOS REALES DE SUPABASE
const SUPABASE_URL = "https://edqekhpybrpggehjukqw.supabase.co";  // <-- PON TU URL
const SUPABASE_KEY = "sb_publishable_oXzPP1D4W1dOKkX84pyVMg_0gDgc7iK";  // <-- PON TU CLAVE ANÓNIMA




// ================= VARIABLES GLOBALES =================
let productos = [];
let carrito = [];
let usuarioActual = null;
let productoEditandoId = null;

// CREDENCIALES DEL ADMIN
const ADMIN_CREDENTIALS = {
  email: "admin@yanbal.com",
  password: "PaulLucifer666YaNdRi100"
};

const categoriaNombres = {
  perfumes: "Perfumes",
  facial: "Tratamiento Facial",
  maquillaje: "Maquillaje",
  cuidado: "Cuidado Personal",
  solar: "Protección Solar",
  joyeria: "Joyería"
};

// ================= CARGAR PRODUCTOS DESDE SUPABASE =================
async function cargarProductosDesdeSupabase() {
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/productos?select=*`, {
      headers: {
        'apikey': SUPABASE_KEY,
        'Authorization': `Bearer ${SUPABASE_KEY}`
      }
    });
    
    if (!response.ok) throw new Error('Error al cargar productos');
    
    productos = await response.json();
    console.log(`✅ Cargados ${productos.length} productos desde Supabase`);
    mostrarTodosLosProductos();
  } catch (error) {
    console.error("❌ Error cargando productos:", error);
    mostrarToast("Error al conectar con la base de datos");
    // Productos de respaldo
    productos = [
      { id: 1, nombre: "Ohm Black Parfum", precio: 38, precio_normal: 76, descuento: "50%", categoria: "perfumes", imagen: "", emoji: "🖤", descripcion: "Naranja dulce, té negro", codigo: "COD. 200" },
      { id: 2, nombre: "Perfume Elegance", precio: 32, precio_normal: 64, descuento: "50%", categoria: "perfumes", imagen: "", emoji: "🌸", descripcion: "Fragancia floral", codigo: "COD. 101" }
    ];
    mostrarTodosLosProductos();
  }
}

// ================= GUARDAR PRODUCTO EN SUPABASE =================
async function guardarProductoEnSupabase(producto) {
  try {
    const datosEnviar = {
      nombre: producto.nombre,
      precio: producto.precio,
      precio_normal: producto.precio_normal || null,
      descuento: producto.descuento || null,
      categoria: producto.categoria,
      imagen: producto.imagen || null,
      emoji: producto.emoji || "🌸",
      descripcion: producto.descripcion || null,
      codigo: producto.codigo || null
    };
    
    let response;
    
    if (producto.id) {
      response = await fetch(`${SUPABASE_URL}/rest/v1/productos?id=eq.${producto.id}`, {
        method: 'PATCH',
        headers: {
          'apikey': SUPABASE_KEY,
          'Authorization': `Bearer ${SUPABASE_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(datosEnviar)
      });
    } else {
      response = await fetch(`${SUPABASE_URL}/rest/v1/productos`, {
        method: 'POST',
        headers: {
          'apikey': SUPABASE_KEY,
          'Authorization': `Bearer ${SUPABASE_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(datosEnviar)
      });
    }
    
    if (!response.ok) throw new Error('Error al guardar');
    
    await cargarProductosDesdeSupabase();
    mostrarToast(producto.id ? "✅ Producto actualizado" : "✅ Producto agregado");
    return true;
  } catch (error) {
    console.error("❌ Error guardando:", error);
    mostrarToast("Error al guardar en la base de datos");
    return false;
  }
}

// ================= ELIMINAR PRODUCTO EN SUPABASE =================
async function eliminarProductoEnSupabase(id) {
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/productos?id=eq.${id}`, {
      method: 'DELETE',
      headers: {
        'apikey': SUPABASE_KEY,
        'Authorization': `Bearer ${SUPABASE_KEY}`
      }
    });
    
    if (!response.ok) throw new Error('Error al eliminar');
    
    await cargarProductosDesdeSupabase();
    mostrarToast("🗑️ Producto eliminado");
    return true;
  } catch (error) {
    console.error("❌ Error eliminando:", error);
    mostrarToast("Error al eliminar de la base de datos");
    return false;
  }
}

// ================= GESTIÓN DE CATÁLOGO LOCAL (localStorage) =================

// Cargar catálogo desde localStorage
function cargarCatalogoLocal() {
  const catalogoGuardado = localStorage.getItem("yanbal_catalogo");
  const iframeCatalogo = document.getElementById("catalogoIframe");
  const vistaPrevia = document.getElementById("vistaPreviaCatalogo");
  const enlaceVer = document.getElementById("catalogoVerLink");
  const enlaceDescargar = document.getElementById("catalogoDescargarLink");
  
  if (catalogoGuardado) {
    const catalogo = JSON.parse(catalogoGuardado);
    if (iframeCatalogo) iframeCatalogo.src = catalogo.archivo;
    if (vistaPrevia) vistaPrevia.src = catalogo.archivo;
    if (enlaceVer) enlaceVer.href = catalogo.archivo;
    if (enlaceDescargar) enlaceDescargar.href = catalogo.archivo;
    console.log("✅ Catálogo local cargado:", catalogo.nombre);
  } else {
    if (iframeCatalogo) iframeCatalogo.src = "";
    if (vistaPrevia) vistaPrevia.src = "";
    if (enlaceVer) enlaceVer.href = "#";
    if (enlaceDescargar) enlaceDescargar.href = "#";
    console.log("⚠️ No hay catálogo local guardado");
  }
}

// Cargar información del catálogo para el panel admin
function cargarInfoCatalogoLocal() {
  const catalogoGuardado = localStorage.getItem("yanbal_catalogo");
  const catalogoNombreSpan = document.getElementById("catalogoNombre");
  const catalogoFechaSpan = document.getElementById("catalogoFecha");
  const vistaPrevia = document.getElementById("vistaPreviaCatalogo");
  
  if (catalogoGuardado) {
    const catalogo = JSON.parse(catalogoGuardado);
    if (catalogoNombreSpan) catalogoNombreSpan.textContent = catalogo.nombre;
    if (catalogoFechaSpan) catalogoFechaSpan.textContent = `Guardado: ${new Date(catalogo.fecha).toLocaleString()}`;
    if (vistaPrevia && catalogo.archivo) vistaPrevia.src = catalogo.archivo;
  } else {
    if (catalogoNombreSpan) catalogoNombreSpan.textContent = "Ningún catálogo guardado";
    if (catalogoFechaSpan) catalogoFechaSpan.textContent = "";
    if (vistaPrevia) vistaPrevia.src = "";
  }
}

// Subir nuevo catálogo (guardar en localStorage)
function subirNuevoCatalogoLocal() {
  const fileInput = document.getElementById("nuevoCatalogoFile");
  const file = fileInput.files[0];
  
  if (!file) {
    mostrarToast("❌ Selecciona un archivo PDF");
    return;
  }
  
  if (file.type !== "application/pdf") {
    mostrarToast("❌ El archivo debe ser PDF");
    return;
  }
  
  if (file.size > 50 * 1024 * 1024) {
    mostrarToast("❌ El PDF no debe superar los 50MB");
    return;
  }
  
  mostrarToast("📤 Guardando catálogo...");
  
  const reader = new FileReader();
  reader.onload = function(e) {
    const pdfData = e.target.result;
    const catalogo = {
      nombre: file.name,
      fecha: new Date().toISOString(),
      archivo: pdfData
    };
    
    localStorage.setItem("yanbal_catalogo", JSON.stringify(catalogo));
    mostrarToast("✅ Catálogo guardado correctamente");
    
    // Actualizar todas las vistas
    cargarCatalogoLocal();
    cargarInfoCatalogoLocal();
    
    // Limpiar input
    fileInput.value = "";
  };
  
  reader.onerror = function() {
    mostrarToast("❌ Error al leer el archivo");
  };
  
  reader.readAsDataURL(file);
}

// Eliminar catálogo local
function eliminarCatalogoLocal() {
  if (confirm("¿Eliminar el catálogo actual?")) {
    localStorage.removeItem("yanbal_catalogo");
    mostrarToast("🗑️ Catálogo eliminado");
    cargarCatalogoLocal();
    cargarInfoCatalogoLocal();
  }
}

// Ver catálogo actual (abre en nueva pestaña)
function verCatalogoActualLocal() {
  const catalogoGuardado = localStorage.getItem("yanbal_catalogo");
  if (catalogoGuardado) {
    const catalogo = JSON.parse(catalogoGuardado);
    if (catalogo.archivo) {
      const ventana = window.open();
      ventana.document.write(`
        <html>
          <head><title>Catálogo Yanbal</title></head>
          <body style="margin:0; padding:0;">
            <embed src="${catalogo.archivo}" width="100%" height="100%" style="position:absolute;">
          </body>
        </html>
      `);
    }
  } else {
    mostrarToast("❌ No hay catálogo disponible");
  }
}

// ================= MOSTRAR PRODUCTOS =================
function mostrarProductos(lista) {
  const contenedor = document.getElementById("productos");
  if (!contenedor) return;
  contenedor.innerHTML = "";
  
  const sinResultados = document.getElementById("sinResultados");
  if (sinResultados) sinResultados.style.display = lista.length === 0 ? "block" : "none";
  
  if (lista.length === 0) return;

  lista.forEach(p => {
    const card = document.createElement("div");
    card.classList.add("card");
    
    let precioHTML = `<p class="precio">$${p.precio.toFixed(2)}</p>`;
    if (p.precio_normal && p.descuento) {
      precioHTML = `<div class="precio-oferta">
        <span class="precio-normal-tachado">$${p.precio_normal.toFixed(2)}</span>
        <span class="precio-actual">$${p.precio.toFixed(2)}</span>
        <span class="descuento-badge">${p.descuento}</span>
      </div>`;
    }
    
    let imagenSrc = p.imagen || "";
    const imgHTML = imagenSrc && imagenSrc.startsWith('data:image') 
      ? `<img src="${imagenSrc}" alt="${p.nombre}" style="width:100%; height:220px; object-fit:cover;" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';">`
      : '';
    const placeholderHTML = `<div class="card-img-placeholder" style="${imagenSrc ? 'display:none' : ''}">${p.emoji || "🌸"}</div>`;
    
    card.innerHTML = `
      ${imgHTML}
      ${placeholderHTML}
      <div class="card-body">
        <p class="card-categoria">${categoriaNombres[p.categoria] || p.categoria}</p>
        <h3>${p.nombre}</h3>
        ${p.descripcion ? `<p class="card-descripcion">${p.descripcion}</p>` : ''}
        ${precioHTML}
        ${p.codigo ? `<p class="card-codigo">${p.codigo}</p>` : ''}
        <div class="card-actions">
          <button class="btn-agregar" onclick="agregarAlCarrito('${p.nombre.replace(/'/g, "\\'")}', ${p.precio}, '${p.emoji || "🌸"}')">Agregar</button>
          <button class="btn-wa" onclick="comprar('${p.nombre.replace(/'/g, "\\'")}')">💬</button>
        </div>
      </div>
    `;
    contenedor.appendChild(card);
  });
}

function mostrarTodosLosProductos() {
  const slider = document.getElementById("inicio");
  const categorias = document.getElementById("categoriasRapidas");
  const catalogo = document.getElementById("catalogoSection");
  const seccionTitulo = document.getElementById("seccionTitulo");
  const buscador = document.getElementById("buscador");
  
  if (slider) slider.style.display = "block";
  if (categorias) categorias.style.display = "flex";
  if (catalogo) catalogo.style.display = "none";
  if (seccionTitulo) seccionTitulo.style.display = "none";
  if (buscador) buscador.value = "";
  mostrarProductos(productos);
}

function mostrarCategoria(cat) {
  const slider = document.getElementById("inicio");
  const categorias = document.getElementById("categoriasRapidas");
  const catalogo = document.getElementById("catalogoSection");
  const seccionTitulo = document.getElementById("seccionTitulo");
  const tituloCategoria = document.getElementById("tituloCategoria");
  
  if (slider) slider.style.display = "none";
  if (categorias) categorias.style.display = "none";
  if (catalogo) catalogo.style.display = "none";
  if (seccionTitulo) seccionTitulo.style.display = "block";
  if (tituloCategoria) tituloCategoria.textContent = categoriaNombres[cat] || cat;
  
  mostrarProductos(productos.filter(p => p.categoria === cat));
}

function mostrarInicio() {
  mostrarTodosLosProductos();
}

function mostrarCatalogo() {
  const slider = document.getElementById("inicio");
  const categorias = document.getElementById("categoriasRapidas");
  const seccionTitulo = document.getElementById("seccionTitulo");
  const contenedor = document.getElementById("productos");
  const catalogoSection = document.getElementById("catalogoSection");
  
  if (slider) slider.style.display = "none";
  if (categorias) categorias.style.display = "none";
  if (seccionTitulo) seccionTitulo.style.display = "none";
  if (contenedor) contenedor.innerHTML = "";
  if (catalogoSection) catalogoSection.style.display = "block";
}

// ================= BUSCADOR =================
const buscador = document.getElementById("buscador");
if (buscador) {
  buscador.addEventListener("input", e => {
    const texto = e.target.value.trim().toLowerCase();
    if (!texto) {
      mostrarTodosLosProductos();
      return;
    }
    const slider = document.getElementById("inicio");
    const categorias = document.getElementById("categoriasRapidas");
    const catalogo = document.getElementById("catalogoSection");
    const seccionTitulo = document.getElementById("seccionTitulo");
    const tituloCategoria = document.getElementById("tituloCategoria");
    
    if (slider) slider.style.display = "none";
    if (categorias) categorias.style.display = "none";
    if (catalogo) catalogo.style.display = "none";
    if (seccionTitulo) seccionTitulo.style.display = "block";
    if (tituloCategoria) tituloCategoria.textContent = `Resultados: "${texto}"`;
    
    mostrarProductos(productos.filter(p => p.nombre.toLowerCase().includes(texto)));
  });
}

// ================= WHATSAPP =================
function comprar(nombre) {
  window.open(`https://wa.me/593959792293?text=${encodeURIComponent(`Hola, quiero comprar: ${nombre}`)}`);
}

// ================= SLIDER =================
let slideIndex = 0;
const slides = document.querySelectorAll(".slide");
const dotsContainer = document.getElementById("slideDots");

if (slides.length > 0 && dotsContainer) {
  slides.forEach((_, i) => {
    const dot = document.createElement("div");
    dot.classList.add("dot");
    if (i === 0) dot.classList.add("active");
    dot.onclick = () => irASlide(i);
    dotsContainer.appendChild(dot);
  });
}

function irASlide(n) {
  if (slides.length === 0) return;
  slides[slideIndex].classList.remove("active");
  slideIndex = (n + slides.length) % slides.length;
  slides[slideIndex].classList.add("active");
  document.querySelectorAll(".dot").forEach((d, i) => {
    d.classList.toggle("active", i === slideIndex);
  });
}

function cambiarSlide(dir) {
  irASlide(slideIndex + dir);
}

if (slides.length > 0) {
  setInterval(() => cambiarSlide(1), 5000);
}

// ================= TOAST =================
function mostrarToast(msg) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  document.getElementById("toastMsg").textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2500);
}

// ================= BOTÓN ARRIBA =================
const topBtn = document.getElementById("topBtn");
if (topBtn) {
  window.onscroll = () => {
    topBtn.style.display = document.documentElement.scrollTop > 200 ? "flex" : "none";
  };
  topBtn.onclick = () => window.scrollTo({ top: 0, behavior: "smooth" });
}

// ================= CARRITO =================
function toggleCarrito() {
  const carritoPanel = document.getElementById("carritoPanel");
  const overlay = document.getElementById("overlay");
  if (carritoPanel) carritoPanel.classList.toggle("active");
  if (overlay) overlay.classList.toggle("active");
}

function agregarAlCarrito(nombre, precio, emoji) {
  const existente = carrito.find(i => i.nombre === nombre);
  if (existente) {
    existente.cantidad++;
  } else {
    carrito.push({ nombre, precio, emoji, cantidad: 1 });
  }
  renderCarrito();
  mostrarToast(`✓ ${nombre} agregado`);
  actualizarBadge();
}

function actualizarBadge() {
  const badge = document.getElementById("carritoBadge");
  if (badge) badge.textContent = carrito.reduce((s, i) => s + i.cantidad, 0);
}

function cambiarCantidad(nombre, delta) {
  const item = carrito.find(i => i.nombre === nombre);
  if (item) {
    item.cantidad += delta;
    if (item.cantidad <= 0) {
      carrito = carrito.filter(i => i.nombre !== nombre);
    }
    renderCarrito();
    actualizarBadge();
  }
}

function renderCarrito() {
  const lista = document.getElementById("listaCarrito");
  const totalEl = document.getElementById("total");
  
  if (!lista) return;
  
  if (!carrito.length) {
    lista.innerHTML = '<div class="carrito-vacio"><p>🛒</p><p>Carrito vacío</p></div>';
    if (totalEl) totalEl.textContent = "$0.00";
    return;
  }
  
  let total = 0;
  lista.innerHTML = "";
  
  carrito.forEach(item => {
    total += item.precio * item.cantidad;
    const div = document.createElement("div");
    div.classList.add("item-carrito");
    div.innerHTML = `
      <div class="item-emoji">${item.emoji}</div>
      <div class="item-info">
        <p class="item-nombre">${item.nombre}</p>
        <p class="item-precio">$${(item.precio * item.cantidad).toFixed(2)}</p>
      </div>
      <div class="item-qty">
        <button class="btn-qty" onclick="cambiarCantidad('${item.nombre.replace(/'/g, "\\'")}', -1)">−</button>
        <span class="qty-num">${item.cantidad}</span>
        <button class="btn-qty" onclick="cambiarCantidad('${item.nombre.replace(/'/g, "\\'")}', 1)">+</button>
      </div>
    `;
    lista.appendChild(div);
  });
  
  if (totalEl) totalEl.textContent = "$" + total.toFixed(2);
}

function enviarPedido() {
  if (!carrito.length) {
    mostrarToast("Carrito vacío");
    return;
  }
  
  let mensaje = "Hola, mi pedido:\n\n";
  let total = 0;
  
  carrito.forEach(i => {
    const sub = i.precio * i.cantidad;
    total += sub;
    mensaje += `• ${i.nombre} x${i.cantidad} = $${sub.toFixed(2)}\n`;
  });
  
  mensaje += `\nTotal: $${total.toFixed(2)}`;
  if (usuarioActual) mensaje += `\n\nUsuario: ${usuarioActual.email}`;
  
  window.open(`https://wa.me/593959792293?text=${encodeURIComponent(mensaje)}`);
}

// ================= AUTENTICACIÓN =================
function toggleMenuUsuario() {
  const overlay = document.getElementById("userOverlay");
  if (overlay) overlay.style.display = "flex";
}

function mostrarLogin() {
  const loginForm = document.getElementById("loginForm");
  const registroForm = document.getElementById("registroForm");
  const recuperarForm = document.getElementById("recuperarForm");
  const userInfo = document.getElementById("userInfo");
  const modalTitle = document.getElementById("modalTitle");
  
  if (loginForm) loginForm.style.display = "block";
  if (registroForm) registroForm.style.display = "none";
  if (recuperarForm) recuperarForm.style.display = "none";
  if (userInfo) userInfo.style.display = "none";
  if (modalTitle) modalTitle.textContent = "🔐 Mi Cuenta";
}

function mostrarRegistro() {
  const loginForm = document.getElementById("loginForm");
  const registroForm = document.getElementById("registroForm");
  const recuperarForm = document.getElementById("recuperarForm");
  const userInfo = document.getElementById("userInfo");
  const modalTitle = document.getElementById("modalTitle");
  
  if (loginForm) loginForm.style.display = "none";
  if (registroForm) registroForm.style.display = "block";
  if (recuperarForm) recuperarForm.style.display = "none";
  if (userInfo) userInfo.style.display = "none";
  if (modalTitle) modalTitle.textContent = "📝 Registrarse";
}

function mostrarRecuperar() {
  const loginForm = document.getElementById("loginForm");
  const registroForm = document.getElementById("registroForm");
  const recuperarForm = document.getElementById("recuperarForm");
  const userInfo = document.getElementById("userInfo");
  const modalTitle = document.getElementById("modalTitle");
  
  if (loginForm) loginForm.style.display = "none";
  if (registroForm) registroForm.style.display = "none";
  if (recuperarForm) recuperarForm.style.display = "block";
  if (userInfo) userInfo.style.display = "none";
  if (modalTitle) modalTitle.textContent = "🔑 Recuperar contraseña";
}

function mostrarError(msg) {
  const errorEl = document.getElementById("userError");
  if (errorEl) {
    errorEl.textContent = msg;
    setTimeout(() => { errorEl.textContent = ""; }, 3000);
  }
}

function iniciarSesion() {
  const email = document.getElementById("loginEmail")?.value.trim();
  const password = document.getElementById("loginPass")?.value.trim();
  
  if (!email || !password) {
    mostrarError("Completa todos los campos");
    return;
  }
  
  if (email === ADMIN_CREDENTIALS.email && password === ADMIN_CREDENTIALS.password) {
    usuarioActual = { nombre: "Administrador", email: email, rol: "admin" };
    localStorage.setItem("yanbal_usuario_actual", JSON.stringify(usuarioActual));
    const userOverlay = document.getElementById("userOverlay");
    const userStatus = document.getElementById("userStatus");
    const btnAdmin = document.getElementById("btnAdminPanel");
    
    if (userOverlay) userOverlay.style.display = "none";
    if (userStatus) userStatus.innerHTML = `<span>👑 Admin</span>`;
    if (btnAdmin) btnAdmin.style.display = "block";
    mostrarToast("✅ Bienvenido Administrador");
    limpiarFormLogin();
    return;
  }
  
  const usuarios = JSON.parse(localStorage.getItem("yanbal_usuarios") || "[]");
  const usuario = usuarios.find(u => u.email === email && u.password === password);
  
  if (usuario) {
    usuarioActual = usuario;
    localStorage.setItem("yanbal_usuario_actual", JSON.stringify(usuarioActual));
    const userOverlay = document.getElementById("userOverlay");
    const userStatus = document.getElementById("userStatus");
    
    if (userOverlay) userOverlay.style.display = "none";
    if (userStatus) userStatus.innerHTML = `<span>👤 ${usuario.nombre.split(' ')[0]}</span>`;
    mostrarToast(`✅ Bienvenido ${usuario.nombre}`);
    limpiarFormLogin();
  } else {
    mostrarError("Email o contraseña incorrectos");
  }
}

function registrarUsuario() {
  const nombre = document.getElementById("regNombre")?.value.trim();
  const email = document.getElementById("regEmail")?.value.trim();
  const telefono = document.getElementById("regTelefono")?.value.trim();
  const password = document.getElementById("regPass")?.value;
  const confirm = document.getElementById("regPassConfirm")?.value;
  
  if (!nombre || !email || !password) {
    mostrarError("Completa todos los campos obligatorios");
    return;
  }
  if (password.length < 6) {
    mostrarError("La contraseña debe tener al menos 6 caracteres");
    return;
  }
  if (password !== confirm) {
    mostrarError("Las contraseñas no coinciden");
    return;
  }
  if (!email.includes('@') || !email.includes('.')) {
    mostrarError("Ingresa un email válido");
    return;
  }
  
  const usuarios = JSON.parse(localStorage.getItem("yanbal_usuarios") || "[]");
  if (usuarios.find(u => u.email === email)) {
    mostrarError("Este email ya está registrado");
    return;
  }
  
  usuarios.push({
    id: Date.now(),
    nombre: nombre,
    email: email,
    telefono: telefono,
    password: password,
    fecha: new Date().toISOString(),
    pedidos: []
  });
  
  localStorage.setItem("yanbal_usuarios", JSON.stringify(usuarios));
  mostrarToast("✅ Registro exitoso. Ahora inicia sesión");
  mostrarLogin();
  limpiarFormRegistro();
}

function recuperarPassword() {
  const email = document.getElementById("recEmail")?.value.trim();
  if (!email) {
    mostrarError("Ingresa tu email");
    return;
  }
  
  const usuarios = JSON.parse(localStorage.getItem("yanbal_usuarios") || "[]");
  const usuario = usuarios.find(u => u.email === email);
  
  if (usuario) {
    mostrarToast(`📧 Tu contraseña es: ${usuario.password}`);
  } else {
    mostrarError("No encontramos una cuenta con ese email");
  }
}

function cerrarSesion() {
  usuarioActual = null;
  localStorage.removeItem("yanbal_usuario_actual");
  const userStatus = document.getElementById("userStatus");
  const btnAdmin = document.getElementById("btnAdminPanel");
  const userOverlay = document.getElementById("userOverlay");
  
  if (userStatus) userStatus.innerHTML = "Mi cuenta";
  if (btnAdmin) btnAdmin.style.display = "none";
  if (userOverlay) userOverlay.style.display = "none";
  mostrarToast("👋 Sesión cerrada");
}

function verMisPedidos() {
  mostrarToast("Próximamente: historial de pedidos");
}

function limpiarFormLogin() {
  const loginEmail = document.getElementById("loginEmail");
  const loginPass = document.getElementById("loginPass");
  const userError = document.getElementById("userError");
  
  if (loginEmail) loginEmail.value = "";
  if (loginPass) loginPass.value = "";
  if (userError) userError.textContent = "";
}

function limpiarFormRegistro() {
  const regNombre = document.getElementById("regNombre");
  const regEmail = document.getElementById("regEmail");
  const regTelefono = document.getElementById("regTelefono");
  const regPass = document.getElementById("regPass");
  const regPassConfirm = document.getElementById("regPassConfirm");
  
  if (regNombre) regNombre.value = "";
  if (regEmail) regEmail.value = "";
  if (regTelefono) regTelefono.value = "";
  if (regPass) regPass.value = "";
  if (regPassConfirm) regPassConfirm.value = "";
}

function verificarSesion() {
  const guardado = localStorage.getItem("yanbal_usuario_actual");
  if (guardado) {
    usuarioActual = JSON.parse(guardado);
    const userStatus = document.getElementById("userStatus");
    const btnAdmin = document.getElementById("btnAdminPanel");
    
    if (usuarioActual.rol === "admin") {
      if (userStatus) userStatus.innerHTML = `<span>👑 Admin</span>`;
      if (btnAdmin) btnAdmin.style.display = "block";
    } else {
      if (userStatus) userStatus.innerHTML = `<span>👤 ${usuarioActual.nombre?.split(' ')[0] || 'Usuario'}</span>`;
    }
  }
}

// ================= ADMINISTRACIÓN =================
function mostrarAdminPanel() {
  if (!usuarioActual || usuarioActual.rol !== "admin") {
    mostrarToast("🔐 Acceso solo para administradores");
    toggleMenuUsuario();
    return;
  }
  const adminOverlay = document.getElementById("adminOverlay");
  if (adminOverlay) adminOverlay.style.display = "flex";
  cargarTablaProductos();
  cargarTablaUsuarios();
  cargarGaleriaImagenes();
  cargarInfoCatalogoLocal();
}

function cerrarAdminPanel() {
  const adminOverlay = document.getElementById("adminOverlay");
  if (adminOverlay) adminOverlay.style.display = "none";
}

function cerrarAdminYlogout() {
  cerrarAdminPanel();
  cerrarSesion();
}

function mostrarTabAdmin(tab) {
  const tabProductos = document.getElementById("tabProductos");
  const tabNuevo = document.getElementById("tabNuevo");
  const tabImagenes = document.getElementById("tabImagenes");
  const tabUsuarios = document.getElementById("tabUsuarios");
  const tabCatalogo = document.getElementById("tabCatalogo");
  const tabs = document.querySelectorAll(".tab-btn");
  
  if (tabProductos) tabProductos.style.display = tab === "productos" ? "block" : "none";
  if (tabNuevo) tabNuevo.style.display = tab === "nuevo" ? "block" : "none";
  if (tabImagenes) tabImagenes.style.display = tab === "imagenes" ? "block" : "none";
  if (tabUsuarios) tabUsuarios.style.display = tab === "usuarios" ? "block" : "none";
  if (tabCatalogo) tabCatalogo.style.display = tab === "catalogo" ? "block" : "none";
  
  tabs.forEach(btn => btn.classList.remove("active"));
  if (tab === "productos") tabs[0]?.classList.add("active");
  else if (tab === "nuevo") tabs[1]?.classList.add("active");
  else if (tab === "imagenes") tabs[2]?.classList.add("active");
  else if (tab === "usuarios") tabs[3]?.classList.add("active");
  else if (tab === "catalogo") tabs[4]?.classList.add("active");
  
  if (tab === "productos") cargarTablaProductos();
  if (tab === "usuarios") cargarTablaUsuarios();
  if (tab === "imagenes") cargarGaleriaImagenes();
  if (tab === "catalogo") cargarInfoCatalogoLocal();
}

function cargarTablaProductos() {
  const searchInput = document.getElementById("adminSearch");
  const search = searchInput?.value.toLowerCase() || "";
  const filtrados = productos.filter(p => p.nombre.toLowerCase().includes(search));
  const tabla = document.getElementById("tablaProductos");
  
  if (!tabla) return;
  
  tabla.innerHTML = `
    <table class="tabla-productos-inner">
      <thead>
        <tr><th>Nombre</th><th>Precio</th><th>Categoría</th><th>Imagen</th><th>Acciones</th></tr>
      </thead>
      <tbody>
        ${filtrados.map(p => `
          <tr>
            <td>${p.nombre}</td>
            <td>$${p.precio}</td>
            <td>${categoriaNombres[p.categoria] || p.categoria}</td>
            <td>${p.imagen ? '✅' : '❌'}</td>
            <td>
              <button class="btn-editar" onclick='editarProducto(${JSON.stringify(p).replace(/'/g, "\\'")})'>✏️</button>
              <button class="btn-eliminar" onclick="eliminarProducto(${p.id})">🗑️</button>
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

function cargarTablaUsuarios() {
  const usuarios = JSON.parse(localStorage.getItem("yanbal_usuarios") || "[]");
  const tabla = document.querySelector("#tablaUsuarios tbody");
  if (tabla) {
    tabla.innerHTML = usuarios.map(u => `
      <tr>
        <td>${u.nombre}</td>
        <td>${u.email}</td>
        <td>${u.telefono || '-'}</td>
        <td>${new Date(u.fecha).toLocaleDateString()}</td>
        <td><button class="btn-eliminar" onclick="eliminarUsuario('${u.email}')">🗑️</button></td>
      </tr>
    `).join('');
  }
}

function eliminarUsuario(email) {
  if (confirm(`¿Eliminar usuario ${email}?`)) {
    let usuarios = JSON.parse(localStorage.getItem("yanbal_usuarios") || "[]");
    usuarios = usuarios.filter(u => u.email !== email);
    localStorage.setItem("yanbal_usuarios", JSON.stringify(usuarios));
    cargarTablaUsuarios();
    mostrarToast(`Usuario eliminado`);
  }
}

function previewImagen(event) {
  const file = event.target.files[0];
  if (file) {
    if (!file.type.startsWith('image/')) {
      mostrarToast("❌ El archivo debe ser una imagen");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      mostrarToast("❌ La imagen no debe superar los 2MB");
      return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
      const imgData = e.target.result;
      const previewImg = document.getElementById("previewImg");
      const previewPlaceholder = document.querySelector(".preview-placeholder");
      const prodImagenTemp = document.getElementById("prodImagenTemp");
      
      if (previewImg) {
        previewImg.src = imgData;
        previewImg.style.display = "block";
      }
      if (previewPlaceholder) previewPlaceholder.style.display = "none";
      if (prodImagenTemp) prodImagenTemp.value = imgData;
      
      const prodImagen = document.getElementById("prodImagen");
      if (prodImagen) prodImagen.value = imgData;
      
      mostrarToast("✅ Imagen cargada, lista para guardar");
    };
    reader.readAsDataURL(file);
  }
}

function subirImagenProducto() {
  const imagenData = document.getElementById("prodImagenTemp")?.value;
  if (!imagenData || !imagenData.startsWith('data:image')) {
    mostrarToast("Primero selecciona una imagen usando 'Seleccionar archivo'");
    return;
  }
  
  const prodImagen = document.getElementById("prodImagen");
  if (prodImagen) {
    prodImagen.value = imagenData;
    mostrarToast("✅ Imagen lista para guardar con el producto");
  }
}

function subirImagenGeneral() {
  const file = document.getElementById("uploadGeneral")?.files[0];
  if (!file) {
    mostrarToast("Selecciona una imagen");
    return;
  }
  
  const reader = new FileReader();
  reader.onload = function(e) {
    const imagenData = e.target.result;
    const imagenId = "img_" + Date.now();
    
    localStorage.setItem(imagenId, imagenData);
    
    let imagenes = JSON.parse(localStorage.getItem("yanbal_imagenes") || "[]");
    imagenes.push({ id: imagenId, nombre: file.name, url: imagenId });
    localStorage.setItem("yanbal_imagenes", JSON.stringify(imagenes));
    
    mostrarToast("✅ Imagen subida a galería");
    cargarGaleriaImagenes();
    const uploadGeneral = document.getElementById("uploadGeneral");
    if (uploadGeneral) uploadGeneral.value = "";
  };
  reader.readAsDataURL(file);
}

function cargarGaleriaImagenes() {
  const imagenes = JSON.parse(localStorage.getItem("yanbal_imagenes") || "[]");
  const galeria = document.getElementById("galeriaImagenes");
  if (!galeria) return;
  
  galeria.innerHTML = imagenes.map(img => {
    let imgSrc = '';
    if (img.url && img.url.startsWith('data:')) {
      imgSrc = img.url;
    } else if (img.id && localStorage.getItem(img.id)) {
      imgSrc = localStorage.getItem(img.id);
    } else {
      imgSrc = 'https://via.placeholder.com/100?text=No+image';
    }
    
    return `
      <div class="galeria-item">
        <img src="${imgSrc}" alt="${img.nombre}" style="width:100px;height:100px;object-fit:cover;">
        <div class="copy-url" onclick="copiarImagenAlProducto('${img.id || img.url}')">📋 Usar en producto</div>
        <div class="copy-url" onclick="eliminarImagen('${img.id}')">🗑️ Eliminar</div>
      </div>
    `;
  }).join('');
}

function copiarImagenAlProducto(idImagen) {
  let imagenUrl = '';
  
  if (localStorage.getItem(idImagen)) {
    imagenUrl = localStorage.getItem(idImagen);
  } else {
    const imagenes = JSON.parse(localStorage.getItem("yanbal_imagenes") || "[]");
    const img = imagenes.find(i => i.id === idImagen);
    if (img && img.url && img.url.startsWith('data:')) {
      imagenUrl = img.url;
    } else if (img && img.id && localStorage.getItem(img.id)) {
      imagenUrl = localStorage.getItem(img.id);
    }
  }
  
  if (imagenUrl) {
    const prodImagen = document.getElementById("prodImagen");
    const previewImg = document.getElementById("previewImg");
    const previewPlaceholder = document.querySelector(".preview-placeholder");
    
    if (prodImagen) prodImagen.value = imagenUrl;
    if (previewImg) previewImg.src = imagenUrl;
    if (previewImg) previewImg.style.display = "block";
    if (previewPlaceholder) previewPlaceholder.style.display = "none";
    mostrarToast("✅ Imagen aplicada al producto");
  } else {
    mostrarToast("❌ No se pudo cargar la imagen");
  }
}

function eliminarImagen(id) {
  localStorage.removeItem(id);
  let imagenes = JSON.parse(localStorage.getItem("yanbal_imagenes") || "[]");
  imagenes = imagenes.filter(img => img.id !== id);
  localStorage.setItem("yanbal_imagenes", JSON.stringify(imagenes));
  cargarGaleriaImagenes();
  mostrarToast("Imagen eliminada");
}

function editarProducto(producto) {
  productoEditandoId = producto.id;
  const formTitle = document.getElementById("formTitle");
  const prodNombre = document.getElementById("prodNombre");
  const prodPrecio = document.getElementById("prodPrecio");
  const prodPrecioNormal = document.getElementById("prodPrecioNormal");
  const prodDescuento = document.getElementById("prodDescuento");
  const prodCategoria = document.getElementById("prodCategoria");
  const prodImagen = document.getElementById("prodImagen");
  const prodEmoji = document.getElementById("prodEmoji");
  const prodDescripcion = document.getElementById("prodDescripcion");
  const prodCodigo = document.getElementById("prodCodigo");
  const prodImagenTemp = document.getElementById("prodImagenTemp");
  const previewImg = document.getElementById("previewImg");
  const previewPlaceholder = document.querySelector(".preview-placeholder");
  
  if (formTitle) formTitle.textContent = "✏️ Editar producto";
  if (prodNombre) prodNombre.value = producto.nombre;
  if (prodPrecio) prodPrecio.value = producto.precio;
  if (prodPrecioNormal) prodPrecioNormal.value = producto.precio_normal || "";
  if (prodDescuento) prodDescuento.value = producto.descuento || "";
  if (prodCategoria) prodCategoria.value = producto.categoria;
  if (prodImagen) prodImagen.value = producto.imagen || "";
  if (prodEmoji) prodEmoji.value = producto.emoji || "";
  if (prodDescripcion) prodDescripcion.value = producto.descripcion || "";
  if (prodCodigo) prodCodigo.value = producto.codigo || "";
  if (prodImagenTemp) prodImagenTemp.value = "";
  
  if (producto.imagen && producto.imagen.startsWith('data:image')) {
    if (previewImg) {
      previewImg.src = producto.imagen;
      previewImg.style.display = "block";
    }
    if (previewPlaceholder) previewPlaceholder.style.display = "none";
  } else {
    if (previewImg) previewImg.style.display = "none";
    if (previewPlaceholder) previewPlaceholder.style.display = "block";
  }
  
  mostrarTabAdmin("nuevo");
}

async function guardarProducto() {
  const nombre = document.getElementById("prodNombre")?.value.trim();
  const precio = parseFloat(document.getElementById("prodPrecio")?.value);
  const precio_normal = parseFloat(document.getElementById("prodPrecioNormal")?.value) || null;
  const descuento = document.getElementById("prodDescuento")?.value || null;
  const categoria = document.getElementById("prodCategoria")?.value;
  let imagen = document.getElementById("prodImagen")?.value || "";
  const imagenTemp = document.getElementById("prodImagenTemp")?.value;
  const emoji = document.getElementById("prodEmoji")?.value || "🌸";
  const descripcion = document.getElementById("prodDescripcion")?.value || "";
  const codigo = document.getElementById("prodCodigo")?.value || "";
  
  if (!nombre) {
    mostrarToast("❌ El nombre es obligatorio");
    return;
  }
  
  if (isNaN(precio) || precio <= 0) {
    mostrarToast("❌ El precio debe ser un número válido");
    return;
  }
  
  if (imagenTemp && imagenTemp.startsWith('data:image')) {
    imagen = imagenTemp;
  }
  
  const producto = {
    nombre: nombre,
    precio: precio,
    precio_normal: precio_normal,
    descuento: descuento,
    categoria: categoria,
    imagen: imagen,
    emoji: emoji,
    descripcion: descripcion,
    codigo: codigo
  };
  
  if (productoEditandoId) {
    producto.id = productoEditandoId;
  }
  
  const exito = await guardarProductoEnSupabase(producto);
  if (exito) {
    cancelarEdicion();
    cargarTablaProductos();
    mostrarTodosLosProductos();
  }
}

async function eliminarProducto(id) {
  const producto = productos.find(p => p.id === id);
  if (confirm(`¿Eliminar ${producto?.nombre}?`)) {
    await eliminarProductoEnSupabase(id);
    cargarTablaProductos();
    mostrarTodosLosProductos();
  }
}

function cancelarEdicion() {
  productoEditandoId = null;
  const formTitle = document.getElementById("formTitle");
  const formProducto = document.getElementById("formProducto");
  const prodImagenTemp = document.getElementById("prodImagenTemp");
  const previewImg = document.getElementById("previewImg");
  const previewPlaceholder = document.querySelector(".preview-placeholder");
  
  if (formTitle) formTitle.textContent = "Agregar nuevo producto";
  if (formProducto) formProducto.reset();
  if (prodImagenTemp) prodImagenTemp.value = "";
  if (previewImg) previewImg.src = "";
  if (previewImg) previewImg.style.display = "none";
  if (previewPlaceholder) previewPlaceholder.style.display = "block";
  
  const prodImagen = document.getElementById("prodImagen");
  if (prodImagen) prodImagen.value = "";
  
  mostrarTabAdmin("productos");
}

// Evento para búsqueda en admin
if (document.getElementById("adminSearch")) {
  document.getElementById("adminSearch").addEventListener("input", () => cargarTablaProductos());
}

function mostrarQuienesSomos() {
  const slider = document.getElementById("inicio");
  const categorias = document.getElementById("categoriasRapidas");
  const seccionTitulo = document.getElementById("seccionTitulo");
  const contenedor = document.getElementById("productos");
  const quienesSomos = document.getElementById("quienesSomos");
  
  if (slider) slider.style.display = "none";
  if (categorias) categorias.style.display = "none";
  if (seccionTitulo) seccionTitulo.style.display = "none";
  if (contenedor) contenedor.innerHTML = "";
  if (quienesSomos) quienesSomos.style.display = "block";
}

// ================= INICIAR LA PÁGINA =================
cargarProductosDesdeSupabase();
cargarCatalogoLocal();
verificarSesion();
