/**
 * AgroVida - Módulo de Gestión de Cultivos
 * CRUD completo con soporte de fotografías reales tomadas con cámara o subidas de archivo.
 */

const CultivosModule = {
  cultivos: [],
  editingId: null,

  // Mis Cultivos inicia vacío para que el agricultor registre sus propios productos y parcelas
  defaultCultivos: [],

  init() {
    this.setupListeners();
    this.loadCultivos();
  },

  setupListeners() {
    const formCultivo = document.getElementById("form-agregar-cultivo");
    if (formCultivo) {
      formCultivo.addEventListener("submit", (e) => {
        e.preventDefault();
        this.handleSaveCultivo();
      });
    }

    const btnCancelar = document.getElementById("btn-cancelar-cultivo");
    if (btnCancelar) {
      btnCancelar.addEventListener("click", () => {
        this.resetForm();
        window.App.showScreen("cultivos");
      });
    }

    // Input de foto de archivo y cámara directa con compresión optimizada
    const inputFoto = document.getElementById("cultivo-foto-input");
    const inputCamDirect = document.getElementById("cultivo-camera-direct-input");
    const previewImg = document.getElementById("cultivo-foto-preview");

    [inputFoto, inputCamDirect].forEach((input) => {
      if (input && previewImg) {
        input.addEventListener("change", async (e) => {
          const file = e.target.files[0];
          if (file) {
            try {
              if (window.comprimirImagen) {
                const compressed = await window.comprimirImagen(file, 640, 0.78);
                previewImg.src = compressed;
              } else {
                const reader = new FileReader();
                reader.onload = (event) => { previewImg.src = event.target.result; };
                reader.readAsDataURL(file);
              }
            } catch (err) {
              console.warn("Aviso al procesar foto:", err);
              const reader = new FileReader();
              reader.onload = (event) => { previewImg.src = event.target.result; };
              reader.readAsDataURL(file);
            }
          }
        });
      }
    });

    // Se preserva la foto real que el usuario o administrador asigne al cultivo
  },

  openCameraForCrop() {
    const camInput = document.getElementById("cultivo-camera-direct-input");
    if (camInput) {
      camInput.click();
    } else {
      const fileInput = document.getElementById("cultivo-foto-input");
      if (fileInput) fileInput.click();
    }
  },

  async loadCultivos() {
    const user = window.AuthModule ? window.AuthModule.getCurrentUser() : null;
    const userId = user ? user.uid : "demo_agricultor_juan";
    let localStored = window.AgroVidaStorage ? window.AgroVidaStorage.get(`cultivos_${userId}`, null) : null;

    // Filtrar cultivos de prueba antiguos para que el usuario empiece con su lista limpia y vacía
    const cleanLocal = localStored && Array.isArray(localStored)
      ? localStored.filter((c) => !c.id.startsWith("cult_00") && c.id !== "cult_001" && c.id !== "cult_002" && c.id !== "cult_003" && c.id !== "cult_004" && c.id !== "cult_005")
      : [];

    if (window.firestoreDb && userId && userId !== "demo_agricultor_juan") {
      try {
        const snapshot = await window.firestoreDb
          .collection("cultivos")
          .where("userId", "==", userId)
          .get();

        const fromCloud = [];
        snapshot.forEach((doc) => {
          fromCloud.push({ id: doc.id, ...doc.data() });
        });

        if (fromCloud.length > 0) {
          this.cultivos = fromCloud;
          if (window.AgroVidaStorage) {
            window.AgroVidaStorage.set(`cultivos_${userId}`, fromCloud);
          }
        } else if (cleanLocal.length > 0) {
          this.cultivos = cleanLocal;
        } else {
          // Inicia completamente vacío para que el agricultor registre sus propios productos
          this.cultivos = [];
        }
      } catch (error) {
        console.warn("Aviso consultando Firestore (modo local activo):", error);
        this.cultivos = cleanLocal;
      }
    } else {
      this.cultivos = cleanLocal;
    }

    this.renderCultivosTable();
    this.renderDashboardSummary();

    if (window.AnalisisModule && window.AnalisisModule.populateCropSelector) {
      window.AnalisisModule.populateCropSelector();
    }
  },

  async handleSaveCultivo() {
    const user = window.AuthModule ? window.AuthModule.getCurrentUser() : null;
    const userId = user ? user.uid : "demo_agricultor_juan";

    const nombre = document.getElementById("cultivo-nombre").value.trim();
    const fechaSiembra = document.getElementById("cultivo-fecha").value;
    const area = parseFloat(document.getElementById("cultivo-area").value) || 1000;
    const tipoSuelo = document.getElementById("cultivo-suelo").value;
    const estado = document.getElementById("cultivo-estado").value || "En tratamiento";
    const insumo = document.getElementById("cultivo-insumo") ? document.getElementById("cultivo-insumo").value.trim() : "";
    const formulacion = document.getElementById("cultivo-formulacion") ? document.getElementById("cultivo-formulacion").value.trim() : "";
    const cantidadAplicada = document.getElementById("cultivo-cantidad-aplicada") ? document.getElementById("cultivo-cantidad-aplicada").value.trim() : "";
    let observaciones = document.getElementById("cultivo-observaciones").value.trim();
    const previewImg = document.getElementById("cultivo-foto-preview");
    const foto = previewImg ? previewImg.src : "img/cultivos/arveja.jpg";

    if (!nombre) {
      alert("Por favor indica el nombre del cultivo.");
      return;
    }
    if (!fechaSiembra) {
      alert("Por favor selecciona la fecha de siembra.");
      return;
    }

    // Si las observaciones están vacías pero se especificó tratamiento, auto-completar con formato técnico
    if (!observaciones && (insumo || cantidadAplicada)) {
      observaciones = `Tratamiento fitosanitario aplicado. Insecticida: ${insumo || 'Spinosad 120 SC + Jabón potásico'}. Formulación: ${formulacion || 'Líquido concentrado (Emulsión)'}. Cantidad aplicada: ${cantidadAplicada || '40 ml'}.`;
    }

    let fotoFinal = foto;
    if (fotoFinal && fotoFinal.startsWith("data:") && fotoFinal.length > 250000 && window.comprimirImagen) {
      try {
        fotoFinal = await window.comprimirImagen(fotoFinal, 640, 0.75);
      } catch (e) {}
    }

    const cultivoData = {
      userId: userId,
      nombre: nombre,
      fechaSiembra: fechaSiembra,
      area: area,
      tipoSuelo: tipoSuelo,
      estado: estado,
      insecticida: insumo,
      formulacion: formulacion,
      cantidadAplicada: cantidadAplicada,
      foto: fotoFinal,
      observaciones: observaciones,
      updatedAt: new Date().toISOString()
    };

    // 1. Guardar de inmediato en memoria y almacenamiento local garantizado
    if (this.editingId) {
      const index = this.cultivos.findIndex((c) => c.id === this.editingId);
      if (index !== -1) {
        this.cultivos[index] = { ...this.cultivos[index], ...cultivoData, id: this.editingId };
      }
      window.App.showNotification(`✅ "${nombre}" actualizado exitosamente en Mis Productos.`, "success");
    } else {
      cultivoData.id = `cult_${Date.now()}`;
      cultivoData.createdAt = new Date().toISOString();
      this.cultivos.unshift(cultivoData);
      window.App.showNotification(`✅ "${nombre}" registrado exitosamente en Mis Productos.`, "success");
    }

    if (window.AgroVidaStorage) {
      window.AgroVidaStorage.set(`cultivos_${userId}`, this.cultivos);
    }
    this.renderCultivosTable();
    this.renderDashboardSummary();

    // 2. Sincronizar con Firestore en segundo plano si está disponible
    if (window.firestoreDb && userId && userId !== "demo_agricultor_juan") {
      try {
        if (this.editingId && !this.editingId.startsWith("cult_demo")) {
          await window.firestoreDb.collection("cultivos").doc(this.editingId).set(cultivoData, { merge: true });
        } else {
          const docRef = await window.firestoreDb.collection("cultivos").add(cultivoData);
          if (!this.editingId) {
            cultivoData.id = docRef.id;
            if (window.AgroVidaStorage) {
              window.AgroVidaStorage.set(`cultivos_${userId}`, this.cultivos);
            }
          }
        }
      } catch (err) {
        console.warn("Aviso Firestore al guardar cultivo (guardado local preservado):", err);
      }
    }

    this.resetForm();
    if (window.AnalisisModule && window.AnalisisModule.populateCropSelector) {
      window.AnalisisModule.populateCropSelector();
    }
    window.App.showScreen("cultivos");
  },

  editCultivo(id) {
    const cultivo = this.cultivos.find((c) => c.id === id);
    if (!cultivo) return;

    this.editingId = id;
    
    // Asignar o agregar nombre al selector si es personalizado
    const selectNombre = document.getElementById("cultivo-nombre");
    if (selectNombre) {
      let found = false;
      for (let opt of selectNombre.options) {
        if (opt.value.toLowerCase() === cultivo.nombre.toLowerCase() || cultivo.nombre.toLowerCase().includes(opt.value.toLowerCase())) {
          selectNombre.value = opt.value;
          found = true;
          break;
        }
      }
      if (!found) {
        const newOpt = new Option(cultivo.nombre, cultivo.nombre, true, true);
        selectNombre.add(newOpt);
        selectNombre.value = cultivo.nombre;
      }
    }

    if (document.getElementById("cultivo-fecha")) {
      document.getElementById("cultivo-fecha").value = cultivo.fechaSiembra || "2026-11-17";
    }
    if (document.getElementById("cultivo-area")) {
      document.getElementById("cultivo-area").value = cultivo.area || 1000;
    }
    if (document.getElementById("cultivo-suelo")) {
      document.getElementById("cultivo-suelo").value = cultivo.tipoSuelo || "Franco equilibrado";
    }
    if (document.getElementById("cultivo-estado")) {
      document.getElementById("cultivo-estado").value = cultivo.estado || "En tratamiento";
    }
    if (document.getElementById("cultivo-insumo")) {
      document.getElementById("cultivo-insumo").value = cultivo.insecticida || cultivo.enfermedadTratada || "Spinosad 120 SC + Jabón potásico";
    }
    if (document.getElementById("cultivo-formulacion")) {
      document.getElementById("cultivo-formulacion").value = cultivo.formulacion || "Líquido concentrado (Emulsión)";
    }
    if (document.getElementById("cultivo-cantidad-aplicada")) {
      document.getElementById("cultivo-cantidad-aplicada").value = cultivo.cantidadAplicada || cultivo.gastoTotal || "40 ml";
    }
    if (document.getElementById("cultivo-observaciones")) {
      document.getElementById("cultivo-observaciones").value = cultivo.observaciones || "";
    }

    const preview = document.getElementById("cultivo-foto-preview");
    if (preview) preview.src = cultivo.foto || "img/cultivos/arveja.jpg";

    const titleElem = document.getElementById("form-cultivo-title");
    if (titleElem) titleElem.textContent = "✏️ Editar mi producto / cultivo";

    window.App.showScreen("agregar-cultivo");
  },

  async deleteCultivo(id) {
    const cultivo = this.cultivos.find((c) => c.id === id);
    const nombre = cultivo ? cultivo.nombre : "este cultivo";

    if (!confirm(`¿Estás seguro de que deseas eliminar "${nombre}" de tu registro?`)) {
      return;
    }

    const user = window.AuthModule ? window.AuthModule.getCurrentUser() : null;
    const userId = user ? user.uid : "demo_agricultor_juan";

    // Eliminar de memoria y almacenamiento local
    this.cultivos = this.cultivos.filter((c) => c.id !== id);
    if (window.AgroVidaStorage) {
      window.AgroVidaStorage.set(`cultivos_${userId}`, this.cultivos);
    }
    this.renderCultivosTable();
    this.renderDashboardSummary();

    // Eliminar de Firestore si aplica
    if (window.firestoreDb && userId && userId !== "demo_agricultor_juan" && !id.startsWith("cult_demo")) {
      try {
        await window.firestoreDb.collection("cultivos").doc(id).delete();
      } catch (error) {
        console.warn("Aviso Firestore al eliminar cultivo:", error);
      }
    }

    if (window.AnalisisModule && window.AnalisisModule.populateCropSelector) {
      window.AnalisisModule.populateCropSelector();
    }
    window.App.showNotification(`Cultivo "${nombre}" eliminado.`, "info");
  },

  // Guarda en Mis Cultivos la fotografía y el estado diagnosticado por la IA
  updateCropFromAnalysis(nombreCultivo, nuevoEstado, nuevaFoto, observacion) {
    if (!nombreCultivo) return;
    const user = window.AuthModule ? window.AuthModule.getCurrentUser() : null;
    const userId = user ? user.uid : "demo_agricultor_juan";

    const index = this.cultivos.findIndex(
      (c) => c.nombre.toLowerCase().includes(nombreCultivo.toLowerCase()) || nombreCultivo.toLowerCase().includes(c.nombre.toLowerCase())
    );

    if (index !== -1) {
      const c = this.cultivos[index];
      c.estado = nuevoEstado;
      if (nuevaFoto) c.foto = nuevaFoto;
      c.observaciones = observacion;
      c.updatedAt = new Date().toISOString();

      if (window.AgroVidaStorage) {
        window.AgroVidaStorage.set(`cultivos_${userId}`, this.cultivos);
      }
      this.renderCultivosTable();
      this.renderDashboardSummary();

      if (window.firestoreDb && userId && userId !== "demo_agricultor_juan" && c.id && !c.id.startsWith("cult_demo")) {
        window.firestoreDb.collection("cultivos").doc(c.id).set({
          estado: nuevoEstado,
          foto: c.foto,
          observaciones: observacion,
          updatedAt: new Date().toISOString()
        }, { merge: true }).catch((e) => console.warn("Aviso Firestore al actualizar cultivo desde análisis:", e));
      }
    } else {
      // Si el cultivo analizado no estaba registrado previamente, se registra automáticamente
      const nuevoCultivo = {
        id: `cult_${Date.now()}`,
        userId: userId,
        nombre: nombreCultivo,
        fechaSiembra: new Date().toISOString().split("T")[0],
        area: 50,
        tipoSuelo: "Franco",
        estado: nuevoEstado,
        foto: nuevaFoto || "img/cultivos/papa.jpg",
        observaciones: observacion,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      this.cultivos.unshift(nuevoCultivo);

      if (window.AgroVidaStorage) {
        window.AgroVidaStorage.set(`cultivos_${userId}`, this.cultivos);
      }
      this.renderCultivosTable();
      this.renderDashboardSummary();

      if (window.firestoreDb && userId && userId !== "demo_agricultor_juan") {
        window.firestoreDb.collection("cultivos").add(nuevoCultivo).then((docRef) => {
          nuevoCultivo.id = docRef.id;
          if (window.AgroVidaStorage) {
            window.AgroVidaStorage.set(`cultivos_${userId}`, this.cultivos);
          }
        }).catch((e) => console.warn("Aviso Firestore al registrar cultivo desde análisis:", e));
      }
    }
  },

  // Aplica la dosis de mochila calculada al cultivo: actualiza su estado a "En tratamiento",
  // registra la dosis aplicada, insecticida, formulación, cantidad que se aplicó y tiempo estimado
  aplicarTratamientoDosis({
    nombreCultivo,
    enfermedadNombre,
    dosisTanque,
    numMochilas,
    aguaTotal,
    gastoTotal,
    tiempoMejora,
    foto,
    insumo,
    formulacion,
    fechaSiembra,
    area,
    tipoSuelo
  }) {
    const user = window.AuthModule ? window.AuthModule.getCurrentUser() : null;
    const userId = user ? user.uid : "demo_agricultor_juan";

    const busqueda = (nombreCultivo || "").toLowerCase();
    let index = -1;
    if (busqueda && busqueda !== "general") {
      index = this.cultivos.findIndex((c) =>
        c.nombre.toLowerCase().includes(busqueda) || busqueda.includes(c.nombre.toLowerCase())
      );
    }

    const insumoVal = insumo || (busqueda.includes("papa") ? "Mancozeb 80% WP" : "Spinosad 120 SC + Jabón potásico");
    const formVal = formulacion || (busqueda.includes("papa") ? "Polvo mojable / Gránulos (WP)" : "Líquido concentrado (Emulsión)");
    const cantVal = gastoTotal || (busqueda.includes("papa") ? "80 g" : "40 ml");
    const mochilasVal = numMochilas || "2 recargas";
    const aguaVal = aguaTotal || "40 Litros";
    const enfVal = enfermedadNombre || (busqueda.includes("papa") ? "Tizón tardío / Rancha" : "Mosquilla de los brotes o \"Caracha\"");
    const mejoraVal = tiempoMejora || "5 a 7 días (control de plaga)";

    const insLower = insumoVal.toLowerCase();
    const labelTipo = (insLower.includes("yaramila") || insLower.includes("urea") || insLower.includes("abono") || insLower.includes("fertilizante") || insLower.includes("npk"))
      ? "Fertilizante vigorizador aplicado"
      : (insLower.includes("mancozeb") || insLower.includes("clorotalonil") || insLower.includes("fungicida")
        ? "Fungicida aplicado"
        : "Insecticida aplicado");

    // Observaciones agronómicas con formato técnico exacto y coherente con el tipo de insumo
    const obs = `Tratamiento fitosanitario aplicado contra ${enfVal}. ${labelTipo}: ${insumoVal}. Formulación: ${formVal}. Cantidad aplicada: ${cantVal} (${mochilasVal}, ${aguaVal}, dosis: ${dosisTanque || "Dosis calibrada"}). Tiempo estimado de recuperación: ${mejoraVal}.`;

    if (index !== -1) {
      const c = this.cultivos[index];
      c.estado = "En tratamiento";
      c.enfermedadTratada = enfVal;
      c.insecticida = insumoVal;
      c.formulacion = formVal;
      c.cantidadAplicada = cantVal;
      c.dosisAplicada = `${dosisTanque || "20 ml por 20L"} (${mochilasVal}, ${aguaVal})`;
      c.numMochilas = mochilasVal;
      c.aguaTotal = aguaVal;
      c.gastoTotal = cantVal;
      c.tiempoMejora = mejoraVal;
      c.fechaTratamiento = new Date().toLocaleDateString("es-PE");
      c.observaciones = obs;
      if (fechaSiembra) c.fechaSiembra = fechaSiembra;
      if (area) c.area = area;
      if (tipoSuelo) c.tipoSuelo = tipoSuelo;
      if (foto) c.foto = foto;
      c.updatedAt = new Date().toISOString();

      if (window.AgroVidaStorage) {
        window.AgroVidaStorage.set(`cultivos_${userId}`, this.cultivos);
      }
      this.renderCultivosTable();
      this.renderDashboardSummary();

      if (window.firestoreDb && userId && userId !== "demo_agricultor_juan" && c.id && !c.id.startsWith("cult_demo")) {
        window.firestoreDb.collection("cultivos").doc(c.id).set({
          estado: "En tratamiento",
          enfermedadTratada: c.enfermedadTratada,
          insecticida: c.insecticida,
          formulacion: c.formulacion,
          cantidadAplicada: c.cantidadAplicada,
          dosisAplicada: c.dosisAplicada,
          tiempoMejora: c.tiempoMejora,
          fechaTratamiento: c.fechaTratamiento,
          observaciones: obs,
          foto: c.foto,
          updatedAt: new Date().toISOString()
        }, { merge: true }).catch((e) => console.warn("Aviso Firestore al actualizar dosis en cultivo:", e));
      }
      return c;
    } else {
      // Si el cultivo no estaba registrado, lo crea automáticamente con todos sus datos agronómicos
      const nuevoCultivo = {
        id: `cult_${Date.now()}`,
        userId: userId,
        nombre: nombreCultivo || "Arvejas (Alverja)",
        fechaSiembra: fechaSiembra || "2026-11-17",
        area: area || 1000,
        tipoSuelo: tipoSuelo || "Franco equilibrado",
        estado: "En tratamiento",
        enfermedadTratada: enfVal,
        insecticida: insumoVal,
        formulacion: formVal,
        cantidadAplicada: cantVal,
        dosisAplicada: `${dosisTanque || "20 ml por 20L"} (${mochilasVal}, ${aguaVal})`,
        numMochilas: mochilasVal,
        aguaTotal: aguaVal,
        gastoTotal: cantVal,
        tiempoMejora: mejoraVal,
        fechaTratamiento: new Date().toLocaleDateString("es-PE"),
        observaciones: obs,
        foto: foto || "img/cultivos/arveja.jpg",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      this.cultivos.unshift(nuevoCultivo);

      if (window.AgroVidaStorage) {
        window.AgroVidaStorage.set(`cultivos_${userId}`, this.cultivos);
      }
      this.renderCultivosTable();
      this.renderDashboardSummary();

      if (window.firestoreDb && userId && userId !== "demo_agricultor_juan") {
        window.firestoreDb.collection("cultivos").add(nuevoCultivo).then((docRef) => {
          nuevoCultivo.id = docRef.id;
          if (window.AgroVidaStorage) {
            window.AgroVidaStorage.set(`cultivos_${userId}`, this.cultivos);
          }
        }).catch((e) => console.warn("Aviso Firestore al crear cultivo en tratamiento:", e));
      }
      return nuevoCultivo;
    }
  },

  resetForm() {
    this.editingId = null;
    const form = document.getElementById("form-agregar-cultivo");
    if (form) form.reset();

    const titleElem = document.getElementById("form-cultivo-title");
    if (titleElem) titleElem.textContent = "Registrar cultivo / producto";

    const preview = document.getElementById("cultivo-foto-preview");
    if (preview) preview.src = "img/cultivos/arveja.jpg";
  },

  renderCultivosTable() {
    const tbody = document.getElementById("tabla-cultivos-body");
    if (!tbody) return;

    if (this.cultivos.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5" class="empty-table-cell" style="padding: 48px 16px; text-align: center;">
            <div class="empty-state-box">
              <span class="empty-icon" style="font-size: 3rem; display: block; margin-bottom: 12px;">🌱</span>
              <h4 style="font-weight: 700; margin-bottom: 6px;">No tienes productos ni cultivos registrados todavía</h4>
              <p style="color: var(--text-muted); margin-bottom: 16px;">Comienza registrando tu primera parcela o aplica un tratamiento con la IA.</p>
              <button class="btn btn-primary btn-sm" onclick="CultivosModule.resetForm(); App.showScreen('agregar-cultivo')">
                + Agregar mi primer cultivo / producto
              </button>
            </div>
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = this.cultivos
      .map((c) => {
        const badgeClass =
          c.estado === "Saludable"
            ? "badge-healthy"
            : c.estado === "En tratamiento"
            ? "badge-treatment"
            : c.estado === "Listo para cosecha"
            ? "badge-warning"
            : c.estado === "Recuperado"
            ? "badge-healthy"
            : c.estado === "En revisión"
            ? "badge-warning"
            : "badge-danger";

        const partes = c.fechaSiembra ? c.fechaSiembra.split("-") : ["2026", "11", "17"];
        const fechaFormateada = partes.length === 3 ? `${partes[2]}/${partes[1]}/${partes[0]}` : (c.fechaSiembra || "17/11/2026");

        return `
          <tr>
            <td class="col-cultivo">
              <div class="cultivo-cell-content">
                <img src="${c.foto || 'img/cultivos/arveja.jpg'}" alt="${c.nombre}" class="cultivo-thumb" style="cursor: pointer; border-radius: 10px; border: 1.5px solid rgba(34, 197, 94, 0.4);" onclick="CultivosModule.verDetalleCultivo('${c.id}')" title="Clic para ver ficha técnica">
                <div style="cursor: pointer;" onclick="CultivosModule.verDetalleCultivo('${c.id}')">
                  <strong style="color: #ffffff; font-size: 0.98rem;">${c.nombre}</strong>
                  <span class="cultivo-sub" style="display: block; color: #94a3b8; font-size: 0.78rem;">${c.tipoSuelo || "Franco equilibrado"}</span>
                  ${c.insecticida || c.cantidadAplicada ? `
                    <span class="cultivo-sub" style="color: #86efac; font-weight: 700; display: block; margin-top: 3px; font-size: 0.76rem;">
                      🧪 ${c.insecticida || 'Insumo'} • Cantidad: ${c.cantidadAplicada || '40 ml'}
                    </span>
                  ` : (c.estado === "En tratamiento" ? `<span class="cultivo-sub" style="color: #38bdf8; font-weight: 600; display: block; margin-top: 3px; font-size: 0.76rem;">💧 Dosis: ${c.dosisAplicada || "Mochila 20L"}</span>` : "")}
                </div>
              </div>
            </td>
            <td style="font-weight: 600; color: #cbd5e1;">${fechaFormateada}</td>
            <td style="font-weight: 700; color: #ffffff;">${c.area || 1000} m²</td>
            <td>
              <div style="display: flex; flex-direction: column; gap: 4px; align-items: flex-start;">
                <span class="status-badge ${badgeClass}" style="font-size: 0.75rem; padding: 3px 10px;">${c.estado}</span>
                <select onchange="CultivosModule.cambiarEstadoRapido('${c.id}', this.value)" style="background: rgba(4, 20, 11, 0.95); border: 1px solid rgba(34, 197, 94, 0.4); color: #86efac; border-radius: 9999px; padding: 2px 8px; font-size: 0.72rem; cursor: pointer; max-width: 155px;" title="Cambiar estado del producto rápidamente">
                  <option value="" disabled selected>Actualizar estado...</option>
                  <option value="Saludable">🌿 Saludable</option>
                  <option value="En tratamiento">💊 En tratamiento</option>
                  <option value="Listo para cosecha">🌾 ¡Listo para cosecha!</option>
                  <option value="Recuperado">✅ Recuperado / Curado</option>
                  <option value="En revisión">🔍 En revisión</option>
                  <option value="Cosechado">🧺 Cosechado</option>
                </select>
              </div>
            </td>
            <td class="col-actions">
              <button class="btn-icon" title="Ver ficha técnica completa" onclick="CultivosModule.verDetalleCultivo('${c.id}')" style="color: #38bdf8; background: rgba(56, 189, 248, 0.12); border-radius: 8px; padding: 6px;">
                👁️
              </button>
              <button class="btn-icon btn-edit" title="Editar producto" onclick="CultivosModule.editCultivo('${c.id}')">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
              </button>
              <button class="btn-icon btn-delete" title="Eliminar producto" onclick="CultivosModule.deleteCultivo('${c.id}')">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="3 6 5 6 21 6"></polyline>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                </svg>
              </button>
            </td>
          </tr>
        `;
      })
      .join("");
  },

  // Permite actualizar rápidamente el estado ("cuando ya está o no") con un solo clic
  cambiarEstadoRapido(id, nuevoEstado) {
    if (!id || !nuevoEstado) return;
    const c = this.cultivos.find((item) => item.id === id);
    if (!c) return;

    c.estado = nuevoEstado;
    c.updatedAt = new Date().toISOString();

    const user = window.AuthModule ? window.AuthModule.getCurrentUser() : null;
    const userId = user ? user.uid : "demo_agricultor_juan";

    if (window.AgroVidaStorage) {
      window.AgroVidaStorage.set(`cultivos_${userId}`, this.cultivos);
    }
    this.renderCultivosTable();
    this.renderDashboardSummary();

    if (window.firestoreDb && userId && userId !== "demo_agricultor_juan" && c.id && !c.id.startsWith("cult_demo")) {
      window.firestoreDb.collection("cultivos").doc(c.id).set({
        estado: nuevoEstado,
        updatedAt: new Date().toISOString()
      }, { merge: true }).catch((e) => console.warn("Aviso Firestore:", e));
    }

    if (window.App && typeof window.App.showNotification === "function") {
      window.App.showNotification(`✅ Estado de "${c.nombre}" actualizado a: ${nuevoEstado}`, "success");
    }
  },

  // Muestra la ficha técnica completa del cultivo / producto con toda la información agronómica
  verDetalleCultivo(id) {
    const c = this.cultivos.find((item) => item.id === id);
    if (!c) return;

    const modal = document.getElementById("modal-detalle-cultivo");
    const container = document.getElementById("modal-detalle-cultivo-content");
    if (!modal || !container) return;

    const partes = c.fechaSiembra ? c.fechaSiembra.split("-") : ["2026", "11", "17"];
    const fechaFormateada = partes.length === 3 ? `${partes[2]}/${partes[1]}/${partes[0]}` : (c.fechaSiembra || "17/11/2026");

    const badgeClass =
      c.estado === "Saludable" ? "badge-healthy" : c.estado === "En tratamiento" ? "badge-treatment" : c.estado === "Listo para cosecha" ? "badge-warning" : "badge-healthy";

    const insumoNombre = c.insecticida || c.enfermedadTratada || "Spinosad 120 SC + Jabón potásico";
    const insumoLower = insumoNombre.toLowerCase();
    let tipoInsumoLabel = "Insecticida / Insumo:";
    if (insumoLower.includes("yaramila") || insumoLower.includes("urea") || insumoLower.includes("abono") || insumoLower.includes("fertilizante") || insumoLower.includes("npk")) {
      tipoInsumoLabel = "Fertilizante / Nutrición:";
    } else if (insumoLower.includes("mancozeb") || insumoLower.includes("clorotalonil") || insumoLower.includes("fungicida")) {
      tipoInsumoLabel = "Fungicida recomendado:";
    } else if (insumoLower.includes("spinosad") || insumoLower.includes("insecticida") || insumoLower.includes("bt")) {
      tipoInsumoLabel = "Insecticida aplicado:";
    }

    container.innerHTML = `
      <div style="display: flex; gap: 20px; align-items: flex-start; margin-bottom: 20px; flex-wrap: wrap;">
        <img src="${c.foto || 'img/cultivos/arveja.jpg'}" alt="${c.nombre}" style="width: 120px; height: 120px; border-radius: 16px; object-fit: cover; border: 2.5px solid #22c55e; box-shadow: 0 0 16px rgba(34, 197, 94, 0.45);">
        <div style="flex: 1; min-width: 220px;">
          <h4 style="font-size: 1.45rem; font-weight: 900; color: #ffffff; margin: 0 0 6px;">${c.nombre}</h4>
          <div style="display: flex; gap: 8px; align-items: center; margin-bottom: 8px; flex-wrap: wrap;">
            <span class="status-badge ${badgeClass}" style="font-size: 0.85rem; padding: 4px 14px;">${c.estado}</span>
            <span style="font-size: 0.85rem; color: #86efac; font-weight: 700;">🌱 ${c.tipoSuelo || "Franco equilibrado"}</span>
          </div>
          <p style="font-size: 0.85rem; color: #cbd5e1; margin: 0; line-height: 1.5;">
            📅 <strong>Fecha de siembra:</strong> ${fechaFormateada}<br>
            📐 <strong>Área cultivada:</strong> ${c.area || 1000} m²
          </p>
        </div>
      </div>

      <!-- Datos de Tratamiento e Insumos Aplicados -->
      <div style="background: rgba(4, 20, 11, 0.85); border: 1px solid rgba(34, 197, 94, 0.3); border-radius: 14px; padding: 16px 18px; margin-bottom: 16px;">
        <h5 style="font-size: 0.95rem; font-weight: 800; color: #facc15; margin: 0 0 12px; display: flex; align-items: center; gap: 8px;">
          <span>🧪</span> Tratamiento e Insumos Aplicados
        </h5>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; font-size: 0.86rem;">
          <div>
            <span style="color: #94a3b8; display: block; font-size: 0.76rem;">${tipoInsumoLabel}</span>
            <strong style="color: #ffffff;">${insumoNombre}</strong>
          </div>
          <div>
            <span style="color: #94a3b8; display: block; font-size: 0.76rem;">Formulación:</span>
            <strong style="color: #ffffff;">${c.formulacion || "Líquido concentrado (Emulsión)"}</strong>
          </div>
          <div>
            <span style="color: #94a3b8; display: block; font-size: 0.76rem;">Cantidad que se aplicó:</span>
            <strong style="color: #38bdf8;">${c.cantidadAplicada || c.gastoTotal || "40 ml"}</strong>
          </div>
          <div>
            <span style="color: #94a3b8; display: block; font-size: 0.76rem;">Dosis base / Mochila:</span>
            <strong style="color: #86efac;">${c.dosisAplicada || "20 ml por 20L de agua"}</strong>
          </div>
        </div>
      </div>

      <!-- Observaciones Agronómicas Completas -->
      <div style="background: rgba(4, 20, 11, 0.85); border: 1px solid rgba(34, 197, 94, 0.25); border-radius: 14px; padding: 16px 18px; margin-bottom: 20px;">
        <h5 style="font-size: 0.95rem; font-weight: 800; color: #86efac; margin: 0 0 8px; display: flex; align-items: center; gap: 8px;">
          <span>📝</span> Observaciones agronómicas:
        </h5>
        <p style="font-size: 0.88rem; color: #f1f5f9; line-height: 1.55; margin: 0; white-space: pre-wrap;">
          ${c.observaciones || `Tratamiento fitosanitario aplicado contra Mosquilla de los brotes o "Caracha". Dosis: 20 ml por 20 litros de agua por mochila (2 recargas, 40 Litros). Tiempo estimado de recuperación: 5 a 7 días (control de plaga).`}
        </p>
      </div>

      <!-- Acciones del Modal con PDF y WhatsApp (Ubicación solicitada) -->
      <div style="display: flex; gap: 10px; justify-content: space-between; align-items: center; flex-wrap: wrap; margin-top: 14px; border-top: 1px solid rgba(34, 197, 94, 0.25); padding-top: 14px;">
        <div style="display: flex; gap: 10px; flex-wrap: wrap;">
          <button type="button" class="btn-export-pdf-pill" onclick="HerramientasAgro.descargarFichaPdf('cultivo_${c.id}')" style="border-radius: 9999px; border: 1.5px solid #22c55e; background: rgba(3, 28, 14, 0.85); color: #86efac; padding: 9px 18px; font-weight: 800; font-size: 0.88rem; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; box-shadow: 0 0 12px rgba(34, 197, 94, 0.25);">
            <span>📄</span> Descargar Ficha PDF
          </button>
          <button type="button" class="btn-export-wsp-pill" onclick="HerramientasAgro.compartirPorWhatsApp('cultivo_${c.id}')" style="border-radius: 9999px; border: 1.5px solid #25D366; background: rgba(4, 32, 16, 0.85); color: #4ade80; padding: 9px 18px; font-weight: 800; font-size: 0.88rem; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; box-shadow: 0 0 12px rgba(37, 211, 102, 0.25);">
            <span>📲</span> Compartir por WhatsApp
          </button>
        </div>
        <div style="display: flex; gap: 10px;">
          <button type="button" class="btn btn-secondary" onclick="CultivosModule.cerrarDetalleCultivo()">
            Cerrar
          </button>
          <button type="button" class="btn btn-primary" onclick="CultivosModule.cerrarDetalleCultivo(); CultivosModule.editCultivo('${c.id}')" style="display: flex; align-items: center; gap: 6px;">
            ✏️ Editar información
          </button>
        </div>
      </div>
    `;

    modal.classList.remove("hidden");
    modal.style.display = "flex";
  },

  cerrarDetalleCultivo() {
    const modal = document.getElementById("modal-detalle-cultivo");
    if (modal) {
      modal.classList.add("hidden");
      modal.style.display = "none";
    }
  },

  renderDashboardSummary() {
    const container = document.getElementById("inicio-cultivos-recientes");
    if (container) {
      if (this.cultivos.length === 0) {
        container.innerHTML = `<p class="text-muted">Aún no hay cultivos registrados.</p>`;
      } else {
        const previewList = this.cultivos.slice(0, 4);
        container.innerHTML = previewList
          .map((c) => {
            const partes = c.fechaSiembra ? c.fechaSiembra.split("-") : ["2025", "08", "15"];
            const fechaFormateada = partes.length === 3 ? `${partes[2]}/${partes[1]}/${partes[0]}` : c.fechaSiembra;
            const badgeClass =
              c.estado === "Saludable" ? "badge-healthy" : c.estado === "En tratamiento" ? "badge-treatment" : c.estado === "En revisión" ? "badge-warning" : "badge-danger";

            return `
              <div class="crop-mini-card" onclick="App.showScreen('cultivos')">
                <img src="${c.foto || 'img/cultivos/papa.jpg'}" alt="${c.nombre}" class="crop-mini-img">
                <div class="crop-mini-info">
                  <h4>${c.nombre}</h4>
                  <span class="crop-date">${fechaFormateada}</span>
                  <span class="status-badge ${badgeClass}">${c.estado}</span>
                  ${c.tiempoMejora ? `<small style="color: #38bdf8; font-size: 0.72rem; display: block; margin-top: 3px;">⏱️ ${c.tiempoMejora}</small>` : ""}
                </div>
              </div>
            `;
          })
          .join("");
      }
    }

    const donutPercentage = document.getElementById("health-donut-percentage");
    const donutCircle = document.getElementById("health-donut-circle");

    if (this.cultivos.length === 0) {
      if (donutPercentage) donutPercentage.textContent = "0%";
      if (donutCircle) {
        const circumference = 2 * Math.PI * 40;
        donutCircle.style.strokeDashoffset = circumference;
      }
    } else {
      const healthyCount = this.cultivos.filter((c) => c.estado === "Saludable").length;
      const ratio = Math.round((healthyCount / this.cultivos.length) * 100);
      if (donutPercentage) {
        donutPercentage.textContent = `${ratio}%`;
      }
      if (donutCircle) {
        const circumference = 2 * Math.PI * 40;
        const offset = circumference - (ratio / 100) * circumference;
        donutCircle.style.strokeDashoffset = offset;
      }
    }

    // Actualizar 4 columnas de estadísticas de la pantalla de inicio (Imagen 2)
    const statCultivos = document.getElementById("inicio-stat-cultivos");
    if (statCultivos) {
      statCultivos.textContent = this.cultivos.length;
    }

    const statAnalisis = document.getElementById("inicio-stat-analisis");
    if (statAnalisis) {
      const count = window.HistorialModule && window.HistorialModule.historial ? window.HistorialModule.historial.length : 0;
      statAnalisis.textContent = count;
    }

    const statVistas = document.getElementById("inicio-stat-vistas");
    if (statVistas) {
      const countEnf = window.EnfermedadesModule && window.EnfermedadesModule.catalogo ? window.EnfermedadesModule.catalogo.length : 25;
      statVistas.textContent = countEnf;
    }

    const statFecha = document.getElementById("inicio-stat-fecha");
    if (statFecha) {
      const now = new Date();
      const dd = String(now.getDate()).padStart(2, "0");
      const mm = String(now.getMonth() + 1).padStart(2, "0");
      const yyyy = now.getFullYear();
      const hh = String(now.getHours()).padStart(2, "0");
      const min = String(now.getMinutes()).padStart(2, "0");
      statFecha.textContent = `${dd}/${mm}/${yyyy} - ${hh}:${min}`;
    }

    const statMonitoreados = document.getElementById("inicio-cultivos-monitoreados-text");
    if (statMonitoreados) {
      statMonitoreados.textContent = `🌱 Cultivos monitoreados: ${this.cultivos.length}`;
    }

    const perfilCount = document.getElementById("perfil-cultivos-count");
    if (perfilCount) {
      perfilCount.textContent = this.cultivos.length;
    }
  }
};

window.CultivosModule = CultivosModule;
