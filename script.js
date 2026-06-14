// script.js - versión limpia y optimizada del sistema de viandas

// --- Datos base ---
const PLATOS = [
  'MENÚ DEL DIA','Soufle de verduras','Arroz','ensalada fresca','verduras salteadas','Arroz chino con carne','Arroz chino con pollo','Bife de carne','Bife de carne encebollado',
  'Bife de pollo','Bife de pollo encebollado','Carne a la valenciana','Ensalada César',
  'Estofado de carne','Estofado de pollo','Fajitas de carne y verduras','Fajitas de pollo y verduras',
  'Lasaña de verduras','Lasañas de carne y verduras','Lomo al strogonoff','Milanesa a caballo',
  'Milanesa de berenjenas','Milanesa de carne','Milanesa de pollo','Milanesa de zapallitos',
  'Milanesa de zuquini','Omelette','Omelette jamón y queso','Omelette queso y tomate',
  'Pastel de papa','Pastel de papa de verduras','Pollo a la mostaza','Pollo a la valenciana',
  'Pollo al estrogonof','Pollo al horno','Pollo al limón','Wok de carne','Wok de pollo'
];

const GUARNICIONES = [
  'Arroz','Arroz amarillo','Arroz saborizados','Ensalada fresca','Fideos tirabuzon',
  'Papas rustica','Puré de papas','Soufle de verduras','Tallarines',
  'Verduras hervidas','Verduras salteado', 'Omelette jamon y queso', 'Omelette tomate y queso'
];

// --- Variables globales ---
let pedidos = [];
let seleccion = { plato: null, guarnicion: null };

// --- Utilidades ---
const qs = id => document.getElementById(id);

// --- Renderizado de tarjetas ---
function crearTarjetas() {
  const contPlatos = qs('platos');
  const contGuarn = qs('guarniciones');

  const crearBoton = (nombre, tipo) => {
    const btn = document.createElement('button');
    btn.className = 'card-btn';
    btn.textContent = nombre;
    btn.onclick = () => seleccionar(tipo, nombre, btn);
    return btn;
  };

  // Mostrar "MENÚ DEL DÍA" primero y luego el resto ordenado
  const platosOrdenados = ['MENÚ DEL DIA', ...PLATOS.filter(p => p !== 'MENÚ DEL DIA').sort((a,b)=>a.localeCompare(b,'es'))];
  platosOrdenados.forEach(n => contPlatos.appendChild(crearBoton(n,'plato')));

  GUARNICIONES.sort((a,b)=>a.localeCompare(b,'es'))
               .forEach(n => contGuarn.appendChild(crearBoton(n,'guarnicion')));
}

// --- Selección de platos o guarniciones ---
function seleccionar(tipo, nombre, btn) {
  const grupo = tipo === 'plato' ? 'platos' : 'guarniciones';
  const seleccionado = btn.classList.contains('selected');

  // Deselecciona todos los del grupo
  document.querySelectorAll(`#${grupo} .card-btn`).forEach(b => b.classList.remove('selected'));

  // Si ya estaba seleccionado, lo desmarca; si no, lo marca
  if (!seleccionado) {
    btn.classList.add('selected');
    seleccion[tipo] = nombre;
  } else {
    seleccion[tipo] = null;
  }
}

// --- Agregar pedido ---
function agregarPedido() {
  const persona = qs('persona').value.trim();
  const cantidad = parseInt(qs('cantidad').value) || 1;
  const pancitos = parseInt(qs('pancitos').value) || 0;
  const comentario = qs('comentario').value.trim();

  if (!persona) return alert('Ingresá el nombre o lugar');
  if (!seleccion.plato) return alert('Seleccioná un plato');

  pedidos.push({
    persona,
    menu: seleccion.plato,
    guarnicion: seleccion.guarnicion || '',
    cantidad,
    pancitos,
    comentario
  });

  limpiarFormulario();
  renderLista();
}

// --- Limpiar formulario y selección ---
function limpiarFormulario() {
  seleccion = { plato: null, guarnicion: null };
  document.querySelectorAll('.card-btn.selected').forEach(b => b.classList.remove('selected'));
  qs('persona').value = '';
  qs('cantidad').value = 1;
  qs('pancitos').value = 0;
  qs('comentario').value = '';
}

// --- Mostrar lista de pedidos ---
function renderLista() {
  const cont = qs('pedidos');
  cont.innerHTML = '';

  pedidos.forEach((p, i) => {
    const guarn = p.guarnicion ? ` c/ ${p.guarnicion}` : '';
    const pan = p.pancitos > 0 ? ` (${p.pancitos} pancitos)` : '';
    const comentario = p.comentario ? ` - ${p.comentario}` : '';

    const div = document.createElement('div');
    div.className = 'pedido';
    div.innerHTML = `
      <strong>${p.persona}</strong>: ${p.cantidad} ${p.menu}${guarn}${pan}${comentario}
      <button onclick="eliminar(${i})">Eliminar</button>
    `;
    cont.appendChild(div);
  });

  actualizarTotales();
}

// --- Eliminar pedido ---
function eliminar(i) {
  pedidos.splice(i, 1);
  renderLista();
}

// --- Mostrar totales ---
function actualizarTotales() {
  const resumen = {};
  let totalPancitos = 0;

  pedidos.forEach(p => {
    const clave = p.guarnicion ? `${p.menu} c/ ${p.guarnicion}` : p.menu;
    resumen[clave] = (resumen[clave] || 0) + p.cantidad;
    totalPancitos += p.pancitos;
  });

  let html = '<strong>📦 Totales:</strong><br>';
  for (const k in resumen) html += `${resumen[k]} ${k}<br>`;
  if (totalPancitos > 0) html += `<br>🥖 Total pancitos: ${totalPancitos}`;
  qs('totales').innerHTML = html;
}

// --- Enviar por WhatsApp y guardar historial ---
async function enviarWhatsApp() {
  if (!pedidos.length) return alert('No hay pedidos para enviar.');

  let mensaje = '🍴 *Pedidos de Viandas:*\n\n';
  pedidos.forEach(p => {
    const guarn = p.guarnicion ? ` c/ ${p.guarnicion}` : '';
    const comentario = p.comentario ? ` - ${p.comentario}` : '';
    mensaje += `👤 *${p.persona}*: ${p.cantidad} ${p.menu}${guarn}${comentario}\n`;
  });

  const resumen = {};
  let totalPancitos = 0;
  pedidos.forEach(p => {
    const clave = p.guarnicion ? `${p.menu} c/ ${p.guarnicion}` : p.menu;
    resumen[clave] = (resumen[clave] || 0) + p.cantidad;
    totalPancitos += p.pancitos;
  });

  mensaje += '\n📦 *Totales:*\n';
  for (const k in resumen) mensaje += `${resumen[k]} ${k}\n`;
  if (totalPancitos > 0) mensaje += `\n🥖 *Total pancitos:* ${totalPancitos}`;

  const payload = { timestamp: new Date().toISOString(), pedidos, resumen, totalPancitos };

  try {
    await fetch('save_historial.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'save', payload })
    });
  } catch (e) {
    console.warn('No se pudo guardar historial en servidor:', e);
  }

  const url = `https://api.whatsapp.com/send?phone=&text=${encodeURIComponent(mensaje)}`;
  window.open(url, '_blank');
}

// --- Inicializar ---
window.addEventListener('DOMContentLoaded', () => {
  crearTarjetas();
  qs('btnAgregar').addEventListener('click', agregarPedido);
  qs('btnEnviar').addEventListener('click', enviarWhatsApp);
});
