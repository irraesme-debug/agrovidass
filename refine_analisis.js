const fs = require('fs');

let code = fs.readFileSync('agrovida/js/analisis.js', 'utf8');

// 1. Update populateCropSelector
const oldPopulate = `  populateCropSelector() {
    const select = document.getElementById("analisis-crop-select");
    if (!select) return;
    const cultivos = (window.CultivosModule && window.CultivosModule.cultivos && window.CultivosModule.cultivos.length)
      ? window.CultivosModule.cultivos
      : [{ nombre: "Papa" }, { nombre: "Maíz" }, { nombre: "Choclo" }, { nombre: "Haba" }, { nombre: "Arvejas" }, { nombre: "Quinua" }];

    const valorPrevio = select.value;
    select.innerHTML = cultivos
      .map((c) => \`<option value="\${window.escapeHtml(c.nombre)}">Cultivo: \${window.escapeHtml(c.nombre)}</option>\`)
      .join("");
    if (cultivos.some((c) => c.nombre.toLowerCase() === (valorPrevio || "").toLowerCase())) {
      select.value = valorPrevio;
    }
  },`;

const newPopulate = `  populateCropSelector() {
    const select = document.getElementById("analisis-crop-select");
    if (!select) return;
    const cultivos = (window.CultivosModule && window.CultivosModule.cultivos && window.CultivosModule.cultivos.length)
      ? window.CultivosModule.cultivos
      : [{ nombre: "Papa" }, { nombre: "Maíz" }, { nombre: "Choclo" }, { nombre: "Haba" }, { nombre: "Arvejas" }, { nombre: "Quinua" }];

    const valorPrevio = select.value;
    const opciones = [
      '<option value="auto">🌱 Detectar automáticamente (Cualquier cultivo)</option>',
      ...cultivos.map((c) => \`<option value="\${window.escapeHtml(c.nombre)}">Cultivo: \${window.escapeHtml(c.nombre)}</option>\`)
    ];
    select.innerHTML = opciones.join("");
    if (valorPrevio && (valorPrevio === "auto" || cultivos.some((c) => c.nombre.toLowerCase() === valorPrevio.toLowerCase()))) {
      select.value = valorPrevio;
    } else {
      select.value = "auto";
    }
  },`;

code = code.replace(oldPopulate, newPopulate);

// 2. Update evaluarEsPlanta and esPlantaSana
const oldEvaluar = `  // Clasificador de IA botánica: determina si la foto contiene tejido vegetal / agrícola
  evaluarEsPlanta(feat) {
    if (!feat || !feat.clases) return false;
    // clases: 0 verde, 1 clorosis/amarillo, 2 necrosis/marrón, 3 oscuro/negro, 4 blanco/moho, 5 otros colores artificiales
    const verde = feat.clases[0];
    const clorosis = feat.clases[1];
    const necrosis = feat.clases[2];
    const moho = feat.clases[4];
    const artificial = feat.clases[5];

    // Porcentaje total de tejido vegetal y daño patológico foliar
    const tejidoVegetal = verde + clorosis + necrosis + moho;

    // Si más del 38% son colores artificiales o no botánicos, no es planta
    if (artificial > 0.38) return false;

    // Si la suma de tejido vegetal es inferior al 28%, no es planta (pared, mueble, fondo vacío, etc.)
    if (tejidoVegetal < 0.28) return false;

    return true;
  },

  // Evalúa si la hoja / planta tiene tejido sano sin necrosis ni manchas patológicas
  esPlantaSana(feat) {
    if (!feat || !feat.clases) return false;
    const verde = feat.clases[0];
    const clorosis = feat.clases[1];
    const necrosis = feat.clases[2];
    const moho = feat.clases[4];
    // Una planta sana tiene más de 58% de verde limpio y casi nada de daño foliar (<= 14%)
    return verde >= 0.58 && (clorosis + necrosis + moho) <= 0.14;
  },`;

