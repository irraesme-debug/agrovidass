/**
 * AgroVida - Módulo de Inteligencia Artificial Gemini
 * Diagnóstico fitosanitario multimodal y Asistente Agronómico "Doctor Agro IA"
 */

const GeminiAI = {
  STORAGE_KEY: "agrovida_gemini_api_key",
  MODELS: ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-flash-latest"],
  MODEL: "gemini-2.5-flash",

  getApiKey() {
    return localStorage.getItem(this.STORAGE_KEY) || "";
  },

  setApiKey(key) {
    if (key && key.trim()) {
      localStorage.setItem(this.STORAGE_KEY, key.trim());
    } else {
      localStorage.removeItem(this.STORAGE_KEY);
    }
  },

  isConfigured() {
    const k = this.getApiKey();
    return !!(k && k.length > 20 && !k.includes("placeholder"));
  },

  renderConfigModalState() {
    const input = document.getElementById("ia-config-api-key");
    const statusText = document.getElementById("ia-config-status-text");
    const statusBadge = document.getElementById("ia-config-status-badge");
    const k = this.getApiKey();
    if (input) input.value = k;
    const act = this.isConfigured();
    if (statusText) {
      statusText.textContent = act
        ? "🟢 Inteligencia Artificial Conectada: Google Gemini Vision Activo"
        : "⚪ Modo de Respaldo Local Activo: La IA funcionará con el comparador fitosanitario de 25 enfermedades.";
      statusText.style.color = act ? "#4ade80" : "#cbd5e1";
    }
    if (statusBadge) {
      statusBadge.textContent = act ? "IA Activa" : "Modo Local";
      statusBadge.className = act ? "status-badge badge-healthy" : "status-badge badge-warning";
    }
    const doctorBadge = document.getElementById("doctor-agro-status-pill");
    if (doctorBadge) {
      doctorBadge.textContent = act ? "Gemini AI Activo" : "Modo Local";
    }
  },

  async probarConexion(customKey = null) {
    const key = (customKey !== null ? customKey : this.getApiKey()).trim();
    if (!key || key.length < 15) {
      alert("Por favor ingresa una API Key de Gemini válida para realizar la prueba.");
      return false;
    }
    let lastError = null;
    for (const modelName of (this.MODELS || [this.MODEL])) {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${key}`;
      try {
        const resp = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: "Responde únicamente: 'CONEXION_OK'" }] }]
          })
        });
        if (!resp.ok) {
          const errJson = await resp.json().catch(() => ({}));
          const errDesc = (errJson.error && errJson.error.message) ? errJson.error.message : `Error ${resp.status}`;
          lastError = new Error(errDesc);
          if (resp.status === 404) continue;
          throw lastError;
        }
        this.MODEL = modelName;
        if (window.App && typeof window.App.showNotification === "function") {
          window.App.showNotification(`✅ Conexión exitosa con Gemini (${modelName})`, "success");
        } else {
          alert(`Conexión exitosa con Gemini (${modelName})`);
        }
        return true;
      } catch (e) {
        lastError = e;
      }
    }
    const msg = lastError ? lastError.message : "No se pudo conectar con Gemini.";
    if (window.App && typeof window.App.showNotification === "function") {
      window.App.showNotification(`❌ Error de conexión: ${msg}`, "danger");
    } else {
      alert(`Error de conexión: ${msg}`);
    }
    throw lastError || new Error(msg);
  },

  guardarClaveDesdeModal() {
    const input = document.getElementById("ia-config-api-key");
    const val = input ? input.value.trim() : "";
    this.setApiKey(val);
    this.renderConfigModalState();
    if (val) {
      if (window.App && typeof window.App.showNotification === "function") {
        window.App.showNotification("¡API Key de Gemini guardada y activada con éxito!", "success");
      } else {
        alert("¡API Key de Gemini guardada y activada con éxito!");
      }
      setTimeout(() => {
        if (window.App && typeof window.App.closeModal === "function") {
          window.App.closeModal("modal-ia-config");
        }
      }, 500);
    } else {
      if (window.App && typeof window.App.showNotification === "function") {
        window.App.showNotification("Modo local activado. Se removió la clave.", "warning");
      }
    }
  },

  /**
   * Análisis fitosanitario multimodal de imagen con Gemini Vision
   */
  async analizarPlantaMultimodal(base64DataUrl, cultivoSeleccionado = "auto") {
    const apiKey = this.getApiKey();
    if (!apiKey) {
      throw new Error("No se ha configurado la API Key de Gemini.");
    }

    const matches = base64DataUrl.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
    if (!matches) {
      throw new Error("Formato de imagen inválido para Gemini.");
    }
    const mimeType = matches[1];
    const base64Data = matches[2];

    const promptText = `
Eres un ingeniero agrónomo especialista en fitopatología y sanidad vegetal de cultivos andinos y del Valle del Mantaro, Perú (Papa, Maíz, Choclo, Haba, Arveja, Quinua).
Cultivo sugerido por el usuario: "${cultivoSeleccionado}".
Examina esta fotografía cuidadosamente:

1. FILTRO BOTÁNICO ESTRICTO:
   - Si la fotografía muestra una persona, rostro humano, animal, mascota, calzado, ropa, mueble, computadora, pantalla, electrodoméstico, objeto de oficina o casa, o cualquier elemento que NO sea una planta, cultivo agrícola ni follaje vegetal: DEBES RESPONDER OBLIGATORIAMENTE "esPlanta": false, "descripcionNoPlanta": "Descripción de lo observado (ej: animal/mascota, persona, zapato, objeto cotidiano)", y dejar los campos de enfermedad en null.
   - ÚNICAMENTE pon "esPlanta": true si la fotografía muestra claramente hojas, follaje, tallos, flores, frutos o tubérculos de una planta o cultivo agrícola (incluso si una mano la sostiene en campo).

2. SI ES UNA PLANTA:
   - "esPlanta": true.
   - Determina si está completamente SANA ("esSana": true) o si presenta plagas, hongos, bacterias o daño ("esSana": false).
   - Identifica el cultivo exacto ("cultivo").
   - Si está enferma:
     * Nombre común de la enfermedad ("enfermedad").
     * Nombre científico ("nombreCientifico").
     * Porcentaje de certeza ("confianza", entero de 65 a 98).
     * Severidad ("severidad": "Baja", "Media", "Alta" o "Crítica").
     * Lista de síntomas visibles observados ("sintomas").
     * Causas biológicas ("causas").
     * Tratamiento químico inmediato indicando dosis para mochila de 20 litros ("tratamientoInmediato").
     * Tratamiento orgánico o biológico ("tratamientoOrganico").
     * Prevención técnica en campo ("prevencion").
     * Prácticas a evitar ("practicasEvitar").

Responde ÚNICAMENTE un objeto JSON válido con esta estructura:
{
  "esPlanta": true,
  "descripcionNoPlanta": null,
  "esSana": false,
  "cultivo": "Papa",
  "enfermedad": "Tizón tardío de la papa",
  "nombreCientifico": "Phytophthora infestans",
  "confianza": 92,
  "severidad": "Alta",
  "sintomas": ["Manchas necróticas foliares marrones", "Bordes acuosos amarillentos"],
  "causas": ["Exceso de humedad relativa (>90%) y temperaturas templadas"],
  "tratamientoInmediato": ["Aplicar Mancozeb o Dimetomorf: 40-50 g por mochila de 20 litros"],
  "tratamientoOrganico": ["Aplicación de caldo bordelés al 1% o Trichoderma harzianum"],
  "prevencion": ["Uso de semilla certificada y buen drenaje de surcos"],
  "practicasEvitar": ["Evitar riego por aspersión nocturno"]
}
`;

    const endpointModels = this.MODELS || [this.MODEL];

    const requestBody = {
      contents: [
        {
          parts: [
            { text: promptText },
            {
              inline_data: {
                mime_type: mimeType,
                data: base64Data
              }
            }
          ]
        }
      ],
      generationConfig: {
        temperature: 0.1,
        maxOutputTokens: 4096,
        responseMimeType: "application/json"
      }
    };

    let lastErr = null;
    for (const modelName of endpointModels) {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;
      try {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          const msg = (errData.error && errData.error.message) ? errData.error.message : `Error ${response.status} en Gemini AI`;
          lastErr = new Error(msg);
          if (response.status === 404) continue;
          throw lastErr;
        }

        const data = await response.json();
        const candidate = data.candidates && data.candidates[0];
        const textOutput = candidate && candidate.content && candidate.content.parts && candidate.content.parts[0] && candidate.content.parts[0].text;

        if (!textOutput) {
          throw new Error("Gemini no devolvió ninguna respuesta legible.");
        }

        let cleanJson = textOutput.trim();
        if (cleanJson.startsWith("```")) {
          cleanJson = cleanJson.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "");
        }
        const jsonMatch = cleanJson.match(/\{[\s\S]*\}/);
        if (jsonMatch) cleanJson = jsonMatch[0];

        this.MODEL = modelName;
        return JSON.parse(cleanJson);
      } catch (err) {
        lastErr = err;
        if (!/404|not found/i.test(err.message || "")) {
          throw err;
        }
      }
    }
    throw lastErr || new Error("No se pudo obtener respuesta de Gemini.");
  },

  /**
   * Asistente conversacional "Doctor Agro IA" (Chat Agronómico)
   */
  async chatDoctorAgro(pregunta, historial = []) {
    const apiKey = this.getApiKey();
    if (!apiKey) {
      throw new Error("Por favor configura tu API Key de Gemini para chatear con Doctor Agro.");
    }

    const systemInstruction = `
Eres "Doctor Agro IA", el asistente agrónomo oficial de AgroVida en Junín y el Valle del Mantaro, Perú.
Asesoras a agricultores sobre Papa, Maíz, Choclo, Haba, Arveja, Quinua y hortalizas.
Tu trato es amable, campesino, respetuoso y muy práctico.
IMPORTANTE SOBRE DOSIS: Cada vez que te pregunten sobre qué aplicar o dosis, indica la dosis exacta para:
- Una mochila de fumigación de 20 litros (ej: 40 ml o gramos por mochila).
- O para un cilindro/tanque de 200 litros.
Promueve el manejo integrado de plagas (MIP), el uso de bioinsumos (Biol, compost, Trichoderma) y el cuidado del agua.
Responde de forma clara usando viñetas.
`;

    const contents = [];
    contents.push({
      role: "user",
      parts: [{ text: systemInstruction + "\nPreséntate brevemente al agricultor." }]
    });
    contents.push({
      role: "model",
      parts: [{ text: "¡Hola! Soy Doctor Agro IA de AgroVida. Estoy aquí para ayudarte con el cuidado de tus cultivos, control de plagas, preparación de bioinsumos y dosis exactas para tu mochila de 20 litros. ¿En qué cultivo estás trabajando hoy?" }]
    });

    (historial || []).slice(-6).forEach((h) => {
      contents.push({
        role: h.rol === "user" ? "user" : "model",
        parts: [{ text: h.texto }]
      });
    });

    contents.push({
      role: "user",
      parts: [{ text: pregunta }]
    });

    let lastErr = null;
    for (const modelName of (this.MODELS || [this.MODEL])) {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;
      try {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: contents,
            generationConfig: {
              temperature: 0.35,
              maxOutputTokens: 800
            }
          })
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          const msg = (errData.error && errData.error.message) ? errData.error.message : `Error de conexión con Gemini (${response.status})`;
          lastErr = new Error(msg);
          if (response.status === 404) continue;
          throw lastErr;
        }

        const data = await response.json();
        const candidate = data.candidates && data.candidates[0];
        const textOutput = candidate && candidate.content && candidate.content.parts && candidate.content.parts[0] && candidate.content.parts[0].text;

        this.MODEL = modelName;
        return textOutput || "No se pudo obtener una respuesta en este momento.";
      } catch (err) {
        lastErr = err;
        if (!/404|not found/i.test(err.message || "")) throw err;
      }
    }
    throw lastErr || new Error("No se pudo conectar con Gemini.");
  },

  /**
   * Comparación multimodal directa de 2 imágenes (¿Se parecen o tienen la misma hoja/enfermedad?)
   */
  async compararDosImagenes(base64A, base64B) {
    const apiKey = this.getApiKey();
    if (!apiKey) throw new Error("API Key de Gemini no configurada.");
    const parseDataUrl = (url) => {
      const m = String(url || "").match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
      return m ? { mime_type: m[1], data: m[2] } : null;
    };
    const imgA = parseDataUrl(base64A);
    const imgB = parseDataUrl(base64B);
    if (!imgA || !imgB) throw new Error("Ambas imágenes deben estar en formato válido.");

    const prompt = `Compara estas dos fotografías agrícolas (Imagen 1 = foto del agricultor, Imagen 2 = hoja o imagen de referencia).
Responde ÚNICAMENTE JSON válido:
{
  "sonAmbasPlantas": true,
  "mismaEspecieHoja": true,
  "mismaEnfermedadOSintoma": true,
  "similitudPorcentaje": 85,
  "veredicto": "Sí, corresponden a la misma hoja/cultivo y presentan síntomas muy similares.",
  "diferencias": "Descripción breve de similitudes y diferencias clave."
}`;

    let lastErr = null;
    for (const modelName of (this.MODELS || [this.MODEL])) {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;
      try {
        const resp = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }, { inline_data: imgA }, { inline_data: imgB }] }],
            generationConfig: { temperature: 0.1, maxOutputTokens: 1024, responseMimeType: "application/json" }
          })
        });
        if (!resp.ok) {
          const errData = await resp.json().catch(() => ({}));
          lastErr = new Error((errData.error && errData.error.message) || `Error ${resp.status}`);
          if (resp.status === 404) continue;
          throw lastErr;
        }
        const data = await resp.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
        const m = text.match(/\{[\s\S]*\}/);
        if (!m) throw new Error("Respuesta no válida de Gemini");
        return JSON.parse(m[0]);
      } catch (err) {
        lastErr = err;
        if (!/404|not found/i.test(err.message || "")) throw err;
      }
    }
    throw lastErr || new Error("No se pudo comparar imágenes con Gemini.");
  }
};

