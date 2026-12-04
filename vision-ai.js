/**
 * AgroVida - Visión Profunda en Navegador (TensorFlow.js + MobileNetV2)
 * Permite verificar semánticamente si la foto es una planta/hoja/cultivo o un objeto no botánico,
 * y calcula similitud visual profunda (embeddings de 1024 dimensiones) entre hojas e imágenes.
 * Si no hay conexión o falla la carga de CDN, degrada de forma segura al comparador local Similitud.
 */

const VisionAI = {
  model: null,
  loadingPromise: null,
  loadFailed: false,
  embeddingCache: new Map(),

  TFJS_URL: "https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js",
  MOBILENET_URL: "https://cdn.jsdelivr.net/npm/@tensorflow-models/mobilenet@2.1.1/dist/mobilenet.min.js",

  NON_PLANT_KEYWORDS: [
    "person", "man", "woman", "boy", "girl", "face", "suit", "shirt", "jersey", "jean", "coat",
    "shoe", "sneaker", "sandal", "boot", "sock", "hat", "glasses", "sunglasses",
    "dog", "cat", "puppy", "kitten", "retriever", "terrier", "poodle", "tabby", "persian", "hamster", "rabbit", "bird", "fish", "horse", "cow", "sheep",
    "laptop", "notebook", "monitor", "screen", "television", "keyboard", "mouse", "cellular telephone", "ipod", "desktop computer",
    "car", "truck", "bus", "motorcycle", "bicycle", "wheel",
    "chair", "sofa", "couch", "table", "desk", "bed", "pillow", "lamp", "door", "window", "book", "pen", "pencil",
    "bottle", "cup", "mug", "plate", "bowl", "fork", "spoon", "knife", "clock", "watch", "backpack", "handbag", "wallet"
  ],

  PLANT_OR_PEST_KEYWORDS: [
    "leaf", "plant", "cabbage", "broccoli", "cauliflower", "artichoke", "zucchini", "cucumber",
    "pea", "bean", "pod", "corn", "ear", "maize", "potato", "mushroom", "fungus", "agaric", "bolete", "earthstar",
    "caterpillar", "beetle", "weevil", "grasshopper", "cricket", "mantis", "ladybug", "fly", "bee", "ant", "butterfly", "moth", "cicada", "leafhopper",
    "flower", "daisy", "sunflower", "pot", "greenhouse", "hay", "straw", "vine", "herb", "pepper", "squash", "pumpkin", "tomato", "cardoon", "fern", "moss"
  ],

  loadScript(url, timeoutMs = 12000) {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${url}"]`)) {
        resolve();
        return;
      }
      const s = document.createElement("script");
      s.src = url;
      s.async = true;
      const timer = setTimeout(() => {
        s.remove();
        reject(new Error("Tiempo de espera agotado al cargar " + url));
      }, timeoutMs);
      s.onload = () => { clearTimeout(timer); resolve(); };
      s.onerror = () => { clearTimeout(timer); reject(new Error("No se pudo cargar " + url)); };
      document.head.appendChild(s);
    });
  },

  async ensureReady(timeoutMs = 14000) {
    if (this.model) return this.model;
    if (this.loadFailed) return null;
    if (this.loadingPromise) return this.loadingPromise;

    this.loadingPromise = (async () => {
      try {
        if (!window.tf) {
          await this.loadScript(this.TFJS_URL, timeoutMs);
        }
        if (!window.mobilenet) {
          await this.loadScript(this.MOBILENET_URL, timeoutMs);
        }
        if (!window.tf || !window.mobilenet) {
          throw new Error("Librerías de visión no disponibles");
        }
        this.model = await window.mobilenet.load({ version: 2, alpha: 0.5 });
        return this.model;
      } catch (err) {
        console.warn("VisionAI (MobileNet) no disponible, usando motor botánico local:", err.message);
        this.loadFailed = true;
        return null;
      } finally {
        this.loadingPromise = null;
      }
    })();

    return this.loadingPromise;
  },

  // Pre-carga silenciosa en segundo plano cuando el usuario abre "Analizar planta"
  warmup() {
    if (!this.model && !this.loadFailed && !this.loadingPromise) {
      this.ensureReady(12000).catch(() => {});
    }
  },

  loadImageElement(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      if (!/^data:|^blob:/i.test(src) && location.protocol !== "file:") {
        img.crossOrigin = "anonymous";
      }
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("No se pudo cargar la imagen"));
      img.src = src;
    });
  },

  normalizeVec(arr) {
    let sumSq = 0;
    for (let i = 0; i < arr.length; i++) sumSq += arr[i] * arr[i];
    const norm = Math.sqrt(sumSq) || 1;
    const out = new Float32Array(arr.length);
    for (let i = 0; i < arr.length; i++) out[i] = arr[i] / norm;
    return out;
  },

  cosineSimilarity(a, b) {
    if (!a || !b || a.length !== b.length) return 0;
    let dot = 0;
    for (let i = 0; i < a.length; i++) dot += a[i] * b[i];
    return Math.max(0, Math.min(1, dot));
  },

  evaluateSemanticPredictions(predictions) {
    if (!Array.isArray(predictions) || !predictions.length) {
      return { semanticNonPlant: false, semanticPlant: false, labelEs: null, organHint: null };
    }

    let topNonPlantProb = 0;
    let topNonPlantName = null;
    let plantScore = 0;
    let organHint = null;

    for (const p of predictions) {
      const cls = (p.className || "").toLowerCase();
      const prob = p.probability || 0;

      const isPlantHit = this.PLANT_OR_PEST_KEYWORDS.some((kw) => cls.includes(kw));
      const isNonPlantHit = this.NON_PLANT_KEYWORDS.some((kw) => {
        const re = new RegExp(`\\b${kw}\\b`, "i");
        return re.test(cls);
      });

      if (isPlantHit) {
        plantScore += prob;
        if (!organHint) {
          if (cls.includes("corn") || cls.includes("maize") || cls.includes("ear")) organHint = "maiz";
          else if (cls.includes("pea") || cls.includes("bean") || cls.includes("pod")) organHint = "leguminosa";
          else if (cls.includes("potato")) organHint = "papa";
          else if (cls.includes("caterpillar") || cls.includes("beetle") || cls.includes("weevil") || cls.includes("fly") || cls.includes("insect")) organHint = "plaga";
          else organHint = "hoja";
        }
      } else if (isNonPlantHit && prob > topNonPlantProb) {
        topNonPlantProb = prob;
        topNonPlantName = p.className;
      }
    }

    return {
      semanticNonPlant: topNonPlantProb >= 0.35 && plantScore < 0.12,
      semanticPlant: plantScore >= 0.12,
      topNonPlantName,
      topNonPlantProb,
      plantScore,
      organHint
    };
  },

  async extractForSrc(src, withPredictions = false) {
    if (!withPredictions && this.embeddingCache.has(src)) {
      return this.embeddingCache.get(src);
    }

    const model = await this.ensureReady();
    if (!model) return null;

    try {
      const img = await this.loadImageElement(src);
      const canvas = document.createElement("canvas");
      canvas.width = 224;
      canvas.height = 224;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, 224, 224);

      // Comprueba acceso de píxeles (puede fallar en file:// con imágenes externas)
      ctx.getImageData(0, 0, 1, 1);

      const embFullTensor = model.infer(canvas, true);
      const embFullData = await embFullTensor.data();
      embFullTensor.dispose();
      const embFull = this.normalizeVec(embFullData);

      // Recorte central (68%) para enfocar la hoja/vaina/lesión sin tanto fondo
      const centerCanvas = document.createElement("canvas");
      centerCanvas.width = 224;
      centerCanvas.height = 224;
      const cctx = centerCanvas.getContext("2d", { willReadFrequently: true });
      const sw = Math.round(img.naturalWidth * 0.68) || 152;
      const sh = Math.round(img.naturalHeight * 0.68) || 152;
      const sx = Math.round(((img.naturalWidth || 224) - sw) / 2);
      const sy = Math.round(((img.naturalHeight || 224) - sh) / 2);
      cctx.drawImage(img, sx, sy, sw, sh, 0, 0, 224, 224);

      const embCenterTensor = model.infer(centerCanvas, true);
      const embCenterData = await embCenterTensor.data();
      embCenterTensor.dispose();
      const embCenter = this.normalizeVec(embCenterData);

      let predictions = null;
      let semantic = null;
      if (withPredictions) {
        predictions = await model.classify(canvas, 5);
        semantic = this.evaluateSemanticPredictions(predictions);
      }

      const result = { embFull, embCenter, predictions, semantic };
      if (!withPredictions) {
        this.embeddingCache.set(src, result);
      }
      return result;
    } catch (err) {
      return null;
    }
  },

  compareEmbeddings(dataA, dataB) {
    if (!dataA || !dataB) return null;
    const ff = this.cosineSimilarity(dataA.embFull, dataB.embFull);
    const cc = this.cosineSimilarity(dataA.embCenter, dataB.embCenter);
    const fc = this.cosineSimilarity(dataA.embFull, dataB.embCenter);
    const cf = this.cosineSimilarity(dataA.embCenter, dataB.embFull);
    return Math.max(ff, cc, (fc + cf) * 0.5);
  }
};

window.VisionAI = VisionAI;
