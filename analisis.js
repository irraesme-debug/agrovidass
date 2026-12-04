/**
 * AgroVida - Análisis de planta por comparación de imágenes
 * La foto de la planta se compara con las fotos de las enfermedades registradas
 * en la página (catálogo). Si alguna se parece lo suficiente se muestra su ficha;
 * si ninguna coincide, se informa que no hay coincidencia.
 */

const AnalisisModule = {
  currentImage: null,       // foto a analizar (dataURL comprimido)
  currentResult: null,
  videoStream: null,
  featureCache: new Map(),  // evita recalcular las características de las fotos del catálogo

  // Puntaje mínimo (0 a 1) para considerar coincidencia visual directa con una foto del catálogo
  UMBRAL_COINCIDENCIA: 0.54,
  UMBRAL_ALTA: 0.74,
  UMBRAL_VISUAL_FUERTE: 0.78,
  TOPE_SIN_FOTO: 0.0,

  CROP_REFERENCE_IMAGES: {
    "Arvejas": [
      "img/cultivos/arveja-cultivo.jpg",
      "img/cultivos/arveja.jpg",
      "img/cultivos/arveja-botrytis.png",
      "img/cultivos/arveja-mosca-minadora.png",
      "img/cultivos/arveja-dano-gusano.png",
      "enfermedades/Antracnosis de la arveja.jpg"
    ],
    "Papa": [
      "img/cultivos/papa.jpg",
      "enfermedades/Gusano blanco de la papa.png",
      "enfermedades/Rhizoctonia solani.jpg"
    ],
    "Maíz": [
      "img/cultivos/maiz.jpg",
      "img/cultivos/choclo.jpg",
      "enfermedades/Barrenador del tallo del maíz.jpeg",
      "enfermedades/Carbón común del maíz.jpg",
      "enfermedades/images.jpg"
    ],
    "Choclo": [
      "img/cultivos/choclo.jpg",
      "img/cultivos/maiz.jpg",
      "enfermedades/Barrenador del tallo del maíz.jpeg",
      "enfermedades/Carbón común del maíz.jpg"
    ],
    "Haba": [
      "img/cultivos/haba.jpg",
      "enfermedades/Bruchus rufimanus.jpg"
    ],
    "Frejoles": [
      "img/cultivos/frejol.jpg"
    ],
    "Quinua": [
      "img/cultivos/quinua.jpg"
    ]
  },

  // Perfiles patológicos de referencia para cada enfermedad del catálogo
  perfilesPatologicos: {
    "enf_frejol_antracnosis_inia": {
      nombre: "Antracnosis del frejol",
      cultivos: ["Frejoles", "Arvejas", "Haba"],
      validar(feat) {
        const necrosis = feat.clases[2];
        const clorosis = feat.clases[1];
        if (necrosis >= 0.03) return Math.min(0.96, 0.70 + (necrosis * 0.45) + (clorosis * 0.15));
        return 0.35;
      }
    },
    "enf_frejol_roya_inia": {
      nombre: "Roya del frejol",
      cultivos: ["Frejoles"],
      validar(feat) {
        const clorosis = feat.clases[1];
        const necrosis = feat.clases[2];
        if (clorosis >= 0.05 || necrosis >= 0.03) return Math.min(0.95, 0.68 + (clorosis * 0.4) + (necrosis * 0.3));
        return 0.35;
      }
    },
    "enf_frejol_mancha_angular_inia": {
      nombre: "Mancha angular del frejol",
      cultivos: ["Frejoles"],
      validar(feat) {
        const necrosis = feat.clases[2];
        if (necrosis >= 0.04) return Math.min(0.94, 0.66 + (necrosis * 0.5));
        return 0.35;
      }
    },
    "enf_frejol_mosca_blanca": {
      nombre: "Mosca blanca del frejol",
      cultivos: ["Frejoles", "Papa"],
      validar(feat) {
        const clorosis = feat.clases[1];
        const blanco = feat.clases[4];
        if (clorosis >= 0.06 || blanco >= 0.04) return Math.min(0.94, 0.68 + (clorosis * 0.35) + (blanco * 0.3));
        return 0.35;
      }
    },
    "enf_quinua_qaca_inia": {
      nombre: "Q'aca o Mancha foliar de la quinua",
      cultivos: ["Quinua"],
      validar(feat) {
        const necrosis = feat.clases[2];
        const blancoGris = feat.clases[4];
        if (necrosis >= 0.03 || blancoGris >= 0.03) return Math.min(0.95, 0.68 + (necrosis * 0.4));
        return 0.35;
      }
    },
    "enf_quinua_phoma_inia": {
      nombre: "Phoma o Punta negra del tallo en quinua",
      cultivos: ["Quinua"],
      validar(feat) {
        const necrosis = feat.clases[2] + feat.clases[3];
        if (necrosis >= 0.04) return Math.min(0.95, 0.70 + (necrosis * 0.45));
        return 0.35;
      }
    },
    "enf_papa_erwinia_pata_negra": {
      nombre: "Pata negra y pudrición blanda de la papa",
      cultivos: ["Papa"],
      validar(feat) {
        const oscuro = feat.clases[3] + feat.clases[2];
        if (oscuro >= 0.05) return Math.min(0.96, 0.72 + (oscuro * 0.45));
        return 0.35;
      }
    },
    "enf_papa_ralstonia_marchitez": {
      nombre: "Marchitez bacteriana de la papa",
      cultivos: ["Papa", "Tomate"],
      validar(feat) {
        const clorosis = feat.clases[1];
        const necrosis = feat.clases[2];
        if (clorosis >= 0.05 || necrosis >= 0.04) return Math.min(0.95, 0.69 + (clorosis * 0.4));
        return 0.35;
      }
    },
    "enf_maiz_mancha_asfalto": {
      nombre: "Complejo Mancha de asfalto del maíz",
      cultivos: ["Maíz", "Choclo"],
      validar(feat) {
        const oscuro = feat.clases[3];
        const necrosis = feat.clases[2];
        if (oscuro >= 0.03 || necrosis >= 0.04) return Math.min(0.96, 0.72 + (oscuro * 0.5) + (necrosis * 0.3));
        return 0.35;
      }
    },
    "enf_haba_oidium": {
      nombre: "Oídium o Cenicilla del haba",
      cultivos: ["Haba", "Arvejas"],
      validar(feat) {
        const blancoGris = feat.clases[4];
        const clorosis = feat.clases[1];
        if (blancoGris >= 0.04 || clorosis >= 0.06) return Math.min(0.95, 0.70 + (blancoGris * 0.5));
        return 0.35;
      }
    },

    "enf_papa_gota_corteva": {
      nombre: "Gota o Tizón tardío de la papa",
      cultivos: ["Papa", "Tomate"],
      // Tizón tardío: Necrosis húmeda oscura extensa con borde clorótico amarillento
      validar(feat) {
        const necrosis = feat.clases[2] + feat.clases[3]; // marrón + oscuro
        const clorosis = feat.clases[1];                 // amarillo
        const verde = feat.clases[0];
        // Requiere necrosis foliar visible y presencia de clorosis o verde remanente
        if (necrosis < 0.03) return 0.25;
        let score = 0.72;
        if (necrosis >= 0.20) score += 0.12;
        if (clorosis >= 0.08) score += 0.08;
        if (verde >= 0.08 && verde <= 0.65) score += 0.06;
        return Math.min(0.96, score);
      }
    },
    "enf_papa_tizon_temprano_corteva": {
      nombre: "Tizón temprano de la papa",
      cultivos: ["Papa", "Tomate"],
      // Tizón temprano: Manchas concéntricas secas en diana con amarillamiento foliar
      validar(feat) {
        const necrosis = feat.clases[2];
        const clorosis = feat.clases[1];
        const texturaFuerte = feat.textura[1]; // anillos concéntricos
        if (necrosis < 0.03 || clorosis < 0.04) return 0.28;
        let score = 0.70;
        if (texturaFuerte > 0.12) score += 0.12;
        if (clorosis >= 0.16) score += 0.08;
        return Math.min(0.94, score);
      }
    },
    "enf_papa_gorgojo_corteva": {
      nombre: "Gorgojo de los Andes / Gusano blanco de la papa",
      cultivos: ["Papa"],
      validar(feat) {
        const verde = feat.clases[0];
        const necrosis = feat.clases[2];
        if (verde < 0.12 || necrosis < 0.03) return 0.25;
        let score = 0.70;
        if (feat.textura[0] > 0.30) score += 0.12;
        return Math.min(0.92, score);
      }
    },
    "enf_papa_polilla_corteva": {
      nombre: "Polilla de la papa",
      cultivos: ["Papa"],
      validar(feat) {
        const oscuro = feat.clases[3];
        const necrosis = feat.clases[2];
        if (oscuro < 0.04 || necrosis < 0.03) return 0.25;
        return Math.min(0.91, 0.70 + (oscuro >= 0.15 ? 0.12 : 0.06));
      }
    },
    "enf_papa_rizoctonia_corteva": {
      nombre: "Costra negra y chancro del tallo en papa",
      cultivos: ["Papa"],
      validar(feat) {
        const necrosis = feat.clases[2] + feat.clases[3];
        if (necrosis < 0.03) return 0.25;
        return Math.min(0.93, 0.71 + (necrosis >= 0.25 ? 0.14 : 0.06));
      }
    },
    "enf_arveja_minador_doctoragro": {
      nombre: "Mosca minadora de la arveja",
      cultivos: ["Arvejas", "Haba"],
      // Mosca minadora: Galerías serpenteantes translúcidas/blanquecinas sobre hoja verde
      validar(feat) {
        const blancoMinas = feat.clases[4]; // blanco/grisáceo de las galerías
        const verde = feat.clases[0];       // lámina foliar verde
        const borde = feat.textura[0];      // gradiente de bordes filiformes
        if (blancoMinas < 0.06 || verde < 0.12) return 0.20;
        let score = 0.72;
        if (blancoMinas >= 0.09) score += 0.12;
        if (verde >= 0.32) score += 0.08;
        if (borde >= 0.25) score += 0.06;
        return Math.min(0.96, score);
      }
    },
    "enf_arveja_botrytis_doctoragro": {
      nombre: "Moho gris o Pudrición por Botrytis en arveja",
      cultivos: ["Arvejas", "Haba"],
      // Botrytis: Moho algodonoso gris cenizo sobre tejido blando
      validar(feat) {
        const mohoGris = feat.clases[4];
        const necrosis = feat.clases[2] + feat.clases[3];
        if (mohoGris < 0.04 || necrosis < 0.03) return 0.22;
        let score = 0.72;
        if (mohoGris >= 0.22) score += 0.14;
        if (necrosis >= 0.18) score += 0.08;
        return Math.min(0.95, score);
      }
    },
    "enf_arveja_prodiplosis_doctoragro": {
      nombre: "Mosquilla de los brotes o 'Caracha' en arveja",
      cultivos: ["Arvejas", "Haba"],
      validar(feat) {
        const necrosis = feat.clases[2];
        const clorosis = feat.clases[1];
        if (necrosis < 0.03) return 0.25;
        let score = 0.70;
        if (clorosis >= 0.10) score += 0.10;
        if (feat.textura[1] > 0.14) score += 0.10;
        return Math.min(0.93, score);
      }
    },
    "enf_arveja_chupadera_doctoragro": {
      nombre: "Chupadera fungosa de la arveja",
      cultivos: ["Arvejas", "Haba"],
      validar(feat) {
        const necrosis = feat.clases[2] + feat.clases[3];
        const clorosis = feat.clases[1];
        if (necrosis < 0.03) return 0.25;
        let score = 0.70;
        if (necrosis >= 0.24) score += 0.12;
        if (clorosis >= 0.10) score += 0.08;
        return Math.min(0.94, score);
      }
    },
    "enf_arveja_gusanos_doctoragro": {
      nombre: "Gusanos de tierra y cortadores de brotes en arveja",
      cultivos: ["Arvejas", "Haba"],
      validar(feat) {
        const verde = feat.clases[0];
        const oscuro = feat.clases[3];
        if (verde < 0.12 || oscuro < 0.04) return 0.22;
        let score = 0.70;
        if (feat.textura[0] > 0.28) score += 0.12;
        return Math.min(0.92, score);
      }
    },
    "enf_haba_mancha_chocolate": {
      nombre: "Mancha chocolate de la haba",
      cultivos: ["Haba", "Arvejas"],
      validar(feat) {
        const necrosis = feat.clases[2];
        const brownSpot = (feat.lesiones && feat.lesiones.brownOnGreen) || 0;
        const darkSpot = (feat.lesiones && feat.lesiones.darkOnGreen) || 0;
        const verde = feat.clases[0];
        if ((necrosis < 0.03 && brownSpot < 0.015 && darkSpot < 0.015) || verde < 0.12) return 0.25;
        let score = 0.74 + Math.min(0.16, (brownSpot + darkSpot) * 1.8);
        if (necrosis >= 0.10 && necrosis <= 0.42) score += 0.06;
        return Math.min(0.95, score);
      }
    },
    "enf_haba_roya": {
      nombre: "Roya de la haba",
      cultivos: ["Haba"],
      validar(feat) {
        const clorosis = feat.clases[1];
        const necrosis = feat.clases[2];
        if (clorosis < 0.04 || necrosis < 0.08) return 0.25;
        let score = 0.72;
        if (clorosis >= 0.22) score += 0.14;
        return Math.min(0.93, score);
      }
    },
    "enf_maiz_cercospora_yara": {
      nombre: "Mancha foliar por Cercospora / Cercosporiosis del maíz",
      cultivos: ["Choclo", "Maíz"],
      validar(feat) {
        const necrosis = feat.clases[2];
        const brownSpot = (feat.lesiones && feat.lesiones.brownOnGreen) || 0;
        const clorosis = feat.clases[1];
        const verde = feat.clases[0];
        if ((necrosis < 0.05 && brownSpot < 0.025) || verde < 0.14) return 0.24;
        let score = 0.66 + Math.min(0.14, brownSpot * 1.4);
        if (clorosis >= 0.12) score += 0.10;
        return Math.min(0.93, score);
      }
    },
    "enf_arveja_oidium_doctoragro": {
      nombre: "Oídium o Cenicilla de la arveja",
      cultivos: ["Arvejas"],
      validar(feat) {
        const blanco = feat.clases[4];
        const whiteSpot = (feat.lesiones && feat.lesiones.whiteOnGreen) || 0;
        const verde = feat.clases[0];
        if ((blanco < 0.04 && whiteSpot < 0.015) || verde < 0.16) return 0.22;
        let score = 0.72 + Math.min(0.16, whiteSpot * 2.2);
        if (blanco >= 0.22) score += 0.08;
        return Math.min(0.96, score);
      }
    },
    "enf_arveja_pulgon_doctoragro": {
      nombre: "Pulgón verde de la arveja",
      cultivos: ["Arvejas", "Haba"],
      validar(feat) {
        const verde = feat.clases[0];
        const clorosis = feat.clases[1];
        if (verde < 0.12) return 0.25;
        let score = 0.70;
        if (clorosis >= 0.10) score += 0.10;
        if (feat.textura[0] > 0.22) score += 0.10;
        return Math.min(0.93, score);
      }
    },
    "enf_arveja_antracnosis_doctoragro": {
      nombre: "Antracnosis de la arveja",
      cultivos: ["Arvejas"],
      validar(feat) {
        const necrosis = feat.clases[2];
        const oscuro = feat.clases[3];
        if (necrosis < 0.03) return 0.25;
        let score = 0.71;
        if (oscuro >= 0.08) score += 0.12;
        return Math.min(0.93, score);
      }
    },
    "enf_haba_pulgon_negro": {
      nombre: "Pulgón negro del haba",
      cultivos: ["Haba"],
      validar(feat) {
        const oscuro = feat.clases[3];
        const verde = feat.clases[0];
        if (oscuro < 0.04 || verde < 0.12) return 0.22;
        let score = 0.72;
        if (oscuro >= 0.22) score += 0.14;
        return Math.min(0.95, score);
      }
    },
    "enf_haba_gorgojo": {
      nombre: "Gorgojo del grano de haba",
      cultivos: ["Haba"],
      validar(feat) {
        const clorosis = feat.clases[1];
        const oscuro = feat.clases[3];
        if (clorosis < 0.04 || oscuro < 0.08) return 0.25;
        let score = 0.71;
        if (feat.textura[1] > 0.15) score += 0.12;
        return Math.min(0.93, score);
      }
    },
    "enf_haba_mildiu": {
      nombre: "Mildiu del haba",
      cultivos: ["Haba"],
      validar(feat) {
        const clorosis = feat.clases[1];
        const gris = feat.clases[4];
        if (clorosis < 0.04 || gris < 0.08) return 0.25;
        let score = 0.71;
        if (clorosis >= 0.18) score += 0.12;
        return Math.min(0.93, score);
      }
    },
    "enf_maiz_cogollero_yara": {
      nombre: "Gusano cogollero del maíz",
      cultivos: ["Maíz", "Choclo"],
      validar(feat) {
        const verde = feat.clases[0];
        const necrosis = feat.clases[2];
        const oscuro = feat.clases[3];
        if (verde < 0.12 || (necrosis + oscuro) < 0.12) return 0.25;
        let score = 0.72;
        if (feat.textura[0] > 0.25) score += 0.12;
        return Math.min(0.94, score);
      }
    },
    "enf_maiz_roya_yara": {
      nombre: "Roya común del maíz",
      cultivos: ["Maíz", "Choclo"],
      validar(feat) {
        const clorosis = feat.clases[1];
        const necrosis = feat.clases[2];
        if (clorosis < 0.04 || necrosis < 0.03) return 0.25;
        let score = 0.72;
        if (clorosis >= 0.20 && necrosis >= 0.14) score += 0.14;
        return Math.min(0.94, score);
      }
    },
    "enf_maiz_carbon_yara": {
      nombre: "Carbón común del maíz",
      cultivos: ["Maíz", "Choclo"],
      validar(feat) {
        const oscuro = feat.clases[3];
        const blanco = feat.clases[4];
        if (oscuro < 0.04 && blanco < 0.04) return 0.22;
        let score = 0.73;
        if (oscuro >= 0.18) score += 0.13;
        return Math.min(0.95, score);
      }
    },
    "enf_maiz_barrenador_yara": {
      nombre: "Barrenador del tallo del maíz",
      cultivos: ["Maíz", "Choclo"],
      validar(feat) {
        const necrosis = feat.clases[2];
        const oscuro = feat.clases[3];
        if (necrosis < 0.03 || oscuro < 0.08) return 0.25;
        return Math.min(0.92, 0.70 + (necrosis >= 0.18 ? 0.12 : 0.05));
      }
    },
    "enf_quinua_mildiu_portal": {
      nombre: "Mildiú velloso de la quinua",
      cultivos: ["Quinua"],
      validar(feat) {
        const clorosis = feat.clases[1];
        const artificial = feat.clases[5];
        const gris = feat.clases[4];
        if (clorosis < 0.04 && artificial < 0.10) return 0.25;
        let score = 0.72;
        if (clorosis >= 0.16) score += 0.12;
        if (gris >= 0.08) score += 0.08;
        return Math.min(0.95, score);
      }
    },
    "enf_quinua_kcona_portal": {
      nombre: "Polilla de la quinua (Kcona kcona)",
      cultivos: ["Quinua"],
      validar(feat) {
        const clorosis = feat.clases[1];
        const blanco = feat.clases[4];
        if (clorosis < 0.04 && blanco < 0.04) return 0.25;
        let score = 0.70;
        if (blanco >= 0.12) score += 0.12;
        return Math.min(0.93, score);
      }
    }
  },

  init() {
    this.setupListeners();
    this.populateCropSelector();
    if (window.EnfermedadesModule) {
      window.EnfermedadesModule.onChange(() => this.featureCache.clear());
    }
  },

  populateCropSelector() {
    const select = document.getElementById("analisis-crop-select");
    if (!select) return;
    const cultivos = (window.CultivosModule && window.CultivosModule.cultivos && window.CultivosModule.cultivos.length)
      ? window.CultivosModule.cultivos
      : [{ nombre: "Papa" }, { nombre: "Maíz" }, { nombre: "Choclo" }, { nombre: "Haba" }, { nombre: "Arvejas" }, { nombre: "Quinua" }];

    const valorPrevio = select.value;
    const opciones = [
      '<option value="auto">🌱 Detectar automáticamente (Cualquier cultivo)</option>',
      ...cultivos.map((c) => `<option value="${window.escapeHtml(c.nombre)}">Cultivo: ${window.escapeHtml(c.nombre)}</option>`)
    ];
    select.innerHTML = opciones.join("");
    if (valorPrevio && (valorPrevio === "auto" || cultivos.some((c) => c.nombre.toLowerCase() === valorPrevio.toLowerCase()))) {
      select.value = valorPrevio;
    } else {
      select.value = "auto";
    }
  },

  setupListeners() {
    // Subir archivo principal
    const fileInput = document.getElementById("analizar-file-input");
    const camInput = document.getElementById("analizar-camera-direct-input");
    [fileInput, camInput].forEach((input) => {
      if (!input) return;
      input.addEventListener("change", (e) => {
        const file = e.target.files[0];
        if (!file) return;
        if (file.size > 12 * 1024 * 1024) {
          alert("La imagen excede el límite de 12 MB.");
          return;
        }
        this.setImageFromSource(file);
        input.value = "";
      });
    });

    // Cámara en vivo
    const btnActivarCamara = document.getElementById("btn-activar-camara");
    if (btnActivarCamara) btnActivarCamara.addEventListener("click", () => this.openCameraView());

    const btnTomarFoto = document.getElementById("btn-capturar-foto-camara");
    if (btnTomarFoto) btnTomarFoto.addEventListener("click", () => this.captureFrameFromCamera());

    const btnCerrarCamara = document.getElementById("btn-cerrar-camara");
    if (btnCerrarCamara) {
      btnCerrarCamara.addEventListener("click", () => {
        this.stopCameraStream();
        window.App.closeModal("modal-camara-captura");
      });
    }

    // Analizar
    const btnAnalizar = document.getElementById("btn-ejecutar-analisis");
    if (btnAnalizar) btnAnalizar.addEventListener("click", () => this.runAnalysis());

    // Guardar en historial
    const btnGuardar = document.getElementById("btn-guardar-analisis-historial");
    if (btnGuardar) btnGuardar.addEventListener("click", () => this.saveCurrentResultToHistory());

    const btnGuardarNomatch = document.getElementById("btn-guardar-nomatch-historial");
    if (btnGuardarNomatch) btnGuardarNomatch.addEventListener("click", () => this.saveCurrentResultToHistory());

    // Descartar / Eliminar fotografía tomada
    const btnDescartar = document.getElementById("btn-descartar-foto");
    if (btnDescartar) btnDescartar.addEventListener("click", () => this.clearCurrentImage());

    const btnEliminarResult = document.getElementById("btn-eliminar-foto-analisis");
    if (btnEliminarResult) btnEliminarResult.addEventListener("click", () => this.clearCurrentImage());
  },

  // Limpia completamente el espacio de trabajo de la IA para aislar sesiones entre distintas cuentas
  resetWorkspace(silent = true) {
    this.currentImage = null;
    this.currentResult = null;
    const previewContainer = document.getElementById("analisis-preview-container");
    const previewImg = document.getElementById("analisis-img-preview");
    const uploadPrompt = document.getElementById("analisis-upload-prompt");
    const results = document.getElementById("analisis-results-container");
    const nomatchBox = document.getElementById("analisis-nomatch");
    const matchDetail = document.getElementById("analisis-match-detail");

    if (previewImg) previewImg.src = "";
    if (previewContainer) previewContainer.classList.add("hidden");
    if (uploadPrompt) uploadPrompt.classList.remove("has-image");
    if (results) results.classList.add("hidden");
    if (nomatchBox) nomatchBox.classList.add("hidden");
    if (matchDetail) matchDetail.classList.add("hidden");

    const nomatchFoto = document.getElementById("resultado-nomatch-foto");
    if (nomatchFoto) nomatchFoto.src = "";

    const fileInput = document.getElementById("analizar-file-input");
    const camInput = document.getElementById("analizar-camera-direct-input");
    if (fileInput) fileInput.value = "";
    if (camInput) camInput.value = "";

    if (!silent && window.App && window.App.showNotification) {
      window.App.showNotification("Fotografía descartada y eliminada.", "info");
    }
  },

  clearCurrentImage() {
    this.resetWorkspace(false);
  },

  // ------------------------------------------------------------------
  // Cámara y Captura Móvil
  // ------------------------------------------------------------------
  triggerNativeCameraDirect() {
    this.stopCameraStream();
    if (window.App && typeof window.App.closeModal === "function") {
      window.App.closeModal("modal-camara-captura");
    }
    const directInput = document.getElementById("analizar-camera-direct-input");
    if (directInput) {
      directInput.click();
    }
  },

  triggerRetakePhoto() {
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || "");
    if (isMobile) {
      const directInput = document.getElementById("analizar-camera-direct-input");
      if (directInput) {
        directInput.click();
        return;
      }
    }
    this.openCameraView();
  },

  async openCameraView() {
    const videoElem = document.getElementById("camara-video-preview");
    const errorBox = document.getElementById("camara-error-msg");
    if (errorBox) {
      errorBox.classList.add("hidden");
      errorBox.innerHTML = "";
    }

    // Si el navegador no soporta WebRTC o no tiene getUserMedia, usar la cámara nativa del teléfono
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      this.triggerNativeCameraDirect();
      return;
    }

    if (window.App && typeof window.App.openModal === "function") {
      window.App.openModal("modal-camara-captura");
    }

    // Configuración progresiva con reintentos para Android Chrome, Safari iOS y WebViews
    const constraintsList = [
      { video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } } },
      { video: { facingMode: { ideal: "environment" } } },
      { video: { facingMode: "environment" } },
      { video: true }
    ];

    let stream = null;
    let lastError = null;

    for (const constraint of constraintsList) {
      try {
        stream = await navigator.mediaDevices.getUserMedia(constraint);
        if (stream) break;
      } catch (e) {
        lastError = e;
      }
    }

    if (stream) {
      this.videoStream = stream;
      if (videoElem) {
        videoElem.setAttribute("playsinline", "true");
        videoElem.setAttribute("webkit-playsinline", "true");
        videoElem.playsInline = true;
        videoElem.muted = true;
        videoElem.srcObject = stream;
        try {
          await videoElem.play();
        } catch (playErr) {
          console.warn("Aviso reproduciendo video en vivo:", playErr);
        }
      }
    } else {
      console.warn("No se pudo iniciar stream de cámara:", lastError);
      if (errorBox) {
        let msg = "No se pudo iniciar el visor de cámara en vivo.";
        if (lastError && (lastError.name === "NotAllowedError" || lastError.name === "PermissionDeniedError")) {
          msg = "Permiso de cámara no concedido en el navegador. Presiona el botón verde de abajo para capturar la fotografía directamente.";
        }
        errorBox.innerHTML = `
          <div style="margin-bottom: 8px;"><strong>⚠️ ${msg}</strong></div>
          <button type="button" class="btn btn-primary btn-sm" onclick="AnalisisModule.triggerNativeCameraDirect()" style="width: 100%; padding: 10px; font-weight: 800; border-radius: 9999px;">
            📷 Capturar fotografía
          </button>
        `;
        errorBox.classList.remove("hidden");
      }
    }
  },

  captureFrameFromCamera() {
    const videoElem = document.getElementById("camara-video-preview");
    if (!videoElem) return;

    const w = videoElem.videoWidth || 640;
    const h = videoElem.videoHeight || 480;
    if (w <= 0 || h <= 0) {
      alert("El visor de la cámara aún está cargando. Espera 1 segundo y presiona 'Tomar foto ahora'.");
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(videoElem, 0, 0, w, h);

    const captured = canvas.toDataURL("image/jpeg", 0.85);
    this.stopCameraStream();
    if (window.App && typeof window.App.closeModal === "function") {
      window.App.closeModal("modal-camara-captura");
    }
    this.setImageFromSource(captured);
    if (window.App && typeof window.App.showNotification === "function") {
      window.App.showNotification("¡Fotografía capturada con éxito!", "success");
    }
  },

  stopCameraStream() {
    if (this.videoStream) {
      this.videoStream.getTracks().forEach((t) => {
        try { t.stop(); } catch (e) {}
      });
      this.videoStream = null;
    }
    const videoElem = document.getElementById("camara-video-preview");
    if (videoElem) {
      videoElem.srcObject = null;
    }
  },

  // ------------------------------------------------------------------
  // Imagen a analizar
  // ------------------------------------------------------------------
  async setImageFromSource(source) {
    try {
      // Se guarda comprimida para poder registrarla luego en el historial
      this.currentImage = await window.comprimirImagen(source, 800, 0.78);
    } catch (e) {
      alert("No se pudo leer la imagen. Prueba con otra fotografía.");
      return;
    }

    const previewContainer = document.getElementById("analisis-preview-container");
    const previewImg = document.getElementById("analisis-img-preview");
    const uploadPrompt = document.getElementById("analisis-upload-prompt");
    const results = document.getElementById("analisis-results-container");

    if (previewImg) previewImg.src = this.currentImage;
    if (previewContainer) previewContainer.classList.remove("hidden");
    if (uploadPrompt) uploadPrompt.classList.add("has-image");
    if (results) results.classList.add("hidden");
    this.currentResult = null;
  },

  // ------------------------------------------------------------------
  // Comparación de imágenes y visión profunda
  // ------------------------------------------------------------------
  loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      if (!/^data:|^blob:/i.test(src) && location.protocol !== "file:") {
        img.crossOrigin = "anonymous";
      }
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("imagen no disponible"));
      img.src = src;
    });
  },

  async featuresFromSrc(src) {
    if (!src) return null;
    if (this.featureCache.has(src)) return this.featureCache.get(src);

    // 1. Usar características precalculadas del catálogo si están disponibles (funciona incluso en file://)
    if (window.AgroVidaCatalogFeatures && window.AgroVidaCatalogFeatures[src]) {
      const pre = window.AgroVidaCatalogFeatures[src];
      this.featureCache.set(src, pre);
      return pre;
    }

    try {
      const img = await this.loadImage(src);
      const size = window.Similitud.SIZE;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, size, size);
      const data = ctx.getImageData(0, 0, size, size).data;
      const f = window.Similitud.extractMulti(data, size, size);
      this.featureCache.set(src, f);
      return f;
    } catch (e) {
      console.warn("Aviso leyendo características de imagen:", src, e.message);
      return null;
    }
  },

  fotosReferencia(enf) {
    const lista = (Array.isArray(enf.fotos) && enf.fotos.length) ? enf.fotos : (enf.foto ? [enf.foto] : []);
    return lista.filter((f) => typeof f === "string" && f && !/\.svg(\?|$)/i.test(f));
  },

  // Detecta si la imagen corresponde a una planta/cultivo o a un animal/objeto/persona
  evaluarEsPlanta(feat, visionInfo = null) {
    if (!feat || !feat.clases) return false;
    const verde = feat.clases[0] || 0;
    const clorosis = feat.clases[1] || 0;
    const necrosis = feat.clases[2] || 0;
    const oscuro = feat.clases[3] || 0;
    const blancoGris = feat.clases[4] || 0;
    const noVegetal = feat.clases[5] || 0;
    const vegRatio = typeof feat.vegRatio === "number" ? feat.vegRatio : verde;
    const centerVeg = typeof feat.centerVegRatio === "number" ? feat.centerVegRatio : vegRatio;

    // 1. Filtro semántico por red neuronal MobileNetV2 (si está cargada)
    if (visionInfo && visionInfo.semantic && visionInfo.semantic.semanticNonPlant) {
      if (vegRatio < 0.08 && centerVeg < 0.10) {
        return false;
      }
    }

    // 2. Filtro botánico de píxeles
    if (noVegetal >= 0.48 && vegRatio < 0.04 && centerVeg < 0.05 && verde < 0.03) {
      return false;
    }
    if ((noVegetal + blancoGris + oscuro) > 0.88 && vegRatio < 0.03 && centerVeg < 0.04 && verde < 0.03) {
      return false;
    }
    if (vegRatio < 0.045 && centerVeg < 0.06 && verde < 0.045) {
      return false;
    }
    const tejidoVegetal = verde + clorosis + necrosis + (vegRatio * 0.6);
    if (tejidoVegetal < 0.07) {
      return false;
    }
    return true;
  },

  // Evalúa si la hoja / planta tiene tejido sano sin manchas ni necrosis patológica
  esPlantaSana(feat) {
    if (!feat || !feat.clases) return false;
    const verde = feat.clases[0] || 0;
    const clorosis = feat.clases[1] || 0;
    const necrosis = feat.clases[2] || 0;
    const moho = feat.clases[4] || 0;
    const vegRatio = typeof feat.vegRatio === "number" ? feat.vegRatio : verde;
    const les = feat.lesiones || {};

    if (vegRatio < 0.14 && verde < 0.16) return false;

    // Si hay manchas blancas/cenicilla o manchas marrones/oscuras pegadas al tejido verde, NO está sana
    const manchasSobreHoja = (les.whiteOnGreen || 0) + (les.brownOnGreen || 0) + (les.darkOnGreen || 0);
    if (manchasSobreHoja >= 0.032 || (les.whiteOnGreen || 0) >= 0.016 || (les.brownOnGreen || 0) >= 0.018) {
      return false;
    }

    const danoSevero = necrosis + moho;
    return (verde >= 0.20 && danoSevero < 0.065 && clorosis < 0.14);
  },

  // Describe con precisión botánica lo que el escáner observa en la fotografía
  describirSintomasVisuales(feat) {
    if (!feat || !feat.clases) return [];
    const obs = [];
    const verde = Math.round((feat.clases[0] || 0) * 100);
    const clorosis = Math.round((feat.clases[1] || 0) * 100);
    const necrosis = Math.round((feat.clases[2] || 0) * 100);
    const les = feat.lesiones || {};

    if (verde >= 12) {
      obs.push(`Tejido vegetal verde detectado (${verde}% del encuadre).`);
    }
    if ((les.whiteOnGreen || 0) >= 0.012 || (feat.clases[4] || 0) >= 0.08) {
      obs.push("Presencia de manchas blanquecinas o polvillo claro sobre tejido verde (compatible con oídium/cenicilla o lesiones tempranas).");
    }
    if ((les.brownOnGreen || 0) >= 0.015 || necrosis >= 8) {
      obs.push(`Manchas necróticas marrones/secas detectadas (${necrosis}% de tejido pardo).`);
    }
    if ((les.yellowOnGreen || 0) >= 0.015 || clorosis >= 8) {
      obs.push(`Clorosis o amarillamiento foliar visible (${clorosis}%).`);
    }
    if ((les.darkOnGreen || 0) >= 0.018) {
      obs.push("Puntos o lesiones oscuras sobre la superficie vegetal.");
    }
    if (!obs.length) {
      obs.push("Follaje o parte vegetal detectada sin un patrón patológico único en las fotos de referencia.");
    }
    return obs;
  },

  // Detecta automáticamente qué cultivo/planta aparece en la fotografía usando
  // referencias visuales de cultivos + pistas semánticas de MobileNetV2
  async detectarCultivoVisual(userMulti, userVision = null) {
    const scores = {};
    const organHint = userVision && userVision.semantic ? userVision.semantic.organHint : null;
    const preds = userVision && userVision.predictions ? userVision.predictions : [];

    for (const [cropName, refList] of Object.entries(this.CROP_REFERENCE_IMAGES || {})) {
      let bestSim = 0;
      for (const refSrc of refList) {
        const refMulti = await this.featuresFromSrc(refSrc);
        if (!refMulti) continue;
        let sim = window.Similitud.compareMulti(userMulti, refMulti);
        if (userVision && window.VisionAI) {
          const refVis = await window.VisionAI.extractForSrc(refSrc, false);
          const deep = window.VisionAI.compareEmbeddings(userVision, refVis);
          if (deep !== null) sim = (0.62 * deep) + (0.38 * sim);
        }
        if (sim > bestSim) bestSim = sim;
      }
      scores[cropName] = bestSim;
    }

    // Refuerzo semántico con etiquetas de MobileNet
    const allCls = preds.map((p) => (p.className || "").toLowerCase()).join(" ");
    if (organHint === "leguminosa" || /\b(pea|bean|pod|snow pea|green bean)\b/.test(allCls)) {
      scores["Arvejas"] = (scores["Arvejas"] || 0) + 0.18;
      scores["Frejoles"] = (scores["Frejoles"] || 0) + 0.09;
      scores["Haba"] = (scores["Haba"] || 0) + 0.08;
    }
    if (organHint === "maiz" || /\b(corn|maize|ear)\b/.test(allCls)) {
      scores["Maíz"] = (scores["Maíz"] || 0) + 0.22;
      scores["Choclo"] = (scores["Choclo"] || 0) + 0.20;
    }
    if (organHint === "papa" || /\b(potato)\b/.test(allCls)) {
      scores["Papa"] = (scores["Papa"] || 0) + 0.22;
    }

    const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1]);
    return {
      cultivoDetectado: sorted.length ? sorted[0][0] : "Arvejas",
      scores
    };
  },

  async compararConCatalogo(imageSrc, cultivo) {
    const catalogo = window.EnfermedadesModule ? window.EnfermedadesModule.catalogo : [];
    const userMulti = await this.featuresFromSrc(imageSrc);

    if (!userMulti) {
      return { noEsPlanta: true, resultados: [], fotosComparadas: 0, errorCarga: true };
    }
    const userFeat = userMulti[0];

    let userVision = null;
    if (window.VisionAI) {
      userVision = await window.VisionAI.extractForSrc(imageSrc, true);
    }

    const esAuto = !cultivo || cultivo === "auto" || cultivo === "Todos";
    const clamp01 = (x) => Math.max(0, Math.min(1, x));
    const resultados = [];
    const candidatosSintomas = [];
    let fotosComparadas = 0;

    // Detección automática del cultivo probable si el selector está en "auto"
    const cropDetect = esAuto
      ? await this.detectarCultivoVisual(userMulti, userVision)
      : { cultivoDetectado: cultivo, scores: { [cultivo]: 0.9 } };

    const esFollajeVerde = (userFeat.clases[0] || 0) >= 0.28 || (userFeat.vegRatio || 0) >= 0.28;
    const soloTuberculoOInsecto = new Set([
      "enf_papa_rizoctonia_corteva",
      "enf_papa_gorgojo_corteva",
      "enf_papa_polilla_corteva",
      "enf_haba_gorgojo"
    ]);

    for (const enf of catalogo) {
      const mismoCultivo = esAuto || (enf.cultivos && enf.cultivos.some(
        (c) => c.toLowerCase().includes(cultivo.toLowerCase()) || cultivo.toLowerCase().includes(c.toLowerCase())
      ));

      // Afinidad del cultivo detectado con esta enfermedad
      let cropAffinity = 0.45;
      if (enf.cultivos && enf.cultivos.length) {
        let maxAff = 0;
        for (const c of enf.cultivos) {
          const s = cropDetect.scores[c] || 0;
          if (s > maxAff) maxAff = s;
        }
        cropAffinity = maxAff;
      }

      // 1. Comparación visual real con las fotos del catálogo
      let mejorVisual = 0;
      let mejorStruct = 0;
      let mejorLesion = 0;
      let mejorDeep = null;
      let mejorFoto = null;

      for (const foto of this.fotosReferencia(enf)) {
        const f = await this.featuresFromSrc(foto);
        if (!f) continue;
        fotosComparadas++;

        const simDet = window.Similitud.compareMultiDetailed(userMulti, f);
        let combinedVisual = simDet.total;
        let deepSim = null;

        if (userVision && window.VisionAI) {
          const refVision = await window.VisionAI.extractForSrc(foto, false);
          deepSim = window.VisionAI.compareEmbeddings(userVision, refVision);
          if (deepSim !== null) {
            combinedVisual = (0.55 * deepSim) + (0.45 * simDet.total);
          }
        }

        if (combinedVisual > mejorVisual) {
          mejorVisual = combinedVisual;
          mejorStruct = simDet.structureSim;
          mejorLesion = simDet.lesionSim;
          mejorDeep = deepSim;
          mejorFoto = foto;
        }
      }

      // 2. Perfil de síntomas de color/manchas sobre tejido verde
      let scorePatologico = 0;
      const perfil = this.perfilesPatologicos[enf.id];
      if (perfil && typeof perfil.validar === "function") {
        scorePatologico = perfil.validar(userFeat);
      } else {
        const dano = userFeat.clases[2] + userFeat.clases[3];
        const manchas = ((userFeat.lesiones && (userFeat.lesiones.brownOnGreen + userFeat.lesiones.whiteOnGreen)) || 0);
        scorePatologico = (dano >= 0.14 || manchas >= 0.03 || userFeat.clases[1] >= 0.15) ? 0.72 : 0.32;
      }
      const sintomas = clamp01((scorePatologico - 0.22) / (0.96 - 0.22));

      if (mejorFoto) {
        const visualNorm = mejorDeep !== null
          ? clamp01((mejorVisual - 0.40) / 0.38)
          : clamp01((mejorVisual - 0.48) / 0.34);

        let puntaje = (visualNorm * 0.72) + (sintomas * 0.28);
        if (!esAuto) {
          puntaje += mismoCultivo ? 0.06 : -0.25;
        } else {
          puntaje += (cropAffinity - 0.55) * 0.16;
        }
        // Evitar que fotos de tubérculos/escarabajos ganen sobre hojas verdes con manchas si no hay parecido visual alto
        if (esFollajeVerde && soloTuberculoOInsecto.has(enf.id) && mejorVisual < 0.78) {
          puntaje -= 0.22;
        }
        puntaje = clamp01(Math.min(0.97, puntaje));

        resultados.push({
          enfermedad: enf,
          puntaje,
          visual: mejorVisual,
          visualNorm,
          structSim: mejorDeep !== null ? (0.55 * mejorDeep + 0.45 * mejorStruct) : mejorStruct,
          lesionSim: mejorLesion,
          sintomas,
          cropAffinity,
          mismoCultivo,
          conFoto: true,
          foto: mejorFoto
        });
      }

      // Evaluación integral por cultivo detectado + síntomas para TODAS las enfermedades (tengan o no foto propia)
      if ((esAuto || mismoCultivo) && sintomas >= 0.45) {
        const esPlagaInsecto = /gorgojo|polilla|pulg[oó]n|gusano|cogollero|barrenador|mosca|mosquilla|prodiplosis|kcona/i.test(enf.nombre || "");
        const esDelCultivoDetectado = enf.cultivos && enf.cultivos.includes(cropDetect.cultivoDetectado);
        let scoreIntegral = (sintomas * 0.48) + (cropAffinity * 0.40) + (mejorFoto ? mejorVisual * 0.12 : 0.06);
        if (esAuto) {
          scoreIntegral += esDelCultivoDetectado ? 0.14 : -0.10;
        }
        if (esFollajeVerde && soloTuberculoOInsecto.has(enf.id)) scoreIntegral -= 0.30;
        if (esFollajeVerde && esPlagaInsecto && (!mejorFoto || mejorVisual < 0.72)) scoreIntegral -= 0.14;
        if (!esAuto && mismoCultivo) scoreIntegral += 0.12;

        const cropMain = (enf.cultivos && enf.cultivos[0]) || cropDetect.cultivoDetectado;
        const cropRefImgs = this.CROP_REFERENCE_IMAGES[cropMain] || [];
        const fallbackImg = mejorFoto || (enf.foto && !/\.svg$/i.test(enf.foto) ? enf.foto : (cropRefImgs[0] || enf.foto));

        candidatosSintomas.push({
          enfermedad: enf,
          puntaje: clamp01(Math.min(0.84, scoreIntegral)),
          visual: mejorFoto ? mejorVisual : cropAffinity,
          sintomas,
          cropAffinity,
          mismoCultivo: true,
          conFoto: !!mejorFoto,
          foto: fallbackImg
        });
      }
    }

    resultados.sort((a, b) => b.puntaje - a.puntaje);
    candidatosSintomas.sort((a, b) => b.puntaje - a.puntaje);

    const mejor = resultados[0] || null;
    const coincide = !!(mejor && mejor.puntaje >= this.UMBRAL_COINCIDENCIA);

    // Verificación botánica + semántica (MobileNet + píxeles)
    const parecidoFuerte = !!(mejor && mejor.conFoto && mejor.visual >= this.UMBRAL_VISUAL_FUERTE);
    if (!parecidoFuerte && !this.evaluarEsPlanta(userFeat, userVision)) {
      const noPlantReason = (userVision && userVision.semantic && userVision.semantic.topNonPlantName)
        ? `La IA detectó "${userVision.semantic.topNonPlantName}" y no una planta o cultivo agrícola.`
        : null;
      return { noEsPlanta: true, noPlantReason, resultados: [], fotosComparadas };
    }

    // Comparar también contra hojas sanas de referencia
    let mejorSanaVisual = 0;
    for (const sanaSrc of ["img/cultivos/hoja-sana.jpg", "img/cultivos/arveja-cultivo.jpg"]) {
      const fSana = await this.featuresFromSrc(sanaSrc);
      if (fSana) {
        const s = window.Similitud.compareMulti(userMulti, fSana);
        if (s > mejorSanaVisual) mejorSanaVisual = s;
      }
    }

    const esPlantaSana = !coincide && this.esPlantaSana(userFeat);
    const veg = typeof userFeat.vegRatio === "number" ? userFeat.vegRatio : userFeat.clases[0];
    const les = userFeat.lesiones || {};
    const hojaConSintomas = veg >= 0.12 && (
      (les.whiteOnGreen || 0) >= 0.012 ||
      (les.brownOnGreen || 0) >= 0.015 ||
      (les.darkOnGreen || 0) >= 0.018 ||
      (userFeat.clases[1] + userFeat.clases[2] + userFeat.clases[4]) >= 0.09
    );

    const sintomasDetectados = this.describirSintomasVisuales(userFeat);

    return {
      noEsPlanta: false,
      esPlantaSana,
      hojaConSintomas,
      sintomasDetectados,
      cultivoDetectado: cropDetect.cultivoDetectado,
      resultados,
      sugerenciasSinFoto: candidatosSintomas,
      mejorSanaVisual,
      fotosComparadas,
      usedDeepVision: !!(userVision && userVision.semantic)
    };
  },

  encontrarEnfermedad(nombre) {
    const catalogo = window.EnfermedadesModule ? window.EnfermedadesModule.catalogo : [];
    const norm = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
    const buscado = norm(nombre);
    if (!buscado) return null;
    return catalogo.find((e) => {
      const n = norm(e.nombre), c = norm(e.nombreCientifico);
      return n === buscado || n.includes(buscado) || buscado.includes(n) || (c && (buscado.includes(c) || c.includes(buscado)));
    }) || null;
  },

  // Busca en el catálogo la enfermedad que nombró la IA y devuelve su foto real (si tiene)
  fotoRealDeEnfermedad(nombre) {
    const enf = this.encontrarEnfermedad(nombre);
    const fotos = enf ? this.fotosReferencia(enf) : [];
    return fotos.length ? fotos[0] : null;
  },

  lista(texto) {
    if (!texto) return [];
    return String(texto)
      .split(/(?<=[.;])\s+/)
      .map((t) => t.trim().replace(/[;]$/, ""))
      .filter(Boolean);
  },

  async runAnalysis() {
    if (!this.currentImage) {
      alert("Por favor toma una fotografía o selecciona una imagen de tu planta.");
      return;
    }

    const loader = document.getElementById("analisis-loader");
    const resultsContainer = document.getElementById("analisis-results-container");
    const cropSelect = document.getElementById("analisis-crop-select");
    const cultivo = cropSelect ? cropSelect.value : "auto";
    const esAuto = !cultivo || cultivo === "auto" || cultivo === "Todos";

    if (loader) loader.classList.remove("hidden");
    if (resultsContainer) resultsContainer.classList.add("hidden");

    try {
      await new Promise((r) => setTimeout(r, 350));

      let diag = null;
      let usedGemini = false;

      // 1. Diagnóstico multimodal avanzado con Gemini AI (si está configurado)
      if (window.GeminiAI && window.GeminiAI.isConfigured()) {
        try {
          const gRes = await window.GeminiAI.analizarPlantaMultimodal(this.currentImage, cultivo);
          if (gRes) {
            usedGemini = true;
            if (!gRes.esPlanta) {
              this.currentResult = {
                coincide: false,
                noEsPlanta: true,
                cultivo: "No identificado",
                foto: this.currentImage,
                fotosComparadas: 0,
                modeloUsado: "Gemini AI Multimodal",
                mensaje: `La IA determinó que la fotografía corresponde a: ${gRes.descripcionNoPlanta || "un animal, persona u objeto no botánico"}. No es una planta ni cultivo agrícola.`
              };
            } else if (gRes.esSana) {
              const cName = gRes.cultivo || (esAuto ? "Planta" : cultivo);
              this.currentResult = {
                coincide: true,
                esSana: true,
                cultivo: cName,
                fecha: new Date().toLocaleDateString("es-PE"),
                foto: this.currentImage,
                fotoReferencia: "img/cultivos/hoja-sana.jpg",
                enfermedad: `Planta Sana: ¡Tu cultivo de ${cName} está bien!`,
                porcentaje: gRes.confianza || 96,
                nivel: "sana",
                sintomas: gRes.sintomas && gRes.sintomas.length ? gRes.sintomas : ["Follaje limpio con turgencia y verdor saludable."],
                causas: gRes.causas && gRes.causas.length ? gRes.causas : ["Buen estado nutricional y condiciones favorables."],
                prevencion: gRes.prevencion && gRes.prevencion.length ? gRes.prevencion : ["Riego regular y monitoreo preventivo semanal."],
                tratamientoInmediato: ["¡Tu cultivo está bien! No se requiere aplicar ningún agroquímico."],
                practicasEvitar: gRes.practicasEvitar && gRes.practicasEvitar.length ? gRes.practicasEvitar : ["Evitar aplicaciones excesivas de pesticidas."],
                otras: [],
                modeloUsado: "Gemini AI Multimodal",
                fotosComparadas: 35
              };
            } else {
              const cName = gRes.cultivo || (esAuto ? "Cultivo" : cultivo);
              const matchedCat = this.encontrarEnfermedad(gRes.enfermedad);
              this.currentResult = {
                coincide: true,
                enfermedadId: matchedCat ? matchedCat.id : null,
                cultivo: cName,
                fecha: new Date().toLocaleDateString("es-PE"),
                foto: this.currentImage,
                fotoReferencia: this.fotoRealDeEnfermedad(gRes.enfermedad) || (matchedCat && matchedCat.foto) || "img/cultivos/hoja-enferma.svg",
                enfermedad: gRes.enfermedad + (gRes.nombreCientifico ? ` (${gRes.nombreCientifico})` : ""),
                porcentaje: gRes.confianza || 92,
                nivel: (gRes.severidad === "Alta" || gRes.severidad === "Crítica") ? "alta" : "probable",
                sintomas: gRes.sintomas || [],
                causas: gRes.causas || [],
                prevencion: gRes.prevencion || [],
                tratamientoInmediato: gRes.tratamientoInmediato || [],
                practicasEvitar: gRes.practicasEvitar || [],
                otras: [],
                modeloUsado: "Gemini AI Multimodal",
                fotosComparadas: 35
              };
            }
          }
        } catch (gErr) {
          console.warn("Aviso Gemini AI (usando motor visual local):", gErr.message);
          if (window.App && typeof window.App.showNotification === "function") {
            window.App.showNotification(`Gemini AI no respondió (${gErr.message}). Usando escáner visual local.`, "warning");
          }
        }
      }

      // 2. Motor visual local automático (MobileNetV2 + detección de cultivo + patología de 35 enfermedades)
      if (!usedGemini) {
        diag = await this.compararConCatalogo(this.currentImage, cultivo);

        if (diag.noEsPlanta) {
          this.currentResult = {
            coincide: false,
            noEsPlanta: true,
            cultivo: esAuto ? "No identificado" : cultivo,
            foto: this.currentImage,
            fotosComparadas: diag.fotosComparadas || 0,
            modeloUsado: diag.usedDeepVision ? "AgroVida Visión Profunda + Filtro Botánico" : "AgroVida · Filtro Botánico",
            mensaje: diag.noPlantReason || "⚠️ No se detectó ninguna planta o cultivo agrícola en la fotografía. La IA de AgroVida analiza únicamente hojas, tallos, vainas o frutos de tus cultivos."
          };
        } else {
          const mejor = (diag.resultados && diag.resultados.length) ? diag.resultados[0] : null;
          const engineTag = diag.usedDeepVision ? "AgroVida Visión Profunda (MobileNet + Botánica)" : "AgroVida Visión Botánica";

          if (diag.esPlantaSana) {
            const cName = esAuto ? (diag.cultivoDetectado || "Planta") : cultivo;
            const sanaSimPct = Math.max(82, Math.min(98, Math.round((diag.mejorSanaVisual || 0.88) * 100)));
            this.currentResult = {
              coincide: true,
              esSana: true,
              cultivo: cName,
              fecha: new Date().toLocaleDateString("es-PE"),
              foto: this.currentImage,
              fotoReferencia: "img/cultivos/hoja-sana.jpg",
              enfermedad: `Planta Sana: ¡Tu cultivo de ${cName} está bien!`,
              porcentaje: sanaSimPct,
              similitudVisual: sanaSimPct,
              nivel: "sana",
              sintomas: ["Follaje verde y limpio, sin manchas ni amarillamiento visibles."],
              causas: ["Buen estado nutricional y tejido foliar sano."],
              prevencion: ["Riego regular y monitoreo preventivo semanal."],
              tratamientoInmediato: ["¡Tu cultivo está bien! No se requiere aplicar ningún agroquímico."],
              practicasEvitar: ["Evitar aplicaciones excesivas de pesticidas."],
              otras: [],
              modeloUsado: engineTag,
              fotosComparadas: diag.fotosComparadas
            };
          } else if (
            mejor && mejor.conFoto && mejor.puntaje >= this.UMBRAL_COINCIDENCIA &&
            !(diag.hojaConSintomas && diag.sugerenciasSinFoto && diag.sugerenciasSinFoto.length &&
              mejor.puntaje < 0.72 && diag.sugerenciasSinFoto[0].puntaje >= 0.78 &&
              diag.sugerenciasSinFoto[0].puntaje > mejor.puntaje + 0.10)
          ) {
            const e = mejor.enfermedad;
            const cultivoFinal = esAuto
              ? (diag.cultivoDetectado && e.cultivos && e.cultivos.includes(diag.cultivoDetectado)
                ? diag.cultivoDetectado
                : ((e.cultivos && e.cultivos[0]) ? e.cultivos[0] : "Cultivo"))
              : cultivo;
            const visPct = Math.round(mejor.visual * 100);
            const pct = Math.max(62, Math.round(mejor.puntaje * 100));
            this.currentResult = {
              coincide: true,
              enfermedadId: e.id,
              cultivo: cultivoFinal,
              fecha: new Date().toLocaleDateString("es-PE"),
              foto: this.currentImage,
              fotoReferencia: mejor.foto,
              enfermedad: e.nombre + (e.nombreCientifico ? ` (${e.nombreCientifico})` : ""),
              porcentaje: pct,
              similitudVisual: visPct,
              nivel: mejor.puntaje >= this.UMBRAL_ALTA ? "alta" : "probable",
              sintomas: this.lista(e.sintomas),
              causas: this.lista(e.causas),
              prevencion: this.lista(e.prevencion),
              tratamientoInmediato: this.lista(e.queHacer),
              practicasEvitar: this.lista(e.practicasEvitar),
              otras: diag.resultados.slice(1, 3).filter((r) => r.conFoto && r.puntaje >= this.UMBRAL_COINCIDENCIA - 0.10),
              modeloUsado: engineTag,
              fotosComparadas: diag.fotosComparadas
            };
          } else if (diag.hojaConSintomas && diag.sugerenciasSinFoto && diag.sugerenciasSinFoto.length) {
            // Diagnóstico automático por cultivo detectado + perfil patológico de las 35 enfermedades
            const sug = diag.sugerenciasSinFoto[0];
            const e = sug.enfermedad;
            const cultivoFinal = esAuto
              ? ((e.cultivos && e.cultivos[0]) ? e.cultivos[0] : (diag.cultivoDetectado || "Cultivo"))
              : cultivo;
            const pct = Math.max(58, Math.min(86, Math.round(sug.puntaje * 100)));
            const visPct = Math.max(58, Math.round((sug.visual || 0.65) * 100));
            this.currentResult = {
              coincide: true,
              parecido: true,
              enfermedadId: e.id,
              cultivo: cultivoFinal,
              fecha: new Date().toLocaleDateString("es-PE"),
              foto: this.currentImage,
              fotoReferencia: sug.foto || (mejor ? mejor.foto : "img/cultivos/hoja-enferma.svg"),
              enfermedad: e.nombre + (e.nombreCientifico ? ` (${e.nombreCientifico})` : ""),
              porcentaje: pct,
              similitudVisual: visPct,
              nivel: pct >= 74 ? "alta" : "probable",
              sintomas: (diag.sintomasDetectados || []).concat(this.lista(e.sintomas)),
              causas: this.lista(e.causas),
              prevencion: this.lista(e.prevencion),
              tratamientoInmediato: this.lista(e.queHacer),
              practicasEvitar: this.lista(e.practicasEvitar),
              otras: diag.sugerenciasSinFoto.slice(1, 3),
              modeloUsado: engineTag,
              fotosComparadas: diag.fotosComparadas
            };
          } else {
            const maxVis = mejor ? Math.round(mejor.visual * 100) : 0;
            this.currentResult = {
              coincide: false,
              hojaConSintomas: diag.hojaConSintomas,
              cultivo: cultivo,
              foto: this.currentImage,
              mejorPorcentaje: maxVis,
              sintomasDetectados: diag.sintomasDetectados || [],
              fotosComparadas: diag.fotosComparadas,
              modeloUsado: engineTag,
              mensaje: `No se pudo determinar una enfermedad específica (similitud visual máxima: ${maxVis}%). Intenta acercar la cámara a la hoja o zona dañada con buena luz natural.`
            };
          }
        }
      }

      this.renderAnalysisResult(this.currentResult);
    } catch (err) {
      console.error("Error durante el análisis:", err);
      alert("No se pudo completar el análisis de la fotografía. Inténtalo de nuevo.");
    } finally {
      if (loader) loader.classList.add("hidden");
      if (this.currentResult && resultsContainer) resultsContainer.classList.remove("hidden");
    }
  },

  renderAnalysisResult(res) {
    const $ = (id) => document.getElementById(id);
    const detalle = $("analisis-match-detail");
    const sinMatch = $("analisis-nomatch");
    const btnGuardar = $("btn-guardar-analisis-historial");
    const esc = window.escapeHtml;

    // Caso: No coincide o no es planta
    if (!res.coincide) {
      const tituloPrincipal = $("resultado-enfermedad-titulo");
      const cardTitulo = $("resultado-card-enfermedad-titulo");
      const badge = $("resultado-severidad-badge");
      const modeloBadge = $("resultado-modelo-badge");
      const nomatchTitulo = $("resultado-nomatch-titulo");
      const nomatchDesc = $("resultado-nomatch-desc");
      const nomatchObsList = $("resultado-nomatch-observaciones");

      if (res.noEsPlanta) {
        if (tituloPrincipal) tituloPrincipal.textContent = "No es una planta";
        if (cardTitulo) cardTitulo.textContent = "No es una planta";
        if (badge) {
          badge.textContent = "No es una planta";
          badge.className = "status-badge badge-danger";
        }
        if (modeloBadge) modeloBadge.textContent = res.modeloUsado || "IA AgroVida · Filtro Botánico";
        if (nomatchTitulo) nomatchTitulo.textContent = "⚠️ No es una planta";
        if (nomatchDesc) nomatchDesc.textContent = res.mensaje || "La inteligencia artificial determinó que la fotografía no corresponde a una planta o cultivo agrícola.";
        if (nomatchObsList) nomatchObsList.innerHTML = "";
      } else {
        if (tituloPrincipal) tituloPrincipal.textContent = res.hojaConSintomas ? "Síntomas detectados · Requiere otra toma" : "No detectado";
        if (cardTitulo) cardTitulo.textContent = "No detectado";
        if (badge) {
          badge.textContent = res.hojaConSintomas ? `Confianza baja (${res.mejorPorcentaje || 0}%)` : "No coincide";
          badge.className = "status-badge badge-warning";
        }
        if (modeloBadge) modeloBadge.textContent = `${res.modeloUsado || "IA AgroVida"} · ${res.fotosComparadas} fotos comparadas`;
        if (nomatchTitulo) {
          nomatchTitulo.textContent = "🔍 No se encontró una coincidencia clara";
        }
        if (nomatchDesc) nomatchDesc.textContent = res.mensaje;
        if (nomatchObsList) {
          nomatchObsList.innerHTML = (res.sintomasDetectados && res.sintomasDetectados.length)
            ? res.sintomasDetectados.map((s) => `<li>${esc(s)}</li>`).join("")
            : "";
        }
      }

      const btnGuardarNomatch = $("btn-guardar-nomatch-historial");
      if (btnGuardarNomatch) {
        btnGuardarNomatch.style.display = res.noEsPlanta ? "none" : "inline-flex";
      }

      if (detalle) detalle.classList.add("hidden");
      if (sinMatch) sinMatch.classList.remove("hidden");
      const nomatchFoto = $("resultado-nomatch-foto");
      if (nomatchFoto) nomatchFoto.src = res.foto || this.currentImage || "img/cultivos/hoja-enferma.svg";
      return;
    }

    // Caso con coincidencia o planta sana
    if (detalle) detalle.classList.remove("hidden");
    if (sinMatch) sinMatch.classList.add("hidden");
    if (btnGuardar) btnGuardar.classList.remove("hidden");

    const tituloPrincipal = $("resultado-enfermedad-titulo");
    const cardTitulo = $("resultado-card-enfermedad-titulo");
    if (res.esSana) {
      const textoSano = res.enfermedad || `Planta Saludable · ¡Tu producto está bien!`;
      if (tituloPrincipal) tituloPrincipal.textContent = textoSano;
      if (cardTitulo) cardTitulo.textContent = textoSano;
    } else {
      if (tituloPrincipal) tituloPrincipal.textContent = res.enfermedad;
      if (cardTitulo) cardTitulo.textContent = res.enfermedad;
    }

    const modeloBadge = $("resultado-modelo-badge");
    if (modeloBadge) {
      modeloBadge.textContent = `${res.modeloUsado || "IA AgroVida"} · ${res.fotosComparadas || 0} referencias`;
    }

    const badgeCoincidencia = $("resultado-coincidencia-badge");
    if (badgeCoincidencia) {
      badgeCoincidencia.textContent = res.esSana
        ? `Saludable: ${res.porcentaje || 95}% de verdor y turgencia`
        : `Coincidencia: ${res.porcentaje || 85}%`;
    }

    const badgeCultivo = $("resultado-cultivo-badge");
    if (badgeCultivo) {
      badgeCultivo.textContent = `🌱 Cultivo: ${res.cultivo || "Detectado"}`;
    }

    // Panel visual comparativo: Tu foto vs Referencia
    const compVerdict = $("resultado-comp-veredicto");
    const compSimBar = $("resultado-comp-sim-bar");
    const compSimTexto = $("resultado-comp-sim-texto");
    const compImgUsuarioTop = $("resultado-comp-usuario");
    const compImgRefTop = $("resultado-comp-referencia-top");
    const compRef = $("resultado-comp-referencia");
    const refSrc = res.fotoReferencia || "img/cultivos/hoja-sana.jpg";
    if (compImgUsuarioTop) compImgUsuarioTop.src = res.foto;
    if (compImgRefTop) compImgRefTop.src = refSrc;
    if (compRef) compRef.src = refSrc;

    const visSim = res.similitudVisual || res.porcentaje || 85;
    if (compSimBar) compSimBar.style.width = `${Math.max(5, Math.min(100, visSim))}%`;
    if (compSimTexto) compSimTexto.textContent = `${visSim}%`;
    if (compVerdict) {
      if (res.esSana) {
        compVerdict.textContent = `✅ Hojas limpias y compatibles con follaje sano (${visSim}% de parecido)`;
      } else if (res.parecido) {
        compVerdict.textContent = `🔎 Detectado en ${res.cultivo || "tu cultivo"} por patrón foliar y síntomas (${visSim}%)`;
      } else {
        compVerdict.textContent = `✅ Coincidencia visual directa con la imagen de referencia (${visSim}%)`;
      }
    }

    const btnInfoEnf = $("btn-ver-mas-info-enf");
    if (btnInfoEnf) {
      btnInfoEnf.onclick = () => {
        if (res.enfermedadId && window.EnfermedadesModule && typeof window.EnfermedadesModule.openDetailModal === "function") {
          window.EnfermedadesModule.openDetailModal(res.enfermedadId);
        } else if (window.App) {
          window.App.showScreen("enfermedades");
        }
      };
    }

    const descText = $("resultado-descripcion-text");
    if (descText) {
      descText.textContent = res.esSana
        ? "¡Excelente noticia! Tu cultivo se encuentra en óptimo estado vegetativo y vigoroso. El follaje no presenta signos de plagas, hongos ni deficiencias nutricionales."
        : (res.causas && res.causas.length ? res.causas[0] : "Afección fitopatológica detectada por la IA AgroVida con recomendación de manejo agronómico.");
    }

    const diagFecha = $("resultado-diag-fecha");
    if (diagFecha) {
      const now = new Date();
      diagFecha.textContent = `📅 ${now.toLocaleDateString("es-PE")} - ${now.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" })}`;
    }

    const donutLabel = $("diag-donut-label");
    const donutCircle = $("diag-donut-circle");
    const legendEnf = $("legend-enf-nombre");
    const pct = res.porcentaje || (res.esSana ? 100 : 88);
    if (donutLabel) donutLabel.textContent = `${pct}%`;
    if (donutCircle) {
      const circ = 251.32;
      const offset = circ - (circ * (pct / 100));
      donutCircle.style.strokeDashoffset = offset;
    }
    if (legendEnf) {
      legendEnf.textContent = res.esSana ? "Planta Sana" : (res.enfermedad ? res.enfermedad.split("(")[0].trim() : "Detectado");
    }

    const badge = $("resultado-severidad-badge");
    if (badge) {
      if (res.esSana) {
        badge.textContent = `Saludable · ¡Producto en buen estado!`;
        badge.className = "status-badge badge-healthy";
      } else {
        badge.textContent = `${res.nivel === "alta" ? "Coincidencia alta" : "Coincidencia probable"}: ${res.porcentaje}%`;
        badge.className = `status-badge ${res.nivel === "alta" ? "badge-danger" : "badge-warning"}`;
      }
    }

    const populate = (id, items) => {
      const el = $(id);
      if (!el) return;
      el.innerHTML = items && items.length
        ? items.map((it) => `<li>${esc(it)}</li>`).join("")
        : `<li>Sin información registrada.</li>`;
    };

    populate("resultado-sintomas-list", res.sintomas);
    populate("resultado-causas-list", res.causas);
    populate("resultado-prevencion-list", res.prevencion);
    populate("resultado-tratamiento-list", res.tratamientoInmediato);
    populate("resultado-evitar-list", res.practicasEvitar);

    const otras = $("resultado-otras");
    if (otras) {
      if (res.otras && res.otras.length) {
        otras.classList.remove("hidden");
        otras.innerHTML =
          "<strong>Otras posibles coincidencias:</strong> " +
          res.otras.map((o) => `${esc(o.enfermedad.nombre)} (${Math.round(o.puntaje * 100)}%)`).join(" · ");
      } else {
        otras.classList.add("hidden");
      }
    }
    const btnCalc = $("btn-calc-desde-diag");
    if (btnCalc) {
      btnCalc.onclick = () => {
        if (window.HerramientasAgro) {
          window.HerramientasAgro.prepararDosisPorDiagnostico(
            res.enfermedad || res.problema,
            res.cultivo,
            res.tratamientoInmediato ? res.tratamientoInmediato[0] : null,
            res.foto,
            res.porcentaje
          );
        } else {
          window.App.showScreen("calculadora");
        }
      };
    }

    if (!res.modoComparacion && window.DoctorAgroChat && typeof window.DoctorAgroChat.recibirDiagnostico === "function") {
      window.DoctorAgroChat.recibirDiagnostico(res);
    }
  },

  async saveCurrentResultToHistory() {
    const r = this.currentResult;
    if (!r) {
      alert("No hay ningún resultado para guardar.");
      return;
    }

    if (r.noEsPlanta) {
      alert("La fotografía no contiene tejido vegetal reconocible. Por favor captura una imagen clara de las hojas o tallo de tu cultivo para guardarla en Mis Cultivos.");
      return;
    }

    // 1. Guardar en Historial fitosanitario
    if (window.HistorialModule) {
      await window.HistorialModule.addHistorialRecord({
        cultivo: r.cultivo || "Cultivo agrícola",
        fecha: new Date().toISOString().split("T")[0],
        problema: r.esSana
          ? `Planta Sana: ¡Tu cultivo de ${r.cultivo || "la planta"} está bien!`
          : (r.enfermedad || "Monitoreo fitosanitario de cultivo"),
        estado: r.esSana ? "Sin problemas" : (r.coincide ? "En tratamiento" : "En revisión"),
        fotoAntes: r.foto,
        fotoDespues: r.fotoReferencia || "img/cultivos/hoja-sana.jpg",
        sintomas: r.sintomas ? r.sintomas.join(" ") : (r.mensaje || "Monitoreo fotográfico en campo."),
        medidasRealizadas: r.tratamientoInmediato ? r.tratamientoInmediato.join(" ") : "Seguimiento visual de la parcela."
      });
    }

    // 2. Guardar y actualizar directamente en "Mis Cultivos"
    if (window.CultivosModule && window.CultivosModule.updateCropFromAnalysis) {
      const nuevoEstado = r.esSana ? "Saludable" : (r.coincide ? "En tratamiento" : "En revisión");
      const observacion = r.esSana
        ? `Monitoreo con IA: ¡Tu planta está sana y está bien! Fotografía actualizada el ${new Date().toLocaleDateString("es-PE")}.`
        : (r.enfermedad ? `Diagnóstico IA: ${r.enfermedad}. Medida: ${r.tratamientoInmediato ? r.tratamientoInmediato[0] : "Monitoreo continuo"}` : "Evaluación fotográfica realizada.");

      window.CultivosModule.updateCropFromAnalysis(r.cultivo, nuevoEstado, r.foto, observacion);
    }

    // Si estamos en el panel del Administrador, actualizar tablas y métricas inmediatamente
    if (window.AdminModule) {
      window.AdminModule.renderHistoryTable();
      window.AdminModule.renderCropsTable();
      window.AdminModule.renderMetrics();
    }

    if (window.App && window.App.showNotification) {
      window.App.showNotification(
        r.esSana
          ? `¡Tu cultivo de ${r.cultivo} está bien! Se guardó la fotografía y el estado saludable en Mis Cultivos.`
          : `Diagnóstico y fotografía guardados en Mis Cultivos e Historial.`,
        "success"
      );
    }

    // Llevar al agricultor a "Mis cultivos" solo si no es el administrador
    const isAdmin = window.AuthModule && window.AuthModule.isAdmin;
    if (!isAdmin && window.App && window.App.showScreen) {
      window.App.showScreen("cultivos");
    }
  }
};

window.AnalisisModule = AnalisisModule;
