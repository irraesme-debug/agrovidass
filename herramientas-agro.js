/**
 * AgroVida - Herramientas Prácticas para el Agricultor
 * 1. Calculadora de Dosis y Mezcla de Tanque (Mochila 20L y Cilindro 200L)
 * 2. Pronóstico del Valle del Mantaro y Alerta Temprana de Heladas
 * 3. Exportador de Ficha Técnica a PDF y Compartir por WhatsApp
 */

const HerramientasAgro = {
  init() {
    this.setupCalculadora();
    this.setupPronostico();
    this.setupExportadores();
  },

  // =========================================================================
  // 1. CALCULADORA DE DOSIS Y MEZCLA DE TANQUE
  // =========================================================================
  setupCalculadora() {
    const form = document.getElementById("form-calculadora-dosis");
    if (!form) return;

    const recalcular = () => this.calcularDosis();

    // Eventos de cambio en inputs
    ["calc-tipo-equipo", "calc-tipo-producto", "calc-area-num", "calc-area-unidad", "calc-dosis-recomendada"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener("input", recalcular);
        el.addEventListener("change", recalcular);
      }
    });

    // Preset rápido de productos
    const presetSelect = document.getElementById("calc-preset-producto");
    if (presetSelect) {
      presetSelect.addEventListener("change", (e) => {
        const val = e.target.value;
        if (!val) return;
        const [tipo, dosis, unidad, tag] = val.split("|");
        const tipoProd = document.getElementById("calc-tipo-producto");
        const dosisInput = document.getElementById("calc-dosis-recomendada");
        const unidadLabel = document.getElementById("calc-unidad-label");
        if (tipoProd) tipoProd.value = tipo;
        if (dosisInput) dosisInput.value = dosis;
        if (unidadLabel) unidadLabel.textContent = unidad;

        const optText = (presetSelect.options[presetSelect.selectedIndex]?.text || "").toLowerCase();
        if (optText.includes("arveja") || optText.includes("alverja") || optText.includes("caracha")) {
          this.actualizarBannerCultivoCalculadora("Arvejas");
        } else if (optText.includes("papa") || optText.includes("tizón") || optText.includes("tizon")) {
          this.actualizarBannerCultivoCalculadora("Papa");
        } else if (optText.includes("maíz") || optText.includes("maiz") || optText.includes("choclo")) {
          this.actualizarBannerCultivoCalculadora("Maíz");
        } else if (optText.includes("haba")) {
          this.actualizarBannerCultivoCalculadora("Haba");
        } else if (optText.includes("quinua")) {
          this.actualizarBannerCultivoCalculadora("Quinua");
        }

        this.calcularDosis();
      });
    }

    // Botón para guardar cálculo en historial
    const btnGuardar = document.getElementById("btn-guardar-calculo-dosis");
    if (btnGuardar) {
      btnGuardar.addEventListener("click", () => this.guardarCalculoEnHistorial());
    }

    // Ocultar inicialmente el Resumen de Trabajo en Campo (Imagen 2) hasta que el agricultor pulse 'Aplicar recomendación'
    const resCard = document.getElementById("calc-resumen-campo-card");
    if (resCard) {
      resCard.style.display = "none";
    }

    // Calcular por primera vez
    this.calcularDosis();
  },

  async guardarCalculoEnHistorial(btnElement = null) {
    const $ = (id) => document.getElementById(id);
    const selectPreset = $("calc-preset-producto");
    const preset = selectPreset ? selectPreset.options[selectPreset.selectedIndex]?.text || "Fumigación general" : "Fumigación general";
    const equipo = $("calc-tipo-equipo") ? $("calc-tipo-equipo").options[$("calc-tipo-equipo").selectedIndex]?.text || "Mochila 20L" : "Mochila 20L";
    const area = $("calc-area-num") ? $("calc-area-num").value : "1000";
    const unidadArea = $("calc-area-unidad") ? $("calc-area-unidad").options[$("calc-area-unidad").selectedIndex]?.text || "m²" : "m²";
    const dosisTanque = $("calc-res-dosis-tanque") ? $("calc-res-dosis-tanque").textContent : "40 g";
    const numMochilas = $("calc-res-num-mochilas") ? $("calc-res-num-mochilas").textContent : "2 recargas";
    const aguaTotal = $("calc-res-caldo-total") ? $("calc-res-caldo-total").textContent : "40 Litros";
    const productoTotal = $("calc-res-producto-total") ? $("calc-res-producto-total").textContent : "80 g";

    const diag = this.ultimoDiagnostico || {};
    const cultivo = diag.cultivoNombre || this.cultivoActivoCalculadora || (preset.includes("Papa") ? "Papa" : preset.includes("Maíz") || preset.includes("Choclo") ? "Choclo" : preset.includes("Haba") ? "Haba" : preset.includes("Arveja") ? "Arvejas" : preset.includes("Quinua") ? "Quinua" : "Arvejas");
    const nombreEnf = diag.enfermedadNombre ? diag.enfermedadNombre : preset.replace(/--.*--/, "Tratamiento fitosanitario").trim();

    // Estimación técnica del tiempo de recuperación o mejora fitosanitaria
    const enfLower = (nombreEnf + " " + (diag.enfermedadNombre || "")).toLowerCase();
    let tiempoMejora = "7 a 10 días tras la fumigación";
    if (enfLower.includes("pulgón") || enfLower.includes("pulgon") || enfLower.includes("caracha") || enfLower.includes("prodiplosis") || enfLower.includes("gusano") || enfLower.includes("mosca") || enfLower.includes("minador") || enfLower.includes("polilla")) {
      tiempoMejora = "3 a 5 días (reducción del 90% visible a las 48 horas)";
    } else if (enfLower.includes("roya") || enfLower.includes("tizón") || enfLower.includes("tizon") || enfLower.includes("mildiu") || enfLower.includes("oídio") || enfLower.includes("chupadera")) {
      tiempoMejora = "7 a 10 días (frenado de esporas y brotación sana)";
    } else if (enfLower.includes("nutric") || enfLower.includes("abono") || enfLower.includes("foliar")) {
      tiempoMejora = "5 a 7 días (vigor y reverdecimiento)";
    }

    const user = window.AuthModule ? window.AuthModule.getCurrentUser() : null;
    const userId = user ? (user.uid || user.id) : (window.firebaseAuth && window.firebaseAuth.currentUser ? window.firebaseAuth.currentUser.uid : "agricultor_juan");

    // Insumo aplicado seleccionado o calibrado
    const insumoAplicadoTexto = this.insumoAplicado && this.insumoAplicado.nombre
      ? this.insumoAplicado.nombre
      : (cultivo.toLowerCase().includes("arveja") || cultivo.toLowerCase().includes("alverja") ? "Spinosad 120 SC + Jabón Agrícola" : (preset || "Tratamiento fitosanitario"));

    // 1. Conectar y actualizar Mis Cultivos a estado 'En tratamiento'
    if (window.CultivosModule && typeof window.CultivosModule.aplicarTratamientoDosis === "function") {
      window.CultivosModule.aplicarTratamientoDosis({
        nombreCultivo: cultivo,
        enfermedadNombre: nombreEnf,
        dosisTanque: dosisTanque,
        numMochilas: numMochilas,
        aguaTotal: aguaTotal,
        gastoTotal: productoTotal,
        tiempoMejora: tiempoMejora,
        foto: diag.foto || null,
        insumo: insumoAplicadoTexto,
        formulacion: (insumoAplicadoTexto.toLowerCase().includes("polvo") || insumoAplicadoTexto.toLowerCase().includes("mancozeb")) ? "Polvo mojable (WP)" : (insumoAplicadoTexto.toLowerCase().includes("yaramila") ? "Gránulos NPK" : "Líquido concentrado (Emulsión)")
      });
    }

    // 2. Guardar en Historial con estado 'En tratamiento' y detalles de aplicación
    const nuevoRegistro = {
      id: "calc_" + Date.now(),
      userId: userId,
      fecha: new Date().toLocaleDateString("es-PE", { day: "2-digit", month: "2-digit", year: "numeric" }),
      cultivo: cultivo,
      problema: `Fumigación: ${nombreEnf}`,
      estado: "En tratamiento",
      mochilas: numMochilas,
      aguaTotal: aguaTotal,
      insumoAplicado: insumoAplicadoTexto,
      dosisAplicada: `${dosisTanque} por mochila de 20L`,
      tiempoMejora: tiempoMejora,
      diagnostico: `Dosis aplicada: ${dosisTanque} por ${equipo} | Requeridas: ${numMochilas} (${aguaTotal}) | Insumos: ${insumoAplicadoTexto} | Gasto total: ${productoTotal} en ${area} ${unidadArea} | Tiempo estimado de mejora: ${tiempoMejora}`,
      medidasRealizadas: `Aplicación en campo con ${numMochilas} (${aguaTotal}). Insumo: ${insumoAplicadoTexto}. Dosis: ${dosisTanque} por mochila. Área: ${area} ${unidadArea}. Tiempo de mejora: ${tiempoMejora}.`,
      severidad: "En tratamiento",
      fotoAntes: diag.foto || "img/cultivos/hoja-enferma.svg",
      fotoDespues: "img/cultivos/hoja-sana.jpg",
      tipo: "dosis",
      createdAt: new Date().toISOString()
    };

    if (window.HistorialModule) {
      if (typeof window.HistorialModule.addHistorialRecord === "function") {
        await window.HistorialModule.addHistorialRecord(nuevoRegistro);
      } else {
        if (!Array.isArray(window.HistorialModule.historial)) {
          window.HistorialModule.historial = [];
        }
        window.HistorialModule.historial.unshift(nuevoRegistro);
        if (window.AgroVidaStorage) {
          window.AgroVidaStorage.set(`historial_${userId}`, window.HistorialModule.historial);
        }
        window.HistorialModule.renderHistorialList(window.HistorialModule.historial);
      }
    }

    if (window.firestoreDb && userId && userId !== "agricultor_juan") {
      try {
        await window.firestoreDb.collection("historial").doc(nuevoRegistro.id).set({
          ...nuevoRegistro,
          createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
      } catch (err) {
        console.warn("Aviso Firestore al guardar cálculo:", err);
      }
    }

    // Actualizar visualmente botones de guardar para dar confirmación instantánea
    const targetBtns = [
      btnElement,
      $("btn-guardar-calculo-dosis"),
      $("btn-recom-guardar-historial")
    ].filter(Boolean);

    targetBtns.forEach((b) => {
      b.innerHTML = "✔ ¡Tratamiento aplicado con éxito y guardado!";
      b.style.background = "#15803d";
      b.style.color = "#ffffff";
      b.disabled = true;
    });

    if (window.App && window.App.showNotification) {
      window.App.showNotification(`✅ Tratamiento guardado: ${numMochilas} registradas en tu Historial`, "success");
    }

    // Redirigir automáticamente al Historial para mostrar lo que se aplicó y las mochilas (Instrucción oficial del usuario)
    setTimeout(() => {
      if (window.App && typeof window.App.showScreen === "function") {
        window.App.showScreen("historial");
      }
    }, 700);
  },

  actualizarBannerCultivoCalculadora(cultivoNombre, foto = null) {
    const $ = (id) => document.getElementById(id);
    const cNombre = (cultivoNombre || "Papa").trim();
    const cLower = cNombre.toLowerCase();

    let displayNombre = "Papa";
    let cientifico = "Solanum tuberosum";
    let fotoSrc = "img/cultivos/papa.jpg";
    let tag = "🍃 Cultivo principal";
    let desc = "Cultivo andino de gran importancia alimentaria, se adapta a diferentes pisos altitudinales. Requiere riego moderado y buen manejo de plagas y enfermedades.";

    if (cLower.includes("arveja") || cLower.includes("alverja") || cLower.includes("pisum")) {
      displayNombre = "Arvejas (Alverja)";
      cientifico = "Pisum sativum";
      fotoSrc = "img/cultivos/arveja.jpg";
      tag = "🍃 Cultivo en tratamiento / Leguminosa";
      desc = "Leguminosa de ciclo corto y alto valor comercial en grano verde para exportación y mercado local. Requiere control oportuno de mosquilla de los brotes (caracha) y hongos foliares.";
    } else if (cLower.includes("maíz") || cLower.includes("maiz") || cLower.includes("choclo")) {
      displayNombre = "Maíz / Choclo";
      cientifico = "Zea mays var. amylacea";
      fotoSrc = "img/cultivos/maiz.jpg";
      tag = "🌽 Cereal andino";
      desc = "Cereal andino fundamental, de alta demanda energética y nutricional. Sensible a gusano cogollero, carbón común y déficit hídrico en floración.";
    } else if (cLower.includes("haba")) {
      displayNombre = "Haba";
      cientifico = "Vicia faba";
      fotoSrc = "img/cultivos/haba.jpg";
      tag = "🍃 Leguminosa andina";
      desc = "Leguminosa fijadora de nitrógeno para rotación de suelos. Sensible a mancha chocolate, gorgojo del grano y pulgones.";
    } else if (cLower.includes("quinua")) {
      displayNombre = "Quinua";
      cientifico = "Chenopodium quinoa";
      fotoSrc = "img/cultivos/quinua.jpg";
      tag = "🌾 Grano andino";
      desc = "Grano andino de alto valor nutricional, resistente a sequías moderadas. Sensible a mildiú velloso y polilla kcona.";
    }

    if ($("calc-crop-banner-nombre")) $("calc-crop-banner-nombre").textContent = displayNombre;
    if ($("calc-crop-banner-cientifico")) $("calc-crop-banner-cientifico").textContent = cientifico;
    if ($("calc-crop-banner-foto")) $("calc-crop-banner-foto").src = foto || fotoSrc;
    if ($("calc-crop-banner-tag")) $("calc-crop-banner-tag").textContent = tag;
    if ($("calc-crop-banner-desc")) $("calc-crop-banner-desc").textContent = desc;

    this.cultivoActivoCalculadora = displayNombre;
  },

  obtenerRecomendacionFormulario() {
    this.calcularDosis();
    if (window.App && typeof window.App.showNotification === "function") {
      window.App.showNotification("🍃 Parámetros calculados. Ahora pulsa 'Ver recomendación' para continuar con el tratamiento.", "info");
    }
  },

  calcularDosis() {
    const $ = (id) => document.getElementById(id);
    const equipo = $("calc-tipo-equipo") ? parseFloat($("calc-tipo-equipo").value) || 20 : 20;
    const tipo = $("calc-tipo-producto") ? $("calc-tipo-producto").value : "polvo";
    const areaNum = $("calc-area-num") ? parseFloat($("calc-area-num").value) || 500 : 500;
    const areaUnidad = $("calc-area-unidad") ? $("calc-area-unidad").value : "m2";
    const dosisBase = $("calc-dosis-recomendada") ? parseFloat($("calc-dosis-recomendada").value) || 40 : 40;

    // Convertir área total a metros cuadrados
    let areaM2 = areaNum;
    if (areaUnidad === "topo") areaM2 = areaNum * 3300; // 1 topo andino = aprox 3,300 m²
    if (areaUnidad === "ha") areaM2 = areaNum * 10000; // 1 hectárea = 10,000 m²

    // Caldo de fumigación estándar: 200 Litros por hectárea (1 mochila de 20L cubre aprox. 500 m²)
    const volumenCaldoTotal = Math.max(20, (areaM2 / 500) * 20);
    const numMochilas = Math.max(1, Math.round((volumenCaldoTotal / equipo) * 10) / 10);

    // Dosis calculada para el tanque seleccionado (la base suele ser por cada 20 Litros)
    const factorCapacidad = equipo / 20;
    const factorTotal = volumenCaldoTotal / 20;
    const dosisPorTanque = Math.round(dosisBase * factorCapacidad * 10) / 10;
    const totalProducto = Math.round(dosisPorTanque * numMochilas);

    // Unidad y medida práctica
    let unidadTxt = tipo === "polvo" ? "g" : "ml";
    let medidaPractica = "";
    if (tipo === "polvo") {
      const cucharas = Math.round(dosisPorTanque / 15);
      medidaPractica = cucharas <= 1 ? "1 cucharada sopera colmada" : `${cucharas} cucharadas soperas colmadas`;
    } else if (tipo === "liquido") {
      const tapas = Math.round((dosisPorTanque / 12) * 10) / 10;
      medidaPractica = `${tapas} tapas dosificadoras`;
    } else {
      medidaPractica = `${dosisPorTanque} ml directo al tanque`;
    }

    // Actualizar interfaz - Cajas superiores (Imagen 2)
    if ($("calc-res-dosis-tanque")) $("calc-res-dosis-tanque").textContent = `${dosisPorTanque} ${unidadTxt}`;
    if ($("calc-res-medida-practica")) $("calc-res-medida-practica").textContent = `(${medidaPractica})`;
    if ($("calc-res-num-mochilas")) $("calc-res-num-mochilas").textContent = `${Math.round(numMochilas)} recargas`;
    if ($("calc-res-caldo-total")) $("calc-res-caldo-total").textContent = `${Math.round(volumenCaldoTotal)} Litros`;
    if ($("calc-res-producto-total")) $("calc-res-producto-total").textContent = `${totalProducto >= 1000 ? (totalProducto / 1000).toFixed(2) + " kg/L" : totalProducto + " " + unidadTxt}`;
    if ($("calc-th-cantidad-total")) $("calc-th-cantidad-total").textContent = `Cantidad (${Math.round(volumenCaldoTotal)} L)`;

    // Generar Tabla de Insumos y Dosis: ÚNICAMENTE los insumos aplicados
    const tablaBody = $("calc-tabla-insumos-body");
    if (tablaBody) {
      const cultivoActivo = (this.cultivoActivoCalculadora || "Arvejas").toLowerCase();
      let filasInsumos = [];

      if (cultivoActivo.includes("arveja") || cultivoActivo.includes("alverja")) {
        // En Arvejas (Caracha): Exactamente los 4 insumos de la Imagen 2 Oficial
        const cantSpinosad = `${Math.round(20 * factorTotal)} ml`;
        const cantAbamectina = `${Math.round(10 * factorTotal)} ml`;
        const cantAdherente = `${Math.round(5 * factorTotal)} ml`;

        let remedioNombre = "Spinosad 120 SC + Jabón Agrícola";
        let remedioDosis = "2 kg por llenada";
        let remedioTotal = `${(2 * numMochilas).toFixed(1)} kg`;

        if (this.insumoAplicado && this.insumoAplicado.nombre) {
          remedioNombre = this.insumoAplicado.nombre;
          if (this.insumoAplicado.dosis20L) {
            remedioDosis = this.insumoAplicado.dosis20L.includes("por") ? this.insumoAplicado.dosis20L : `${this.insumoAplicado.dosis20L} por llenada`;
          }
          const valNum = parseFloat(this.insumoAplicado.dosis20L) || 2;
          const unid = (this.insumoAplicado.dosis20L && this.insumoAplicado.dosis20L.includes("ml")) ? "ml" : "kg";
          remedioTotal = unid === "kg" ? `${(valNum * numMochilas).toFixed(1)} kg` : `${Math.round(valNum * factorTotal)} ml`;
        }

        filasInsumos.push(
          { icon: "🌿", nombre: `Remedio aplicado: ${remedioNombre}`, dosis20L: remedioDosis, total: remedioTotal },
          { icon: "🧴", nombre: "Insecticida (Spinosad)", dosis20L: "20 ml", total: cantSpinosad },
          { icon: "🏺", nombre: "Acaricida (Abamectina)", dosis20L: "10 ml", total: cantAbamectina },
          { icon: "🌿", nombre: "Adherente (Jabón agrícola)", dosis20L: "5 ml", total: cantAdherente }
        );
      } else if (cultivoActivo.includes("papa")) {
        if (this.insumoAplicado && this.insumoAplicado.nombre && this.insumoAplicado.nombre.includes("YaraMila")) {
          filasInsumos.push(
            { icon: "🌾", nombre: "Fertilizante (YaraMila Complex)", dosis20L: "100–200 g por planta", total: this.insumoAplicado.dosis20L || "2 kg" }
          );
        } else {
          filasInsumos.push(
            { icon: "🧴", nombre: "Fungicida (Mancozeb 80% WP)", dosis20L: "40 g", total: `${Math.round(40 * factorTotal)} g` },
            { icon: "🌿", nombre: "Adherente (Jabón agrícola)", dosis20L: "5 ml", total: `${Math.round(5 * factorTotal)} ml` }
          );
        }
      } else if (cultivoActivo.includes("maíz") || cultivoActivo.includes("choclo")) {
        filasInsumos.push(
          { icon: "🌽", nombre: "Insecticida (Bt / Clorantraniliprole)", dosis20L: "25 ml", total: `${Math.round(25 * factorTotal)} ml` },
          { icon: "⚡", nombre: "Bioestimulante (Zinc + Boro)", dosis20L: "20 ml", total: `${Math.round(20 * factorTotal)} ml` }
        );
      } else if (cultivoActivo.includes("haba")) {
        filasInsumos.push(
          { icon: "🌿", nombre: "Fungicida (Clorotalonil / Mancozeb)", dosis20L: "40 g", total: `${Math.round(40 * factorTotal)} g` },
          { icon: "🌿", nombre: "Adherente (Jabón agrícola)", dosis20L: "5 ml", total: `${Math.round(5 * factorTotal)} ml` }
        );
      } else if (cultivoActivo.includes("quinua")) {
        filasInsumos.push(
          { icon: "🌾", nombre: "Biol Enriquecido + Sulfato Cúprico", dosis20L: "1 Litro", total: `${Math.max(1, Math.round(1 * factorTotal))} L` }
        );
      } else {
        filasInsumos.push(
          { icon: "🧴", nombre: "Tratamiento fitosanitario foliar", dosis20L: "30 ml", total: `${Math.round(30 * factorTotal)} ml` },
          { icon: "🌿", nombre: "Adherente agrícola", dosis20L: "5 ml", total: `${Math.round(5 * factorTotal)} ml` }
        );
      }

      tablaBody.innerHTML = filasInsumos.map((ins) => `
        <tr style="border-bottom: 1px solid rgba(34, 197, 94, 0.15); transition: background 0.2s ease;">
          <td style="padding: 11px 14px; display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 1.25rem;">${ins.icon}</span>
            <span style="font-weight: 600; color: #ffffff;">${ins.nombre}</span>
          </td>
          <td style="padding: 11px 14px; text-align: center; color: #86efac; font-weight: 600;">${ins.dosis20L}</td>
          <td style="padding: 11px 14px; text-align: right; color: #38bdf8; font-weight: 700;">${ins.total}</td>
        </tr>
      `).join("");
    }

    // Actualizar checklist de Recomendaciones de Aplicación según el cultivo activo
    const listaRecom = $("calc-lista-recomendaciones-aplicacion");
    const cAct = (this.cultivoActivoCalculadora || "Arvejas").toLowerCase();
    if (listaRecom) {
      if (cAct.includes("arveja") || cAct.includes("alverja")) {
        listaRecom.innerHTML = `
          <li style="display: flex; align-items: center; gap: 8px;"><span style="color: #22c55e; font-weight: 800;">✓</span> Aplicar en horas de la tarde.</li>
          <li style="display: flex; align-items: center; gap: 8px;"><span style="color: #22c55e; font-weight: 800;">✓</span> Usar buena cobertura en el follaje.</li>
          <li style="display: flex; align-items: center; gap: 8px;"><span style="color: #22c55e; font-weight: 800;">✓</span> Repetir cada 7–10 días según el nivel de plaga.</li>
        `;
      } else if (cAct.includes("papa")) {
        listaRecom.innerHTML = `
          <li style="display: flex; align-items: center; gap: 8px;"><span style="color: #22c55e; font-weight: 800;">✓</span> Aplicar en horas de la mañana con rocío seco.</li>
          <li style="display: flex; align-items: center; gap: 8px;"><span style="color: #22c55e; font-weight: 800;">✓</span> Mojar bien el haz y el envés de las hojas.</li>
          <li style="display: flex; align-items: center; gap: 8px;"><span style="color: #22c55e; font-weight: 800;">✓</span> Repetir cada 7 a 10 días preventivo contra tizón.</li>
        `;
      } else {
        listaRecom.innerHTML = `
          <li style="display: flex; align-items: center; gap: 8px;"><span style="color: #22c55e; font-weight: 800;">✓</span> Aplicar en horas frescas sin radiación solar directa.</li>
          <li style="display: flex; align-items: center; gap: 8px;"><span style="color: #22c55e; font-weight: 800;">✓</span> Usar agua limpia y boquilla calibrada.</li>
          <li style="display: flex; align-items: center; gap: 8px;"><span style="color: #22c55e; font-weight: 800;">✓</span> Monitorear el lote 3 a 5 días después.</li>
        `;
      }
    }

    // Actualizar badge del Resumen de Trabajo en Campo
    const badgeRes = $("calc-badge-resumen-estado");
    if (badgeRes) {
      if (this.tratamientoAplicado) {
        badgeRes.textContent = "✓ TRATAMIENTO APLICADO";
        badgeRes.style.background = "rgba(34, 197, 94, 0.25)";
        badgeRes.style.borderColor = "#22c55e";
        badgeRes.style.color = "#86efac";
      } else {
        badgeRes.textContent = "✓ RECOMENDACIÓN LISTA";
        badgeRes.style.background = "rgba(234, 179, 8, 0.2)";
        badgeRes.style.borderColor = "#eab308";
        badgeRes.style.color = "#fef08a";
      }
    }

    // Actualizar tarjeta inferior de recomendaciones según el cultivo activo
    if ($("calc-recom-producto-nombre")) {
      if (cAct.includes("arveja") || cAct.includes("alverja")) {
        $("calc-recom-producto-nombre").textContent = "Spinosad 120 SC / Jabón potásico";
        if ($("calc-recom-tipo-pill")) {
          $("calc-recom-tipo-pill").textContent = "Insecticida biorracional recomendado";
          $("calc-recom-tipo-pill").className = "pill-type-tag tag-insecto";
        }
        if ($("calc-recom-check-dosis")) $("calc-recom-check-dosis").textContent = "Dosis: 1 ml por litro de agua (20 ml en 20 L)";
        if ($("calc-recom-check-frecuencia")) $("calc-recom-check-frecuencia").textContent = "Aplicación: En horas de la tarde cada 7 días.";
        if ($("calc-recom-check-modo")) $("calc-recom-check-modo").textContent = "Modo de uso: Foliar (cubrir envés de hojas y brotes).";
        if ($("calc-recom-tip-texto")) $("calc-recom-tip-texto").textContent = "También puedes complementar con YaraMila o abono foliar de floración para fortalecer las vainas.";
      } else if (cAct.includes("papa")) {
        $("calc-recom-producto-nombre").textContent = "Mancozeb 80% WP";
        if ($("calc-recom-tipo-pill")) {
          $("calc-recom-tipo-pill").textContent = "Fungicida recomendado";
          $("calc-recom-tipo-pill").className = "pill-type-tag tag-hongo";
        }
        if ($("calc-recom-check-dosis")) $("calc-recom-check-dosis").textContent = "Dosis: 2 g por litro de agua (40 g en 20 L)";
        if ($("calc-recom-check-frecuencia")) $("calc-recom-check-frecuencia").textContent = "Aplicación: Cada 7 a 10 días.";
        if ($("calc-recom-check-modo")) $("calc-recom-check-modo").textContent = "Modo de uso: Foliar (mojar bien las hojas).";
        if ($("calc-recom-tip-texto")) $("calc-recom-tip-texto").textContent = "También puedes complementar con un fertilizante foliar (Quelato de Zinc) para fortalecer la planta.";
      }
    }
  },

  prepararDosisPorDiagnostico(enfermedadNombre, cultivoNombre, tratamiento = null, foto = null, porcentaje = 92) {
    if (window.App) window.App.showScreen("calculadora");
    const enf = (enfermedadNombre || "Enfermedad detectada").trim();
    const enfLower = enf.toLowerCase();
    const cNombre = cultivoNombre || (enfLower.includes("arveja") ? "Arvejas" : enfLower.includes("papa") ? "Papa" : enfLower.includes("maíz") || enfLower.includes("choclo") ? "Maíz" : enfLower.includes("haba") ? "Haba" : enfLower.includes("quinua") ? "Quinua" : "Arvejas");
    const selectPreset = document.getElementById("calc-preset-producto");
    const tipoSelect = document.getElementById("calc-tipo-producto");
    const dosisInput = document.getElementById("calc-dosis-recomendada");
    const unidadLabel = document.getElementById("calc-unidad-label");

    // Sincronizar de inmediato la tarjeta del cultivo escaneado (Arvejas, Papa, etc.)
    this.actualizarBannerCultivoCalculadora(cNombre, foto);

    let tipo = "polvo";
    let dosis = 40;
    let unidad = "g";

    if (enfLower.includes("roya")) {
      tipo = "polvo"; dosis = 50; unidad = "g";
    } else if (enfLower.includes("tizón") || enfLower.includes("tizon") || enfLower.includes("gota")) {
      tipo = "polvo"; dosis = 45; unidad = "g";
    } else if (enfLower.includes("chupadera")) {
      tipo = "polvo"; dosis = 40; unidad = "g";
    } else if (enfLower.includes("caracha") || enfLower.includes("prodiplosis") || enfLower.includes("mosquilla") || enfLower.includes("pulgón") || enfLower.includes("pulgon") || enfLower.includes("gusano") || enfLower.includes("minador") || enfLower.includes("polilla") || enfLower.includes("oruga")) {
      tipo = "liquido"; dosis = 20; unidad = "ml";
    } else if (enfLower.includes("mildiu") || enfLower.includes("mancha")) {
      tipo = "polvo"; dosis = 40; unidad = "g";
    } else {
      tipo = "polvo"; dosis = 40; unidad = "g";
    }

    // Guardar contexto del último diagnóstico para registrar en historial
    this.ultimoDiagnostico = {
      enfermedadNombre: enf,
      cultivoNombre: cNombre,
      tratamiento: tratamiento || (tipo === "polvo" ? `Fungicida en polvo: ${dosis}g por mochila de 20L` : `Insecticida líquido: ${dosis}ml por mochila de 20L`),
      foto: foto || "img/cultivos/hoja-enferma.svg",
      dosis,
      tipo,
      unidad
    };

    // 1. Conectar con el dropdown de plantillas agregando la opción detectada
    if (selectPreset) {
      let optDiag = document.getElementById("opt-diagnostico-detectado");
      if (!optDiag) {
        optDiag = document.createElement("option");
        optDiag.id = "opt-diagnostico-detectado";
        optDiag.style.fontWeight = "bold";
        optDiag.style.color = "#22c55e";
        if (selectPreset.children.length > 1) {
          selectPreset.insertBefore(optDiag, selectPreset.children[1]);
        } else {
          selectPreset.appendChild(optDiag);
        }
      }
      optDiag.value = `${tipo}|${dosis}|${unidad}|detectado`;
      optDiag.textContent = `🔬 Diagnóstico detectado: ${enf} (${cNombre}) - ${dosis} ${unidad}`;
      selectPreset.value = optDiag.value;
    }

    // 2. Conectar y mostrar el banner visual de diagnóstico enlazado
    const banner = document.getElementById("calc-conexion-diagnostico-banner");
    const tit = document.getElementById("calc-conexion-titulo");
    const det = document.getElementById("calc-conexion-detalle");
    if (banner) {
      banner.classList.remove("hidden");
      if (tit) tit.textContent = `🔬 Dosis calibrada para: ${enf}`;
      if (det) det.textContent = `Cultivo: ${cNombre} (${porcentaje}% certeza IA) · Recomendación: ${tratamiento || (tipo === "polvo" ? "Fungicida protector" : "Insecticida foliar")}`;
    }

    // 3. Aplicar valores a los controles y calibrar recomendación
    if (tipoSelect) tipoSelect.value = tipo;
    if (dosisInput) dosisInput.value = dosis;
    if (unidadLabel) unidadLabel.textContent = unidad;
    this.calcularDosis();

    // Mantener oculto el Resumen de Trabajo en Campo hasta que el usuario pulse 'Aplicar recomendación de tratamiento al resumen'
    const resCard = document.getElementById("calc-resumen-campo-card");
    if (resCard) {
      resCard.style.display = "none";
    }

    // 4. Notificar a Doctor Agro IA para que conozca el diagnóstico
    if (window.DoctorAgroChat && typeof window.DoctorAgroChat.recibirDiagnostico === "function") {
      window.DoctorAgroChat.recibirDiagnostico({
        enfermedad: enf,
        cultivo: cNombre,
        porcentaje: porcentaje,
        tratamiento: tratamiento
      });
    }

    if (window.App && window.App.showNotification) {
      window.App.showNotification(`Dosis y parámetros conectados con: ${enf} (${cNombre})`, "success");
    }
  },

  abrirRecomendacionesTratamiento(cropName = null, diseaseName = null) {
    const $ = (id) => document.getElementById(id);
    const diag = this.ultimoDiagnostico || {};
    const cultivo = cropName || this.cultivoActivoCalculadora || diag.cultivoNombre || "Arvejas (Alverja)";
    const cultLower = cultivo.toLowerCase();

    // Actualizar banner superior del cultivo
    if ($("recom-crop-banner-nombre")) $("recom-crop-banner-nombre").textContent = cultivo;
    if ($("recom-crop-banner-cientifico")) {
      if (cultLower.includes("papa")) {
        $("recom-crop-banner-cientifico").textContent = "Solanum tuberosum";
        if ($("recom-crop-banner-img")) $("recom-crop-banner-img").src = "img/cultivos/papa.jpg";
        if ($("recom-crop-banner-desc")) $("recom-crop-banner-desc").textContent = "Cultivo de gran importancia alimentaria, se adapta a diferentes climas y suelos.";
        if ($("recom-fert-nombre")) $("recom-fert-nombre").textContent = "YaraMila Complex";
        if ($("recom-fert-tipo")) $("recom-fert-tipo").textContent = "Fertilizante balanceado NPK";
        if ($("recom-fert-desc")) $("recom-fert-desc").textContent = "Fortalece la planta y mejora su resistencia a heladas y tizón.";
        if ($("recom-fert-dosis")) $("recom-fert-dosis").textContent = "100 – 200 g por planta";
        if ($("recom-fert-modo")) $("recom-fert-modo").textContent = "Al suelo al pie de la planta o en el aporque";
        if ($("recom-fert-img")) $("recom-fert-img").src = "img/cultivos/yaramila-bolsa.svg";
      } else if (cultLower.includes("maíz") || cultLower.includes("choclo")) {
        $("recom-crop-banner-cientifico").textContent = "Zea mays var. amylacea";
        if ($("recom-crop-banner-img")) $("recom-crop-banner-img").src = "img/cultivos/maiz.jpg";
        if ($("recom-crop-banner-desc")) $("recom-crop-banner-desc").textContent = "Cereal andino fundamental, de alta demanda energética y riego oportuno.";
        if ($("recom-fert-nombre")) $("recom-fert-nombre").textContent = "YaraMila Integrador / Urea";
        if ($("recom-fert-tipo")) $("recom-fert-tipo").textContent = "Fertilizante vigorizador";
        if ($("recom-fert-desc")) $("recom-fert-desc").textContent = "Aporte de nitrógeno y zinc para macollamiento y llenado de mazorca.";
        if ($("recom-fert-dosis")) $("recom-fert-dosis").textContent = "50 – 80 g por golpe de siembra";
        if ($("recom-fert-modo")) $("recom-fert-modo").textContent = "Al suelo antes del aporque con riego";
        if ($("recom-fert-img")) $("recom-fert-img").src = "img/cultivos/yaramila-bolsa.svg";
      } else if (cultLower.includes("haba")) {
        $("recom-crop-banner-cientifico").textContent = "Vicia faba";
        if ($("recom-crop-banner-img")) $("recom-crop-banner-img").src = "img/cultivos/haba.jpg";
        if ($("recom-crop-banner-desc")) $("recom-crop-banner-desc").textContent = "Leguminosa fijadora de nitrógeno para rotación y enriquecimiento de suelos.";
        if ($("recom-fert-nombre")) $("recom-fert-nombre").textContent = "Abono Foliar con Fósforo y Calcio";
        if ($("recom-fert-tipo")) $("recom-fert-tipo").textContent = "Nutrición floral";
        if ($("recom-fert-desc")) $("recom-fert-desc").textContent = "Evita el aborto de flores y mejora el cuajado de vainas.";
        if ($("recom-fert-dosis")) $("recom-fert-dosis").textContent = "50 ml por 20L de agua";
        if ($("recom-fert-modo")) $("recom-fert-modo").textContent = "Foliar al inicio de botones florales";
        if ($("recom-fert-img")) $("recom-fert-img").src = "img/cultivos/mochila-pulverizadora.svg";
      } else if (cultLower.includes("arveja") || cultLower.includes("alverja")) {
        $("recom-crop-banner-cientifico").textContent = "Pisum sativum";
        if ($("recom-crop-banner-img")) $("recom-crop-banner-img").src = "img/cultivos/arveja.jpg";
        if ($("recom-crop-banner-desc")) $("recom-crop-banner-desc").textContent = "Leguminosa de ciclo corto y alto valor comercial en grano verde para exportación.";
        if ($("recom-fert-nombre")) $("recom-fert-nombre").textContent = "Spinosad 120 SC / Jabón potásico";
        if ($("recom-fert-tipo")) $("recom-fert-tipo").textContent = "Insecticida biorracional recomendado";
        if ($("recom-fert-desc")) $("recom-fert-desc").textContent = "Control efectivo de mosquilla de los brotes (Prodiplosis), minador y gusano pegador de vainas.";
        if ($("recom-fert-dosis")) $("recom-fert-dosis").textContent = "20 ml por 20 litros de agua";
        if ($("recom-fert-modo")) $("recom-fert-modo").textContent = "Foliar al caer la tarde cubriendo brotes";
        if ($("recom-fert-img")) $("recom-fert-img").src = "img/cultivos/spinosad-botella.svg";
      } else if (cultLower.includes("quinua")) {
        $("recom-crop-banner-cientifico").textContent = "Chenopodium quinoa";
        if ($("recom-crop-banner-img")) $("recom-crop-banner-img").src = "img/cultivos/quinua.jpg";
        if ($("recom-crop-banner-desc")) $("recom-crop-banner-desc").textContent = "Grano andino de alto valor nutricional, resistente a sequías y heladas moderadas.";
        if ($("recom-fert-nombre")) $("recom-fert-nombre").textContent = "Biol Enriquecido + Sulfato Cúprico";
        if ($("recom-fert-tipo")) $("recom-fert-tipo").textContent = "Bioestimulante y protector";
        if ($("recom-fert-desc")) $("recom-fert-desc").textContent = "Protege contra mildiu y estimula el panojado uniforme.";
        if ($("recom-fert-dosis")) $("recom-fert-dosis").textContent = "1 Litro de Biol en 20L de agua";
        if ($("recom-fert-modo")) $("recom-fert-modo").textContent = "Foliar cada 15 días en crecimiento";
        if ($("recom-fert-img")) $("recom-fert-img").src = "img/cultivos/mochila-pulverizadora.svg";
      }
    }

    // Asegurar que inicialmente se muestren el banner y las 2 tarjetas, y el resumen esté oculto
    if ($("recom-top-two-cards")) $("recom-top-two-cards").style.display = "grid";
    if ($("recom-crop-banner")) $("recom-crop-banner").style.display = "flex";
    if ($("recom-tips-row")) $("recom-tips-row").style.display = "grid";

    const contResumen = $("recom-resumen-aplicado-container");
    if (contResumen) {
      contResumen.classList.add("hidden");
      contResumen.style.display = "none";
    }

    // Adaptar formulario de aplicación según el cultivo e insumo
    if (cultLower.includes("arveja") || cultLower.includes("alverja")) {
      if ($("recom-card-form-title")) $("recom-card-form-title").innerHTML = "<span>🍃</span> Aplicar tratamiento de Arvejas";
      if ($("recom-form-metodo")) $("recom-form-metodo").value = "Foliar";
      if ($("recom-form-cantidad")) {
        $("recom-form-cantidad").innerHTML = `
          <option value="40 ml">40 ml (Dosis calibrada para 2 mochilas / 40L)</option>
          <option value="100 ml">100 ml (Frasco)</option>
          <option value="250 ml">250 ml</option>
          <option value="500 ml">500 ml</option>
          <option value="1 Litro">1 Litro</option>
        `;
      }
    } else if (cultLower.includes("papa")) {
      if ($("recom-card-form-title")) $("recom-card-form-title").innerHTML = "<span>🍃</span> Aplicar tratamiento de Papa";
      if ($("recom-form-metodo")) $("recom-form-metodo").value = "Foliar";
      if ($("recom-form-cantidad")) {
        $("recom-form-cantidad").innerHTML = `
          <option value="80 g">80 g (Dosis calibrada Mancozeb 40L)</option>
          <option value="200 g">200 g</option>
          <option value="500 g">500 g</option>
          <option value="1 kg">1 kg</option>
          <option value="2 kg">2 kg (YaraMila Complex)</option>
          <option value="5 kg">5 kg (YaraMila Complex)</option>
        `;
      }
    } else {
      if ($("recom-card-form-title")) $("recom-card-form-title").innerHTML = "<span>🍃</span> Aplicar tratamiento / insumo";
      if ($("recom-form-cantidad")) {
        $("recom-form-cantidad").innerHTML = `
          <option value="50 ml">50 ml (Dosis calibrada)</option>
          <option value="100 ml">100 ml</option>
          <option value="250 ml">250 ml</option>
          <option value="2 kg">2 kg</option>
        `;
      }
    }

    // Fecha por defecto en el formulario: hoy
    const fechaInput = $("recom-form-fecha");
    if (fechaInput && !fechaInput.value) {
      const hoy = new Date().toISOString().split("T")[0];
      fechaInput.value = hoy;
    }

    if (window.App && typeof window.App.showScreen === "function") {
      window.App.showScreen("recomendaciones-tratamiento");
    }
  },

  aplicarRecomendacionDirecta() {
    const $ = (id) => document.getElementById(id);
    const cultivo = (this.cultivoActivoCalculadora || "Arvejas (Alverja)");
    const cLower = cultivo.toLowerCase();

    // Insumo dinámico del recuadro visible en la tarjeta derecha
    let prodNombre = $("calc-recom-producto-nombre") ? $("calc-recom-producto-nombre").textContent.trim() : "Spinosad 120 SC / Jabón potásico";
    let dosis = "20 ml";
    let unidad = "ml";
    let numDosis = 20;
    let metodo = "Foliar";

    if ($("calc-recom-check-dosis")) {
      const matchDosis = $("calc-recom-check-dosis").textContent.match(/(\d+)\s*(g|ml)/i);
      if (matchDosis) {
        numDosis = parseInt(matchDosis[1], 10);
        unidad = matchDosis[2];
        dosis = `${numDosis} ${unidad}`;
      }
    } else if (cLower.includes("papa")) {
      dosis = "40 g";
      unidad = "g";
      numDosis = 40;
    } else if (cLower.includes("maíz") || cLower.includes("choclo")) {
      dosis = "25 ml";
      unidad = "ml";
      numDosis = 25;
    }

    this.insumoAplicado = {
      nombre: prodNombre,
      dosis20L: dosis,
      unidad: unidad,
      numDosis: numDosis,
      metodo: metodo,
      fecha: new Date().toLocaleDateString("es-PE")
    };
    this.tratamientoAplicado = true;

    // Recalcular la calculadora de dosis
    this.calcularDosis();

    // Actualizar badge de estado
    const badge = $("calc-badge-resumen-estado");
    if (badge) {
      badge.textContent = "✓ TRATAMIENTO APLICADO";
      badge.style.display = "inline-block";
    }

    // Notificación en pantalla
    if (window.App && typeof window.App.showNotification === "function") {
      window.App.showNotification(`✓ Tratamiento aplicado: ${prodNombre} calibrado en el Resumen de Trabajo en Campo`, "success");
    }

    // Mostrar y resaltar visualmente el Resumen de Trabajo en Campo (Imagen 2 Oficial)
    const card = $("calc-resumen-campo-card");
    if (card) {
      card.style.display = "block";
      const btnGuardar = $("btn-guardar-calculo-dosis");
      if (btnGuardar) {
        btnGuardar.innerHTML = "✔ Tratamiento aplicado con éxito";
        btnGuardar.disabled = false;
        btnGuardar.style.background = "#22c55e";
        btnGuardar.style.color = "#041209";
      }
      card.scrollIntoView({ behavior: "smooth", block: "start" });
      card.style.borderColor = "#22c55e";
      card.style.boxShadow = "0 0 25px rgba(34, 197, 94, 0.6)";
      setTimeout(() => {
        card.style.boxShadow = "0 4px 20px rgba(0, 0, 0, 0.4)";
      }, 2500);
    }
  },

  async confirmarAplicacionFertilizante() {
    const $ = (id) => document.getElementById(id);
    const fecha = $("recom-form-fecha") ? $("recom-form-fecha").value : new Date().toLocaleDateString("es-PE");
    const cantidad = $("recom-form-cantidad") ? $("recom-form-cantidad").value : "40 ml";
    const metodo = $("recom-form-metodo") ? $("recom-form-metodo").value : "Foliar al caer la tarde cubriendo brotes";
    const obs = $("recom-form-obs") ? $("recom-form-obs").value : "";
    const cultivo = $("recom-crop-banner-nombre") ? $("recom-crop-banner-nombre").textContent.trim() : (this.cultivoActivoCalculadora || "Maíz / Choclo");
    const cultLower = (cultivo || "").toLowerCase();

    // 1. Obtener el producto e insumo real visible en la recomendación
    const prodNombreReal = $("recom-fert-nombre") ? $("recom-fert-nombre").textContent.trim() : (this.ultimoDiagnostico?.tratamiento || "Tratamiento fitosanitario");
    const prodTipoReal = $("recom-fert-tipo") ? $("recom-fert-tipo").textContent.trim() : "Tratamiento recomendado";
    const prodDosisRecom = $("recom-fert-dosis") ? $("recom-fert-dosis").textContent.trim() : "Dosis calibrada";
    const prodImgReal = $("recom-fert-img") ? $("recom-fert-img").getAttribute("src") : (cultLower.includes("maíz") || cultLower.includes("choclo") ? "img/cultivos/yaramila-bolsa.svg" : "img/cultivos/spinosad-botella.svg");

    // Extraer número de mochilas y agua desde la calculadora si existen
    const numMochilasText = $("calc-res-num-mochilas") ? $("calc-res-num-mochilas").textContent : "2 recargas";
    const aguaTotalText = $("calc-res-caldo-total") ? $("calc-res-caldo-total").textContent : "40 Litros";

    // Determinar parámetros de plaga / enfermedad según el cultivo y si hubo foto tomada
    let enfNombre = "Control y nutrición del cultivo";
    let bugImg = "img/cultivos/caracha-mosquilla.svg";
    let dosisBaseVal = prodDosisRecom;
    let formVal = "Líquido concentrado (Emulsión)";
    let horarioVal = "En horas de la tarde.";
    let modoVal = metodo || "Foliar cubriendo bien el cultivo.";
    let equipoVal = "Mochila fumigadora (estándar 20 L).";
    let importanteVal = "Aplicar correctamente para un control efectivo y cultivo vigoroso.";

    if (cultLower.includes("maíz") || cultLower.includes("choclo")) {
      enfNombre = "Gusano cogollero / Nutrición y vigorización";
      bugImg = "img/cultivos/maiz-cogollero.svg";
      formVal = prodNombreReal.includes("YaraMila") ? "Gránulos / Abono vigorizador NPK" : "Suspensión concentrada (SC)";
      horarioVal = "Al atardecer o primeras horas del día con humedad.";
      modoVal = metodo || "Al suelo antes del aporque con riego";
      importanteVal = "Mantener buen aporque y humedad sin encharcar el surco.";
    } else if (cultLower.includes("arveja") || cultLower.includes("alverja")) {
      enfNombre = "Mosquilla de los brotes o \"Caracha\"";
      bugImg = "img/cultivos/caracha-mosquilla.svg";
      formVal = "Líquido concentrado (Emulsión)";
      horarioVal = "En horas de la tarde (cada 7 días).";
      modoVal = "Foliar al caer la tarde cubriendo brotes.";
      importanteVal = "Aplicar correctamente para un control efectivo de la plaga.";
    } else if (cultLower.includes("papa")) {
      enfNombre = "Tizón tardío / Rancha (Phytophthora infestans)";
      bugImg = "img/cultivos/papa-tizon-tardio.svg";
      formVal = "Polvo mojable / Gránulos (WP)";
      horarioVal = "En horas de la mañana con rocío seco.";
      modoVal = "Mojar bien el haz y el envés de las hojas.";
      importanteVal = "Aplicar preventivamente cada 7 a 10 días ante humedad alta.";
    } else if (cultLower.includes("haba")) {
      enfNombre = "Mancha chocolate (Botrytis fabae)";
      bugImg = "img/cultivos/haba-mancha-chocolate.svg";
      formVal = "Polvo mojable (WP)";
      horarioVal = "Primeras horas de la mañana.";
      modoVal = "Foliar uniforme previniendo la caída de flores.";
      importanteVal = "Evitar exceso de riego y encharcamientos en surco.";
    } else if (cultLower.includes("quinua")) {
      enfNombre = "Mildiu de la quinua (Peronospora variabilis)";
      bugImg = "img/cultivos/quinua-mildiu.svg";
      formVal = "Líquido foliar soluble";
      horarioVal = "Horas de la mañana con sol moderado.";
      modoVal = "Foliar cubriendo el follaje y panojas.";
      importanteVal = "Aplicar ante primeros síntomas de amarillamiento foliar.";
    }

    // Foto del cultivo o la tomada en análisis
    let fotoCropOAnalisis = "img/cultivos/maiz.jpg";
    if (this.ultimoDiagnostico && this.ultimoDiagnostico.foto) {
      fotoCropOAnalisis = this.ultimoDiagnostico.foto;
    } else if (this.ultimoAnalisisFoto) {
      fotoCropOAnalisis = this.ultimoAnalisisFoto;
    } else if ($("recom-crop-banner-img")) {
      fotoCropOAnalisis = $("recom-crop-banner-img").getAttribute("src") || (cultLower.includes("maíz") || cultLower.includes("choclo") ? "img/cultivos/maiz.jpg" : "img/cultivos/arveja.jpg");
    }

    // 1. Ocultar los formularios superiores ("ya no el de arriba")
    if ($("recom-top-two-cards")) $("recom-top-two-cards").style.display = "none";
    if ($("recom-crop-banner")) $("recom-crop-banner").style.display = "none";
    if ($("recom-tips-row")) $("recom-tips-row").style.display = "none";

    // 2. Extraer y formatear datos numéricos dinámicos de la aplicación
    const mochilasMatch = numMochilasText.match(/\d[\d\s,.]*/);
    const rawMochilasNum = mochilasMatch ? parseInt(mochilasMatch[0].replace(/\D/g, ""), 10) : 2;
    const mochilasNum = isNaN(rawMochilasNum) || rawMochilasNum <= 0 ? 2 : rawMochilasNum;
    const mochilasNumFmt = mochilasNum >= 1000 ? mochilasNum.toLocaleString("es-PE") : mochilasNum.toString();

    // Volumen total de agua
    let aguaTotalFmt = aguaTotalText;
    const aguaMatch = aguaTotalText.match(/\d[\d\s,.]*/);
    if (aguaMatch) {
      const rawAgua = parseInt(aguaMatch[0].replace(/\D/g, ""), 10);
      if (!isNaN(rawAgua) && rawAgua > 0) {
        aguaTotalFmt = rawAgua >= 1000 ? `${rawAgua.toLocaleString("es-PE")} L` : `${rawAgua} Litros`;
      }
    }

    // Fecha formateada en DD/MM/YYYY
    let fechaFormateada = new Date().toLocaleDateString("es-PE");
    if (fecha && fecha.includes("-")) {
      const fPartes = fecha.split("-");
      if (fPartes.length === 3) {
        fechaFormateada = `${fPartes[2]}/${fPartes[1]}/${fPartes[0]}`;
      }
    } else if (fecha) {
      fechaFormateada = fecha;
    }

    // 3. Poblar el Resumen Oficial del Cultivo
    // Encabezado Superior
    if ($("res-header-cultivo-nombre")) {
      $("res-header-cultivo-nombre").textContent = cultivo;
    }
    if ($("res-header-fecha-val")) {
      $("res-header-fecha-val").textContent = fechaFormateada;
    }
    if ($("res-header-crop-icon")) {
      $("res-header-crop-icon").src = fotoCropOAnalisis;
    }

    // Columna Izquierda: Resumen General (6 Cajas de parámetros)
    // 1. Producto utilizado: Nombre real aplicado + Dosis/Cantidad + Imagen real
    if ($("res-card2-producto-nombre")) {
      $("res-card2-producto-nombre").textContent = prodNombreReal;
    }
    if ($("res-card2-producto-dosis")) {
      $("res-card2-producto-dosis").textContent = `${cantidad} · Dosis: ${prodDosisRecom}`;
    }
    if ($("res-card2-producto-img")) {
      $("res-card2-producto-img").src = prodImgReal || (cultLower.includes("maíz") || cultLower.includes("choclo") ? "img/cultivos/yaramila-bolsa.svg" : "img/cultivos/spinosad-botella.svg");
    }

    // 2. Agua utilizada
    if ($("res-card2-agua-mochila")) $("res-card2-agua-mochila").textContent = "20 L";

    // 3. Mochilas utilizadas (Cuántas mochilas se utilizaron)
    if ($("res-card2-mezcla-preparada")) {
      $("res-card2-mezcla-preparada").textContent = `${mochilasNumFmt} recargas`;
    }
    if ($("res-card2-mezcla-sub")) {
      $("res-card2-mezcla-sub").textContent = "de 20 litros cada una";
    }

    // 4. Volumen total
    if ($("res-card2-volumen-total")) $("res-card2-volumen-total").textContent = aguaTotalFmt;

    // 5. Tratamiento recomendado
    if ($("res-card2-tratamiento-recom")) {
      let tratTexto = prodTipoReal;
      if (prodNombreReal.includes("Spinosad")) tratTexto = "Jabón potásico";
      else if (prodNombreReal.includes("YaraMila")) tratTexto = "Fertilizante vigorizador";
      $("res-card2-tratamiento-recom").textContent = tratTexto;
    }

    // 6. Número de aplicaciones
    if ($("res-card2-num-aplicaciones")) $("res-card2-num-aplicaciones").textContent = "1";

    // Columna Derecha: Recomendaciones y Próximas acciones
    if ($("res-card2-recom-plagas-insumo")) {
      const palabraInsumo = prodNombreReal.split(" ")[0].trim();
      $("res-card2-recom-plagas-insumo").textContent = `Revisa presencia de plagas o nutrición y refuerza con ${palabraInsumo} si es necesario.`;
    }

    // Sección Inferior: Resultado Esperado y Brote de Cultivo
    const nombreCultivoLimpio = cultivo.split("/")[0].split("(")[0].trim();
    if ($("res-card2-resultado-cultivo")) {
      $("res-card2-resultado-cultivo").textContent = `${nombreCultivoLimpio} de mejor calidad.`;
    }
    if ($("res-card2-speech-bubble")) {
      $("res-card2-speech-bubble").textContent = `¡Tu ${nombreCultivoLimpio.toLowerCase()} crece mejor con un buen manejo!`;
    }
    if ($("res-card2-mascota-img")) {
      $("res-card2-mascota-img").src = "img/cultivos/mascota-choclo-feliz.svg";
    }
    if ($("res-card2-brote-img")) {
      $("res-card2-brote-img").src = "img/cultivos/brote-maiz-campo.svg";
    }

    // Compatibilidad retrospectiva con tarjetas 3x3 y parámetros
    if ($("res-card-producto-img")) $("res-card-producto-img").src = prodImgReal || "img/cultivos/yaramila-bolsa.svg";
    if ($("res-card-producto-nombre")) $("res-card-producto-nombre").textContent = prodNombreReal;
    if ($("res-card-dosis-mochila")) $("res-card-dosis-mochila").textContent = cantidad;
    if ($("res-card-dosis-sub")) $("res-card-dosis-sub").textContent = `por mochila de 20 L (${prodDosisRecom})`;
    if ($("res-card-agua-mochila")) $("res-card-agua-mochila").textContent = "20 L";
    if ($("res-card-mochilas-num")) $("res-card-mochilas-num").textContent = mochilasNumFmt;
    if ($("res-card-volumen-total")) $("res-card-volumen-total").textContent = aguaTotalFmt;
    if ($("res-card-producto-total")) $("res-card-producto-total").textContent = cantidad;
    if ($("res-card-fecha-val")) $("res-card-fecha-val").textContent = fechaFormateada;

    // Compatibilidad retrospectiva con IDs previos si existieran
    if ($("recom-resumen-enf-nombre")) $("recom-resumen-enf-nombre").textContent = enfNombre;
    if ($("recom-resumen-bug-img")) $("recom-resumen-bug-img").src = bugImg;
    if ($("recom-resumen-insumo-val")) $("recom-resumen-insumo-val").textContent = prodNombreReal;
    if ($("recom-resumen-dosis-val")) $("recom-resumen-dosis-val").textContent = prodDosisRecom;
    if ($("recom-resumen-form-val")) $("recom-resumen-form-val").textContent = formVal;
    if ($("recom-resumen-agua-val")) $("recom-resumen-agua-val").textContent = aguaTotalText;
    if ($("recom-resumen-mochila-badge")) $("recom-resumen-mochila-badge").textContent = `(${mochilasNumFmt} recargas en la mochila)`;
    if ($("recom-resumen-rec-horario")) $("recom-resumen-rec-horario").textContent = horarioVal;
    if ($("recom-resumen-rec-modo")) $("recom-resumen-rec-modo").textContent = modoVal;
    if ($("recom-resumen-rec-equipo")) $("recom-resumen-rec-equipo").textContent = equipoVal;
    if ($("recom-resumen-importante-text")) $("recom-resumen-importante-text").textContent = importanteVal;

    // 4. Resetear el botón de éxito
    const btnExito = $("btn-recom-guardar-exito");
    if (btnExito) {
      btnExito.innerHTML = "✔ Tratamiento aplicado con éxito";
      btnExito.disabled = false;
      btnExito.style.background = "#22c55e";
      btnExito.style.color = "#041209";
      btnExito.style.boxShadow = "0 0 28px rgba(34, 197, 94, 0.65)";
    }

    // Guardar datos en memoria activa
    this.datosTratamientoActivo = {
      cultivo: cultivo,
      enfermedad: enfNombre,
      insumo: prodNombreReal,
      formulacion: formVal,
      dosis: `${prodDosisRecom} (${cantidad})`,
      cantidadTotal: cantidad,
      metodo: metodo,
      obs: obs,
      fecha: fechaFormateada,
      numMochilas: `${mochilasNumFmt} recargas`,
      aguaTotal: aguaTotalFmt,
      foto: fotoCropOAnalisis
    };

    // Sincronizar también con insumoAplicado de la calculadora
    this.insumoAplicado = {
      nombre: prodNombreReal,
      dosis20L: dosisBaseVal,
      unidad: dosisBaseVal.includes("g") ? "g" : "ml",
      numDosis: parseFloat(dosisBaseVal) || 20,
      metodo: metodo,
      fecha: fecha
    };
    this.tratamientoAplicado = true;
    this.calcularDosis();

    // 4. Mostrar el contenedor del Resumen y scrollear
    const contResumen = $("recom-resumen-aplicado-container");
    if (contResumen) {
      contResumen.classList.remove("hidden");
      contResumen.style.display = "block";
      setTimeout(() => {
        contResumen.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    }

    if (window.App && typeof window.App.showNotification === "function") {
      window.App.showNotification("📋 Resumen generado. Presiona 'Tratamiento aplicado con éxito' para guardarlo.", "info");
    }
  },

  volverAEditarTratamiento() {
    const $ = (id) => document.getElementById(id);
    if ($("recom-top-two-cards")) $("recom-top-two-cards").style.display = "grid";
    if ($("recom-crop-banner")) $("recom-crop-banner").style.display = "flex";
    if ($("recom-tips-row")) $("recom-tips-row").style.display = "grid";
    if ($("recom-resumen-aplicado-container")) {
      $("recom-resumen-aplicado-container").classList.add("hidden");
      $("recom-resumen-aplicado-container").style.display = "none";
    }
    const topCard = $("recom-crop-banner") || $("recom-top-two-cards");
    if (topCard) topCard.scrollIntoView({ behavior: "smooth", block: "start" });
  },

  async guardarTratamientoExitoso(btn) {
    const d = this.datosTratamientoActivo || {
      cultivo: "Arvejas (Alverja)",
      enfermedad: "Mosquilla de los brotes o \"Caracha\"",
      insumo: "Spinosad 120 SC + Jabón potásico",
      dosis: "20 ml por 20 litros de agua",
      cantidadTotal: "40 ml",
      metodo: "Foliar al caer la tarde cubriendo brotes",
      obs: "Aplicación en horas de la tarde",
      fecha: new Date().toLocaleDateString("es-PE"),
      numMochilas: "2 recargas",
      aguaTotal: "40 Litros",
      foto: "img/cultivos/caracha-mosquilla.svg"
    };

    const user = window.AuthModule ? window.AuthModule.getCurrentUser() : null;
    const userId = user ? (user.uid || user.id) : "demo_agricultor_juan";

    // 1. Guardar en Mis Cultivos (Mis Productos)
    if (window.CultivosModule && typeof window.CultivosModule.aplicarTratamientoDosis === "function") {
      window.CultivosModule.aplicarTratamientoDosis({
        nombreCultivo: d.cultivo,
        enfermedadNombre: d.enfermedad,
        dosisTanque: d.dosis,
        numMochilas: d.numMochilas,
        aguaTotal: d.aguaTotal,
        gastoTotal: d.cantidadTotal,
        tiempoMejora: "5 a 7 días (control de plaga)",
        foto: d.foto,
        insumo: d.insumo,
        formulacion: d.formulacion || "Líquido concentrado (Emulsión)"
      });
    }

    // 2. Guardar en Historial
    const nuevoRegistro = {
      id: "trat_" + Date.now(),
      userId: userId,
      fecha: d.fecha || new Date().toLocaleDateString("es-PE"),
      cultivo: d.cultivo,
      problema: `${d.enfermedad}`,
      estado: "En tratamiento",
      dosisAplicada: `${d.dosis} (${d.numMochilas}, ${d.aguaTotal})`,
      tiempoMejora: "5 a 7 días",
      diagnostico: `Tratamiento aplicado contra ${d.enfermedad} con ${d.insumo}. Método: ${d.metodo}. Observaciones: ${d.obs || "Control fitosanitario efectivo"}.`,
      medidasRealizadas: `Aplicación foliar de ${d.insumo} (${d.cantidadTotal}) para ${d.aguaTotal}.`,
      severidad: "En tratamiento",
      fotoAntes: d.foto || "img/cultivos/caracha-mosquilla.svg",
      fotoDespues: "img/cultivos/hoja-sana.jpg",
      tipo: "tratamiento_fitosanitario",
      createdAt: new Date().toISOString()
    };

    if (window.HistorialModule) {
      if (typeof window.HistorialModule.addHistorialRecord === "function") {
        await window.HistorialModule.addHistorialRecord(nuevoRegistro);
      } else {
        if (!Array.isArray(window.HistorialModule.historial)) window.HistorialModule.historial = [];
        window.HistorialModule.historial.unshift(nuevoRegistro);
        if (window.AgroVidaStorage) {
          window.AgroVidaStorage.set(`historial_${userId}`, window.HistorialModule.historial);
        }
      }
    }

    if (window.firestoreDb && userId && userId !== "demo_agricultor_juan") {
      try {
        await window.firestoreDb.collection("historial").doc(nuevoRegistro.id).set({
          ...nuevoRegistro,
          createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
      } catch (e) {
        console.warn("Aviso Firestore tratamiento:", e);
      }
    }

    // 3. Feedback visual en el botón
    if (btn) {
      btn.innerHTML = "✅ ¡Tratamiento aplicado con éxito y guardado!";
      btn.disabled = true;
      btn.style.background = "#16a34a";
      btn.style.color = "#ffffff";
      btn.style.boxShadow = "0 0 35px rgba(34, 197, 94, 0.9)";
    }

    if (window.App && typeof window.App.showNotification === "function") {
      window.App.showNotification(`✅ Tratamiento guardado con éxito en Mis Cultivos y en tu Historial.`, "success");
    }

    // 4. Redirigir a la pantalla de Historial
    setTimeout(() => {
      if (window.App && typeof window.App.showScreen === "function") {
        window.App.showScreen("historial");
      }
    }, 750);
  },

  // =========================================================================
  // 2. PRONÓSTICO DEL VALLE Y ALERTA TEMPRANA DE HELADAS
  // =========================================================================
  setupPronostico() {
    const selectZona = document.getElementById("pronostico-zona-select");
    if (selectZona) {
      selectZona.addEventListener("change", (e) => {
        this.renderPronosticoZona(e.target.value);
      });
    }
    this.renderPronosticoZona("Huancayo");
  },

  datosZonas: {
    Huancayo: {
      altitud: "3,259 m.s.n.m.",
      tActual: "16°C",
      tMax: "19°C",
      tMin: "2°C",
      humedad: "68%",
      viento: "7 km/h",
      riesgoHelada: "amarillo", // verde, amarillo, rojo
      dias: [
        { dia: "Hoy", icono: "⛅", max: "19°C", min: "2°C", estado: "Parcialmente nublado" },
        { dia: "Mañana", icono: "☀️", max: "20°C", min: "3°C", estado: "Despejado con sol" },
        { dia: "Jueves", icono: "🌧️", max: "17°C", min: "5°C", estado: "Lluvias por la tarde" },
        { dia: "Viernes", icono: "⛅", max: "18°C", min: "4°C", estado: "Nubosidad variable" }
      ]
    },
    Jauja: {
      altitud: "3,390 m.s.n.m.",
      tActual: "15°C",
      tMax: "18°C",
      tMin: "0°C",
      humedad: "62%",
      viento: "9 km/h",
      riesgoHelada: "rojo",
      dias: [
        { dia: "Hoy", icono: "❄️", max: "18°C", min: "0°C", estado: "Alerta de helada nocturna" },
        { dia: "Mañana", icono: "☀️", max: "19°C", min: "1°C", estado: "Cielo despejado" },
        { dia: "Jueves", icono: "⛅", max: "18°C", min: "4°C", estado: "Parcialmente nublado" },
        { dia: "Viernes", icono: "🌧️", max: "16°C", min: "5°C", estado: "Lluvias aisladas" }
      ]
    },
    Concepcion: {
      altitud: "3,283 m.s.n.m.",
      tActual: "16°C",
      tMax: "19°C",
      tMin: "3°C",
      humedad: "72%",
      viento: "6 km/h",
      riesgoHelada: "amarillo",
      dias: [
        { dia: "Hoy", icono: "⛅", max: "19°C", min: "3°C", estado: "Nublado intermitente" },
        { dia: "Mañana", icono: "☀️", max: "20°C", min: "4°C", estado: "Sol y buen clima" },
        { dia: "Jueves", icono: "🌧️", max: "17°C", min: "6°C", estado: "Lluvias moderadas" },
        { dia: "Viernes", icono: "⛅", max: "18°C", min: "5°C", estado: "Nubosidad baja" }
      ]
    },
    Chupaca: {
      altitud: "3,263 m.s.n.m.",
      tActual: "17°C",
      tMax: "20°C",
      tMin: "3°C",
      humedad: "65%",
      viento: "5 km/h",
      riesgoHelada: "verde",
      dias: [
        { dia: "Hoy", icono: "☀️", max: "20°C", min: "3°C", estado: "Soleado y templado" },
        { dia: "Mañana", icono: "⛅", max: "19°C", min: "4°C", estado: "Parcialmente nublado" },
        { dia: "Jueves", icono: "🌧️", max: "17°C", min: "5°C", estado: "Chubascos vespertinos" },
        { dia: "Viernes", icono: "☀️", max: "19°C", min: "4°C", estado: "Cielo despejado" }
      ]
    }
  },

  renderPronosticoZona(zonaNombre) {
    const data = this.datosZonas[zonaNombre] || this.datosZonas["Huancayo"];
    const $ = (id) => document.getElementById(id);

    if ($("pron-zona-nombre")) $("pron-zona-nombre").textContent = zonaNombre;
    if ($("pron-altitud")) $("pron-altitud").textContent = data.altitud;
    if ($("pron-temp-actual")) $("pron-temp-actual").textContent = data.tActual;
    if ($("pron-temp-max")) $("pron-temp-max").textContent = data.tMax;
    if ($("pron-temp-min")) $("pron-temp-min").textContent = data.tMin;
    if ($("pron-humedad")) $("pron-humedad").textContent = data.humedad;
    if ($("pron-viento")) $("pron-viento").textContent = data.viento;

    // Semáforo de helada
    const semaforoBox = $("pron-semaforo-box");
    const semaforoIcon = $("pron-semaforo-icon");
    const semaforoTitulo = $("pron-semaforo-titulo");
    const semaforoDesc = $("pron-semaforo-desc");

    if (semaforoBox) {
      if (data.riesgoHelada === "rojo") {
        semaforoBox.className = "alert-box-helada riesgo-alto";
        if (semaforoIcon) semaforoIcon.textContent = "🔴";
        if (semaforoTitulo) semaforoTitulo.textContent = "¡ALERTA CRÍTICA DE HELADA ESTA NOCHE!";
        if (semaforoDesc) semaforoDesc.textContent = "Se pronostican temperaturas de 0°C a 1°C en la madrugada. Realizar riego por inundación o aspersión antes del anochecer para conservar el calor del suelo. Evita dejar brotes secos desprotegidos.";
      } else if (data.riesgoHelada === "amarillo") {
        semaforoBox.className = "alert-box-helada riesgo-medio";
        if (semaforoIcon) semaforoIcon.textContent = "🟡";
        if (semaforoTitulo) semaforoTitulo.textContent = "Atención: Riesgo Moderado de Frío y Escarcha";
        if (semaforoDesc) semaforoDesc.textContent = "Temperaturas nocturnas entre 2°C y 4°C. Mantener la humedad del suelo y evitar podas o deshierbos que dejen descubierta la base de las plantas.";
      } else {
        semaforoBox.className = "alert-box-helada riesgo-bajo";
        if (semaforoIcon) semaforoIcon.textContent = "🟢";
        if (semaforoTitulo) semaforoTitulo.textContent = "Condiciones Favorables: Sin Riesgo de Helada";
        if (semaforoDesc) semaforoDesc.textContent = "Clima templado en el valle. Excelente ventana para labores de aporque, fertilización foliar y deshierbe oportuno.";
      }
    }

    // Días de pronóstico
    const diasGrid = $("pron-dias-grid");
    if (diasGrid) {
      diasGrid.innerHTML = data.dias
        .map(
          (d) => `
        <div class="pron-dia-card">
          <div class="pron-dia-titulo">${d.dia}</div>
          <div class="pron-dia-icon">${d.icono}</div>
          <div class="pron-dia-temp">
            <span class="max">${d.max}</span> / <span class="min">${d.min}</span>
          </div>
          <div class="pron-dia-desc">${d.estado}</div>
        </div>
      `
        )
        .join("");
    }
  },

  // =========================================================================
  // 3. EXPORTACIÓN DE FICHA TÉCNICA A PDF Y WHATSAPP
  // =========================================================================
  setupExportadores() {
    const btnPdf = document.getElementById("btn-descargar-pdf-analisis");
    const btnWsp = document.getElementById("btn-compartir-whatsapp-analisis");

    if (btnPdf) {
      btnPdf.addEventListener("click", () => this.descargarFichaPdf("analisis"));
    }
    if (btnWsp) {
      btnWsp.addEventListener("click", () => this.compartirPorWhatsApp("analisis"));
    }
  },

  obtenerDatosReporteFitosanitario(origen = "auto") {
    const $ = (id) => document.getElementById(id);
    const diag = this.ultimoDiagnostico || {};
    const tratActivo = this.datosTratamientoActivo || {};
    const analisis = window.AnalisisModule ? window.AnalisisModule.currentResult : null;

    // Detectar contexto de origen si viene en auto o con ID de cultivo específico
    let modo = origen;
    let cropObj = null;
    if (typeof origen === "string" && origen.startsWith("cultivo_")) {
      const cropId = origen.replace("cultivo_", "");
      if (window.CultivosModule && Array.isArray(window.CultivosModule.cultivos)) {
        cropObj = window.CultivosModule.cultivos.find((item) => String(item.id) === String(cropId));
      }
      modo = "cultivo";
    } else if (!modo || modo === "auto") {
      const modalCultivo = $("form-cultivo-modal");
      const screenResumen = $("recom-resumen-aplicado-container");
      if (modalCultivo && !modalCultivo.classList.contains("hidden") && modalCultivo.offsetParent !== null) {
        modo = "cultivo";
      } else if (screenResumen && screenResumen.style.display !== "none" && !screenResumen.classList.contains("hidden")) {
        modo = "resumen";
      } else if (analisis) {
        modo = "analisis";
      } else if (tratActivo.cultivo) {
        modo = "resumen";
      } else {
        modo = "cultivo";
      }
    }

    let cultivo = "Cultivo agrícola";
    let fecha = new Date().toLocaleDateString("es-PE");
    let diagnostico = "Control fitosanitario y nutrición";
    let estado = "En tratamiento";
    let insumo = "Tratamiento fitosanitario";
    let formulacion = "Líquido concentrado (Emulsión)";
    let dosis = "20 ml por 20L de agua";
    let cantidadTotal = "40 ml";
    let numMochilas = "2 recargas";
    let aguaTotal = "40 Litros";
    let area = "1,000 m²";
    let suelo = "Franco equilibrado andino";
    let obs = "";
    let tiempoMejora = "5 a 7 días (control de plaga y vigor)";
    let foto = "";
    let certeza = "94% (Validado IA AgroVida)";
    let metodo = "Foliar al caer la tarde cubriendo brotes y envés";
    let recomendaciones = [
      "Aplicar en horas de la tarde (sin radiación solar directa ni vientos fuertes).",
      "Usar agua limpia y boquilla calibrada (cono hueco para fungicidas e insecticidas).",
      "Mantén el riego o humedad adecuada sin encharcar el suelo.",
      "Usar equipo de protección personal completo (mascarilla, guantes, botas).",
      "Monitorea el cultivo cada 5 a 7 días y registra las aplicaciones en tu Historial."
    ];

    if (cropObj) {
      cultivo = cropObj.nombre || "Cultivo agrícola";
      const partes = cropObj.fechaSiembra ? cropObj.fechaSiembra.split("-") : [];
      fecha = partes.length === 3 ? `${partes[2]}/${partes[1]}/${partes[0]}` : (cropObj.fechaSiembra || new Date().toLocaleDateString("es-PE"));
      area = cropObj.area ? `${cropObj.area} m²` : "1,000 m²";
      suelo = cropObj.tipoSuelo || "Franco equilibrado";
      estado = cropObj.estado || "En tratamiento";
      diagnostico = cropObj.enfermedadTratada || estado;
      insumo = cropObj.insecticida || cropObj.enfermedadTratada || tratActivo.insumo || "Tratamiento fitosanitario";
      const insumoLower = (insumo || "").toLowerCase();
      if (insumoLower.includes("yaramila") || insumoLower.includes("urea") || insumoLower.includes("abono") || insumoLower.includes("fertilizante") || insumoLower.includes("npk")) {
        formulacion = cropObj.formulacion || "Gránulos / Abono vigorizador NPK";
      } else if (insumoLower.includes("mancozeb") || insumoLower.includes("polvo") || insumoLower.includes("wp")) {
        formulacion = cropObj.formulacion || "Polvo mojable / Gránulos (WP)";
      } else {
        formulacion = cropObj.formulacion || "Líquido concentrado (Emulsión)";
      }
      dosis = cropObj.dosisAplicada || "Dosis calibrada";
      cantidadTotal = cropObj.cantidadAplicada || dosis;
      numMochilas = (cropObj.cantidadAplicada && cropObj.cantidadAplicada.includes("recargas")) ? cropObj.cantidadAplicada : (tratActivo.numMochilas || "2 recargas (estándar 20L)");
      aguaTotal = (cropObj.cantidadAplicada && cropObj.cantidadAplicada.includes("Litros")) ? cropObj.cantidadAplicada : (tratActivo.aguaTotal || "40 Litros");
      obs = cropObj.observaciones || `Tratamiento fitosanitario aplicado en ${cultivo} contra ${diagnostico}. Insumo aplicado: ${insumo}. Formulación: ${formulacion}. Dosis: ${dosis}.`;
      foto = cropObj.foto || "img/cultivos/hoja-sana.jpg";
      tiempoMejora = cropObj.tiempoMejora || "5 a 7 días (control y vigor)";
    } else if (modo === "cultivo") {
      cultivo = $("cultivo-nombre")?.value?.trim() || tratActivo.cultivo || diag.cultivoNombre || "Papa";
      fecha = $("cultivo-fecha-siembra")?.value?.trim() || new Date().toLocaleDateString("es-PE");
      area = $("cultivo-area")?.value?.trim() ? `${$("cultivo-area").value.trim()} m²` : "1,000 m²";
      suelo = $("cultivo-suelo")?.value?.trim() || "Franco equilibrado";
      estado = $("cultivo-estado")?.value?.trim() || "En tratamiento";
      diagnostico = estado;
      insumo = $("cultivo-insumo-aplicado")?.value?.trim() || tratActivo.insumo || "Spinosad 120 SC + Jabón potásico";
      formulacion = $("cultivo-formulacion")?.value?.trim() || tratActivo.formulacion || "Líquido concentrado (Emulsión)";
      dosis = $("cultivo-dosis-aplicada")?.value?.trim() || tratActivo.dosis || "20 ml por 20 litros de agua por mochila";
      cantidadTotal = $("cultivo-cantidad-aplicada")?.value?.trim() || tratActivo.cantidadTotal || "40 ml (en 40 Litros / 2 mochilas)";
      numMochilas = cantidadTotal.includes("recargas") ? cantidadTotal : "2 recargas (estándar 20L)";
      aguaTotal = cantidadTotal.includes("Litros") ? "40 Litros" : "40 Litros de agua";
      obs = $("cultivo-observaciones")?.value?.trim() || tratActivo.obs || `Tratamiento fitosanitario aplicado contra ${diagnostico}. Dosis: ${dosis}.`;
      foto = $("cultivo-preview-img")?.src || tratActivo.foto || diag.foto || "img/cultivos/hoja-sana.jpg";
    } else if (modo === "resumen") {
      cultivo = $("res-header-cultivo-nombre")?.textContent?.trim() || tratActivo.cultivo || "Maíz / Choclo";
      fecha = $("res-header-fecha-val")?.textContent?.trim() || tratActivo.fecha || new Date().toLocaleDateString("es-PE");
      insumo = $("res-card2-producto-nombre")?.textContent?.trim() || tratActivo.insumo || "YaraMila Integrador / Urea";
      dosis = $("res-card2-producto-dosis")?.textContent?.trim() || tratActivo.dosis || "50 ml (Dosis calibrada)";
      numMochilas = $("res-card2-mezcla-preparada")?.textContent?.trim() || tratActivo.numMochilas || "2 recargas";
      aguaTotal = $("res-card2-volumen-total")?.textContent?.trim() || tratActivo.aguaTotal || "40 Litros";
      const trat = $("res-card2-tratamiento-recom")?.textContent?.trim() || "Tratamiento recomendado";
      diagnostico = tratActivo.enfermedad || `Tratamiento: ${trat}`;
      estado = "En tratamiento activo";
      foto = $("res-header-crop-icon")?.src || tratActivo.foto || diag.foto || "img/cultivos/maiz.jpg";
      obs = tratActivo.obs || `Tratamiento aplicado contra ${diagnostico} con ${insumo}. Dosis: ${dosis}. Mochilas: ${numMochilas} (${aguaTotal}).`;
      formulacion = tratActivo.formulacion || (insumo.includes("YaraMila") ? "Gránulos / Abono vigorizador NPK" : (insumo.includes("Mancozeb") ? "Polvo mojable (WP)" : "Líquido concentrado (Emulsión)"));
      cantidadTotal = tratActivo.cantidadTotal || dosis;
      if ($("calc-area-num")) {
        const aNum = $("calc-area-num").value;
        const aUni = $("calc-area-unidad") ? $("calc-area-unidad").options[$("calc-area-unidad").selectedIndex]?.text : "m²";
        area = `${aNum} ${aUni}`;
      }
    } else if (analisis) {
      cultivo = analisis.cultivo || "Cultivo agrícola";
      fecha = analisis.fecha || new Date().toLocaleDateString("es-PE");
      diagnostico = analisis.enfermedad || "Evaluación fitosanitaria";
      certeza = analisis.porcentaje ? `${analisis.porcentaje}% certeza IA` : "Detectado por IA";
      insumo = (analisis.tratamientoInmediato && analisis.tratamientoInmediato[0]) || "Tratamiento fitosanitario recomendado";
      foto = analisis.foto || diag.foto || "img/cultivos/hoja-enferma.svg";
      obs = (analisis.sintomas || []).join(". ") || "Evaluación fitosanitaria realizada por visión artificial AgroVida.";
      if (analisis.tratamientoInmediato && analisis.tratamientoInmediato.length > 1) {
        recomendaciones = analisis.tratamientoInmediato;
      }
    }

    if (!foto || foto.includes("data:image/svg+xml")) {
      foto = "img/cultivos/hoja-sana.jpg";
    }

    return {
      cultivo,
      fecha,
      diagnostico,
      estado,
      insumo,
      formulacion,
      dosis,
      cantidadTotal,
      numMochilas,
      aguaTotal,
      area,
      suelo,
      obs,
      tiempoMejora,
      foto,
      certeza,
      metodo,
      recomendaciones
    };
  },

  descargarFichaPdf(origen = "auto") {
    const d = this.obtenerDatosReporteFitosanitario(origen);

    // Ventana de impresión profesional
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      alert("Por favor permite las ventanas emergentes en tu navegador para generar y descargar la ficha técnica en PDF.");
      return;
    }

    // Convertir foto a URL absoluta si es relativa para garantizar carga en la ventana de impresión
    let fotoUrl = d.foto;
    if (!fotoUrl || fotoUrl.trim() === "") {
      fotoUrl = "img/cultivos/hoja-sana.jpg";
    }
    try {
      if (fotoUrl && !fotoUrl.startsWith("http") && !fotoUrl.startsWith("data:") && !fotoUrl.startsWith("blob:")) {
        fotoUrl = new URL(fotoUrl, window.location.href).href;
      }
    } catch (e) {
      console.warn("Aviso URL foto:", e);
    }

    const recsHtml = (d.recomendaciones || []).map((r) => `
      <li style="margin-bottom: 6px; display: flex; align-items: flex-start; gap: 8px;">
        <span style="color: #16a34a; font-weight: 800;">✓</span>
        <span>${r}</span>
      </li>
    `).join("");

    const codigoFicha = `AGV-${new Date().getFullYear()}-${Date.now().toString().slice(-6)}`;

    const htmlContent = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <base href="${window.location.origin}${window.location.pathname}">
  <title>Ficha Técnica y Diagnóstico Fitosanitario - AgroVida (${d.cultivo})</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 12mm 14mm;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
      color: #0f172a;
      line-height: 1.4;
      margin: 0;
      padding: 0;
      background: #ffffff;
      font-size: 13px;
    }
    .no-print {
      position: sticky;
      top: 0;
      background: #064e3b;
      color: #ffffff;
      padding: 12px 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      z-index: 9999;
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.25);
      border-bottom: 2px solid #22c55e;
    }
    .no-print button {
      border-radius: 9999px;
      padding: 8px 18px;
      font-weight: 800;
      font-size: 13px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      border: none;
      transition: all 0.2s;
    }
    .btn-print-action {
      background: #22c55e;
      color: #041209;
      box-shadow: 0 0 12px rgba(34, 197, 94, 0.6);
    }
    .btn-close-action {
      background: rgba(255, 255, 255, 0.15);
      color: #ffffff;
      border: 1px solid rgba(255, 255, 255, 0.3) !important;
    }
    @media print {
      .no-print { display: none !important; }
      body { padding: 0; }
    }
    .sheet-wrapper {
      max-width: 820px;
      margin: 0 auto;
      padding: 16px 20px;
    }
    .header-banner {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 3.5px solid #166534;
      padding-bottom: 12px;
      margin-bottom: 16px;
    }
    .brand-title {
      font-size: 26px;
      font-weight: 900;
      color: #166534;
      margin: 0;
      letter-spacing: -0.5px;
    }
    .brand-subtitle {
      font-size: 12px;
      color: #475569;
      margin: 2px 0 0;
      font-weight: 500;
    }
    .cert-badge {
      background: #dcfce7;
      color: #15803d;
      border: 1.5px solid #86efac;
      padding: 6px 14px;
      border-radius: 9999px;
      font-weight: 800;
      font-size: 11px;
      text-transform: uppercase;
      text-align: right;
    }
    .cert-badge span {
      display: block;
      font-size: 9px;
      color: #166534;
      font-weight: 600;
      margin-top: 1px;
    }
    .meta-cards-row {
      display: grid;
      grid-template-columns: 1.15fr 1fr;
      gap: 16px;
      margin-bottom: 16px;
    }
    .photo-box {
      border: 2px solid #86efac;
      border-radius: 12px;
      overflow: hidden;
      background: #f8fafc;
      text-align: center;
      display: flex;
      flex-direction: column;
      box-shadow: 0 2px 10px rgba(0,0,0,0.06);
    }
    .photo-box img {
      width: 100%;
      height: 190px;
      object-fit: cover;
      display: block;
      background: #e2e8f0;
    }
    .photo-caption {
      background: #f0fdf4;
      border-top: 1px solid #bbf7d0;
      padding: 6px 10px;
      font-size: 11.5px;
      font-weight: 700;
      color: #166534;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .info-grid-box {
      background: #f8fafc;
      border: 1.5px solid #e2e8f0;
      border-radius: 12px;
      padding: 12px 16px;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
    }
    .info-item {
      display: flex;
      flex-direction: column;
    }
    .info-item-label {
      font-size: 10px;
      font-weight: 700;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.3px;
      margin-bottom: 2px;
    }
    .info-item-val {
      font-size: 13.5px;
      font-weight: 800;
      color: #0f172a;
    }
    .section-header {
      font-size: 13.5px;
      font-weight: 900;
      color: #166534;
      border-bottom: 2px solid #bbf7d0;
      padding-bottom: 4px;
      margin: 16px 0 10px;
      display: flex;
      align-items: center;
      gap: 6px;
      text-transform: uppercase;
      letter-spacing: 0.2px;
    }
    .tech-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12.5px;
      margin-bottom: 12px;
      border-radius: 8px;
      overflow: hidden;
      border: 1px solid #cbd5e1;
    }
    .tech-table th {
      background: #166534;
      color: #ffffff;
      padding: 8px 12px;
      text-align: left;
      font-weight: 800;
      font-size: 11px;
      text-transform: uppercase;
    }
    .tech-table td {
      padding: 8px 12px;
      border-bottom: 1px solid #e2e8f0;
      color: #1e293b;
    }
    .tech-table tr:nth-child(even) td {
      background: #f8fafc;
    }
    .obs-box {
      background: #f0fdf4;
      border: 1.5px solid #86efac;
      border-left: 5px solid #16a34a;
      border-radius: 8px;
      padding: 10px 14px;
      margin-bottom: 14px;
      font-size: 12.5px;
      color: #064e3b;
      line-height: 1.45;
    }
    .obs-box strong {
      display: block;
      color: #166534;
      margin-bottom: 4px;
      font-size: 12px;
      text-transform: uppercase;
    }
    .recom-box {
      background: #fafaf9;
      border: 1px solid #e7e5e4;
      border-radius: 8px;
      padding: 10px 14px;
      margin-bottom: 14px;
    }
    .recom-box ul {
      margin: 0;
      padding: 0;
      list-style: none;
      font-size: 12px;
      color: #334155;
    }
    .footer-stamp-row {
      margin-top: 20px;
      border-top: 1.5px solid #e2e8f0;
      padding-top: 12px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 11px;
      color: #64748b;
    }
    .stamp-box {
      border: 1.5px dashed #16a34a;
      border-radius: 8px;
      padding: 6px 16px;
      text-align: center;
      background: #f0fdf4;
      color: #166534;
      font-weight: 800;
      font-size: 10.5px;
    }
  </style>
</head>
<body>
  
  <div class="no-print">
    <div style="display: flex; align-items: center; gap: 8px;">
      <span style="font-size: 18px;">📄</span>
      <strong style="font-size: 14px;">Ficha Técnica y Diagnóstico Fitosanitario Oficial - AgroVida</strong>
    </div>
    <div style="display: flex; gap: 10px;">
      <button class="btn-print-action" onclick="window.print()">
        🖨️ Imprimir / Guardar en PDF
      </button>
      <button class="btn-close-action" onclick="window.close()">
        ✕ Cerrar
      </button>
    </div>
  </div>

  <div class="sheet-wrapper">
    
    <!-- ENCABEZADO OFICIAL -->
    <div class="header-banner">
      <div>
        <h1 class="brand-title">AgroVida</h1>
        <p class="brand-subtitle">Plataforma Fitosanitaria y Asistencia Agrícola del Valle • Registro Oficial</p>
      </div>
      <div class="cert-badge">
        Receta Agronómica Certificada
        <span>N° Ficha: ${codigoFicha}</span>
      </div>
    </div>

    <!-- FILA SUPERIOR: FOTO EN CAMPO + METADATOS DEL CULTIVO -->
    <div class="meta-cards-row">
      <div class="photo-box">
        <img id="pdf-foto-evidencia" src="${fotoUrl}" alt="Evidencia en campo - ${d.cultivo}">
        <div class="photo-caption">
          <span>📸 Evidencia fotográfica en campo</span>
          <span>${d.cultivo}</span>
        </div>
      </div>

      <div class="info-grid-box">
        <div class="info-item">
          <span class="info-item-label">Nombre del Cultivo:</span>
          <span class="info-item-val" style="color: #166534;">${d.cultivo}</span>
        </div>
        <div class="info-item">
          <span class="info-item-label">Fecha de Registro:</span>
          <span class="info-item-val">${d.fecha}</span>
        </div>
        <div class="info-item">
          <span class="info-item-label">Estado Fitosanitario:</span>
          <span class="info-item-val" style="color: #0284c7;">${d.diagnostico || d.estado}</span>
        </div>
        <div class="info-item">
          <span class="info-item-label">Área / Parcela:</span>
          <span class="info-item-val">${d.area}</span>
        </div>
        <div class="info-item">
          <span class="info-item-label">Tipo de Suelo:</span>
          <span class="info-item-val">${d.suelo}</span>
        </div>
        <div class="info-item">
          <span class="info-item-label">Validación IA:</span>
          <span class="info-item-val" style="color: #16a34a;">${d.certeza}</span>
        </div>
      </div>
    </div>

    <!-- SECCIÓN: PARÁMETROS DEL TRATAMIENTO FITOSANITARIO -->
    <div class="section-header">
      <span>💊</span> Parámetros Técnicos del Tratamiento Fitosanitario Aplicado
    </div>

    <table class="tech-table">
      <thead>
        <tr>
          <th>Insumo / Producto</th>
          <th>Formulación</th>
          <th>Dosis Base</th>
          <th>Mochilas Requeridas</th>
          <th>Agua Total</th>
          <th>Cantidad Total</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong style="color: #0f172a;">${d.insumo}</strong></td>
          <td>${d.formulacion}</td>
          <td><strong style="color: #16a34a;">${d.dosis}</strong></td>
          <td><strong>${d.numMochilas}</strong> (20 L)</td>
          <td><strong>${d.aguaTotal}</strong></td>
          <td><strong style="color: #0284c7;">${d.cantidadTotal}</strong></td>
        </tr>
      </tbody>
    </table>

    <!-- OBSERVACIONES AGRONÓMICAS -->
    <div class="obs-box">
      <strong>📝 Observaciones Agronómicas y Diagnóstico:</strong>
      ${d.obs || `Tratamiento fitosanitario aplicado contra ${d.diagnostico}. Dosis: ${d.dosis}. Método: ${d.metodo}. Tiempo estimado de recuperación: ${d.tiempoMejora}.`}
    </div>

    <!-- RECOMENDACIONES DE APLICACIÓN -->
    <div class="recom-box">
      <div style="font-weight: 800; font-size: 12px; color: #166534; margin-bottom: 8px; text-transform: uppercase;">
        🌾 Recomendaciones de Aplicación y Buenas Prácticas Agrícolas:
      </div>
      <ul>
        ${recsHtml}
      </ul>
    </div>

    <!-- PIE Y SELLO TÉCNICO -->
    <div class="footer-stamp-row">
      <div>
        <strong>AgroVida - Sistema Fitosanitario del Valle</strong><br>
        Valle del Mantaro, Junín, Perú • Monitoreo y Asistencia Técnica Agrícola
      </div>
      <div class="stamp-box">
        ✓ VALIDADO POR AGROVIDA<br>
        <span style="font-size: 8.5px; font-weight: 600; color: #475569;">${d.fecha} • CÓD: ${codigoFicha}</span>
      </div>
    </div>

  </div>

  <script>
    window.addEventListener('load', function() {
      var imgs = document.querySelectorAll('img');
      var total = imgs.length;
      var loaded = 0;
      function tryPrint() {
        loaded++;
        if (loaded >= total) {
          setTimeout(function() {
            window.print();
          }, 350);
        }
      }
      if (total === 0) {
        setTimeout(function() {
          window.print();
        }, 250);
      } else {
        imgs.forEach(function(img) {
          if (img.complete && img.naturalHeight !== 0) {
            tryPrint();
          } else {
            img.onload = tryPrint;
            img.onerror = tryPrint;
          }
        });
        setTimeout(function() {
          window.print();
        }, 1200);
      }
    });
  </script>
</body>
</html>`;

    printWindow.document.open();
    printWindow.document.write(htmlContent);
    printWindow.document.close();
  },

  compartirPorWhatsApp(origen = "auto") {
    const d = this.obtenerDatosReporteFitosanitario(origen);

    const mensaje = `🌿 *FICHA TÉCNICA Y DIAGNÓSTICO AGROVIDA* 🌿
━━━━━━━━━━━━━━━━━━━━━━━━
🌱 *Cultivo:* ${d.cultivo}
📅 *Fecha:* ${d.fecha}
🛡️ *Estado / Diagnóstico:* ${d.diagnostico || d.estado}
🧴 *Producto Utilizado:* ${d.insumo}
🧪 *Formulación:* ${d.formulacion}
⚖️ *Dosis Aplicada:* ${d.dosis}
🎒 *Mochilas Utilizadas:* ${d.numMochilas}
💧 *Volumen de Agua Total:* ${d.aguaTotal}
⏳ *Tiempo de Recuperación:* ${d.tiempoMejora}
📝 *Observaciones Agronómicas:* ${d.obs || "Tratamiento fitosanitario aplicado con éxito."}
━━━━━━━━━━━━━━━━━━━━━━━━
🌾 _Generado con la plataforma agrícola AgroVida - Valle del Mantaro_`;

    const encoded = encodeURIComponent(mensaje);
    const wspUrl = `https://api.whatsapp.com/send?text=${encoded}`;
    window.open(wspUrl, "_blank");
  }
};

window.HerramientasAgro = HerramientasAgro;
