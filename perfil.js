/**
 * AgroVida - Módulo de Perfil del Agricultor
 * Muestra y permite editar los datos personales, métricas de producción y avatar.
 */

const PerfilModule = {
  init() {
    this.setupListeners();
    this.renderProfile();
  },

  setupListeners() {
    // Botón Cambiar Foto
    const btnCambiarFoto = document.getElementById("btn-perfil-cambiar-foto");
    const inputFoto = document.getElementById("input-perfil-foto-hidden");
    if (btnCambiarFoto && inputFoto) {
      btnCambiarFoto.addEventListener("click", () => {
        inputFoto.click();
      });

      inputFoto.addEventListener("change", async (e) => {
        const file = e.target.files[0];
        if (file) {
          try {
            let newPhotoURL = "";
            if (window.comprimirImagen) {
              newPhotoURL = await window.comprimirImagen(file, 280, 0.82);
            } else {
              newPhotoURL = await new Promise((res, rej) => {
                const r = new FileReader();
                r.onload = (ev) => res(ev.target.result);
                r.onerror = rej;
                r.readAsDataURL(file);
              });
            }
            if (window.AuthModule) {
              await window.AuthModule.updateProfile({ photoURL: newPhotoURL });
            }
          } catch (err) {
            console.warn("Aviso al actualizar avatar:", err);
          }
        }
      });
    }

    // Botón Editar Perfil (abrir modal)
    const btnEditarPerfil = document.getElementById("btn-abrir-editar-perfil");
    if (btnEditarPerfil) {
      btnEditarPerfil.addEventListener("click", () => {
        this.openEditModal();
      });
    }

    // Formulario de guardar cambios de perfil
    const formEditar = document.getElementById("form-editar-perfil");
    if (formEditar) {
      formEditar.addEventListener("submit", (e) => {
        e.preventDefault();
        const nombre = document.getElementById("edit-perfil-nombre").value.trim();
        const email = document.getElementById("edit-perfil-email").value.trim();
        const telefono = document.getElementById("edit-perfil-telefono").value.trim();
        const ubicacion = document.getElementById("edit-perfil-ubicacion").value.trim();

        if (window.AuthModule) {
          window.AuthModule.updateProfile({
            name: nombre,
            email: email,
            phone: telefono,
            location: ubicacion
          });
        }

        window.App.closeModal("modal-editar-perfil");
      });
    }

    // Botón Mis Reportes (Modal selector de formato Excel o PDF)
    const btnReportes = document.getElementById("btn-perfil-reportes");
    if (btnReportes) {
      btnReportes.addEventListener("click", () => {
        if (window.App && typeof window.App.openModal === "function") {
          window.App.openModal("modal-elegir-formato-reporte");
        } else {
          this.descargarReportePDF();
        }
      });
    }

    // Botón Configuración de IA
    const btnConfig = document.getElementById("btn-perfil-config");
    if (btnConfig) {
      btnConfig.addEventListener("click", () => {
        if (window.App && typeof window.App.openModal === "function") {
          window.App.openModal("modal-ia-config");
          if (window.GeminiAI && typeof window.GeminiAI.renderConfigModalState === "function") {
            window.GeminiAI.renderConfigModalState();
          }
        }
      });
    }
  },

  renderProfile() {
    const user = window.AuthModule ? window.AuthModule.getCurrentUser() : null;
    if (!user) return;

    const elemNombre = document.getElementById("perfil-usuario-nombre");
    const elemEmail = document.getElementById("perfil-usuario-email");
    const elemTelefono = document.getElementById("perfil-usuario-telefono");
    const elemUbicacion = document.getElementById("perfil-usuario-ubicacion");
    const elemAvatar = document.getElementById("perfil-usuario-avatar");
    const elemRegistro = document.getElementById("perfil-usuario-registro");

    if (elemNombre) elemNombre.textContent = user.name || "Agricultor AgroVida";
    if (elemEmail) elemEmail.textContent = user.email || "";
    if (elemTelefono) elemTelefono.textContent = user.phone || "+51 987 654 321";
    if (elemUbicacion) elemUbicacion.textContent = user.location || "Valle del Mantaro, Junín";
    if (elemAvatar) elemAvatar.src = user.photoURL || "img/farmer-avatar.jpg";
    if (elemRegistro) elemRegistro.textContent = user.registeredAt || new Date().toLocaleDateString("es-PE");

    // Actualizar contadores
    if (window.CultivosModule) {
      const countCultivos = window.CultivosModule.cultivos ? window.CultivosModule.cultivos.length : 0;
      const elemCount = document.getElementById("perfil-cultivos-count");
      if (elemCount) elemCount.textContent = countCultivos;
    }
  },

  openEditModal() {
    const user = window.AuthModule ? window.AuthModule.getCurrentUser() : null;
    if (!user) return;

    document.getElementById("edit-perfil-nombre").value = user.name || "";
    document.getElementById("edit-perfil-email").value = user.email || "";
    document.getElementById("edit-perfil-telefono").value = user.phone || "";
    document.getElementById("edit-perfil-ubicacion").value = user.location || "";

    window.App.openModal("modal-editar-perfil");
  },

  // Exportación a Excel (.csv con UTF-8 BOM compatible con Microsoft Excel y Hojas de Cálculo)
  descargarReporteExcel() {
    const user = window.AuthModule ? window.AuthModule.getCurrentUser() : null;
    const cultivos = window.CultivosModule ? window.CultivosModule.cultivos : [];
    const historial = window.HistorialModule ? window.HistorialModule.historial : [];
    const now = new Date().toLocaleDateString("es-PE");

    let csvContent = "\uFEFF"; // UTF-8 BOM para que Excel reconozca tildes y caracteres en español
    csvContent += "AGROVIDA - REPORTE OFICIAL DE CAMPAÑA AGRÍCOLA Y FITOSANIDAD\n";
    csvContent += `Agricultor;${user ? user.name : "Productor AgroVida"}\n`;
    csvContent += `Correo electrónico;${user ? user.email : "-"}\n`;
    csvContent += `Teléfono de contacto;${user ? user.phone : "-"}\n`;
    csvContent += `Ubicación / Parcela;${user ? user.location : "Valle del Mantaro, Junín"}\n`;
    csvContent += `Fecha de emisión;${now}\n`;
    csvContent += `Total de cultivos registrados;${cultivos.length}\n`;
    csvContent += `Total de análisis realizados;${historial.length}\n\n`;

    csvContent += "=== 1. REGISTRO DETALLADO DE CULTIVOS Y PARCELAS ===\n";
    csvContent += "N°;Cultivo;Variedad;Área (m²);Tipo de Suelo;Fecha Siembra;Estado;Insumo o Tratamiento;Dosis Aplicada;Cantidad Total;Observaciones Agronómicas\n";
    if (cultivos.length === 0) {
      csvContent += "Sin cultivos registrados aún en la cuenta.\n";
    } else {
      cultivos.forEach((c, idx) => {
        const row = [
          idx + 1,
          `"${(c.nombre || '').replace(/"/g, '""')}"`,
          `"${(c.variedad || '-').replace(/"/g, '""')}"`,
          c.area || 1000,
          `"${(c.tipoSuelo || 'Franco equilibrado').replace(/"/g, '""')}"`,
          `"${c.fechaSiembra || '-'}"`,
          `"${(c.estado || 'Saludable').replace(/"/g, '""')}"`,
          `"${(c.insecticida || c.enfermedadTratada || 'Control preventivo').replace(/"/g, '""')}"`,
          `"${(c.dosisAplicada || '-').replace(/"/g, '""')}"`,
          `"${(c.cantidadAplicada || '-').replace(/"/g, '""')}"`,
          `"${(c.observaciones || 'Seguimiento activo').replace(/"/g, '""')}"`
        ];
        csvContent += row.join(";") + "\n";
      });
    }

    csvContent += "\n=== 2. HISTORIAL FITOSANITARIO Y EVALUACIONES DE IA ===\n";
    csvContent += "N°;Fecha;Cultivo;Diagnóstico / Problema;Estado Fitosanitario;Certeza IA;Tratamiento Recomendado\n";
    if (historial.length === 0) {
      csvContent += "Sin evaluaciones fitosanitarias registradas.\n";
    } else {
      historial.forEach((h, idx) => {
        const row = [
          idx + 1,
          `"${h.fecha || '-'}"`,
          `"${(h.cultivo || '').replace(/"/g, '""')}"`,
          `"${(h.problema || h.enfermedad || 'Evaluación fitosanitaria').replace(/"/g, '""')}"`,
          `"${(h.estado || 'En seguimiento').replace(/"/g, '""')}"`,
          `"${h.porcentaje ? h.porcentaje + '%' : 'Validado'}"`,
          `"${(h.tratamiento || '-').replace(/"/g, '""')}"`
        ];
        csvContent += row.join(";") + "\n";
      });
    }

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Reporte_AgroVida_${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    if (window.App && typeof window.App.closeModal === "function") {
      window.App.closeModal("modal-elegir-formato-reporte");
    }
    if (window.App && typeof window.App.showNotification === "function") {
      window.App.showNotification("📊 Reporte descargado en formato Excel (.csv) exitosamente.", "success");
    }
  },

  // Exportación a PDF oficial (Ventana de impresión con diseño certificado y tablas)
  descargarReportePDF() {
    const user = window.AuthModule ? window.AuthModule.getCurrentUser() : null;
    const cultivos = window.CultivosModule ? window.CultivosModule.cultivos : [];
    const historial = window.HistorialModule ? window.HistorialModule.historial : [];
    const now = new Date().toLocaleDateString("es-PE");
    const codReporte = "REP-" + Math.floor(100000 + Math.random() * 900000);

    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      alert("Por favor permite las ventanas emergentes en tu navegador para generar la ficha oficial en PDF.");
      return;
    }

    const cultivosRows = cultivos.length === 0
      ? `<tr><td colspan="7" style="text-align: center; color: #64748b; padding: 12px;">Sin cultivos registrados actualmente.</td></tr>`
      : cultivos.map((c, idx) => `
        <tr>
          <td><strong>${idx + 1}</strong></td>
          <td><strong style="color: #166534;">${c.nombre}</strong></td>
          <td>${c.area || 1000} m²</td>
          <td>${c.tipoSuelo || "Franco equilibrado"}</td>
          <td>${c.fechaSiembra || "-"}</td>
          <td><span style="background: #dcfce7; color: #166534; padding: 2px 8px; border-radius: 9999px; font-weight: 700; font-size: 11px;">${c.estado || "Saludable"}</span></td>
          <td>${c.insecticida || c.enfermedadTratada || "Manejo preventivo"}</td>
        </tr>
      `).join("");

    const historialRows = historial.length === 0
      ? `<tr><td colspan="6" style="text-align: center; color: #64748b; padding: 12px;">Sin evaluaciones fitosanitarias guardadas.</td></tr>`
      : historial.map((h, idx) => `
        <tr>
          <td><strong>${idx + 1}</strong></td>
          <td>${h.fecha || "-"}</td>
          <td><strong>${h.cultivo}</strong></td>
          <td style="color: #b91c1c; font-weight: 700;">${h.problema || h.enfermedad || "Evaluación"}</td>
          <td>${h.porcentaje ? `${h.porcentaje}% certeza` : "Verificado"}</td>
          <td style="font-size: 11.5px; color: #334155;">${h.tratamiento || "Control agronómico y monitoreo"}</td>
        </tr>
      `).join("");

    const htmlContent = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Reporte Agrícola Oficial - AgroVida</title>
  <style>
    @page { size: A4; margin: 12mm; }
    body { font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; color: #0f172a; margin: 0; padding: 16px; background: #ffffff; }
    .header-box { display: flex; justify-content: space-between; align-items: center; border-bottom: 2.5px solid #16a34a; padding-bottom: 12px; margin-bottom: 16px; }
    .brand-title { font-size: 26px; font-weight: 900; color: #166534; margin: 0; }
    .brand-sub { font-size: 12px; color: #64748b; margin: 2px 0 0; }
    .badge-code { background: #f0fdf4; border: 1.5px solid #86efac; border-radius: 8px; padding: 6px 14px; text-align: right; }
    .badge-code strong { color: #166534; font-size: 13px; display: block; }
    .badge-code span { color: #475569; font-size: 10.5px; }
    .farmer-grid { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px 16px; display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 16px; font-size: 12px; }
    .farmer-item strong { display: block; font-size: 10px; color: #64748b; text-transform: uppercase; margin-bottom: 2px; }
    .farmer-item span { font-size: 13px; font-weight: 700; color: #1e293b; }
    .sec-title { font-size: 13.5px; font-weight: 800; color: #166534; text-transform: uppercase; border-bottom: 1.5px solid #bbf7d0; padding-bottom: 4px; margin: 16px 0 8px; display: flex; align-items: center; gap: 6px; }
    table { width: 100%; border-collapse: collapse; font-size: 11.5px; margin-bottom: 14px; }
    th { background: #166534; color: #ffffff; padding: 7px 10px; text-align: left; font-size: 10.5px; text-transform: uppercase; }
    td { padding: 7px 10px; border-bottom: 1px solid #e2e8f0; }
    tr:nth-child(even) td { background: #f8fafc; }
    .footer-stamp { margin-top: 24px; border-top: 1.5px solid #e2e8f0; padding-top: 12px; display: flex; justify-content: space-between; align-items: center; font-size: 11px; color: #64748b; }
    .stamp-box { border: 1.5px dashed #16a34a; border-radius: 8px; padding: 6px 14px; background: #f0fdf4; color: #166534; font-weight: 800; text-align: center; }
    .no-print-bar { background: #0f172a; color: #ffffff; padding: 10px 16px; border-radius: 8px; margin-bottom: 14px; display: flex; justify-content: space-between; align-items: center; font-size: 13px; }
    .btn-print { background: #22c55e; color: #041209; font-weight: 800; border: none; border-radius: 6px; padding: 8px 16px; cursor: pointer; }
    @media print { .no-print-bar { display: none !important; } body { padding: 0; } }
  </style>
</head>
<body>
  <div class="no-print-bar">
    <span>📄 Ficha de Campaña y Salud de Cultivos - AgroVida</span>
    <div>
      <button class="btn-print" onclick="window.print()">🖨️ Imprimir / Guardar en PDF</button>
      <button onclick="window.close()" style="background: transparent; color: #cbd5e1; border: 1px solid #475569; padding: 7px 12px; border-radius: 6px; cursor: pointer; margin-left: 8px;">✕ Cerrar</button>
    </div>
  </div>

  <div class="header-box">
    <div>
      <h1 class="brand-title">AgroVida</h1>
      <p class="brand-sub">Sistema Integral de Monitoreo Agrícola, Sanidad Vegetal y Dosis del Valle</p>
    </div>
    <div class="badge-code">
      <strong>REPORTE AGRÍCOLA OFICIAL</strong>
      <span>${codReporte} • ${now}</span>
    </div>
  </div>

  <div class="farmer-grid">
    <div class="farmer-item"><strong>Agricultor / Productor</strong><span>${user ? user.name : "Productor AgroVida"}</span></div>
    <div class="farmer-item"><strong>Correo / Usuario</strong><span>${user ? user.email : "-"}</span></div>
    <div class="farmer-item"><strong>Teléfono</strong><span>${user ? user.phone : "-"}</span></div>
    <div class="farmer-item"><strong>Ubicación de Parcela</strong><span>${user ? user.location : "Valle del Mantaro"}</span></div>
  </div>

  <div class="sec-title"><span>🌱</span> 1. Resumen de Parcelas y Cultivos Monitoreados</div>
  <table>
    <thead><tr><th>N°</th><th>Cultivo</th><th>Área</th><th>Suelo</th><th>Siembra</th><th>Estado</th><th>Insumo / Tratamiento</th></tr></thead>
    <tbody>${cultivosRows}</tbody>
  </table>

  <div class="sec-title"><span>🔬</span> 2. Historial de Diagnósticos Fitosanitarios y Salud del Cultivo</div>
  <table>
    <thead><tr><th>N°</th><th>Fecha</th><th>Cultivo</th><th>Diagnóstico / Patógeno</th><th>Certeza IA</th><th>Tratamiento Recomendado</th></tr></thead>
    <tbody>${historialRows}</tbody>
  </table>

  <div class="footer-stamp">
    <div><strong>AgroVida - Valle del Mantaro, Junín, Perú</strong><br>Reporte oficial generado automáticamente para control agronómico.</div>
    <div class="stamp-box">✓ VALIDADO POR AGROVIDA<br><span style="font-size: 9px; color: #475569;">${codReporte}</span></div>
  </div>

  <script>
    window.addEventListener('load', function() {
      setTimeout(function() { window.print(); }, 400);
    });
  </script>
</body>
</html>`;

    printWindow.document.open();
    printWindow.document.write(htmlContent);
    printWindow.document.close();

    if (window.App && typeof window.App.closeModal === "function") {
      window.App.closeModal("modal-elegir-formato-reporte");
    }
  }
};

window.PerfilModule = PerfilModule;
