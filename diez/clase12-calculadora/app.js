const pantalla = document.getElementById('pantalla');
let actual = '0';
let anterior = null;
let operador = null;
let reiniciar = false;
function mostrar() {
pantalla.textContent = actual;
}
function agregarDigito(d) {
if (reiniciar) { actual = '0'; reiniciar = false; }
if (d === '.' && actual.includes('.')) return;
actual = (actual === '0' && d !== '.') ? d : actual + d;
mostrar();
}
function elegirOperador(op) {
if (operador !== null) calcular();
reiniciar = false;
anterior = Number(actual);
operador = op;
actual = '0';
}
function calcular() {
if (operador === null) return;
const b = Number(actual);
if (operador === '/' && b === 0) {
actual = 'Error';
} else {
const r = {
'+': anterior + b, '-': anterior - b,
'*': anterior * b, '/': anterior / b
}[operador];
actual = String(Math.round(r * 1e10) / 1e10);
}
operador = null;
reiniciar = true;
mostrar();
}
function porcentaje() {
const n = Number(actual);
const r = operador ? anterior * n / 100 : n / 100;
actual = String(r);
mostrar();
}
function limpiar() {
actual = '0';
anterior = null;
operador = null;
mostrar();
}
// Eventos de clic en los botones
const teclado = document.querySelector('.teclado');
teclado.addEventListener('click', (e) => {
const b = e.target.closest('button');
if (!b) return;
if (b.dataset.num) agregarDigito(b.dataset.num);
if (b.dataset.op) elegirOperador(b.dataset.op);
if (b.dataset.accion === 'igual') calcular();
if (b.dataset.accion === 'limpiar') limpiar();
if (b.dataset.accion === 'porcentaje') porcentaje();
});
// Eventos del teclado físico
document.addEventListener('keydown', (e) => {
if (/^[0-9.]$/.test(e.key)) agregarDigito(e.key);
if ('+-*/'.includes(e.key)) elegirOperador(e.key);
if (e.key === '%') porcentaje();
if (e.key === 'Escape') limpiar();
if (e.key === 'Enter' || e.key === '=') {
e.preventDefault();
calcular();
}
});