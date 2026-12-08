const express = require('express');
const app = express();
const PORT = 3000;
// Permite recibir datos en formato JSON
app.use(express.json());
// Publica los archivos de la carpeta public
app.use(express.static('public'));
// "Base de datos" temporal
let productos = [
{ id: 1, nombre: 'Laptop', precio: 850 },
{ id: 2, nombre: 'Mouse', precio: 15 },
{ id: 3, nombre: 'Teclado', precio: 25 }
];
let siguienteId = 4;
// Aquí se agregarán las rutas (Partes 2 a 4)
// Listar todos los productos
app.get('/productos', (req, res) => {
res.json(productos);
});
// Obtener un producto por su id
app.get('/productos/:id', (req, res) => {
const id = Number(req.params.id);
const producto = productos.find(p => p.id === id);
if (!producto) {
return res.status(404)
.json({ error: 'Producto no encontrado' });
}
res.json(producto);
});
// Crear un producto nuevo
app.post('/productos', (req, res) => {
const { nombre, precio } = req.body;
if (!nombre || precio === undefined) {
return res.status(400).json({
error: 'Nombre y precio son obligatorios'
});
}
const nuevo = {
id: siguienteId++,
nombre,
precio: Number(precio)
};
productos.push(nuevo);
res.status(201).json(nuevo);
});
// Actualizar un producto
app.put('/productos/:id', (req, res) => {
const id = Number(req.params.id);
const producto = productos.find(p => p.id === id);
if (!producto) {
return res.status(404)
.json({ error: 'Producto no encontrado' });
}
const { nombre, precio } = req.body;
if (nombre !== undefined) producto.nombre = nombre;
if (precio !== undefined) producto.precio = Number(precio);
res.json(producto);
});
// Eliminar un producto
app.delete('/productos/:id', (req, res) => {
const id = Number(req.params.id);
const existe = productos.some(p => p.id === id);
if (!existe) {
return res.status(404)
.json({ error: 'Producto no encontrado' });
}
productos = productos.filter(p => p.id !== id);
res.json({ mensaje: 'Producto eliminado' });
});
app.listen(PORT, () => {
console.log(`Servidor en http://localhost:${PORT}`);
});