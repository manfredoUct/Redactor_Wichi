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