const newEvaluar = `  // Clasificador de IA botánica: determina si la foto contiene tejido vegetal / agrícola
  evaluarEsPlanta(feat) {
    if (!feat || !feat.clases) return false;
    // clases: 0 verde, 1 clorosis/amarillo, 2 necrosis/marrón, 3 oscuro/negro, 4 blanco/moho, 5 otros colores
    const verde = feat.clases[0];
    const clorosis = feat.clases[1];
    const necrosis = feat.clases[2];
    const oscuro = feat.clases[3];
    const moho = feat.clases[4];
    const artificial = feat.clases[5];

    // Porcentaje total de tejido vegetal y tonos biológicos
    const tejidoVegetal = verde + clorosis + necrosis + oscuro + moho;

    // Solo se descarta si prácticamente no hay nada de tejido vegetal (< 6%)
    // o si es una superficie sintética pura (> 88%) sin nada de verde foliar
    if (tejidoVegetal < 0.06 && verde < 0.03) return false;
    if (artificial > 0.88 && verde < 0.04) return false;

    return true;
  },

  // Evalúa si la hoja / planta tiene tejido sano sin necrosis ni manchas patológicas
  esPlantaSana(feat) {
    if (!feat || !feat.clases) return false;
    const verde = feat.clases[0];
    const clorosis = feat.clases[1];
    const necrosis = feat.clases[2];
    const moho = feat.clases[4];

    const tejidoVegetal = verde + clorosis + necrosis + moho;
    if (tejidoVegetal < 0.06) return false;

    // Si el verde es más del 15% del encuadre y representa la gran mayoría del follaje,
    // y los síntomas de necrosis/pústulas o moho son mínimos (menor a 6%), la planta está SANA
    const danoSevero = necrosis + moho;
    const proporcionVerde = verde / (tejidoVegetal || 1);

    return (verde >= 0.15 && proporcionVerde >= 0.55 && danoSevero < 0.06);
  },`;

code = code.replace(oldEvaluar, newEvaluar);

// 3. Update mismoCultivo check in compararConCatalogo
code = code.replace(
  `      // Verificación de compatibilidad con el cultivo seleccionado
      const mismoCultivo = cultivo && enf.cultivos && enf.cultivos.some(
        (c) => c.toLowerCase().includes(cultivo.toLowerCase()) || cultivo.toLowerCase().includes(c.toLowerCase())
      );`,
  `      // Verificación de compatibilidad con el cultivo seleccionado
      const esAuto = !cultivo || cultivo === "auto" || cultivo === "Todos";
      const mismoCultivo = esAuto || (enf.cultivos && enf.cultivos.some(
        (c) => c.toLowerCase().includes(cultivo.toLowerCase()) || cultivo.toLowerCase().includes(c.toLowerCase())
      ));`
);

// 4. Update penalty
code = code.replace(
  `      } else if (!mismoCultivo && puntajeFinal > 0.40) {
        puntajeFinal -= 0.10;
      }`,
  `      } else if (!mismoCultivo && puntajeFinal > 0.40) {
        puntajeFinal -= 0.04;
      }`
);

// 5. Update cultivo label in currentResult
code = code.replace(
  `          const e = mejor.enfermedad;
          this.currentResult = {
            coincide: true,
            cultivo: cultivo,`,
  `          const e = mejor.enfermedad;
          const cultivoFinal = (cultivo === "auto" || !cultivo || cultivo === "Todos")
            ? ((e.cultivos && e.cultivos[0]) ? e.cultivos[0] : "Cultivo")
            : cultivo;
          this.currentResult = {
            coincide: true,
            cultivo: cultivoFinal,`
);

// 6. Update esPlantaSana result label
code = code.replace(
  `      else if (diag.esPlantaSana) {
        this.currentResult = {
          coincide: true,
          esSana: true,
          cultivo: cultivo,
          fecha: new Date().toLocaleDateString("es-PE"),
          foto: this.currentImage,
          fotoReferencia: "img/cultivos/hoja-sana.jpg",
          enfermedad: \`Planta Sana: ¡Tu cultivo de \${cultivo} está bien!\`,`,
  `      else if (diag.esPlantaSana) {
        const cultivoDetectado = (cultivo === "auto" || !cultivo || cultivo === "Todos")
          ? "detectado"
          : cultivo;
        this.currentResult = {
          coincide: true,
          esSana: true,
          cultivo: cultivoDetectado,
          fecha: new Date().toLocaleDateString("es-PE"),
          foto: this.currentImage,
          fotoReferencia: "img/cultivos/hoja-sana.jpg",
          enfermedad: (cultivoDetectado === "detectado")
            ? "Planta Sana: ¡Tu cultivo está en excelente estado!"
            : \`Planta Sana: ¡Tu cultivo de \${cultivoDetectado} está bien!\`,`
);

fs.writeFileSync('agrovida/js/analisis.js', code, 'utf8');
console.log('analisis.js refined successfully');
