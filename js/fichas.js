async function cargarPaqueteFichas(rutaArchivo) {
  try {
    const respuesta = await fetch(rutaArchivo);
    if (!respuesta.ok) throw new Error(`No se pudo cargar ${rutaArchivo}`);
    
    const datos = await respuesta.json();
    return datos; // Devuelve el objeto con titulo y el array de fichas
  } catch (error) {
    console.error("Error leyendo el JSON:", error);
    return null;
  }
}

// Ejemplo de uso al seleccionar un paquete:
async function mostrarFichasEnPantalla(rutaArchivo) {
  const paquete = await cargarPaqueteFichas(rutaArchivo);
  if (!paquete) return;

  paquete.fichas.forEach(ficha => {
    console.log(`Wichi: ${ficha.wichi} | Castellano: ${ficha.castellano}`);
    console.log(`Consigna: ${ficha.actividad.consigna}`);
  });
}
// Agregamos archivo actualizado de fichas al cargar la pagina:
// Referencias del módulo de Fichas y Actividades
const selectPaquete = document.getElementById('selectPaquete');
const contenedorFichas = document.getElementById('contenedorFichas');

// Cargar el paquete inicial al abrir la aplicación y al cambiar el selector
if (selectPaquete && contenedorFichas) {
  selectPaquete.addEventListener('change', (e) => {
    cargarYMostrarPaquete(e.target.value);
  });

  // Carga automática del primer módulo disponible
  cargarYMostrarPaquete(selectPaquete.value);
}

async function cargarYMostrarPaquete(rutaArchivo) {
  contenedorFichas.innerHTML = '<p class="texto-guia">Cargando módulo...</p>';

  try {
    const respuesta = await fetch(rutaArchivo);
    if (!respuesta.ok) {
      throw new Error(`No se encontró el archivo: ${rutaArchivo}`);
    }

    const datos = await respuesta.json();
    renderizarFichas(datos);
  } catch (error) {
    console.error('Error al cargar fichas:', error);
    contenedorFichas.innerHTML = `
      <div class="aviso-error-ficha">
        ⚠️ No se pudo cargar este módulo. Verifica que el archivo <code>${rutaArchivo}</code> exista en tu carpeta <code>data/</code>.
      </div>
    `;
  }
}

function renderizarFichas(paquete) {
  contenedorFichas.innerHTML = '';

  if (!paquete.fichas || paquete.fichas.length === 0) {
    contenedorFichas.innerHTML = '<p class="texto-guia">Este módulo aún no tiene fichas cargadas.</p>';
    return;
  }

  // Encabezado resumen del módulo
  const resumen = document.createElement('div');
  resumen.className = 'resumen-modulo';
  resumen.innerHTML = `
    <span class="modulo-titulo">${paquete.titulo}</span>
    <span class="modulo-contador">${paquete.fichas.length} actividades</span>
  `;
  contenedorFichas.appendChild(resumen);

  // Dibujar cada tarjeta de actividad
  paquete.fichas.forEach((ficha, index) => {
    const tarjeta = document.createElement('article');
    tarjeta.className = 'ficha-card';

    // Cabecera de la ficha (número + categoría)
    const cabecera = document.createElement('div');
    cabecera.className = 'ficha-top';
    cabecera.innerHTML = `
      <span class="ficha-numero">Ficha #${index + 1}</span>
      <span class="ficha-categoria">${ficha.categoria || 'Vocabulario EBI'}</span>
    `;

    // Término de referencia en Castellano y consigna
    const cuerpo = document.createElement('div');
    cuerpo.className = 'ficha-body';

    const palabraRef = document.createElement('div');
    palabraRef.className = 'ficha-referencia';
    palabraRef.textContent = `Castellano: ${ficha.castellano}`;

    const consigna = document.createElement('p');
    consigna.className = 'ficha-consigna';
    consigna.textContent = ficha.actividad.consigna;

    const pista = document.createElement('div');
    pista.className = 'ficha-pista';
    pista.textContent = `Pista: ${ficha.actividad.pista}`;

    // Zona de respuesta interactiva (compatible con el teclado Wichi superior)
    const zonaInput = document.createElement('div');
    zonaInput.className = 'ficha-input-grupo';

    const inputRespuesta = document.createElement('input');
    inputRespuesta.type = 'text';
    inputRespuesta.className = 'ficha-input';
    inputRespuesta.placeholder = 'Toca aquí y escribe en Wichi...';
    inputRespuesta.setAttribute('aria-label', `Respuesta para ${ficha.castellano}`);

    const btnComprobar = document.createElement('button');
    btnComprobar.type = 'button';
    btnComprobar.className = 'btn-comprobar';
    btnComprobar.textContent = 'Comprobar';

    // Contenedor de resultado y nota cultural
    const resultado = document.createElement('div');
    resultado.className = 'ficha-resultado';
    resultado.setAttribute('role', 'status');

    // Evento de validación al hacer clic en "Comprobar" o presionar Enter
    const validar = () => verificarRespuesta(inputRespuesta, ficha, resultado, tarjeta);
    btnComprobar.addEventListener('click', validar);
    inputRespuesta.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        validar();
      }
    });

    zonaInput.append(inputRespuesta, btnComprobar);
    cuerpo.append(palabraRef, consigna, pista, zonaInput, resultado);
    tarjeta.append(cabecera, cuerpo);
    contenedorFichas.appendChild(tarjeta);
  });
}

function normalizarTextoWichi(texto) {
  return texto
    .trim()
    .toLowerCase()
    // Unifica apóstrofo recto y tipográfico para evitar errores de teclado
    .replace(/[’‘´`]/g, "'")
    // Colapsa espacios múltiples en uno solo
    .replace(/\s+/g, ' ');
}

function verificarRespuesta(inputElement, ficha, contenedorResultado, tarjetaElement) {
  const respuestaUsuario = normalizarTextoWichi(inputElement.value);
  const respuestaCorrecta = normalizarTextoWichi(ficha.actividad.respuesta_correcta);

  if (!respuestaUsuario) {
    contenedorResultado.className = 'ficha-resultado aviso';
    contenedorResultado.textContent = '⚠️ Escribe tu respuesta antes de comprobar.';
    inputElement.focus();
    return;
  }

  if (respuestaUsuario === respuestaCorrecta) {
    tarjetaElement.classList.remove('incorrecta');
    tarjetaElement.classList.add('correcta');
    contenedorResultado.className = 'ficha-resultado exito';
    contenedorResultado.innerHTML = `
      <strong>✅ ¡Correcto! (${ficha.wichi})</strong>
      ${ficha.nota_cultural ? `<p class="nota-cultural">🌿 ${ficha.nota_cultural}</p>` : ''}
    `;
  } else {
    tarjetaElement.classList.remove('correcta');
    tarjetaElement.classList.add('incorrecta');
    contenedorResultado.className = 'ficha-resultado error';
    contenedorResultado.innerHTML = `
      <strong>❌ Revisa la escritura.</strong> Vuelve a intentarlo mirando la pista.
    `;
  }
}