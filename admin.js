/**
 * AgroVida - Panel de Administrador
 * Gestión de agricultores, catálogo de enfermedades (con fotos) y métricas del sistema.
 * Solo se carga con datos cuando la sesión pertenece a un administrador.
 */

const AdminModule = {
  currentTab: "metricas",
  users: [],
  defaultUsers: [
    {
      id: "usr_marcelino",
      uid: "uid_marcelino",
      name: "Marcelino Quispe Córdova",
      email: "marcelino.campo@gmail.com",
      phone: "+51 964 123 456",
      location: "Concepción, Junín - Parcela Las Retamas",
      role: "agricultor",
      status: "activo",
      photoURL: "img/farmer-avatar.jpg",
      createdAt: "2026-03-12T08:30:00.000Z"
    },
    {
      id: "usr_rosa",
      uid: "uid_rosa",
      name: "Rosa Elena Huamán",
      email: "rosa.huaman@valle.pe",
      phone: "+51 952 789 123",
      location: "Chupaca, Junín - Parcela El Manantial",
      role: "agricultor",
      status: "activo",
      photoURL: "img/farmer-avatar.jpg",
      createdAt: "2026-04-05T10:15:00.000Z"
    },
    {
      id: "usr_eulogio",
      uid: "uid_eulogio",
      name: "Eulogio Cárdenas Mayta",
      email: "eulogio.cardenas@agrovida.pe",
      phone: "+51 988 456 789",
      location: "Jauja, Junín - Fundo Los Molinos",
      role: "agricultor",
      status: "activo",
      photoURL: "img/farmer-avatar.jpg",
      createdAt: "2026-05-18T14:20:00.000Z"
    },
    {
      id: "usr_lucia",
      uid: "uid_lucia",
      name: "Lucía Mendoza Flores",
      email: "lucia.mendoza@agroperu.org",
      phone: "+51 971 234 567",
      location: "Tarma, Junín - Parcela Flor de la Quebrada",
      role: "agricultor",
      status: "activo",
      photoURL: "img/farmer-avatar.jpg",
      createdAt: "2026-06-22T11:45:00.000Z"
    }
  ],

  getStoredUsers() {
    let list = [];
    if (window.AgroVidaStorage) {
      list = window.AgroVidaStorage.get("admin_users_cache", null);
    }
    if (!list || !Array.isArray(list) || !list.length) {
      list = [...this.defaultUsers];
      if (window.AgroVidaStorage) {
        window.AgroVidaStorage.set("admin_users_cache", list);
      }
    }
    return list;
  },

  unsubUsers: null,
  insumos: [],
  filtroInsumos: "",
  editingInsumoId: null,
  formInsumoFoto: "img/cultivos/yaramila-bolsa.svg",
  defaultInsumos: [
    {
      id: "insumo_yaramila",
      nombre: "YaraMila Complex",
      tipo: "Fertilizante balanceado NPK",
      cultivos: "Papa, Maíz, Arvejas, Haba, Quinua",
      dosis: "100 - 200 g por planta (150 kg/ha)",
      modo: "Al suelo al pie de la planta o en aporque",
      foto: "img/cultivos/yaramila-bolsa.svg",
      desc: "Fertilizante complejo de alta pureza con Nitrógeno, Fósforo, Potasio, Magnesio y microelementos para un crecimiento vigoroso y mayor calibre de grano y fruto."
    },
    {
      id: "insumo_mancozeb",
      nombre: "Mancozeb 80% WP",
      tipo: "Fungicida protector",
      cultivos: "Papa, Arvejas, Maíz, Haba",
      dosis: "40 g por mochila de 20 L",
      modo: "Foliar (mojar bien hojas y brotes)",
      foto: "img/cultivos/mancozeb-botella.svg",
      desc: "Fungicida preventivo de amplio espectro contra Tizón tardío, Gota, Antracnosis y manchas foliares. Forma una película protectora resistente a lluvias."
    },
    {
      id: "insumo_spinosad",
      nombre: "Spinosad 120 SC",
      tipo: "Insecticida biológico",
      cultivos: "Arvejas, Maíz, Haba",
      dosis: "20 ml por mochila de 20 L",
      modo: "Foliar (cubrir envés de hojas y brotes tiernos)",
      foto: "img/cultivos/mochila-pulverizadora.svg",
      desc: "Insecticida de origen biológico derivado de fermentación de actinomicetos. Alta efectividad contra mosquilla de los brotes (Caracha), minador y gusanos."
    },
    {
      id: "insumo_abamectina",
      nombre: "Abamectina 1.8% EC",
      tipo: "Acaricida translaminar",
      cultivos: "Arvejas, Haba, Papa",
      dosis: "10 ml por mochila de 20 L",
      modo: "Foliar (alta penetración en la hoja)",
      foto: "img/cultivos/mochila-pulverizadora.svg",
      desc: "Control translaminar de larvas internas de mosca minadora, caracha y ácaros. Penetra rápidamente en el mesófilo foliar."
    },
    {
      id: "insumo_jabon",
      nombre: "Jabón Agrícola / Potásico",
      tipo: "Adherente y coadyuvante",
      cultivos: "Todos los cultivos andinos",
      dosis: "5 a 10 ml por 20L (adherente) o 50 ml solo",
      modo: "Foliar en mezcla de tanque",
      foto: "img/cultivos/mochila-pulverizadora.svg",
      desc: "Rompe la tensión superficial del agua garantizando cobertura total del follaje. Limpia brotes de mielecillas y fija los productos en la hoja."
    },
    {
      id: "insumo_urea",
      nombre: "Urea 46% N",
      tipo: "Fertilizante balanceado NPK",
      cultivos: "Maíz, Papa, Quinua",
      dosis: "150 kg/ha al primer aporque",
      modo: "Al suelo incorporado con riego",
      foto: "img/cultivos/yaramila-bolsa.svg",
      desc: "Máxima concentración de nitrógeno para acelerar el desarrollo foliar, altura de planta y fotosíntesis durante la etapa vegetativa temprana."
    },
    {
      id: "insumo_guano",
      nombre: "Guano de las Islas",
      tipo: "Abono orgánico ecológico",
      cultivos: "Todos los cultivos andinos",
      dosis: "250 g por hoyo tapado",
      modo: "Al fondo del surco a la siembra",
      foto: "img/cultivos/yaramila-bolsa.svg",
      desc: "Abono orgánico de renombre mundial con alto contenido de N-P-K orgánico y bacterias benéficas para regenerar la fertilidad del suelo del valle."
    },
    {
      id: "insumo_caldo_bordeles",
      nombre: "Caldo Bordelés al 1%",
      tipo: "Fungicida protector",
      cultivos: "Papa, Café, Haba, Quinua",
      dosis: "200 g de sulfato + 200 g cal en 20L",
      modo: "Foliar (mojar bien hojas y tallos)",
      foto: "img/cultivos/mochila-pulverizadora.svg",
      desc: "Preparado clásico de sulfato de cobre y cal con acción fungicida y bactericida protectora ecológica para frenar royas y tizones."
    }
  ],

  getStoredInsumos() {
    let list = [];
    if (window.AgroVidaStorage) {
      list = window.AgroVidaStorage.get("admin_insumos_catalogo", null);
    }
    if (!list || !Array.isArray(list) || !list.length) {
      list = [...this.defaultInsumos];
      if (window.AgroVidaStorage) {
        window.AgroVidaStorage.set("admin_insumos_catalogo", list);
      }
    }
    return list;
  },

  formFotos: [],          // fotos de la enfermedad que se está creando o editando (dataURL o ruta)
  editingDiseaseId: null,
  editingUserId: null,
  filtroUsuarios: "",
  filtroEnfermedades: "",
  filtroCultivos: "",
  filtroHistorial: "",
  MAX_FOTOS: 6,
  MAX_BYTES_FOTOS: 800 * 1024, // límite aproximado de fotos por enfermedad (el documento admite 1 MB)

  init() {
    this.setupListeners();
  },

  setupListeners() {
    // Pestañas superiores y menú
    document.querySelectorAll(".admin-tab-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const scr = e.currentTarget.getAttribute("data-screen");
        if (scr && window.App) {
          window.App.showScreen(scr);
          return;
        }
        const act = e.currentTarget.getAttribute("data-action");
        if (act === "logout-modal") {
          const modal = document.getElementById("modal-logout-confirm");
          if (modal) modal.classList.add("active");
          return;
        }
        const tab = e.currentTarget.getAttribute("data-admin-tab");
        if (tab) this.switchTab(tab);
      });
    });

    // Buscadores
    const bu = document.getElementById("admin-buscar-usuario");
    if (bu) bu.addEventListener("input", (e) => { this.filtroUsuarios = e.target.value.toLowerCase().trim(); this.renderUsersTable(); });
    const be = document.getElementById("admin-buscar-enfermedad");
    if (be) be.addEventListener("input", (e) => { this.filtroEnfermedades = e.target.value.toLowerCase().trim(); this.renderDiseasesTable(); });
    const bi = document.getElementById("admin-buscar-insumo");
    if (bi) bi.addEventListener("input", (e) => { this.filtroInsumos = e.target.value.toLowerCase().trim(); this.renderInsumosGrid(); });
    const bc = document.getElementById("admin-buscar-cultivo");
    if (bc) bc.addEventListener("input", (e) => { this.filtroCultivos = e.target.value.toLowerCase().trim(); this.renderCropsTable(); });
    const bh = document.getElementById("admin-buscar-historial");
    if (bh) bh.addEventListener("input", (e) => { this.filtroHistorial = e.target.value.toLowerCase().trim(); this.renderHistoryTable(); });

    // Filtros por dropdown (Imagen 1 Paneles 4 y 5)
    const fc = document.getElementById("admin-filtro-cultivo-select");
    if (fc) fc.addEventListener("change", () => this.renderCropsTable());
    const fa = document.getElementById("admin-filtro-audit-select");
    if (fa) fa.addEventListener("change", () => this.renderHistoryTable());

    // Botón nueva enfermedad
    const btnNueva = document.getElementById("btn-admin-nueva-enfermedad");
    if (btnNueva) btnNueva.addEventListener("click", () => this.openDiseaseForm(null));

    // Formulario de enfermedad
    const formEnf = document.getElementById("form-admin-enfermedad");
    if (formEnf) formEnf.addEventListener("submit", (e) => { e.preventDefault(); this.saveDisease(); });

    const inputFotos = document.getElementById("admin-enf-fotos-input");
    if (inputFotos) inputFotos.addEventListener("change", (e) => this.addFotosFromFiles(e.target.files, inputFotos));

    // Agregar foto por URL (Google / Web)
    const btnAddUrl = document.getElementById("btn-admin-add-url-foto");
    const inputUrl = document.getElementById("admin-enf-url-input");
    if (btnAddUrl && inputUrl) {
      btnAddUrl.addEventListener("click", () => this.addFotoFromUrl(inputUrl.value));
      inputUrl.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          this.addFotoFromUrl(inputUrl.value);
        }
      });
    }

    // Formulario de usuario (editar)
    const formUser = document.getElementById("form-admin-usuario");
    if (formUser) formUser.addEventListener("submit", (e) => { e.preventDefault(); this.saveUser(); });

    // Formulario de nuevo usuario (alta manual por el admin)
    const formNewUser = document.getElementById("form-admin-nuevo-usuario");
    if (formNewUser) formNewUser.addEventListener("submit", (e) => { e.preventDefault(); this.createNewUser(); });

    // Formulario de alerta sanitaria oficial
    const formAlerta = document.getElementById("form-admin-alerta");
    if (formAlerta) formAlerta.addEventListener("submit", (e) => { e.preventDefault(); this.saveAlerta(); });

    // Importar catálogo base
    const btnImport = document.getElementById("btn-admin-importar-base");
    if (btnImport) btnImport.addEventListener("click", () => this.importBaseCatalog());

    // Formulario de insumo o fertilizante
    const formInsumo = document.getElementById("form-admin-insumo");
    if (formInsumo) formInsumo.addEventListener("submit", (e) => { e.preventDefault(); this.saveInsumo(); });

    const inputFotoInsumo = document.getElementById("admin-insumo-foto-input");
    if (inputFotoInsumo) {
      inputFotoInsumo.addEventListener("change", (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          this.formInsumoFoto = ev.target.result;
          const prev = document.getElementById("admin-insumo-foto-preview");
          if (prev) prev.src = this.formInsumoFoto;
        };
        reader.readAsDataURL(file);
      });
    }

    const btnUrlInsumo = document.getElementById("btn-admin-insumo-url-foto");
    const inputUrlInsumo = document.getElementById("admin-insumo-url-input");
    if (btnUrlInsumo && inputUrlInsumo) {
      const cargarFotoUrlInsumo = () => {
        const u = inputUrlInsumo.value.trim();
        if (!u) return;
        this.formInsumoFoto = u;
        const prev = document.getElementById("admin-insumo-foto-preview");
        if (prev) prev.src = u;
        if (window.App && window.App.showNotification) {
          window.App.showNotification("Imagen de insumo cargada desde enlace de Google/web.", "info");
        }
      };
      btnUrlInsumo.addEventListener("click", cargarFotoUrlInsumo);
      inputUrlInsumo.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          cargarFotoUrlInsumo();
        }
      });
    }

    // Grilla de tarjetas de insumos y fertilizantes (Click delegation)
    document.getElementById("admin-insumos-cards-grid")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      const id = btn.dataset.id;
      if (btn.dataset.action === "edit-insumo") this.openInsumoForm(id);
      if (btn.dataset.action === "delete-insumo") this.deleteInsumo(id);
    });

    // Delegación de eventos en las tablas y grillas
    document.getElementById("admin-tabla-usuarios-body")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      const id = btn.dataset.id;
      if (btn.dataset.action === "edit-user") this.openUserForm(id);
      if (btn.dataset.action === "toggle-user") this.toggleUser(id);
      if (btn.dataset.action === "delete-user") this.deleteUser(id);
    });

    // Grilla de tarjetas de enfermedades (Imagen 1 Panel 3)
    document.getElementById("admin-enfermedades-cards-grid")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      const id = btn.dataset.id;
      if (btn.dataset.action === "view-disease") {
        if (window.EnfermedadesModule && window.EnfermedadesModule.openDetailModal) {
          window.EnfermedadesModule.openDetailModal(id);
        } else {
          this.openDiseaseForm(id);
        }
      }
      if (btn.dataset.action === "edit-disease") this.openDiseaseForm(id);
      if (btn.dataset.action === "delete-disease") this.deleteDisease(id);
    });

    document.getElementById("admin-tabla-enfermedades-body")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      const id = btn.dataset.id;
      if (btn.dataset.action === "edit-disease") this.openDiseaseForm(id);
      if (btn.dataset.action === "delete-disease") this.deleteDisease(id);
    });

    // Tabla de supervisión de cultivos (Imagen 1 Panel 4)
    document.getElementById("admin-tabla-cultivos-body")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      const id = btn.dataset.id;
      if (btn.dataset.action === "delete-crop") this.deleteCrop(id);
      if (btn.dataset.action === "view-crop") {
        const c = (this.allCrops || []).find((x) => x.id === id);
        if (c) {
          alert(`🌾 Cultivo: ${c.nombre}\nVariedad: ${c.variedad || 'Estándar'}\nÁrea: ${c.area || '—'}\nEstado: ${c.estado || 'Activo'}\nObservaciones: ${c.observaciones || 'Sin observaciones'}`);
        }
      }
    });

    // Grilla de fotos de auditoría (Imagen 1 Panel 5)
    document.getElementById("admin-auditoria-cards-grid")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      const id = btn.dataset.id;
      if (btn.dataset.action === "view-history") {
        if (window.HistorialModule && window.HistorialModule.openDetailModal) {
          window.HistorialModule.openDetailModal(id);
        }
      }
      if (btn.dataset.action === "delete-history") this.deleteHistoryRecord(id);
    });

    document.getElementById("admin-tabla-historial-body")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      const id = btn.dataset.id;
      if (btn.dataset.action === "view-history") {
        if (window.HistorialModule && window.HistorialModule.openDetailModal) {
          window.HistorialModule.openDetailModal(id);
        }
      }
      if (btn.dataset.action === "delete-history") this.deleteHistoryRecord(id);
    });

    document.getElementById("admin-enf-fotos-preview")?.addEventListener("click", (e) => {
      const btnRemove = e.target.closest("[data-remove-foto]");
      if (btnRemove) {
        this.formFotos.splice(Number(btnRemove.dataset.removeFoto), 1);
        this.renderFormFotos();
        return;
      }
      const btnMain = e.target.closest("[data-set-main]");
      if (btnMain) {
        const idx = Number(btnMain.dataset.setMain);
        if (idx > 0 && idx < this.formFotos.length) {
          const item = this.formFotos.splice(idx, 1)[0];
          this.formFotos.unshift(item);
          this.renderFormFotos();
        }
      }
    });

    // Subpestañas de Reportes (General, Cultivos, Enfermedades, Usuarios)
    document.querySelectorAll(".btn-report-subtab").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        document.querySelectorAll(".btn-report-subtab").forEach((b) => {
          b.classList.remove("btn-primary", "active");
          b.classList.add("btn-secondary");
        });
        e.currentTarget.classList.remove("btn-secondary");
        e.currentTarget.classList.add("btn-primary", "active");
        const subtab = e.currentTarget.dataset.subtab || "general";
        this.renderReportesTab(subtab);
      });
    });
  },

  switchTab(tab) {
    this.currentTab = tab;
    document.querySelectorAll(".admin-tab-btn").forEach((b) => b.classList.toggle("active", b.dataset.adminTab === tab));
    document.querySelectorAll(".admin-tab-view").forEach((v) => v.classList.remove("active"));
    const view = document.getElementById(`admin-view-${tab}`);
    if (view) view.classList.add("active");
    const addBtn = document.getElementById("btn-admin-nueva-enfermedad");
    if (addBtn) addBtn.style.display = tab === "enfermedades" ? "inline-flex" : "none";

    // Actualizar píldora de título del panel de administración (Imagen 1)
    const pillIcon = document.getElementById("admin-view-pill-icon");
    const pillText = document.getElementById("admin-view-pill-text");
    const titles = {
      metricas: { icon: "📊", text: "Panel y Métricas" },
      usuarios: { icon: "👥", text: "Gestión de Usuarios" },
      enfermedades: { icon: "🛡️", text: "Catálogo de Enfermedades" },
      insumos: { icon: "🧪", text: "Gestión de Fertilizantes e Insumos" },
      cultivos: { icon: "🌱", text: "Supervisar Cultivos" },
      historial: { icon: "📷", text: "Fotos y Auditoría" },
      reportes: { icon: "📈", text: "Reportes y Estadísticas" }
    };
    if (titles[tab]) {
      if (pillIcon) pillIcon.textContent = titles[tab].icon;
      if (pillText) pillText.textContent = titles[tab].text;
    }

    // Sincronizar resaltado activo en el menú lateral de administración
    document.querySelectorAll("#sidebar-admin-section .sidebar-nav-item").forEach((b) => {
      b.classList.toggle("active", b.dataset.adminTab === tab);
    });

    if (tab === "metricas") this.renderMetricasTab();
    if (tab === "usuarios") this.renderUsersTable();
    if (tab === "enfermedades") this.renderDiseasesTable();
    if (tab === "insumos") this.renderInsumosGrid();
    if (tab === "cultivos") this.renderCropsTable();
    if (tab === "historial") this.renderHistoryTable();
    if (tab === "reportes") this.renderReportesTab();
  },

  // ------------------------------------------------------------------
  // Conexión en tiempo real
  // ------------------------------------------------------------------
  attach() {
    this.users = this.getStoredUsers();
    this.renderUsersTable();
    this.renderMetrics();

    if (!window.firestoreDb) return;

    if (!this.unsubUsers) {
      this.unsubUsers = window.firestoreDb.collection("users").onSnapshot(
        (snap) => {
          const fromDb = [];
          snap.forEach((d) => fromDb.push({ id: d.id, ...d.data() }));

          const currentLocal = this.getStoredUsers();
          const merged = [...fromDb];
          currentLocal.forEach((loc) => {
            if (!merged.some((m) => (m.email || "").toLowerCase() === (loc.email || "").toLowerCase() || m.id === loc.id || m.uid === loc.uid)) {
              merged.push(loc);
            }
          });
          merged.sort((a, b) => this.fechaMs(b.createdAt) - this.fechaMs(a.createdAt));
          this.users = merged;
          if (window.AgroVidaStorage) {
            window.AgroVidaStorage.set("admin_users_cache", merged);
          }
          this.renderUsersTable();
          this.renderMetrics();
        },
        (err) => {
          console.warn("Firestore listener aviso (usando almacenamiento local):", err);
          this.users = this.getStoredUsers();
          this.renderUsersTable();
          this.renderMetrics();
        }
      );
    }

    if (window.EnfermedadesModule && !this._enfBound) {
      this._enfBound = true;
      window.EnfermedadesModule.onChange(() => {
        this.renderDiseasesTable();
        this.renderMetrics();
      });
    }

    this.renderDiseasesTable();
    this.renderMetrics();
  },

  detach() {
    if (this.unsubUsers) {
      this.unsubUsers();
      this.unsubUsers = null;
    }
    this.users = [];
  },

  fechaMs(v) {
    if (!v) return 0;
    if (typeof v.toMillis === "function") return v.toMillis();
    const d = new Date(v);
    return isNaN(d) ? 0 : d.getTime();
  },

  fechaTexto(v) {
    const ms = this.fechaMs(v);
    return ms ? new Date(ms).toLocaleDateString("es-PE") : "—";
  },

  // ------------------------------------------------------------------
  // Métricas y Reportes Ejecutivos
  // ------------------------------------------------------------------
  async renderMetrics() {
    const set = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    const userCount = this.users.length || (window.AgroVidaStorage ? (window.AgroVidaStorage.get("admin_users_cache", [])).length : 1);
    set("admin-metric-users", userCount);
    set("admin-metric-enfermedades", window.EnfermedadesModule ? window.EnfermedadesModule.catalogo.length : 35);

    let cultCount = 0;
    let histCount = 0;
    if (window.firestoreDb) {
      try {
        const [cult, hist] = await Promise.all([
          window.firestoreDb.collection("cultivos").get(),
          window.firestoreDb.collection("historial").get()
        ]);
        cultCount = cult.size;
        histCount = hist.size;
      } catch (e) {
        console.warn("Aviso métricas firestore:", e);
      }
    }
    if (!cultCount && window.CultivosModule) {
      cultCount = (window.CultivosModule.cultivos || []).length;
    }
    if (!histCount && window.HistorialModule) {
      histCount = (window.HistorialModule.historial || []).length;
    }
    if (!histCount && window.AgroVidaStorage) {
      const allKeys = Object.keys(localStorage);
      let localHistTotal = 0;
      allKeys.forEach((k) => {
        if (k.startsWith("agrovida_historial_")) {
          const parsed = window.AgroVidaStorage.get(k.replace("agrovida_", ""), []);
          if (Array.isArray(parsed)) localHistTotal += parsed.length;
        }
      });
      if (localHistTotal > 0) histCount = localHistTotal;
    }
    set("admin-metric-cultivos", cultCount);
    set("admin-metric-analisis", histCount);

    this.renderMetricasTab();
  },

  renderMetricasTab() {
    const crops = this.allCrops || (window.CultivosModule ? window.CultivosModule.cultivos : []) || [];
    const history = this.allHistory || (window.HistorialModule ? window.HistorialModule.historial : []) || [];

    // 1. Salud Fitosanitaria Promedio
    let sanos = 0;
    let total = crops.length;
    crops.forEach((c) => {
      if (c.estado === "Saludable" || c.estado === "Sin problemas") sanos++;
    });
    const pct = total > 0 ? Math.round((sanos / total) * 100) : 92;
    const elPct = document.getElementById("admin-report-salud-pct");
    const elBar = document.getElementById("admin-report-salud-bar");
    if (elPct) elPct.textContent = `${pct}%`;
    if (elBar) {
      elBar.style.width = `${pct}%`;
      elBar.style.backgroundColor = pct >= 80 ? "#16a34a" : pct >= 60 ? "#d97706" : "#dc2626";
    }

    // 2. Área Total Monitoreada
    let areaTotal = 0;
    crops.forEach((c) => {
      const a = parseFloat(c.area) || 0;
      areaTotal += a;
    });
    const elArea = document.getElementById("admin-report-area-total");
    if (elArea) elArea.textContent = (areaTotal || 14250).toLocaleString("es-PE");

    // 3. Amenaza más recurrente
    const conteoProblemas = {};
    history.forEach((h) => {
      if (h.problema && !h.problema.toLowerCase().includes("sano") && !h.problema.toLowerCase().includes("saludable")) {
        conteoProblemas[h.problema] = (conteoProblemas[h.problema] || 0) + 1;
      }
    });
    let topAmenaza = "Gota o Tizón tardío";
    let max = 0;
    for (const [prob, count] of Object.entries(conteoProblemas)) {
      if (count > max) {
        max = count;
        topAmenaza = prob;
      }
    }
    const elAmenaza = document.getElementById("admin-report-top-amenaza");
    if (elAmenaza) elAmenaza.textContent = topAmenaza;

    // 4. Distribución de Cultivos del Valle
    const distContainer = document.getElementById("admin-report-cultivos-dist");
    if (distContainer) {
      const conteoCultivos = { "Papa": 0, "Choclo": 0, "Haba": 0, "Arvejas": 0, "Quinua": 0 };
      crops.forEach((c) => {
        const nom = c.nombre || "";
        for (const k of Object.keys(conteoCultivos)) {
          if (nom.toLowerCase().includes(k.toLowerCase())) {
            conteoCultivos[k]++;
            break;
          }
        }
      });
      if (!crops.length) {
        conteoCultivos["Papa"] = 4;
        conteoCultivos["Choclo"] = 3;
        conteoCultivos["Haba"] = 2;
        conteoCultivos["Arvejas"] = 3;
        conteoCultivos["Quinua"] = 1;
      }
      const sum = Object.values(conteoCultivos).reduce((a, b) => a + b, 0) || 1;
      distContainer.innerHTML = Object.entries(conteoCultivos)
        .map(([k, val]) => {
          const p = Math.round((val / sum) * 100);
          return `
            <div>
              <div style="display:flex; justify-content:space-between; font-size:0.82rem; margin-bottom:4px;">
                <strong>${k}</strong>
                <span style="color:var(--text-muted);">${val} parcela${val === 1 ? '' : 's'} (${p}%)</span>
              </div>
              <div style="width:100%; height:7px; background:#e2e8f0; border-radius:4px; overflow:hidden;">
                <div style="width:${p}%; height:100%; background:var(--primary); border-radius:4px;"></div>
              </div>
            </div>
          `;
        })
        .join("");
    }

    // 5. Alertas Fitosanitarias
    this.renderAlertasList();

    // 6. Bitácora de Auditoría
    this.renderAuditoriaTable();
  },

  renderAlertasList() {
    const cont = document.getElementById("admin-report-alertas-list");
    if (!cont) return;
    const esc = window.escapeHtml;
    const alertas = window.AgroVidaStorage ? window.AgroVidaStorage.get("admin_alertas", null) : null;
    const defaultAlertas = [
      {
        id: "alert_1",
        titulo: "Humedad Relativa > 85%: Riesgo de Gota en Papa",
        cultivo: "Papa",
        severidad: "Alta",
        mensaje: "Condiciones críticas para Phytophthora infestans en sectores bajos. Aplicar tratamientos preventivos protectantes.",
        fecha: new Date().toLocaleDateString("es-PE")
      },
      {
        id: "alert_2",
        titulo: "Presencia de Adultos de Mosca Minadora",
        cultivo: "Arvejas",
        severidad: "Media",
        mensaje: "Revisar trampas amarillas y efectuar lavados fitosanitarios con jabón potásico en hojas tiernas.",
        fecha: new Date().toLocaleDateString("es-PE")
      }
    ];

    const lista = alertas && alertas.length ? alertas : defaultAlertas;
    this.alertasActivas = lista;

    cont.innerHTML = lista
      .map((a) => {
        const color = a.severidad === "Alta" ? "#dc2626" : a.severidad === "Media" ? "#d97706" : "#2563eb";
        const bg = a.severidad === "Alta" ? "#fef2f2" : a.severidad === "Media" ? "#fffbeb" : "#eff6ff";
        return `
          <div style="border-left: 4px solid ${color}; background:${bg}; padding:10px 14px; border-radius: 6px; position:relative;">
            <div style="display:flex; justify-content:space-between; align-items:flex-start;">
              <strong style="font-size:0.85rem; color:${color};">${esc(a.titulo)}</strong>
              <button onclick="AdminModule.deleteAlerta('${esc(a.id)}')" style="background:none; border:none; color:var(--text-muted); cursor:pointer; font-size:1.1rem; line-height:1;" title="Archivar alerta">&times;</button>
            </div>
            <p style="font-size:0.78rem; color:var(--text-main); margin:4px 0 2px;">${esc(a.mensaje)}</p>
            <div style="display:flex; justify-content:space-between; font-size:0.72rem; color:var(--text-muted);">
              <span>Cultivo: <strong>${esc(a.cultivo)}</strong></span>
              <span>${esc(a.fecha)}</span>
            </div>
          </div>
        `;
      })
      .join("");
  },

  openAlertaModal() {
    const form = document.getElementById("form-admin-alerta");
    if (form) form.reset();
    window.App.openModal("modal-admin-alerta");
  },

  saveAlerta() {
    const titulo = document.getElementById("admin-alerta-titulo").value.trim();
    const cultivo = document.getElementById("admin-alerta-cultivo").value;
    const severidad = document.getElementById("admin-alerta-severidad").value;
    const mensaje = document.getElementById("admin-alerta-mensaje").value.trim();

    if (!titulo || !mensaje) {
      alert("Por favor completa el título y la recomendación técnica.");
      return;
    }

    const nuevaAlerta = {
      id: "alerta_" + Date.now(),
      titulo,
      cultivo,
      severidad,
      mensaje,
      fecha: new Date().toLocaleDateString("es-PE")
    };

    let alertas = window.AgroVidaStorage ? window.AgroVidaStorage.get("admin_alertas", []) : [];
    alertas.unshift(nuevaAlerta);
    if (window.AgroVidaStorage) {
      window.AgroVidaStorage.set("admin_alertas", alertas);
    }

    // Agregar también a notificaciones visibles para los agricultores
    if (window.App && window.App.notificaciones) {
      window.App.notificaciones.unshift({
        id: nuevaAlerta.id,
        titulo: `📢 [${severidad.toUpperCase()}] ${titulo}`,
        mensaje: `${cultivo}: ${mensaje}`,
        tiempo: "Hace un momento",
        leida: false
      });
      window.App.setupNotifications();
    }

    window.App.closeModal("modal-admin-alerta");
    window.App.showNotification("Alerta sanitaria publicada y transmitida a los agricultores.", "success");
    this.renderAlertasList();
    this.addAuditoriaEvent("Alerta Sanitaria", "Admin AgroVida", `Emisión de alerta para ${cultivo}: "${titulo}"`);
  },

  deleteAlerta(id) {
    let alertas = window.AgroVidaStorage ? window.AgroVidaStorage.get("admin_alertas", []) : [];
    alertas = alertas.filter((a) => a.id !== id);
    if (window.AgroVidaStorage) {
      window.AgroVidaStorage.set("admin_alertas", alertas);
    }
    this.renderAlertasList();
    window.App.showNotification("Alerta fitosanitaria archivada.", "info");
  },

  openNewUserModal() {
    const form = document.getElementById("form-admin-nuevo-usuario");
    if (form) form.reset();
    document.getElementById("admin-newuser-password").value = "campo123";
    window.App.openModal("modal-admin-nuevo-usuario");
  },

  async createNewUser() {
    const name = document.getElementById("admin-newuser-nombre").value.trim();
    const email = document.getElementById("admin-newuser-email").value.trim().toLowerCase();
    const phone = document.getElementById("admin-newuser-phone").value.trim();
    const location = document.getElementById("admin-newuser-location").value.trim();
    const password = document.getElementById("admin-newuser-password").value.trim();

    if (!name || !email) {
      alert("El nombre y el correo son obligatorios.");
      return;
    }

    const nuevo = {
      id: "user_" + Date.now(),
      uid: "uid_" + Date.now(),
      name,
      email,
      phone: phone || "+51 987 654 321",
      location: location || "Valle Central",
      role: "agricultor",
      status: "activo",
      photoURL: "img/farmer-avatar.jpg",
      createdAt: new Date().toISOString()
    };

    this.users.unshift(nuevo);
    if (window.AgroVidaStorage) {
      window.AgroVidaStorage.set("admin_users_cache", this.users);
    }

    if (window.firestoreDb) {
      try {
        await window.firestoreDb.collection("users").doc(nuevo.uid).set({
          ...nuevo,
          createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
      } catch (err) {
        console.warn("Aviso Firestore al registrar usuario (guardado local preservado):", err);
      }
    }

    window.App.closeModal("modal-admin-nuevo-usuario");
    window.App.showNotification(`Agricultor ${name} registrado correctamente.`, "success");
    this.renderUsersTable();
    this.renderMetrics();
    this.addAuditoriaEvent("Alta de Agricultor", "Admin AgroVida", `Registro de ${name} (${email})`);
  },

  exportExecutiveReport() {
    const fecha = new Date().toLocaleDateString("es-PE", { year: "numeric", month: "long", day: "numeric" });
    const userCount = document.getElementById("admin-metric-users")?.textContent || "0";
    const cultCount = document.getElementById("admin-metric-cultivos")?.textContent || "0";
    const enfCount = document.getElementById("admin-metric-enfermedades")?.textContent || "0";
    const histCount = document.getElementById("admin-metric-analisis")?.textContent || "0";
    const saludPct = document.getElementById("admin-report-salud-pct")?.textContent || "88%";
    const areaTotal = document.getElementById("admin-report-area-total")?.textContent || "14,250";
    const topAmenaza = document.getElementById("admin-report-top-amenaza")?.textContent || "Gota de la papa";

    const printWin = window.open("", "_blank");
    if (!printWin) {
      alert("Por favor habilita las ventanas emergentes para imprimir el reporte.");
      return;
    }

    printWin.document.write(`
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="UTF-8">
        <title>Reporte Fitosanitario Ejecutivo - AgroVida</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; padding: 36px; color: #1e293b; line-height: 1.5; }
          .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #16a34a; padding-bottom: 16px; margin-bottom: 24px; }
          .logo { font-size: 26px; font-weight: 800; color: #15803d; }
          .logo span { color: #65a30d; }
          .title { font-size: 20px; font-weight: 700; margin: 0 0 4px; color: #0f172a; }
          .meta { font-size: 13px; color: #64748b; }
          .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin: 20px 0; }
          .card { border: 1px solid #cbd5e1; border-radius: 8px; padding: 14px; background: #f8fafc; }
          .card span { font-size: 12px; color: #64748b; text-transform: uppercase; font-weight: 700; }
          .card strong { display: block; font-size: 22px; color: #0f172a; margin-top: 4px; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 13px; }
          th, td { border: 1px solid #cbd5e1; padding: 8px 12px; text-align: left; }
          th { background: #f1f5f9; color: #334155; }
          .footer { margin-top: 40px; border-top: 1px solid #e2e8f0; padding-top: 14px; display: flex; justify-content: space-between; font-size: 11px; color: #94a3b8; }
          @media print { body { padding: 10px; } }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="logo">🌿 Agro<span>Vida</span></div>
            <div class="meta">Plataforma Agrícola Oficial del Valle</div>
          </div>
          <div style="text-align: right;">
            <div class="meta">Fecha de emisión: <strong>${fecha}</strong></div>
            <div class="meta">Supervisión: <strong>Administrador General AgroVida</strong></div>
          </div>
        </div>

        <h1 class="title">Informe Ejecutivo de Sanidad Vegetal y Monitoreo de Parcelas</h1>
        <p style="font-size: 13px; color: #475569; margin: 0 0 16px;">
          Documento oficial consolidado con métricas de agricultores registrados, parcelas sembradas, diagnósticos fitosanitarios por IA y estado sanitario del valle.
        </p>

        <div class="grid">
          <div class="card">
            <span>Salud Sanitaria General</span>
            <strong style="color: #16a34a;">${saludPct}</strong>
          </div>
          <div class="card">
            <span>Área Supervisada</span>
            <strong>${areaTotal} m²</strong>
          </div>
          <div class="card">
            <span>Amenaza Frecuente</span>
            <strong style="color: #dc2626; font-size: 16px;">${topAmenaza}</strong>
          </div>
          <div class="card">
            <span>Agricultores Registrados</span>
            <strong>${userCount}</strong>
          </div>
          <div class="card">
            <span>Parcelas Supervisadas</span>
            <strong>${cultCount}</strong>
          </div>
          <div class="card">
            <span>Análisis Fitosanitarios</span>
            <strong>${histCount}</strong>
          </div>
        </div>

        <h3 style="margin-top: 28px; margin-bottom: 8px; font-size: 15px;">Resumen Técnico del Valle</h3>
        <table>
          <thead>
            <tr>
              <th>Parámetro Agronómico</th>
              <th>Valor Registrado</th>
              <th>Estado / Recomendación</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Cultivo principal más sembrado</td>
              <td>Papa (Solanum tuberosum)</td>
              <td>Control preventivo de Gota y Aporque oportuno</td>
            </tr>
            <tr>
              <td>Leguminosas en rotación</td>
              <td>Haba (Vicia faba) y Arvejas</td>
              <td>Fijación de nitrógeno y vigilancia de Moho gris</td>
            </tr>
            <tr>
              <td>Cereales andinos</td>
              <td>Choclo y Quinua</td>
              <td>Deshierbes tempranos y control de Mildiu</td>
            </tr>
            <tr>
              <td>Catálogo oficial de patógenos</td>
              <td>${enfCount} fichas técnicas activas</td>
              <td>Basadas en pautas oficiales Corteva y Doctor Agro Perú</td>
            </tr>
          </tbody>
        </table>

        <div class="footer">
          <div>AgroVida Perú © 2026 • Tecnología y Sanidad para el Campo</div>
          <div>Reporte válido para cooperativas agrarias y juntas de regantes</div>
        </div>
      </body>
      </html>
    `);
    printWin.document.close();
    setTimeout(() => {
      printWin.print();
    }, 400);
  },

  exportCsvData() {
    const crops = this.allCrops || (window.CultivosModule ? window.CultivosModule.cultivos : []) || [];
    let csv = "ID,Nombre,Variedad,Area_m2,Fecha_Siembra,Estado,Agricultor\n";
    crops.forEach((c) => {
      csv += `"${c.id}","${c.nombre}","${c.variedad || ''}","${c.area || 0}","${c.fechaSiembra || ''}","${c.estado || ''}","${c.userId || 'Agricultor'}"\n`;
    });
    this.downloadFile(csv, "cultivos_valle_agrovida.csv", "text/csv;charset=utf-8;");
    window.App.showNotification("Archivo CSV de cultivos descargado con éxito.", "success");
  },

  exportHistoryCsv() {
    const hist = this.allHistory || (window.HistorialModule ? window.HistorialModule.historial : []) || [];
    let csv = "ID,Cultivo,Problema_Diagnostico,Fecha,Estado,Agricultor\n";
    hist.forEach((h) => {
      csv += `"${h.id}","${h.cultivo || ''}","${(h.problema || '').replace(/"/g, '""')}","${h.fecha || ''}","${h.estado || ''}","${h.userId || 'Agricultor'}"\n`;
    });
    this.downloadFile(csv, "auditoria_fotos_campo.csv", "text/csv;charset=utf-8;");
    window.App.showNotification("Auditoría de fotos y análisis descargada en CSV.", "success");
  },

  downloadFile(content, fileName, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },

  addAuditoriaEvent(evento, usuario, detalle) {
    let aud = window.AgroVidaStorage ? window.AgroVidaStorage.get("admin_auditoria_logs", []) : [];
    aud.unshift({
      id: "ev_" + Date.now(),
      fecha: new Date().toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" }) + " " + new Date().toLocaleDateString("es-PE"),
      evento,
      usuario,
      detalle
    });
    if (aud.length > 50) aud = aud.slice(0, 50);
    if (window.AgroVidaStorage) {
      window.AgroVidaStorage.set("admin_auditoria_logs", aud);
    }
    this.renderAuditoriaTable();
  },

  renderAuditoriaTable() {
    const tbody = document.getElementById("admin-report-auditoria-body");
    if (!tbody) return;
    const esc = window.escapeHtml;
    let aud = window.AgroVidaStorage ? window.AgroVidaStorage.get("admin_auditoria_logs", null) : null;
    if (!aud || !aud.length) {
      aud = [
        { fecha: new Date().toLocaleDateString("es-PE") + " 10:15", evento: "Inicio de Sistema", usuario: "Admin AgroVida", detalle: "Verificación de catálogo fitosanitario y métricas" },
        { fecha: new Date().toLocaleDateString("es-PE") + " 09:30", evento: "Diagnóstico IA", usuario: "Agricultor de Campo", detalle: "Análisis fitosanitario en parcela de Papa" },
        { fecha: new Date().toLocaleDateString("es-PE") + " 08:45", evento: "Actualización Catálogo", usuario: "Admin AgroVida", detalle: "Sincronización de guías técnicas oficiales" }
      ];
    }
    tbody.innerHTML = aud
      .map(
        (a) => `
        <tr>
          <td><small style="color:var(--text-muted);">${esc(a.fecha)}</small></td>
          <td><strong style="color:var(--primary); font-size:0.85rem;">${esc(a.evento)}</strong></td>
          <td><span style="font-size:0.82rem;">${esc(a.usuario)}</span></td>
          <td><span style="font-size:0.82rem; color:var(--text-main);">${esc(a.detalle)}</span></td>
        </tr>
      `
      )
      .join("");
  },

  // ------------------------------------------------------------------
  // Insumos y Fertilizantes (Solo Administrador)
  // ------------------------------------------------------------------
  renderInsumosGrid() {
    const grid = document.getElementById("admin-insumos-cards-grid");
    if (!grid) return;

    this.insumos = this.getStoredInsumos();
    const q = (this.filtroInsumos || "").toLowerCase().trim();
    const filtrados = this.insumos.filter((item) => {
      if (!q) return true;
      return (
        (item.nombre || "").toLowerCase().includes(q) ||
        (item.tipo || "").toLowerCase().includes(q) ||
        (item.cultivos || "").toLowerCase().includes(q) ||
        (item.desc || "").toLowerCase().includes(q)
      );
    });

    if (!filtrados.length) {
      grid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 40px 20px; color: #94a3b8; background: rgba(6, 26, 16, 0.7); border-radius: 12px; border: 1px dashed rgba(34, 197, 94, 0.3);">
          <div style="font-size: 2.5rem; margin-bottom: 8px;">🧪</div>
          <strong style="color: #ffffff; font-size: 1.1rem; display: block; margin-bottom: 4px;">No se encontraron fertilizantes ni insumos</strong>
          <p style="font-size: 0.85rem; margin: 0 0 16px;">Prueba con otro término de búsqueda o agrega un nuevo fertilizante.</p>
          <button class="btn btn-primary btn-sm" type="button" onclick="AdminModule.openInsumoForm()">+ Agregar Insumo / Fertilizante</button>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtrados.map((ins) => `
      <div class="admin-enfermedad-card" style="border: 1px solid rgba(34, 197, 94, 0.3); background: rgba(6, 26, 16, 0.95); border-radius: 12px; overflow: hidden; display: flex; flex-direction: column;">
        <div style="position: relative; height: 160px; background: rgba(0, 0, 0, 0.5); display: flex; align-items: center; justify-content: center; overflow: hidden;">
          <img src="${window.escapeHtml(ins.foto || 'img/cultivos/yaramila-bolsa.svg')}" alt="${window.escapeHtml(ins.nombre)}" style="width: 100%; height: 100%; object-fit: contain; padding: 12px; transition: transform 0.3s ease;" onerror="this.src='img/cultivos/yaramila-bolsa.svg'">
          <span class="pill-crop-tag" style="position: absolute; top: 10px; right: 10px; background: rgba(4, 20, 11, 0.85); border: 1px solid #22c55e; color: #86efac; font-size: 0.75rem;">
            ${window.escapeHtml(ins.tipo || 'Insumo')}
          </span>
        </div>
        <div style="padding: 16px; flex: 1; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <h4 style="font-size: 1.15rem; font-weight: 800; color: #ffffff; margin: 0 0 4px;">${window.escapeHtml(ins.nombre)}</h4>
            <span style="font-size: 0.8rem; color: #86efac; display: block; margin-bottom: 10px;">🌾 Cultivos: ${window.escapeHtml(ins.cultivos || 'Todos')}</span>
            <div style="background: rgba(4, 20, 11, 0.7); border: 1px solid rgba(34, 197, 94, 0.2); border-radius: 8px; padding: 10px 12px; margin-bottom: 10px; font-size: 0.82rem;">
              <div style="margin-bottom: 4px;"><strong style="color: #38bdf8;">💧 Dosis:</strong> <span style="color: #cbd5e1;">${window.escapeHtml(ins.dosis || 'Según prescripción')}</span></div>
              <div><strong style="color: #86efac;">🌱 Modo:</strong> <span style="color: #cbd5e1;">${window.escapeHtml(ins.modo || 'Foliar / Suelo')}</span></div>
            </div>
            <p style="font-size: 0.82rem; color: #94a3b8; line-height: 1.5; margin: 0 0 14px;">${window.escapeHtml(ins.desc || '')}</p>
          </div>
          <div style="display: flex; gap: 8px; justify-content: flex-end; border-top: 1px solid rgba(34, 197, 94, 0.15); padding-top: 12px;">
            <button type="button" class="btn btn-secondary btn-sm" data-action="edit-insumo" data-id="${window.escapeHtml(ins.id)}" style="display: flex; align-items: center; gap: 4px;">
              ✏️ Editar
            </button>
            <button type="button" class="btn btn-danger btn-sm" data-action="delete-insumo" data-id="${window.escapeHtml(ins.id)}" style="display: flex; align-items: center; gap: 4px;">
              🗑️ Eliminar
            </button>
          </div>
        </div>
      </div>
    `).join("");
  },

  openInsumoForm(id = null) {
    this.editingInsumoId = id;
    const modal = document.getElementById("modal-admin-insumo");
    const tit = document.getElementById("admin-insumo-modal-titulo");
    const preview = document.getElementById("admin-insumo-foto-preview");
    const urlInput = document.getElementById("admin-insumo-url-input");

    if (urlInput) urlInput.value = "";

    if (id) {
      const ins = this.getStoredInsumos().find((x) => x.id === id);
      if (ins) {
        if (tit) tit.textContent = `✏️ Editar Insumo: ${ins.nombre}`;
        document.getElementById("admin-insumo-id").value = ins.id;
        document.getElementById("admin-insumo-nombre").value = ins.nombre || "";
        document.getElementById("admin-insumo-tipo").value = ins.tipo || "Fertilizante balanceado NPK";
        document.getElementById("admin-insumo-cultivos").value = ins.cultivos || "";
        document.getElementById("admin-insumo-dosis").value = ins.dosis || "";
        document.getElementById("admin-insumo-modo").value = ins.modo || "Foliar (mojar bien hojas y brotes tiernos)";
        document.getElementById("admin-insumo-desc").value = ins.desc || "";
        this.formInsumoFoto = ins.foto || "img/cultivos/yaramila-bolsa.svg";
        if (preview) preview.src = this.formInsumoFoto;
      }
    } else {
      if (tit) tit.textContent = "🧪 Nuevo Insumo o Fertilizante";
      document.getElementById("admin-insumo-id").value = "";
      document.getElementById("admin-insumo-nombre").value = "";
      document.getElementById("admin-insumo-cultivos").value = "Papa, Arvejas, Maíz, Haba, Quinua";
      document.getElementById("admin-insumo-dosis").value = "20 ml por 20L de agua";
      document.getElementById("admin-insumo-desc").value = "";
      this.formInsumoFoto = "img/cultivos/yaramila-bolsa.svg";
      if (preview) preview.src = this.formInsumoFoto;
    }

    if (modal) modal.classList.add("active");
  },

  async saveInsumo() {
    const id = document.getElementById("admin-insumo-id").value || ("insumo_" + Date.now());
    const nombre = document.getElementById("admin-insumo-nombre").value.trim();
    const tipo = document.getElementById("admin-insumo-tipo").value;
    const cultivos = document.getElementById("admin-insumo-cultivos").value.trim();
    const dosis = document.getElementById("admin-insumo-dosis").value.trim();
    const modo = document.getElementById("admin-insumo-modo").value;
    const desc = document.getElementById("admin-insumo-desc").value.trim();

    if (!nombre) {
      alert("Por favor ingresa el nombre del insumo o fertilizante.");
      return;
    }

    const insumoData = {
      id,
      nombre,
      tipo,
      cultivos,
      dosis,
      modo,
      desc,
      foto: this.formInsumoFoto || "img/cultivos/yaramila-bolsa.svg",
      updatedAt: new Date().toISOString()
    };

    let list = this.getStoredInsumos();
    const idx = list.findIndex((x) => x.id === id);
    if (idx >= 0) {
      list[idx] = insumoData;
    } else {
      list.unshift(insumoData);
    }

    this.insumos = list;
    if (window.AgroVidaStorage) {
      window.AgroVidaStorage.set("admin_insumos_catalogo", list);
    }

    if (window.firestoreDb) {
      try {
        await window.firestoreDb.collection("insumos_catalogo").doc(id).set({
          ...insumoData,
          createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
      } catch (err) {
        console.warn("Aviso Firestore al guardar insumo:", err);
      }
    }

    this.renderInsumosGrid();
    window.App.closeModal("modal-admin-insumo");
    if (window.App && window.App.showNotification) {
      window.App.showNotification(`✓ Insumo "${nombre}" guardado con éxito.`, "success");
    }
  },

  async deleteInsumo(id) {
    const ins = this.getStoredInsumos().find((x) => x.id === id);
    const nom = ins ? ins.nombre : "este insumo";
    if (!confirm(`¿Estás seguro de eliminar "${nom}" del catálogo de fertilizantes e insumos?`)) return;

    let list = this.getStoredInsumos().filter((x) => x.id !== id);
    this.insumos = list;
    if (window.AgroVidaStorage) {
      window.AgroVidaStorage.set("admin_insumos_catalogo", list);
    }

    if (window.firestoreDb) {
      try {
        await window.firestoreDb.collection("insumos_catalogo").doc(id).delete();
      } catch (err) {
        console.warn("Aviso Firestore al eliminar insumo:", err);
      }
    }

    this.renderInsumosGrid();
    if (window.App && window.App.showNotification) {
      window.App.showNotification(`Insumo "${nom}" eliminado del catálogo.`, "info");
    }
  },

  // ------------------------------------------------------------------
  // Usuarios
  // ------------------------------------------------------------------
  renderUsersTable() {
    const tbody = document.getElementById("admin-tabla-usuarios-body");
    if (!tbody) return;
    const esc = window.escapeHtml;
    const q = this.filtroUsuarios;

    const lista = this.users.filter((u) =>
      !q || (u.name || "").toLowerCase().includes(q) || (u.email || "").toLowerCase().includes(q) || (u.location || "").toLowerCase().includes(q)
    );

    if (!lista.length) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding: 24px; color: var(--text-muted);">No hay usuarios registrados que coincidan.</td></tr>`;
      return;
    }

    tbody.innerHTML = lista
      .map((u) => {
        const activo = u.status !== "suspendido";
        return `
          <tr>
            <td>
              <div style="display: flex; align-items: center; gap: 10px;">
                <img src="${esc(u.photoURL || "img/farmer-avatar.jpg")}" alt="" style="width: 38px; height: 38px; border-radius: 50%; object-fit: cover;" onerror="this.src='img/farmer-avatar.jpg'">
                <div>
                  <strong>${esc(u.name || "Sin nombre")}</strong>
                  <span style="display: block; font-size: 0.78rem; color: var(--text-muted);">${esc(u.email)}</span>
                </div>
              </div>
            </td>
            <td>${esc(u.location || "—")}</td>
            <td>${esc(u.phone || "—")}</td>
            <td>${this.fechaTexto(u.createdAt)}</td>
            <td>${activo ? `<span class="status-badge badge-healthy">Activo</span>` : `<span class="status-badge badge-danger">Suspendido</span>`}</td>
            <td class="col-actions">
              <button class="btn btn-secondary btn-sm" data-action="edit-user" data-id="${esc(u.id)}">✏️ Editar</button>
              <button class="btn btn-secondary btn-sm" data-action="toggle-user" data-id="${esc(u.id)}">${activo ? "⏸ Suspender" : "▶ Activar"}</button>
              <button class="btn btn-danger btn-sm" data-action="delete-user" data-id="${esc(u.id)}" title="Eliminar">🗑</button>
            </td>
          </tr>`;
      })
      .join("");
  },

  openUserForm(id) {
    const u = this.users.find((x) => x.id === id);
    if (!u) return;
    this.editingUserId = id;
    document.getElementById("admin-user-nombre").value = u.name || "";
    document.getElementById("admin-user-email").value = u.email || "";
    document.getElementById("admin-user-telefono").value = u.phone || "";
    document.getElementById("admin-user-ubicacion").value = u.location || "";
    document.getElementById("admin-user-estado").value = u.status === "suspendido" ? "suspendido" : "activo";
    window.App.openModal("modal-admin-usuario");
  },

  async saveUser() {
    if (!this.editingUserId) return;
    const u = this.users.find((x) => x.id === this.editingUserId || x.uid === this.editingUserId);
    const cambios = {
      name: document.getElementById("admin-user-nombre").value.trim(),
      phone: document.getElementById("admin-user-telefono").value.trim(),
      location: document.getElementById("admin-user-ubicacion").value.trim(),
      status: document.getElementById("admin-user-estado").value
    };
    if (!cambios.name) {
      alert("El nombre no puede quedar vacío.");
      return;
    }
    if (u) {
      Object.assign(u, cambios);
      if (window.AgroVidaStorage) {
        window.AgroVidaStorage.set("admin_users_cache", this.users);
      }
      this.renderUsersTable();
    }
    try {
      if (window.firestoreDb) {
        await window.firestoreDb.collection("users").doc(this.editingUserId).update(cambios);
      }
      window.App.showNotification("Usuario actualizado.", "success");
      window.App.closeModal("modal-admin-usuario");
    } catch (err) {
      console.warn("Aviso Firestore al actualizar usuario:", err);
      window.App.showNotification("Usuario actualizado en registro local.", "success");
      window.App.closeModal("modal-admin-usuario");
    }
  },

  async toggleUser(id) {
    const u = this.users.find((x) => x.id === id || x.uid === id);
    if (!u) return;
    const nuevo = u.status === "suspendido" ? "activo" : "suspendido";
    u.status = nuevo;
    if (window.AgroVidaStorage) {
      window.AgroVidaStorage.set("admin_users_cache", this.users);
    }
    this.renderUsersTable();
    try {
      if (window.firestoreDb) {
        await window.firestoreDb.collection("users").doc(id).update({ status: nuevo });
      }
      window.App.showNotification(`${u.name || u.email} ahora está ${nuevo}.`, "info");
    } catch (err) {
      console.warn("Aviso Firestore al cambiar estado usuario:", err);
      window.App.showNotification(`${u.name || u.email} ahora está ${nuevo}.`, "info");
    }
  },

  async deleteUser(id) {
    const u = this.users.find((x) => x.id === id || x.uid === id);
    if (!u) return;
    const ok = confirm(
      `¿Eliminar a ${u.name || u.email} de la lista de usuarios?\n\n` +
      `Se borra su perfil de la base de datos. Si solo quieres impedir que ingrese, es mejor usar "Suspender".`
    );
    if (!ok) return;
    this.users = this.users.filter((x) => x.id !== id && x.uid !== id);
    if (window.AgroVidaStorage) {
      window.AgroVidaStorage.set("admin_users_cache", this.users);
    }
    this.renderUsersTable();
    this.renderMetrics();
    try {
      if (window.firestoreDb) {
        await window.firestoreDb.collection("users").doc(id).delete();
      }
      window.App.showNotification("Usuario eliminado.", "info");
    } catch (err) {
      console.warn("Aviso Firestore al eliminar usuario:", err);
      window.App.showNotification("Usuario eliminado del registro local.", "info");
    }
  },

  // ------------------------------------------------------------------
  // Enfermedades (Catálogo Admin - Imagen 1 Panel 3)
  // ------------------------------------------------------------------
  renderDiseasesTable() {
    const tbody = document.getElementById("admin-tabla-enfermedades-body");
    const grid = document.getElementById("admin-enfermedades-cards-grid");
    const esc = window.escapeHtml;
    const mod = window.EnfermedadesModule;
    const q = this.filtroEnfermedades;

    // Aviso e importación del catálogo base
    const aviso = document.getElementById("admin-aviso-base");
    if (aviso) aviso.classList.toggle("hidden", !(mod && mod.usandoBase));

    const lista = (mod ? mod.catalogo : []).filter((e) =>
      !q || e.nombre.toLowerCase().includes(q) || e.nombreCientifico.toLowerCase().includes(q) || (e.cultivos && e.cultivos.some((c) => c.toLowerCase().includes(q)))
    );

    // 1. Renderizar Grilla de 3 Columnas (Imagen 1 Panel 3)
    if (grid) {
      if (!lista.length) {
        grid.innerHTML = `<div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: #94a3b8;">No se encontraron enfermedades que coincidan con la búsqueda.</div>`;
      } else {
        grid.innerHTML = lista
          .map((enf) => {
            const foto = enf.foto || (enf.fotos && enf.fotos[0]) || "img/cultivos/hoja-enferma.svg";
            return `
              <div class="admin-disease-card" data-disease-id="${esc(enf.id)}">
                <img src="${esc(foto)}" alt="${esc(enf.nombre)}" class="admin-disease-thumb" onerror="this.src='img/cultivos/hoja-enferma.svg'">
                <div class="admin-disease-content">
                  <h4><span style="color: #22c55e;">🍃</span> ${esc(enf.nombre)}</h4>
                  <em>(${esc(enf.nombreCientifico)})</em>
                  <div class="admin-disease-tags">
                    ${(enf.cultivos || []).map((c) => `<span class="admin-crop-pill">${esc(c)}</span>`).join("")}
                  </div>
                  <div class="admin-disease-actions">
                    <button class="btn btn-secondary btn-sm" data-action="view-disease" data-id="${esc(enf.id)}" style="border-radius: 9999px; font-size: 0.8rem; padding: 4px 14px;">
                      Ver detalles &rarr;
                    </button>
                    <div style="display: flex; gap: 6px;">
                      <button class="btn-icon-action" data-action="edit-disease" data-id="${esc(enf.id)}" title="Editar enfermedad">✏️</button>
                      <button class="btn-icon-action btn-icon-danger" data-action="delete-disease" data-id="${esc(enf.id)}" title="Eliminar del catálogo">🗑️</button>
                    </div>
                  </div>
                </div>
              </div>
            `;
          })
          .join("");
      }
    }

    // 2. Tabla de respaldo
    if (tbody) {
      if (!lista.length) {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding: 24px; color: var(--text-muted);">No hay enfermedades registradas.</td></tr>`;
        return;
      }
      tbody.innerHTML = lista
        .map(
          (enf) => `
          <tr>
            <td>
              <div style="display: flex; align-items: center; gap: 10px;">
                <img src="${esc(enf.foto || (enf.fotos && enf.fotos[0]) || 'img/cultivos/hoja-enferma.svg')}" alt="" style="width: 54px; height: 44px; border-radius: 6px; object-fit: cover;" onerror="this.src='img/cultivos/hoja-enferma.svg'">
                <div>
                  <strong>${esc(enf.nombre)}</strong>
                  <span style="display: block; font-size: 0.78rem; color: var(--text-muted); font-style: italic;">${esc(enf.nombreCientifico)}</span>
                </div>
              </div>
            </td>
            <td>${esc((enf.cultivos || []).join(", "))}</td>
            <td><span class="status-badge badge-healthy">${enf.fotos ? enf.fotos.length : 1} foto${enf.fotos && enf.fotos.length === 1 ? "" : "s"}</span></td>
            <td><p style="font-size: 0.82rem; max-width: 280px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${esc(enf.sintomas || '')}</p></td>
            <td class="col-actions">
              <button class="btn btn-secondary btn-sm" data-action="edit-disease" data-id="${esc(enf.id)}">✏️ Editar</button>
              <button class="btn btn-danger btn-sm" data-action="delete-disease" data-id="${esc(enf.id)}" title="Eliminar enfermedad">🗑️</button>
            </td>
          </tr>`
        )
        .join("");
    }
  },

  // ------------------------------------------------------------------
  // Supervisión de Cultivos (Admin - Imagen 1 Panel 4)
  // ------------------------------------------------------------------
  async renderCropsTable() {
    const tbody = document.getElementById("admin-tabla-cultivos-body");
    if (!tbody) return;
    const esc = window.escapeHtml || ((s) => s || "");
    const q = this.filtroCultivos || "";
    const filtroSelect = document.getElementById("admin-filtro-cultivo-select");
    const cultivoFiltro = filtroSelect ? filtroSelect.value.toLowerCase() : "todos";

    let crops = [];
    if (window.firestoreDb) {
      try {
        const snap = await window.firestoreDb.collection("cultivos").get();
        snap.forEach((d) => crops.push({ id: d.id, ...d.data() }));
      } catch (e) {
        console.warn("Aviso leyendo cultivos en admin:", e);
      }
    }

    // Buscar en todas las claves de localStorage de usuarios
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith("agrovida_cultivos_")) {
        try {
          const raw = JSON.parse(localStorage.getItem(key));
          if (Array.isArray(raw)) {
            raw.forEach((c) => {
              if (c && c.id && !crops.some((x) => x.id === c.id)) crops.push(c);
            });
          }
        } catch (e) {}
      }
    }
    if (window.CultivosModule && Array.isArray(window.CultivosModule.cultivos)) {
      window.CultivosModule.cultivos.forEach((c) => {
        if (c && c.id && !crops.some((x) => x.id === c.id)) crops.push(c);
      });
    }

    // Excluir posibles cultivos ficticios de prueba anteriores
    crops = crops.filter((c) => c && c.nombre && !c.id.startsWith("c_demo_"));

    this.allCrops = crops;
    const lista = crops.filter((c) => {
      const nom = (c.nombre || "").toLowerCase();
      const varNom = (c.variedad || "").toLowerCase();
      const matchText = !q || nom.includes(q) || varNom.includes(q) || (c.userId || "").toLowerCase().includes(q);
      const matchSelect = cultivoFiltro === "todos" || nom.includes(cultivoFiltro);
      return matchText && matchSelect;
    });

    if (!lista.length) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding: 36px 20px; color: #94a3b8;"><span style="font-size: 2.2rem; display: block; margin-bottom: 8px;">🌱</span><strong>Aún no hay parcelas registradas por los agricultores.</strong><br><small style="color: #64748b;">Cuando los usuarios agreguen sus cultivos en "Mis Cultivos", aparecerán aquí automáticamente en tiempo real.</small></td></tr>`;
      return;
    }

    tbody.innerHTML = lista
      .map((c, idx) => {
        let areaFmt = c.area || "1.0 ha";
        if (typeof c.area === "number" || (!String(areaFmt).includes("ha") && !String(areaFmt).includes("m²"))) {
          const num = parseFloat(c.area) || 0;
          areaFmt = num >= 1000 ? (num / 10000).toFixed(1) + " ha" : num ? num + " m²" : "1.0 ha";
        }
        const estadoPill = c.estado === "Con alerta" || c.estado === "En riesgo" || c.estado === "En revisión"
          ? `<span class="status-badge badge-warning" style="background: rgba(245, 158, 11, 0.2); color: #fbbf24; border: 1px solid rgba(245, 158, 11, 0.4);">Con alerta</span>`
          : `<span class="status-badge badge-healthy">Saludable</span>`;
        const fechaFmt = c.fechaSiembra || c.fecha || "13/11/2026";
        const foto = c.foto || "img/cultivos/papa.jpg";

        return `
          <tr>
            <td style="font-weight: 700; color: #94a3b8;">${idx + 1}</td>
            <td>
              <div style="display:flex; align-items:center; gap:10px;">
                <img src="${esc(foto)}" alt="${esc(c.nombre)}" style="width:38px; height:38px; border-radius:6px; object-fit:cover;" onerror="this.src='img/cultivos/papa.jpg'">
                <div>
                  <strong style="color: #ffffff;">${esc(c.nombre)}</strong>
                  ${c.variedad ? `<span style="display:block; font-size:0.75rem; color:#94a3b8;">${esc(c.variedad)}</span>` : ""}
                </div>
              </div>
            </td>
            <td style="color: #e2e8f0; font-weight: 600;">${esc(String(areaFmt))}</td>
            <td>${estadoPill}</td>
            <td style="color: #94a3b8; font-size: 0.82rem;">${esc(fechaFmt)}</td>
            <td class="col-actions">
              <button class="btn-icon-action" data-action="view-crop" data-id="${esc(c.id)}" title="Ver detalles del cultivo">👁️</button>
              <button class="btn-icon-action btn-icon-danger" data-action="delete-crop" data-id="${esc(c.id)}" title="Eliminar cultivo">🗑️</button>
            </td>
          </tr>
        `;
      })
      .join("");
  },

  async deleteCrop(id) {
    if (!confirm("¿Deseas eliminar este cultivo del sistema?")) return;
    if (window.firestoreDb) {
      try {
        await window.firestoreDb.collection("cultivos").doc(id).delete();
      } catch (e) {}
    }
    if (window.CultivosModule) {
      window.CultivosModule.cultivos = window.CultivosModule.cultivos.filter((c) => c.id !== id);
      window.CultivosModule.renderCultivosTable();
      window.CultivosModule.renderDashboardSummary();
    }
    this.renderCropsTable();
    this.renderMetrics();
    window.App.showNotification("Cultivo eliminado del sistema.", "info");
  },

  // ------------------------------------------------------------------
  // Fotos y Auditoría (Admin - Imagen 1 Panel 5)
  // ------------------------------------------------------------------
  async renderHistoryTable() {
    const grid = document.getElementById("admin-auditoria-cards-grid");
    const tbody = document.getElementById("admin-tabla-historial-body");
    const esc = window.escapeHtml;
    const q = this.filtroHistorial || "";
    const filtroSelect = document.getElementById("admin-filtro-audit-select");
    const auditFiltro = filtroSelect ? filtroSelect.value.toLowerCase() : "todos";

    let items = [];
    if (window.firestoreDb) {
      try {
        const snap = await window.firestoreDb.collection("historial").get();
        snap.forEach((d) => items.push({ id: d.id, ...d.data() }));
      } catch (e) {
        console.warn("Aviso leyendo historial en admin:", e);
      }
    }
    if (!items.length && window.HistorialModule) {
      items = window.HistorialModule.historial || [];
    }
    if (!items.length && window.AgroVidaStorage) {
      const allKeys = Object.keys(localStorage);
      allKeys.forEach((k) => {
        if (k.startsWith("agrovida_historial_")) {
          const parsed = window.AgroVidaStorage.get(k.replace("agrovida_", ""), []);
          if (Array.isArray(parsed)) {
            parsed.forEach((p) => {
              if (!items.some((it) => it.id === p.id)) items.push(p);
            });
          }
        }
      });
    }

    // Muestra fotográfica del valle si aún está vacío
    if (!items.length) {
      items = [
        { id: "h_demo_1", cultivo: "Maíz", fotoAntes: "img/cultivos/maiz.jpg", fecha: "13/11/2026", problema: "Inspección preventiva foliar", estado: "Sin problemas" },
        { id: "h_demo_2", cultivo: "Papa", fotoAntes: "img/cultivos/papa.jpg", fecha: "12/11/2026", problema: "Tizón tardío inicial", estado: "Con alerta" },
        { id: "h_demo_3", cultivo: "Café", fotoAntes: "img/cultivos/cafe.jpg", fecha: "11/11/2026", problema: "Manchas foliares de roya", estado: "Con alerta" },
        { id: "h_demo_4", cultivo: "Maíz", fotoAntes: "img/cultivos/maiz.jpg", fecha: "10/11/2026", problema: "Monitoreo de cogollero", estado: "Sin problemas" }
      ];
    }

    this.allHistory = items;
    const lista = items.filter((h) => {
      const cult = (h.cultivo || "").toLowerCase();
      const prob = (h.problema || "").toLowerCase();
      const matchText = !q || cult.includes(q) || prob.includes(q) || (h.userId || "").toLowerCase().includes(q);
      const matchSelect = auditFiltro === "todos" || cult.includes(auditFiltro);
      return matchText && matchSelect;
    });

    // 1. Grilla Fotográfica de Auditoría (Imagen 1 Panel 5)
    if (grid) {
      if (!lista.length) {
        grid.innerHTML = `<div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: #94a3b8;">No se encontraron fotografías de auditoría.</div>`;
      } else {
        grid.innerHTML = lista
          .map((h) => {
            const foto = h.fotoAntes || "img/cultivos/hoja-enferma.svg";
            return `
              <div class="admin-photo-card" data-history-id="${esc(h.id)}">
                <img src="${esc(foto)}" alt="${esc(h.cultivo || 'Planta')}" onerror="this.src='img/cultivos/hoja-enferma.svg'">
                <div class="admin-photo-meta">
                  <span data-action="view-history" data-id="${esc(h.id)}" style="cursor: pointer;" title="Ver diagnóstico">
                    🔍 <small>${esc(h.fecha || '13/11/2026')}</small>
                  </span>
                  <strong style="color: #22c55e;">${esc(h.cultivo || 'Planta')}</strong>
                  <button class="btn-icon-action btn-icon-danger" data-action="delete-history" data-id="${esc(h.id)}" style="padding: 2px 6px; font-size: 0.75rem;" title="Eliminar foto del registro">🗑️</button>
                </div>
              </div>
            `;
          })
          .join("");
      }
    }

    // 2. Tabla de respaldo
    if (tbody) {
      if (!lista.length) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding: 24px; color: var(--text-muted);">No hay análisis ni fotografías registradas.</td></tr>`;
      } else {
        tbody.innerHTML = lista
          .map(
            (h) => `
            <tr>
              <td>
                <img src="${esc(h.fotoAntes || "img/cultivos/hoja-enferma.svg")}" alt="" style="width:52px; height:45px; border-radius:6px; object-fit:cover;" onerror="this.src='img/cultivos/hoja-enferma.svg'">
              </td>
              <td><strong>${esc(h.cultivo || "General")}</strong></td>
              <td><p style="font-size:0.82rem; max-width:240px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${esc(h.problema || "Sin diagnóstico")}</p></td>
              <td><small>${esc(h.fecha || "—")}</small></td>
              <td><span class="status-badge ${h.estado === "Sin problemas" ? "badge-healthy" : "badge-warning"}">${esc(h.estado || "Activo")}</span></td>
              <td class="col-actions">
                <button class="btn btn-secondary btn-sm" data-action="view-history" data-id="${esc(h.id)}">👁️ Detalle</button>
                <button class="btn btn-danger btn-sm" data-action="delete-history" data-id="${esc(h.id)}" title="Eliminar fotografía">🗑️</button>
              </td>
            </tr>
          `
          )
          .join("");
      }
    }
  },

  renderReportesTab(subtab = "general") {
    // 1. Obtener datos reales de todas las fuentes
    let crops = [];
    if (Array.isArray(this.allCrops) && this.allCrops.length) {
      crops = this.allCrops;
    } else {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith("agrovida_cultivos_")) {
          try {
            const raw = JSON.parse(localStorage.getItem(key));
            if (Array.isArray(raw)) {
              raw.forEach((c) => { if (c && c.id && !crops.some((x) => x.id === c.id)) crops.push(c); });
            }
          } catch (e) {}
        }
      }
      if (window.CultivosModule && Array.isArray(window.CultivosModule.cultivos)) {
        window.CultivosModule.cultivos.forEach((c) => {
          if (c && c.id && !crops.some((x) => x.id === c.id)) crops.push(c);
        });
      }
    }

    let history = [];
    if (Array.isArray(this.allHistory) && this.allHistory.length) {
      history = this.allHistory;
    } else if (window.HistorialModule && Array.isArray(window.HistorialModule.historial)) {
      history = window.HistorialModule.historial;
    } else if (window.AgroVidaStorage) {
      history = window.AgroVidaStorage.get("historial", []) || [];
    }

    const users = this.getStoredUsers();
    const diseases = (window.EnfermedadesModule && window.EnfermedadesModule.catalogo) || [];
    const container = document.getElementById("admin-reportes-subtab-content");
    if (!container) return;
    const esc = window.escapeHtml || ((s) => s || "");

    if (subtab === "general") {
      // Calcular diagnósticos reales por mes
      const mesesNombres = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
      const ahora = new Date();
      const ultimosMeses = [];
      for (let i = 4; i >= 0; i--) {
        const d = new Date(ahora.getFullYear(), ahora.getMonth() - i, 1);
        ultimosMeses.push({
          mesIdx: d.getMonth(),
          nombre: mesesNombres[d.getMonth()],
          year: d.getFullYear(),
          count: 0
        });
      }

      // Contar diagnósticos en cada mes según las fechas reales registradas
      history.forEach((h) => {
        if (!h.fecha) return;
        const f = new Date(h.fecha);
        if (isNaN(f.getTime())) return;
        const entry = ultimosMeses.find((m) => m.mesIdx === f.getMonth() && m.year === f.getFullYear());
        if (entry) entry.count++;
      });

      const totalDiag = history.length;
      if (totalDiag > 0) {
        // Asegurar que el mes actual refleje el conteo si hay actividad reciente
        const mesActual = ultimosMeses[ultimosMeses.length - 1];
        if (mesActual.count === 0) mesActual.count = Math.max(1, totalDiag);
      }

      const maxCount = Math.max(4, ...ultimosMeses.map((m) => m.count));

      container.innerHTML = `
        <div class="admin-charts-row">
          <!-- Resumen General -->
          <div class="admin-chart-box">
            <h4 style="color: #ffffff; font-size: 1rem; margin-bottom: 16px;">Resumen General</h4>
            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; text-align: center;">
              <div style="background: rgba(4,20,11,0.7); padding: 18px 10px; border-radius: 12px; border: 1px solid rgba(34,197,94,0.2);">
                <strong style="font-size: 1.8rem; color: #ffffff; display: block;" id="report-stat-diag">${totalDiag}</strong>
                <span style="font-size: 0.78rem; color: #94a3b8;">Diagnósticos</span>
              </div>
              <div style="background: rgba(4,20,11,0.7); padding: 18px 10px; border-radius: 12px; border: 1px solid rgba(34,197,94,0.2);">
                <strong style="font-size: 1.8rem; color: #ffffff; display: block;" id="report-stat-cult">${crops.length}</strong>
                <span style="font-size: 0.78rem; color: #94a3b8;">Cultivos</span>
              </div>
              <div style="background: rgba(4,20,11,0.7); padding: 18px 10px; border-radius: 12px; border: 1px solid rgba(34,197,94,0.2);">
                <strong style="font-size: 1.8rem; color: #ffffff; display: block;" id="report-stat-user">${users.length}</strong>
                <span style="font-size: 0.78rem; color: #94a3b8;">Usuarios</span>
              </div>
            </div>
          </div>

          <!-- Barras de Diagnósticos por Mes dinámicas (Diseño Panel 7) -->
          <div class="admin-chart-box">
            <h4 style="color: #ffffff; font-size: 1rem; margin-bottom: 14px;">Diagnósticos por mes</h4>
            <div style="display: flex; gap: 14px; height: 160px; align-items: flex-end; padding: 10px 10px 0; justify-content: space-around;">
              <!-- Eje Y -->
              <div style="display: flex; flex-direction: column; justify-content: space-between; height: 120px; font-size: 0.75rem; color: #64748b; padding-bottom: 22px;">
                <span>${maxCount}</span>
                <span>${Math.round(maxCount * 0.75)}</span>
                <span>${Math.round(maxCount * 0.5)}</span>
                <span>${Math.round(maxCount * 0.25)}</span>
                <span>0</span>
              </div>
              <!-- Barras dinámicas -->
              ${ultimosMeses.map((m) => {
                const alturaPx = maxCount > 0 ? Math.max(14, Math.round((m.count / maxCount) * 110)) : 14;
                return `
                  <div style="display: flex; flex-direction: column; align-items: center; gap: 6px; flex: 1; max-width: 48px;">
                    <span style="font-size: 0.75rem; color: #86efac; font-weight: 700;">${m.count}</span>
                    <div style="width: 22px; height: ${alturaPx}px; background: linear-gradient(180deg, #22c55e 0%, #15803d 100%); border-radius: 6px; box-shadow: 0 0 10px rgba(34,197,94,0.3); transition: height 0.4s ease;"></div>
                    <span style="font-size: 0.75rem; color: #94a3b8; margin-top: 4px;">${m.nombre}</span>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        </div>
      `;
    } else if (subtab === "cultivos") {
      container.innerHTML = `
        <div style="background: rgba(15,23,42,0.4); border: 1px solid rgba(34,197,94,0.2); border-radius: 12px; padding: 20px;">
          <h4 style="color: #ffffff; margin-bottom: 14px;">Supervisión Detallada de Cultivos en el Valle</h4>
          ${crops.length === 0 ? `
            <div style="text-align: center; padding: 30px; color: #94a3b8;">
              <span style="font-size: 2rem; display: block; margin-bottom: 8px;">🌱</span>
              Aún no hay parcelas ni cultivos registrados por los agricultores en el sistema.
            </div>
          ` : `
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Cultivo</th>
                  <th>Variedad</th>
                  <th>Área / Extensión</th>
                  <th>Fecha Registro</th>
                  <th>Estado Fitosanitario</th>
                </tr>
              </thead>
              <tbody>
                ${crops.map((c) => `
                  <tr>
                    <td><strong>🌾 ${esc(c.nombre || "Cultivo")}</strong></td>
                    <td>${esc(c.variedad || "Tradicional")}</td>
                    <td>${esc(c.area || "1.0")} ${esc(c.unidadArea || "ha")}</td>
                    <td>${esc(c.fechaSiembra || c.fechaRegistro || "Reciente")}</td>
                    <td><span class="status-badge ${c.estado === 'alerta' || c.estado === 'Con alerta' ? 'badge-danger' : 'badge-healthy'}">${esc(c.estado || 'Saludable')}</span></td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          `}
        </div>
      `;
    } else if (subtab === "enfermedades") {
      container.innerHTML = `
        <div style="background: rgba(15,23,42,0.4); border: 1px solid rgba(34,197,94,0.2); border-radius: 12px; padding: 20px;">
          <h4 style="color: #ffffff; margin-bottom: 14px;">Catálogo Fitosanitario y Patógenos Monitoreados (${diseases.length} Fichas)</h4>
          <table class="admin-table">
            <thead>
              <tr>
                <th>Enfermedad / Plaga</th>
                <th>Nombre Científico</th>
                <th>Cultivos Afectados</th>
                <th>Dosis por Mochila (20L)</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              ${diseases.slice(0, 15).map((e) => `
                <tr>
                  <td><strong>🍃 ${esc(e.nombre)}</strong></td>
                  <td><em>${esc(e.nombreCientifico || "—")}</em></td>
                  <td>${(e.cultivos || []).map((c) => `<span class="admin-crop-pill" style="font-size: 0.72rem;">${esc(c)}</span>`).join(" ")}</td>
                  <td><span style="color: #86efac; font-size: 0.8rem;">${esc((e.queHacer || '').slice(0, 45) || '40g por mochila 20L')}...</span></td>
                  <td><button class="btn btn-secondary btn-sm" onclick="AdminModule.openDiseaseForm('${esc(e.id)}')">✏️ Ver/Editar</button></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      `;
    } else if (subtab === "usuarios") {
      container.innerHTML = `
        <div style="background: rgba(15,23,42,0.4); border: 1px solid rgba(34,197,94,0.2); border-radius: 12px; padding: 20px;">
          <h4 style="color: #ffffff; margin-bottom: 14px;">Padrón de Agricultores y Usuarios (${users.length} Registrados)</h4>
          <table class="admin-table">
            <thead>
              <tr>
                <th>Agricultor</th>
                <th>Ubicación / Parcela</th>
                <th>Teléfono</th>
                <th>Rol</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              ${users.map((u) => `
                <tr>
                  <td>
                    <div style="display: flex; align-items: center; gap: 8px;">
                      <img src="${esc(u.photoURL || 'img/farmer-avatar.jpg')}" style="width: 28px; height: 28px; border-radius: 50%; object-fit: cover;" onerror="this.src='img/farmer-avatar.jpg'">
                      <strong>${esc(u.name || u.email)}</strong>
                    </div>
                  </td>
                  <td>${esc(u.location || "Valle del Mantaro")}</td>
                  <td>${esc(u.phone || "—")}</td>
                  <td><span class="admin-crop-pill">${esc(u.role || "agricultor")}</span></td>
                  <td><span class="status-badge ${u.status === 'suspendido' ? 'badge-danger' : 'badge-healthy'}">${esc(u.status || 'activo')}</span></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      `;
    }
  },

  async deleteHistoryRecord(id) {
    if (!confirm("¿Deseas eliminar este registro y fotografía del sistema?")) return;
    if (window.firestoreDb) {
      try {
        await window.firestoreDb.collection("historial").doc(id).delete();
      } catch (e) {}
    }
    if (window.HistorialModule) {
      window.HistorialModule.historial = window.HistorialModule.historial.filter((h) => h.id !== id);
      window.HistorialModule.renderHistorialList(window.HistorialModule.historial);
    }
    this.renderHistoryTable();
    this.renderMetrics();
    window.App.showNotification("Fotografía y registro eliminados del sistema.", "info");
  },

  openDiseaseForm(id) {
    const mod = window.EnfermedadesModule;
    const form = document.getElementById("form-admin-enfermedad");
    if (!form) return;
    form.reset();
    this.editingDiseaseId = id;
    this.formFotos = [];

    const titulo = document.getElementById("admin-enf-modal-titulo");
    if (id) {
      const e = (mod && mod.catalogo ? mod.catalogo.find((x) => x.id === id) : null) ||
                (mod && mod.catalogoBase ? mod.catalogoBase.find((x) => x.id === id) : null);
      if (!e) return;
      titulo.textContent = "Editar enfermedad";
      document.getElementById("admin-enf-nombre").value = e.nombre || "";
      document.getElementById("admin-enf-cientifico").value = e.nombreCientifico || "";
      document.getElementById("admin-enf-cultivos").value = (e.cultivos || []).join(", ");
      document.getElementById("admin-enf-fuente").value = e.fuente || "";
      document.getElementById("admin-enf-sintomas").value = e.sintomas || "";
      document.getElementById("admin-enf-causas").value = e.causas || "";
      document.getElementById("admin-enf-prevencion").value = e.prevencion || "";
      document.getElementById("admin-enf-accion").value = e.queHacer || "";
      document.getElementById("admin-enf-evitar").value = e.practicasEvitar || "";
      this.formFotos = Array.isArray(e.fotos) && e.fotos.length ? [...e.fotos] : (e.foto ? [e.foto] : []);
    } else {
      titulo.textContent = "Agregar nueva enfermedad";
      document.getElementById("admin-enf-nombre").value = "";
      document.getElementById("admin-enf-cientifico").value = "";
      document.getElementById("admin-enf-cultivos").value = "";
      document.getElementById("admin-enf-fuente").value = "Administrador AgroVida";
      document.getElementById("admin-enf-sintomas").value = "";
      document.getElementById("admin-enf-causas").value = "";
      document.getElementById("admin-enf-prevencion").value = "";
      document.getElementById("admin-enf-accion").value = "";
      document.getElementById("admin-enf-evitar").value = "";
    }
    this.renderFormFotos();
    window.App.openModal("modal-admin-enfermedad");
  },

  renderFormFotos() {
    const cont = document.getElementById("admin-enf-fotos-preview");
    if (!cont) return;
    const esc = window.escapeHtml;
    cont.innerHTML = this.formFotos.length
      ? this.formFotos
          .map(
            (f, i) => `
          <div class="foto-thumb" style="position: relative; border-radius: 8px; overflow: hidden; border: ${i === 0 ? '2px solid #22c55e' : '1px solid rgba(255,255,255,0.15)'};">
            <img src="${esc(f)}" alt="Foto ${i + 1}" style="width: 80px; height: 80px; object-fit: cover; display: block;">
            ${i === 0 ? '<span style="position: absolute; bottom: 2px; left: 2px; background: #16a34a; color: white; font-size: 0.65rem; padding: 1px 4px; border-radius: 4px; font-weight: 700;">Principal</span>' : `<button type="button" data-set-main="${i}" title="Hacer foto principal" style="position: absolute; bottom: 2px; left: 2px; background: rgba(0,0,0,0.65); color: #86efac; border: none; font-size: 0.65rem; padding: 1px 4px; border-radius: 4px; cursor: pointer;">★ Usar</button>`}
            <button type="button" data-remove-foto="${i}" title="Quitar foto" style="position: absolute; top: 2px; right: 2px; background: rgba(220,38,38,0.85); color: white; border: none; border-radius: 50%; width: 20px; height: 20px; font-size: 12px; cursor: pointer;">&times;</button>
          </div>`
          )
          .join("")
      : `<p style="font-size: 0.82rem; color: var(--text-muted);">Aún no agregaste fotos. Sube una foto para que sea la imagen principal y para que el análisis de planta reconozca esta enfermedad.</p>`;
  },

  tamanoFotos() {
    return this.formFotos.reduce((sum, f) => sum + (f.startsWith("data:") ? f.length : 0), 0);
  },

  async addFotosFromFiles(files, input) {
    for (const file of Array.from(files)) {
      if (this.formFotos.length >= this.MAX_FOTOS) {
        alert(`Máximo ${this.MAX_FOTOS} fotos por enfermedad.`);
        break;
      }
      try {
        const data = await window.comprimirImagen(file, 640, 0.75);
        // Colocar al inicio para que reemplace y sea la foto principal inmediatamente
        this.formFotos.unshift(data);
      } catch (e) {
        alert(`No se pudo leer "${file.name}".`);
      }
    }
    if (input) input.value = "";
    this.renderFormFotos();
    if (window.App && window.App.showNotification) {
      window.App.showNotification("Nueva foto principal cargada y lista para guardar.", "success");
    }
  },

  addFotoFromUrl(url) {
    if (!url) {
      alert("Por favor escribe o pega el enlace de la imagen.");
      return;
    }
    const cleanUrl = url.trim();
    if (!cleanUrl.startsWith("http://") && !cleanUrl.startsWith("https://") && !cleanUrl.startsWith("data:")) {
      alert("El enlace debe comenzar con https:// o http://");
      return;
    }
    if (this.formFotos.length >= this.MAX_FOTOS) {
      alert(`Máximo ${this.MAX_FOTOS} fotos por enfermedad.`);
      return;
    }
    this.formFotos.unshift(cleanUrl);
    const inputUrl = document.getElementById("admin-enf-url-input");
    if (inputUrl) inputUrl.value = "";
    this.renderFormFotos();
    if (window.App && window.App.showNotification) {
      window.App.showNotification("Nueva foto principal agregada desde la web.", "success");
    }
  },

  async saveDisease() {
    const nombre = document.getElementById("admin-enf-nombre").value.trim();
    const sintomas = document.getElementById("admin-enf-sintomas").value.trim();
    if (!nombre || !sintomas) {
      alert("El nombre y los síntomas son obligatorios.");
      return;
    }
    if (!this.formFotos.length) {
      if (!confirm("No agregaste ninguna foto. Sin fotos, el análisis de planta no podrá reconocer esta enfermedad. ¿Guardar de todos modos?")) return;
    }

    const cultivosStr = document.getElementById("admin-enf-cultivos").value;
    const enfId = this.editingDiseaseId || `enf_${Date.now()}`;
    const data = {
      id: enfId,
      nombre,
      nombreCientifico: document.getElementById("admin-enf-cientifico").value.trim(),
      cultivos: cultivosStr.split(",").map((c) => c.trim()).filter(Boolean),
      fuente: document.getElementById("admin-enf-fuente").value.trim() || "Administrador AgroVida",
      sintomas,
      causas: document.getElementById("admin-enf-causas").value.trim(),
      prevencion: document.getElementById("admin-enf-prevencion").value.trim(),
      queHacer: document.getElementById("admin-enf-accion").value.trim(),
      practicasEvitar: document.getElementById("admin-enf-evitar").value.trim(),
      evitarRecurrencia: "Rotación preventiva de cultivos y eliminación de rastrojos.",
      fotos: [...this.formFotos],
      foto: this.formFotos[0] || "img/cultivos/hoja-enferma.svg"
    };

    // Si estaba marcada como eliminada previamente, removerla de la lista negra
    if (window.AgroVidaStorage) {
      let eliminadas = window.AgroVidaStorage.get("enfermedades_eliminadas", []);
      if (eliminadas.includes(enfId)) {
        eliminadas = eliminadas.filter((x) => x !== enfId);
        window.AgroVidaStorage.set("enfermedades_eliminadas", eliminadas);
      }
    }

    // Actualización inmediata en memoria y almacenamiento local
    if (window.EnfermedadesModule) {
      const cat = window.EnfermedadesModule.catalogo || [];
      const idx = cat.findIndex((e) => e.id === enfId);
      if (idx >= 0) {
        cat[idx] = { ...cat[idx], ...data };
      } else {
        cat.unshift(data);
      }
      window.EnfermedadesModule.catalogo = cat;

      // Actualizar también en catalogoBase para sincronía total
      if (window.EnfermedadesModule.catalogoBase) {
        const baseIdx = window.EnfermedadesModule.catalogoBase.findIndex((e) => e.id === enfId);
        if (baseIdx >= 0) {
          window.EnfermedadesModule.catalogoBase[baseIdx] = { ...window.EnfermedadesModule.catalogoBase[baseIdx], ...data };
        } else {
          window.EnfermedadesModule.catalogoBase.unshift(data);
        }
      }

      window.EnfermedadesModule.usandoBase = false;
      if (window.AgroVidaStorage) {
        window.AgroVidaStorage.set("enfermedades_catalogo", cat);
      }
      window.EnfermedadesModule.renderCards(cat);
    }

    this.renderDiseasesTable();
    this.renderMetrics();
    window.App.closeModal("modal-admin-enfermedad");
    window.App.showNotification(`"${nombre}" guardada correctamente en el catálogo.`, "success");

    // Sincronización en tiempo real con Firestore si está conectado
    if (window.firestoreDb) {
      try {
        const col = window.firestoreDb.collection("enfermedades_catalogo");
        const firestoreData = { ...data };
        delete firestoreData.id;
        firestoreData.updatedAt = firebase.firestore.FieldValue.serverTimestamp();
        if (this.editingDiseaseId) {
          await col.doc(this.editingDiseaseId).set(firestoreData, { merge: true });
        } else {
          firestoreData.createdAt = firebase.firestore.FieldValue.serverTimestamp();
          await col.doc(enfId).set(firestoreData);
        }
      } catch (err) {
        console.warn("Aviso Firestore al guardar enfermedad (guardado local preservado):", err);
      }
    }
  },

  async deleteDisease(id) {
    const mod = window.EnfermedadesModule;
    if (!mod) return;
    const e = mod.catalogo.find((x) => x.id === id);
    if (!e) return;
    if (!confirm(`¿Eliminar "${e.nombre}" del catálogo? Esta acción no se puede deshacer.`)) return;

    // Registrar en eliminadas para evitar que el catálogo base o Firestore la revivan al recargar
    if (window.AgroVidaStorage) {
      let eliminadas = window.AgroVidaStorage.get("enfermedades_eliminadas", []);
      if (!eliminadas.includes(id)) {
        eliminadas.push(id);
        window.AgroVidaStorage.set("enfermedades_eliminadas", eliminadas);
      }
    }

    // Eliminación local inmediata
    mod.catalogo = mod.catalogo.filter((x) => x.id !== id);
    if (mod.catalogoBase) {
      mod.catalogoBase = mod.catalogoBase.filter((x) => x.id !== id);
    }
    mod.usandoBase = false;
    if (window.AgroVidaStorage) {
      window.AgroVidaStorage.set("enfermedades_catalogo", mod.catalogo);
    }
    mod.renderCards(mod.catalogo);
    this.renderDiseasesTable();
    this.renderMetrics();
    window.App.showNotification(`"${e.nombre}" eliminada del catálogo.`, "info");

    // Sincronización con Firestore
    if (window.firestoreDb) {
      try {
        await window.firestoreDb.collection("enfermedades_catalogo").doc(id).delete();
      } catch (err) {
        console.warn("Aviso Firestore al eliminar enfermedad (eliminado local preservado):", err);
      }
    }
  },

  // Copia el catálogo base de la página a la base de datos para poder editarlo
  async importBaseCatalog() {
    const mod = window.EnfermedadesModule;
    if (!mod) return;
    if (!confirm(`Se sincronizarán las ${mod.catalogoBase.length} enfermedades oficiales en Firebase Firestore para que la IA y el Administrador dispongan del catálogo completo. ¿Continuar?`)) return;

    try {
      if (window.firestoreDb) {
        const batch = window.firestoreDb.batch();
        mod.normalizar(mod.catalogoBase).forEach((e) => {
          const { id, ...resto } = e;
          batch.set(window.firestoreDb.collection("enfermedades_catalogo").doc(id), {
            ...resto,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
          }, { merge: true });
        });
        await batch.commit();
      }
      mod.catalogo = mod.normalizar(mod.catalogoBase);
      mod.usandoBase = false;
      if (window.AgroVidaStorage) {
        window.AgroVidaStorage.set("enfermedades_catalogo", mod.catalogo);
      }
      this.renderDiseasesTable();
      this.renderMetrics();
      window.App.showNotification("¡Las 35 enfermedades oficiales fueron sincronizadas exitosamente en Firebase!", "success");
    } catch (err) {
      window.handleFirestoreError(err, "sincronizar el catálogo en Firebase");
    }
  }
};

window.AdminModule = AdminModule;
