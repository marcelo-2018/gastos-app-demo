const datos = {
  ARS: {
    ingreso: 1400000, gasto: 450000, cuota: 180000, ahorro: 200000,
    categorias: [["Supermercado", 180000], ["Servicios", 110000], ["Transporte", 90000], ["Ocio", 70000]],
    meses: [["Oct", 390000], ["Nov", 420000], ["Dic", 450000]],
    movimientos: [["Sueldo", "Ingreso", 1400000], ["Supermercado", "Gasto", 180000], ["Servicios", "Gasto", 110000], ["Transporte", "Gasto", 90000], ["Ocio", "Gasto", 70000], ["Compra en cuotas", "Cuota", 180000]]
  },
  USD: {
    ingreso: 1000, gasto: 300, cuota: 100, ahorro: 200,
    categorias: [["Suscripciones", 150], ["Compras", 100], ["Otros", 50]],
    meses: [["Oct", 200], ["Nov", 250], ["Dic", 300]],
    movimientos: [["Ingreso", "Ingreso", 1000], ["Suscripciones", "Gasto", 150], ["Compras", "Gasto", 100], ["Otros", "Gasto", 50], ["Compra en cuotas", "Cuota", 100]]
  }
};
const $ = id => document.getElementById(id);
const moneda = () => $("moneda").value;
const dinero = valor => new Intl.NumberFormat("es-AR", { style: "currency", currency: moneda() }).format(valor);
const disponible = d => d.ingreso - d.gasto - d.cuota - d.ahorro;

function mostrarSeccion() {
  const nombre = location.hash.slice(1) || "inicio";
  const seccion = document.getElementById(nombre);
  if (!seccion || !seccion.classList.contains("view")) return;
  document.querySelectorAll(".view").forEach(v => v.hidden = v !== seccion);
  document.querySelectorAll("nav a").forEach(a => {
    const activo = a.getAttribute("href") === "#" + nombre;
    a.classList.toggle("active", activo);
    if (activo) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
}
function renderizar() {
  const d = datos[moneda()];
  $("disponible").textContent = dinero(disponible(d));
  for (const id of ["ingreso", "gasto", "cuota", "ahorro"]) $(id).textContent = dinero(d[id]);
  $("categorias").replaceChildren();
  for (const [nombre, importe] of d.categorias) {
    const fila = document.createElement("div");
    fila.innerHTML = '<div class="line"><span></span><strong></strong></div><progress max="100"></progress>';
    fila.querySelector("span").textContent = nombre;
    fila.querySelector("strong").textContent = dinero(importe);
    fila.querySelector("progress").value = importe / d.gasto * 100;
    fila.querySelector("progress").setAttribute("aria-label", nombre);
    $("categorias").append(fila);
  }
  $("grafico").replaceChildren();
  d.meses.forEach(([mes, importe], indice) => {
    const boton = document.createElement("button");
    boton.type = "button";
    boton.setAttribute("aria-label", mes + " " + dinero(importe));
    boton.setAttribute("aria-pressed", indice === 2 ? "true" : "false");
    const barra = document.createElement("i");
    barra.style.height = Math.max(4, importe / Math.max(...d.meses.map(m => m[1])) * 110) + "px";
    const etiqueta = document.createElement("span");
    etiqueta.textContent = mes;
    boton.append(barra, etiqueta);
    boton.onclick = () => {
      $("grafico").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", "false"));
      boton.setAttribute("aria-pressed", "true");
      $("grafico-detalle").textContent = mes + " · Gastos " + dinero(importe);
    };
    $("grafico").append(boton);
  });
  $("grafico-detalle").textContent = "Dic · Gastos " + dinero(d.gasto);
  $("plan").replaceChildren();
  for (const mes of ["Diciembre", "Enero", "Febrero"]) {
    const fila = document.createElement("div");
    fila.className = "line";
    fila.textContent = mes + " · " + dinero(d.cuota);
    $("plan").append(fila);
  }
  historial();
  simular();
}
function historial() {
  const tipo = $("tipo").value;
  $("historial").replaceChildren();
  for (const [nombre, clase, importe] of datos[moneda()].movimientos.filter(m => tipo === "Todos" || m[1] === tipo)) {
    const fila = document.createElement("div");
    fila.className = "line";
    const descripcion = document.createElement("span");
    descripcion.textContent = nombre;
    const detalle = document.createElement("small");
    detalle.textContent = clase + " · Diciembre 2026";
    descripcion.append(detalle);
    const valor = document.createElement("strong");
    valor.textContent = (clase === "Ingreso" ? "+ " : "") + dinero(importe);
    fila.append(descripcion, valor);
    $("historial").append(fila);
  }
}
function simular() {
  const precio = Number($("precio").value);
  const plazo = Number($("plazo").value);
  if (!Number.isFinite(precio) || precio <= 0 || precio > 999999999) {
    $("resultado").textContent = "Ingresá un precio válido.";
    return;
  }
  const monto = precio / plazo;
  const restante = disponible(datos[moneda()]) - monto;
  const estado = restante < 0 ? "Margen insuficiente" : restante < datos[moneda()].ingreso * .1 ? "Margen ajustado" : "Compatible con el ejemplo";
  $("resultado").replaceChildren();
  const titulo = document.createElement("strong");
  titulo.textContent = estado;
  const detalle = document.createElement("p");
  detalle.textContent = "Pago estimado " + dinero(monto) + " por mes. Disponible luego del pago " + dinero(restante) + ".";
  const aviso = document.createElement("p");
  aviso.className = "muted";
  aviso.textContent = "Cálculo orientativo sobre los datos ficticios del mes.";
  $("resultado").append(titulo, detalle, aviso);
}
window.addEventListener("hashchange", mostrarSeccion);
$("moneda").addEventListener("change", renderizar);
$("tipo").addEventListener("change", historial);
$("simulador").addEventListener("submit", e => { e.preventDefault(); simular(); });
mostrarSeccion();
renderizar();
