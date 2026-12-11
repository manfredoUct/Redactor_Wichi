// Referencias a elementos del DOM
const editor = document.getElementById('editor');
const mensajeEstado = document.getElementById('mensajeEstado');
const listaGuardados = document.getElementById('listaGuardados');
const teclas = document.querySelectorAll('.tecla');

// Estado inicial desde LocalStorage
let bancoFrases = JSON.parse(localStorage.getItem('wichi_frases')) || [
  "Tolhomtes wet tohanyajh toj ihi tañhi",
  "Toyenlhi anañihil"
];

// Asignar eventos a cada tecla especial
teclas.forEach(boton => {
  boton.addEventListener('click', () => {
    const caracter = boton.getAttribute('data-char');
    insertarCaracter(caracter);
  });
});

// Eventos de botones principales
document.getElementById('btnCopiar').addEventListener('click', () => copiarTexto());
document.getElementById('btnGuardar').addEventListener('click', guardarFrase);
document.getElementById('btnLimpiar').addEventListener('click', limpiarEditor);

function insertarCaracter(caracter) {
  const inicio = editor.selectionStart;
  const fin = editor.selectionEnd;
  const textoActual = editor.value;

  editor.value = textoActual.substring(0, inicio) + caracter + textoActual.substring(fin);
  editor.focus();
  editor.selectionStart = editor.selectionEnd = inicio + caracter.length;
}

function copiarTexto(textoPersonalizado = null) {
  const texto = textoPersonalizado || editor.value;
  if (!texto.trim()) {
    mostrarAviso("⚠️ No hay texto para copiar.");
    return;
  }
  navigator.clipboard.writeText(texto).then(() => {
    mostrarAviso("✅ ¡Copiado al portapapeles!");
  });
}

function guardarFrase() {
  const texto = editor.value.trim();
  if (!texto) {
    mostrarAviso("⚠️ Escribe algo antes de guardar.");
    return;
  }
  if (!bancoFrases.includes(texto)) {
    bancoFrases.unshift(texto);
    localStorage.setItem('wichi_frases', JSON.stringify(bancoFrases));
    renderizarLista();
    mostrarAviso("💾 Guardado en tu banco offline.");
  } else {
    mostrarAviso("ℹ️ Esa frase ya está guardada.");
  }
}

function borrarFrase(index) {
  bancoFrases.splice(index, 1);
  localStorage.setItem('wichi_frases', JSON.stringify(bancoFrases));
  renderizarLista();
}

function renderizarLista() {
  listaGuardados.innerHTML = "";
  if (bancoFrases.length === 0) {
    listaGuardados.innerHTML = "<p style='color:#9ca3af; font-size:0.9rem;'>Aún no tienes frases guardadas.</p>";
    return;
  }

  bancoFrases.forEach((frase, index) => {
    const div = document.createElement('div');
    div.className = 'item-guardado';

    const span = document.createElement('span');
    span.className = 'item-texto';
    span.textContent = frase;

    const divBtns = document.createElement('div');
    divBtns.className = 'item-btns';

    const btnCopiar = document.createElement('button');
    btnCopiar.className = 'mini-copiar';
    btnCopiar.textContent = 'Copiar';
    btnCopiar.addEventListener('click', () => copiarTexto(frase));

    const btnBorrar = document.createElement('button');
    btnBorrar.className = 'mini-borrar';
    btnBorrar.textContent = 'X';
    btnBorrar.addEventListener('click', () => borrarFrase(index));

    divBtns.append(btnCopiar, btnBorrar);
    div.append(span, divBtns);
    listaGuardados.appendChild(div);
  });
}

function limpiarEditor() {
  editor.value = "";
  editor.focus();
}

function mostrarAviso(msg) {
  mensajeEstado.textContent = msg;
  setTimeout(() => { mensajeEstado.textContent = ""; }, 2500);
}

// Iniciar aplicación
renderizarLista();
// Registrar Service Worker para modo Offline e instalación PWA
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js')
      .then(() => console.log('Service Worker activo: modo offline listo.'))
      .catch((error) => console.error('Error al registrar Service Worker:', error));
  });
}
// --- AGREGAR EN js/app.js ---

// 1. Rastrear cuál campo de texto (textarea o input) tocó el usuario por última vez
let campoActivo = editor;

document.addEventListener('focusin', (e) => {
  if (e.target.tagName === 'TEXTAREA' || (e.target.tagName === 'INPUT' && e.target.type === 'text')) {
    campoActivo = e.target;
  }
});

// 2. Actualizar insertarCaracter para que escriba en campoActivo
function insertarCaracter(caracter) {
  const destino = campoActivo || editor;
  const inicio = destino.selectionStart ?? destino.value.length;
  const fin = destino.selectionEnd ?? destino.value.length;
  const textoActual = destino.value;

  destino.value = textoActual.substring(0, inicio) + caracter + textoActual.substring(fin);
  destino.focus();
  destino.selectionStart = destino.selectionEnd = inicio + caracter.length;
}

// 3. Controlador de pestañas
const botonesTab = document.querySelectorAll('.tab-btn');
const panelesTab = document.querySelectorAll('.tab-panel');

botonesTab.forEach(boton => {
  boton.addEventListener('click', () => {
    const objetivoId = boton.getAttribute('data-tab');

    // Desactivar todas las pestañas y paneles
    botonesTab.forEach(b => {
      b.classList.remove('activa');
      b.setAttribute('aria-selected', 'false');
    });
    panelesTab.forEach(p => p.classList.remove('activo'));

    // Activar la pestaña seleccionada
    boton.classList.add('activa');
    boton.setAttribute('aria-selected', 'true');
    document.getElementById(objetivoId).classList.add('activo');

    // Si vuelve al redactor, enfocar el editor principal
    if (objetivoId === 'vista-redactor') {
      campoActivo = editor;
    }
  });
});