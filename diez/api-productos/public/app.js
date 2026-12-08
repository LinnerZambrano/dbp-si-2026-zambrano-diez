const lista = document.getElementById('lista');
const formulario = document.getElementById('formulario');
// GET: obtiene y muestra los productos
async function cargarProductos() {
const respuesta = await fetch('/productos');
const productos = await respuesta.json();
lista.innerHTML = '';
productos.forEach(p => {
const li = document.createElement('li');
li.textContent = `${p.id} - ${p.nombre}: $${p.precio}`;
lista.appendChild(li);
});
}
// POST: envía el formulario a la API
formulario.addEventListener('submit', async (e) => {
e.preventDefault();
await fetch('/productos', {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({
nombre: document.getElementById('nombre').value,
precio: document.getElementById('precio').value
})
});
formulario.reset();
cargarProductos();
});
cargarProductos();