/**
 * Controlador de la interfaz gráfica del Chatbot "Doctor Agro IA"
 */
const DoctorAgroChat = {
  historial: [],
  isRecording: false,
  recognition: null,

  init() {
    this.setupListeners();
    this.setupSpeechRecognition();
  },

  setupListeners() {
    const btnFloat = document.getElementById("doctor-agro-floating-btn");
    const chatWidget = document.getElementById("doctor-agro-chat-widget");
    const btnClose = document.getElementById("doctor-agro-close-btn");
    const form = document.getElementById("doctor-agro-chat-form");
    const input = document.getElementById("doctor-agro-chat-input");
    const btnVoice = document.getElementById("doctor-agro-voice-btn");
    const btnConfig = document.getElementById("doctor-agro-config-btn");

    if (btnFloat) {
      btnFloat.addEventListener("click", () => this.toggleChat());
    }
    if (btnClose) {
      btnClose.addEventListener("click", () => this.toggleChat(false));
    }

    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const texto = input.value.trim();
        if (!texto) return;
        input.value = "";
        this.enviarPregunta(texto);
      });
    }

    // Chips de preguntas rápidas
    document.querySelectorAll(".doctor-agro-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const query = chip.getAttribute("data-pregunta") || chip.getAttribute("data-query");
        if (query) {
          this.enviarPregunta(query);
        }
      });
    });

    // Botón de voz
    if (btnVoice) {
      btnVoice.addEventListener("click", () => this.toggleVoiceRecording());
    }

    // Botón de configuración de API Key
    if (btnConfig) {
      btnConfig.addEventListener("click", () => this.openApiKeyPrompt());
    }
  },

  recibirDiagnostico(res) {
    if (!res) return;
    this.ultimoDiagnostico = res;

    // Agregar botón rápido especial con el diagnóstico detectado
    const chipsContainer = document.querySelector(".doctor-agro-chips");
    if (chipsContainer && res.enfermedad) {
      const existing = document.getElementById("chip-diag-activo");
      if (existing) existing.remove();

      const btn = document.createElement("button");
      btn.type = "button";
      btn.id = "chip-diag-activo";
      btn.className = "doctor-agro-chip";
      btn.style.borderColor = "#22c55e";
      btn.style.color = "#86efac";
      btn.style.background = "rgba(34, 197, 94, 0.22)";
      btn.style.fontWeight = "700";
      btn.textContent = `💊 Curar ${res.enfermedad}`;
      btn.setAttribute("data-pregunta", `¿Cómo curo ${res.enfermedad} en ${res.cultivo || "mi cultivo"} y qué dosis uso por mochila de 20 litros?`);
      btn.addEventListener("click", () => {
        this.enviarPregunta(btn.getAttribute("data-pregunta"));
      });
      chipsContainer.prepend(btn);
    }
  },

  toggleChat(forceState) {
    const widget = document.getElementById("doctor-agro-chat-widget");
    if (!widget) return;
    const shouldOpen = forceState !== undefined ? forceState : widget.classList.contains("hidden");
    widget.classList.toggle("hidden", !shouldOpen);
    if (shouldOpen) {
      const input = document.getElementById("doctor-agro-chat-input");
      if (input) setTimeout(() => input.focus(), 200);
    }
  },

  setupSpeechRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.recognition.lang = "es-PE";
      this.recognition.continuous = false;
      this.recognition.interimResults = false;

      this.recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        const input = document.getElementById("doctor-agro-chat-input");
        if (input) {
          input.value = transcript;
          this.enviarPregunta(transcript);
        }
        this.stopVoiceRecording();
      };

      this.recognition.onerror = () => this.stopVoiceRecording();
      this.recognition.onend = () => this.stopVoiceRecording();
    }
  },

  toggleVoiceRecording() {
    if (!this.recognition) {
      alert("El reconocimiento por voz no es compatible con este navegador. Puedes escribir tu consulta.");
      return;
    }
    if (this.isRecording) {
      this.recognition.stop();
      this.stopVoiceRecording();
    } else {
      try {
        this.recognition.start();
        this.isRecording = true;
        const btn = document.getElementById("doctor-agro-voice-btn");
        if (btn) btn.classList.add("recording");
      } catch (e) {
        this.stopVoiceRecording();
      }
    }
  },

  stopVoiceRecording() {
    this.isRecording = false;
    const btn = document.getElementById("doctor-agro-voice-btn");
    if (btn) btn.classList.remove("recording");
  },

  openApiKeyPrompt() {
    const current = GeminiAI.getApiKey();
    const nuevaKey = prompt(
      "Ingresa tu API Key de Gemini para activar la IA en AgroVida (puedes obtenerla gratis en Google AI Studio - aistudio.google.com):",
      current || ""
    );
    if (nuevaKey !== null) {
      GeminiAI.setApiKey(nuevaKey);
      alert(nuevaKey ? "¡API Key de Gemini guardada correctamente!" : "API Key removida. Se usará el comparador fitosanitario local.");
      const badge = document.getElementById("doctor-agro-status-pill");
      if (badge) {
        badge.textContent = GeminiAI.isConfigured() ? "Gemini AI Activo" : "Modo Local";
      }
    }
  },

  async enviarPregunta(texto) {
    this.appendMessage("user", texto);
    this.historial.push({ rol: "user", texto: texto });

    const typingId = this.appendTypingIndicator();

    try {
      let respuesta = "";
      if (GeminiAI.isConfigured()) {
        try {
          respuesta = await GeminiAI.chatDoctorAgro(texto, this.historial);
        } catch (apiErr) {
          console.warn("Gemini API fallback to expert agronomic engine:", apiErr);
          respuesta = this.generarRespuestaOffline(texto);
        }
      } else {
        respuesta = this.generarRespuestaOffline(texto);
      }
      this.removeTypingIndicator(typingId);
      this.appendMessage("model", respuesta);
      this.historial.push({ rol: "model", texto: respuesta });
    } catch (err) {
      this.removeTypingIndicator(typingId);
      const fallbackResp = this.generarRespuestaOffline(texto);
      this.appendMessage("model", fallbackResp);
      this.historial.push({ rol: "model", texto: fallbackResp });
    }
  },

  generarRespuestaOffline(texto) {
    const q = texto.toLowerCase();

    // 0. Conexión con el último diagnóstico detectado por la IA
    if (this.ultimoDiagnostico && (q.includes("curar") || q.includes("tratar") || q.includes("mi planta") || q.includes("detectado") || q.includes("diagnostico") || (this.ultimoDiagnostico.enfermedad && q.includes(this.ultimoDiagnostico.enfermedad.toLowerCase())))) {
      const d = this.ultimoDiagnostico;
      return `🔬 **Recomendación para tu diagnóstico de ${d.enfermedad} en ${d.cultivo || "tu cultivo"}:**\n` +
             `• **Certeza de detección IA:** ${d.porcentaje || 92}% de coincidencia.\n` +
             `• **Dosis para mochila de 20 Litros:** ${d.tratamiento || "40 a 50 g de fungicida protector o 25 ml de insecticida específico."}\n` +
             `• **Conexión con Calculadora:** Estos parámetros ya están vinculados en la sección *Calculadora de dosis*. Puedes ir allí para ver el número exacto de recargas y agua para tu parcela.\n` +
             `• **Manejo en campo:** Realiza la aplicación en horas frescas de la mañana y con boquilla de cono hueco para máxima cobertura.`;
    }

    // 1. Saludos y bienvenida conversacional
    if (q.includes("hola") || q.includes("buenos") || q.includes("buenas") || q.includes("saludos") || q.includes("quien eres") || q.includes("quién eres") || q.includes("como estas") || q.includes("cómo estás") || q === "ayuda") {
      return "👨‍🌾 **¡Hola, hermano agricultor!** Soy **Doctor Agro IA**, tu asesor técnico oficial de AgroVida.\n" +
             "Estoy listo para ayudarte con:\n" +
             "• **Dosis exactas:** Cálculo en gramos o mililitros por mochila de 20 litros o cilindro de 200L.\n" +
             "• **Enfermedades y plagas:** Tizón, gota, roya, mildiu, gorgojo de los Andes, gusano cogollero y más.\n" +
             "• **Planes de abonamiento:** YaraMila, Guano de las Islas, Urea y Biol foliar.\n" +
             "• **Riegos y labores:** Frecuencia de riego, deshierbe y aporque.\n\n" +
             "¿En qué cultivo o problema de tu parcela necesitas consejo hoy?";
    }

    // 1b. Arvejas, Alverja, Caracha, Prodiplosis, Mosquilla de los brotes y Vainas
    if (q.includes("arveja") || q.includes("alverja") || q.includes("caracha") || q.includes("prodiplosis") || q.includes("mosquilla") || q.includes("vaina") || q.includes("spinosad") || q.includes("abamectina")) {
      return "🌱 **Para el cuidado de Arvejas (Alverja) y control de Mosquilla de los brotes o 'Caracha' (*Prodiplosis longifila*):**\n" +
             "• **Dosis exacta recomendada por mochila de 20 Litros:**\n" +
             "  - *Insecticida principal:* **Spinosad 120 SC** (20 ml en 20 L) o formulación biológica de bajo impacto ambiental.\n" +
             "  - *Acaricida/Translaminar alterno:* **Abamectina 1.8% EC** (10 ml en 20 L) para larvas internas en brotes y flores.\n" +
             "  - *Adherente / Coadyuvante:* **Jabón Agrícola o Jabón Potásico** (5 a 10 ml en 20 L) indispensable para mojar uniformemente las vainas y brotes tiernos.\n" +
             "• **Horario óptimo de aplicación:** Fumigar siempre al **final de la tarde (a partir de las 4:30 PM)**, hora en que los adultos de la mosquilla salen a volar y se posan sobre los brotes.\n" +
             "• **Manejo agronómico recomendado por Doctor Agro:**\n" +
             "  - Colocar trampas amarillas pegajosas (100 por hectárea) en los bordes de la chacra para monitoreo y captura masiva.\n" +
             "  - Realizar lavados a presión con jabón potásico para lavar las mielecillas y deshidratar las larvas pequeñas.\n" +
             "• **Cálculo en campo:** En la sección *Calculadora de dosis* de tu menú, AgroVida ya calcula las recargas exactas y litros de agua para tu parcela.";
    }

    // 2. Tizón tardío / Gota en papa
    if (q.includes("gota") || q.includes("tizón") || q.includes("tizon") || (q.includes("papa") && (q.includes("hongo") || q.includes("mancha")))) {
      return "🥔 **Para el Tizón tardío o Gota de la papa (*Phytophthora infestans*):**\n" +
             "• **Dosis exacta por mochila de 20 Litros:**\n" +
             "  - *Preventivo:* 40 a 50 g de Mancozeb o Propineb.\n" +
             "  - *Curativo inicial:* 35 a 45 g de Dimetomorf o Metalaxil.\n" +
             "• **Control orgánico / biológico:** Aplicar Caldo Bordelés al 1% (200 g sulfato de cobre + 200 g cal en 20L de agua) o inoculación con *Trichoderma harzianum*.\n" +
             "• **Manejo en campo:** Realizar aporques altos para proteger los tubérculos del lavado de esporas, desinfectar la semilla y evitar el riego por aspersión al final de la tarde.";
    }

    // 3. Gorgojo de los Andes en papa
    if (q.includes("gorgojo") || q.includes("premnotrypes") || (q.includes("papa") && (q.includes("gusano") || q.includes("tubérculo") || q.includes("tuberculo")))) {
      return "🥔 **Para el Gorgojo de los Andes (*Premnotrypes vorax*):**\n" +
             "• **Momento crítico de control:** Al momento de la emergencia y durante el aporque, antes de que la larva ingrese al tubérculo.\n" +
             "• **Dosis exacta por mochila de 20 Litros:**\n" +
             "  - *Biológico:* Hongo entomopatógeno *Beauveria bassiana* (40 a 50 g por mochila) dirigido a la base del cuello.\n" +
             "  - *Químico registrado:* Clorpirifos o Cipermetrina (25 a 30 ml por mochila) en la base de las plantas durante el aporque.\n" +
             "• **Barreras etológicas:** Instalar zanjas plásticas con insecticida en los bordes de la parcela al inicio de la campaña.";
    }

    // 4. Chupadera fungosa en arveja y haba
    if (q.includes("chupadera") || (q.includes("arveja") && (q.includes("pudricion") || q.includes("marchitez") || q.includes("tallo")))) {
      return "🌱 **Para la Chupadera fungosa (*Rhizoctonia solani / Fusarium*):**\n" +
             "• **Dosis exacta por mochila de 20 Litros:**\n" +
             "  - 30 a 40 g de Benomilo o Tiram dirigido al cuello de la planta.\n" +
             "• **Tratamiento biológico:** Desinfección de semilla con *Trichoderma* (50 ml por cada 10 kg de semilla antes de sembrar).\n" +
             "• **Consejo clave:** Evitar suelos arcillosos con encharcamiento; asegurar surcos con pendiente uniforme para drenar el agua de lluvia.";
    }

    // 5. Roya (Café, Maíz, Haba, Arveja, Quinua)
    if (q.includes("roya")) {
      return "🍂 **Para el control de la Roya (*Puccinia / Uromyces / Hemileia*):**\n" +
             "• **Dosis exacta por mochila de 20 Litros:**\n" +
             "  - Oxicloruro de Cobre: 40 a 50 g por mochila (acción de contacto preventiva).\n" +
             "  - Tebuconazol o Azoxistrobina: 15 a 20 ml por mochila al notar las primeras pústulas anaranjadas.\n" +
             "• **Tratamiento ecológico:** Caldo Sulfocálcico (100 ml por mochila de 20L).\n" +
             "• **Práctica recomendada:** Desmalezar para mejorar la aireación del follaje y podar hojas bajeras infectadas.";
    }

    // 6. Gusano cogollero y barrenador en Choclo y Maíz
    if (q.includes("cogollero") || q.includes("barrenador") || (q.includes("choclo") && (q.includes("gusano") || q.includes("oruga") || q.includes("hoja rota")))) {
      return "🌽 **Para el Gusano Cogollero (*Spodoptera frugiperda*) en Choclo y Maíz:**\n" +
             "• **Dosis exacta por mochila de 20 Litros:**\n" +
             "  - *Biológico:* *Bacillus thuringiensis* (Bt): 25 a 35 g por mochila, aplicado directo al cogollo.\n" +
             "  - *Químico (larvas pequeñas L1-L2):* Clorantraniliprole 10 ml o Cipermetrina 15 a 20 ml por mochila.\n" +
             "• **Trampas etológicas:** Colocar trampas con melaza fermentada al borde de la parcela para capturar polillas adultas.\n" +
             "• **Momento de aplicación:** Fumigar muy temprano (6:00 a 8:00 AM) o al atardecer, cuando la larva sale del cogollo.";
    }

    // 7. Mancha chocolate en haba
    if (q.includes("mancha chocolate") || (q.includes("haba") && (q.includes("mancha") || q.includes("botrytis")))) {
      return "🌿 **Para la Mancha Chocolate en Haba (*Botrytis fabae*):**\n" +
             "• **Síntomas:** Pequeñas manchas circulares de color chocolate rojizo que crecen hasta secar hojas y flores.\n" +
             "• **Dosis por mochila de 20 Litros:**\n" +
             "  - *Preventivo:* Clorotalonil o Mancozeb (40 a 50 g por mochila).\n" +
             "  - *Curativo:* Iprodiona o Carbendazim (25 a 30 g o ml por mochila).\n" +
             "• **Control cultural:** Evitar densidades de siembra excesivas para facilitar el secado rápido del follaje matutino.";
    }

    // 8. Mildiu y Oídio (Quinua, Hortalizas)
    if (q.includes("mildiu") || q.includes("oídio") || q.includes("oidio") || (q.includes("quinua") && q.includes("hongo"))) {
      return "🌾 **Para Mildiu (*Peronospora*) y Oídio (*Erysiphe*) en Quinua:**\n" +
             "• **Dosis exacta por mochila de 20 Litros:**\n" +
             "  - Sulfato de cobre pentahidratado: 25 a 30 ml por mochila.\n" +
             "  - Azufre micronizado en polvo mojable: 40 a 50 g por mochila (muy eficaz para oídio / polvillo blanco).\n" +
             "• **Manejo agroecológico:** Pulverizaciones con extracto de cola de caballo (Equisetum) fermentado al 10%.\n" +
             "• **Prevención:** Emplear semilla sana y distanciamientos entre surcos de 50 a 60 cm.";
    }

    // 9. Pulgones, mosca minadora y mosca blanca
    if (q.includes("pulgón") || q.includes("pulgon") || q.includes("afido") || q.includes("mosca minadora") || q.includes("minadora") || q.includes("mosca blanca") || q.includes("trips")) {
      return "🪲 **Para Pulgones, Mosca Minadora y Mosca Blanca:**\n" +
             "• **Receta casera orgánica:** Jabón potásico (40 a 50 ml) + Extracto de ajo y rocoto (100 ml) en 20L de agua.\n" +
             "• **Dosis química por mochila de 20L:**\n" +
             "  - Imidacloprid: 10 a 15 ml por mochila.\n" +
             "  - Abamectina: 15 ml por mochila (especial para mosca minadora larva interna).\n" +
             "• **Monitoreo:** Instalar cintas o trampas pegajosas amarillas en la cabecera de los surcos.";
    }

    // 10. Fertilización, YaraMila, Guano de islas, Urea, Abono
    if (q.includes("fertiliz") || q.includes("abono") || q.includes("yaramila") || q.includes("urea") || q.includes("guano") || q.includes("nutricion") || q.includes("compost")) {
      return "🌱 **Plan de nutrición y abonamiento equilibrado:**\n" +
             "• **Siembra / Fondo de surco:**\n" +
             "  - *Químico:* YaraMila Complex o 18-46-0 (Fosfato Diamónico) a razón de 120-150 kg/ha para enraizamiento vigoroso.\n" +
             "  - *Ecológico:* Guano de las Islas (60 a 80 g por golpe tapado antes de colocar la semilla).\n" +
             "• **Primer Aporque (35-45 días):**\n" +
             "  - Urea (Nitrógeno) + Cloruro de Potasio para estimular crecimiento foliar y macollamiento.\n" +
             "• **Nutrición Foliar:**\n" +
             "  - Biol enriquecido al 10% (2L en mochila de 20L) o bioestimulante con aminoácidos cada 20 días.";
    }

    // 11. Riego y cuidado del agua
    if (q.includes("riego") || q.includes("agua") || q.includes("regar") || q.includes("humedad") || q.includes("sequia") || q.includes("sequía")) {
      return "💧 **Recomendaciones de Riego en el Valle:**\n" +
             "• **Papa:** Requiere humedad uniforme desde la emergencia hasta el llenado de tubérculos. Regar cada 7 a 10 días según clima; suspender 15 días antes de cosecha para endurecer cáscara.\n" +
             "• **Maíz / Choclo:** Etapa crítica: floración y llenado de grano. La falta de agua en espigamiento reduce drásticamente el rendimiento.\n" +
             "• **Haba y Arvejas:** Sensibles al exceso de agua en germinación (genera pudrición de raíz). Riegos ligeros y oportunos en floración.\n" +
             "• **Horario:** Siempre regar temprano en la mañana o al atardecer para minimizar evaporación.";
    }

    // 12. Dosis y cálculo de mochila 20L / Cilindro 200L
    if (q.includes("mochila") || q.includes("dosis") || q.includes("litros") || q.includes("cilindro") || q.includes("tanque") || q.includes("cucharada")) {
      return "🎒 **Guía práctica de dosificación y calibración:**\n" +
             "• **Para Mochila estándar de 20 Litros:**\n" +
             "  - *Polvo mojable (WP):* 30 a 50 g (aprox. 3 a 4 cucharadas soperas colmadas).\n" +
             "  - *Líquido concentrado (EC/SC):* 20 a 40 ml (2 a 3 tapas dosificadoras).\n" +
             "  - *Adherente / Coadyuvante:* 10 ml por mochila (clave en épocas de lluvia para que no se lave).\n" +
             "• **Para Cilindro de 200 Litros:** Multiplica por 10 la dosis de la mochila (ej: 400 g de polvo o 300 ml de producto).\n" +
             "• **Tip:** Usa nuestra herramienta *Calculadora de dosis* en el menú lateral para obtener el gasto exacto en dinero y agua para tu área.";
    }

    // 13. Preparación de Caldo Bordelés
    if (q.includes("caldo bordeles") || q.includes("caldo bordelés") || q.includes("bordeles") || q.includes("cobre")) {
      return "🥣 **Preparación correcta de Caldo Bordelés al 1% (para 20 Litros):**\n" +
             "1. En un balde plástico con 10L de agua, disolver **200 gramos de Sulfato de Cobre**.\n" +
             "2. En otro balde plástico con 10L de agua, disolver **200 gramos de Cal viva o apagada** hasta formar leche de cal.\n" +
             "3. **Regla de oro:** Verter el sulfato de cobre sobre la cal (nunca al revés), revolviendo con un palo de madera.\n" +
             "4. **Prueba del machete:** Introduce una hoja de machete de hierro limpia por 1 minuto. Si sale rojiza, añade más cal hasta que salga limpia (pH neutro 7.0).\n" +
             "5. Colar muy bien antes de vaciar a la mochila de 20L para no obstruir las boquillas.";
    }

    // 14. Respuesta por defecto inteligente y guiada
    return "👨‍🌾 **Doctor Agro IA - Asistencia Agronómica AgroVida:**\n" +
           `Sobre tu consulta ("*${texto}*"), te sugiero tener en cuenta estas pautas clave de campo:\n` +
           "• **Cultivos andinos (Papa, Maíz, Choclo, Haba, Arveja, Quinua):** Revisa siempre la cara inferior de las hojas para detectar a tiempo huevos de insectos o manchas iniciales.\n" +
           "• **Dosis seguras:** Para mochila de 20 litros, la dosis estándar es de **30 a 50 gramos** en polvos o **20 a 35 ml** en líquidos.\n" +
           "• **Calculadora de dosis:** Puedes ir a la pestaña *Calculadora de dosis* en el menú para calcular cuántas mochilas exactas requiere tu parcela.\n" +
           "• **Ficha técnica:** Si sospechas de una plaga específica, consulta el *Catálogo de Enfermedades* o sube una foto en *Analizar planta* para que la IA identifique el patógeno.";
  },

  appendMessage(rol, texto) {
    const container = document.getElementById("doctor-agro-messages");
    if (!container) return;

    const div = document.createElement("div");
    div.className = `doctor-agro-msg ${rol === "user" ? "msg-user" : "msg-model"}`;

    // Convertir markdown básico a HTML
    const formatted = texto
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.*?)\*/g, "<em>$1</em>")
      .replace(/\n•/g, "<br>•")
      .replace(/\n/g, "<br>");

    div.innerHTML = `
      <div class="msg-bubble">
        ${rol === "model" ? '<span class="msg-author">Doctor Agro IA</span>' : ""}
        <div class="msg-text">${formatted}</div>
      </div>
    `;

    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
  },

  appendTypingIndicator() {
    const container = document.getElementById("doctor-agro-messages");
    if (!container) return null;
    const id = "typing-" + Date.now();
    const div = document.createElement("div");
    div.id = id;
    div.className = "doctor-agro-msg msg-model typing";
    div.innerHTML = `
      <div class="msg-bubble">
        <span class="typing-dot"></span>
        <span class="typing-dot"></span>
        <span class="typing-dot"></span>
      </div>
    `;
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
    return id;
  },

  removeTypingIndicator(id) {
    if (!id) return;
    const el = document.getElementById(id);
    if (el) el.remove();
  }
};

window.GeminiAI = GeminiAI;
window.DoctorAgroChat = DoctorAgroChat;

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => DoctorAgroChat.init());
} else {
  DoctorAgroChat.init();
}
