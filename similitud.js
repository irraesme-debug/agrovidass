/**
 * AgroVida - Comparador visual de imágenes (análisis botánico + estructural sin IA externa)
 * Extrae características de color, distribución espacial, manchas/lesiones sobre tejido verde,
 * silueta foliar (máscara vegetal) y textura para comparar fotos de hojas y cultivos.
 *
 * Funciona con píxeles RGBA, por eso se puede ejecutar tanto en el navegador como en Node.js.
 */
(function (root) {
  const SIZE = 96; // Las fotos se reducen a 96x96 para compararlas por zonas y estructura

  function rgbToHsv(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    const d = max - min;
    let h = 0;
    if (d !== 0) {
      if (max === r) h = ((g - b) / d) % 6;
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
      if (h < 0) h += 360;
    }
    return [h, max === 0 ? 0 : d / max, max];
  }

  // Clasifica cada píxel en una categoría botánica real:
  // 0: verde sano (clorofila)
  // 1: clorosis / amarilleo foliar
  // 2: necrosis foliar marrón / ocre / roya
  // 3: oscuro / negro (esclerocios, carbón, necrosis severa, sombra)
  // 4: moho / blanco / grisáceo (oídium, mildiu, galerías)
  // 5: no vegetal (piel, ropa, cielo, pared, suelo neutro, objetos artificiales)
  function clasificar(r, g, b, h, s, v) {
    if (v < 0.16) return 3;
    if (s < 0.13) return v > 0.58 ? 4 : 3;

    // Piel humana clara/media (evita confundir manos o rostros con manchas foliares)
    const isSkin = (r > 125 && r > g && g > b && h >= 8 && h <= 38 && s >= 0.18 && s <= 0.62 && v >= 0.56);
    if (isSkin) return 5;

    // Tejido vegetal verde foliar (clorofila activa: exceso de verde ExG > 3)
    if (h >= 62 && h <= 175 && (2 * g - r - b) > 3) return 0;

    // Clorosis foliar (amarillamiento de hoja)
    if (h >= 36 && h < 62 && (2 * g - r - b) > 0 && s >= 0.16) return 1;

    // Necrosis foliar marrón / anaranjado oxidado (manchas, tizón, roya, tejido seco)
    if (h >= 8 && h < 62 && s >= 0.24 && v < 0.66) return 2;

    // Azul/cian/magenta/morado artificial (ropa, tela, pantalla, marcadores)
    return 5;
  }

  function extractFeatures(rgba, w, h) {
    const HB = 18, SB = 3, VB = 3;
    const hist = new Float32Array(HB * SB * VB);
    const clases = new Float32Array(6);
    const centerClases = new Float32Array(6);
    const grid = new Float32Array(4 * 4 * 3);
    const gridCount = new Float32Array(16);
    const greenGrid = new Float32Array(8 * 8);
    const greenGridCount = new Float32Array(64);
    const lumGrid = new Float32Array(8 * 8);
    const lumGridCount = new Float32Array(64);
    const gray = new Float32Array(w * h);
    const pixelClass = new Uint8Array(w * h);

    let n = 0;
    let centerN = 0;
    let vegPixels = 0;
    let centerVegPixels = 0;

    const cx0 = Math.floor(w * 0.2), cx1 = Math.ceil(w * 0.8);
    const cy0 = Math.floor(h * 0.2), cy1 = Math.ceil(h * 0.8);

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = y * w + x;
        const i = idx * 4;
        const r = rgba[i], g = rgba[i + 1], b = rgba[i + 2];
        const [hh, ss, vv] = rgbToHsv(r, g, b);

        const hb = Math.min(HB - 1, Math.floor(hh / (360 / HB)));
        const sb = Math.min(SB - 1, Math.floor(ss * SB));
        const vb = Math.min(VB - 1, Math.floor(vv * VB));
        hist[(hb * SB + sb) * VB + vb] += 1;

        const cls = clasificar(r, g, b, hh, ss, vv);
        pixelClass[idx] = cls;
        clases[cls] += 1;

        const inCenter = (x >= cx0 && x < cx1 && y >= cy0 && y < cy1);
        if (inCenter) {
          centerClases[cls] += 1;
          centerN++;
        }

        const isVerde = (hh >= 62 && hh <= 172 && ss >= 0.14 && vv >= 0.15 && (2 * g - r - b) > 2);
        const isClorosis = (hh >= 38 && hh < 62 && ss >= 0.18 && vv >= 0.22 && (2 * g - r - b) > 5);
        if (isVerde || isClorosis) {
          vegPixels++;
          if (inCenter) centerVegPixels++;
        }

        const gx = Math.min(3, Math.floor((x / w) * 4));
        const gy = Math.min(3, Math.floor((y / h) * 4));
        const gi = gy * 4 + gx;
        grid[gi * 3] += r;
        grid[gi * 3 + 1] += g;
        grid[gi * 3 + 2] += b;
        gridCount[gi] += 1;

        const sx = Math.min(7, Math.floor((x / w) * 8));
        const sy = Math.min(7, Math.floor((y / h) * 8));
        const si = sy * 8 + sx;
        const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        gray[idx] = lum * 255;
        lumGrid[si] += lum;
        lumGridCount[si] += 1;
        greenGrid[si] += (cls === 0 || cls === 1) ? 1 : 0;
        greenGridCount[si] += 1;

        n++;
      }
    }

    for (let k = 0; k < hist.length; k++) hist[k] /= (n || 1);
    for (let k = 0; k < clases.length; k++) {
      clases[k] /= (n || 1);
      centerClases[k] /= (centerN || 1);
    }
    for (let gi = 0; gi < 16; gi++) {
      for (let c = 0; c < 3; c++) grid[gi * 3 + c] /= (gridCount[gi] * 255 || 1);
    }
    for (let si = 0; si < 64; si++) {
      lumGrid[si] /= (lumGridCount[si] || 1);
      greenGrid[si] /= (greenGridCount[si] || 1);
    }

    // dHash horizontal de luminancia (64 valores de gradiente estructural invariante al brillo)
    const structHash = new Array(56);
    let shIdx = 0;
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 7; x++) {
        structHash[shIdx++] = lumGrid[y * 8 + x] > lumGrid[y * 8 + x + 1] ? 1 : 0;
      }
    }

    // Análisis de manchas/lesiones sobre tejido verde (vecindad entre tejido sano y lesión)
    // Distingue puntos blancos/moho sobre hoja (oídium/cenicilla) o manchas marrones sobre hoja (tizón/antracnosis)
    // de fondos blancos/marrones externos a la planta.
    let sumGrad = 0, strong = 0, cnt = 0;
    let whiteOnGreen = 0, brownOnGreen = 0, darkOnGreen = 0, yellowOnGreen = 0;
    let greenNeighbors = 0;

    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const idx = y * w + x;
        const gx = gray[idx + 1] - gray[idx - 1];
        const gy = gray[idx + w] - gray[idx - w];
        const mag = Math.sqrt(gx * gx + gy * gy) / 255;
        sumGrad += mag;
        if (mag > 0.16) strong++;
        cnt++;

        const c = pixelClass[idx];
        const nearGreen = (
          pixelClass[idx - 1] === 0 || pixelClass[idx + 1] === 0 ||
          pixelClass[idx - w] === 0 || pixelClass[idx + w] === 0 ||
          (y > 2 && x > 2 && y < h - 3 && x < w - 3 && (
            pixelClass[idx - 3] === 0 || pixelClass[idx + 3] === 0 ||
            pixelClass[idx - 3 * w] === 0 || pixelClass[idx + 3 * w] === 0
          ))
        );

        if (c === 0) {
          greenNeighbors++;
        } else if (nearGreen) {
          if (c === 4) whiteOnGreen++;
          else if (c === 2) brownOnGreen++;
          else if (c === 3) darkOnGreen++;
          else if (c === 1) yellowOnGreen++;
        }
      }
    }

    const lesionNorm = Math.max(1, greenNeighbors + whiteOnGreen + brownOnGreen + darkOnGreen + yellowOnGreen);
    const textura = [
      Math.min(1, (sumGrad / (cnt || 1)) * 4),
      strong / (cnt || 1)
    ];

    const lesiones = {
      whiteOnGreen: whiteOnGreen / lesionNorm,
      brownOnGreen: brownOnGreen / lesionNorm,
      darkOnGreen: darkOnGreen / lesionNorm,
      yellowOnGreen: yellowOnGreen / lesionNorm
    };

    return {
      hist: Array.from(hist),
      clases: Array.from(clases),
      centerClases: Array.from(centerClases),
      grid: Array.from(grid),
      greenGrid: Array.from(greenGrid),
      structHash,
      textura,
      lesiones,
      vegRatio: n ? (vegPixels / n) : 0,
      centerVegRatio: centerN ? (centerVegPixels / centerN) : 0
    };
  }

  function histIntersection(a, b) {
    let s = 0;
    for (let i = 0; i < a.length; i++) s += Math.min(a[i], b[i]);
    return s;
  }

  function clasesSim(a, b) {
    let d = 0;
    for (let i = 0; i < a.length; i++) d += Math.abs(a[i] - b[i]);
    return 1 - d / 2;
  }

  function gridSim(a, b) {
    let d = 0;
    for (let i = 0; i < a.length; i++) d += Math.abs(a[i] - b[i]);
    return 1 - d / (a.length || 1);
  }

  function mirrorGrid(g) {
    const out = new Array(g.length);
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        for (let c = 0; c < 3; c++) out[(y * 4 + x) * 3 + c] = g[(y * 4 + (3 - x)) * 3 + c];
      }
    }
    return out;
  }

  function mirrorGreenGrid(g) {
    const out = new Array(g.length);
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) out[y * 8 + x] = g[y * 8 + (7 - x)];
    }
    return out;
  }

  function hashSim(ha, hb) {
    if (!ha || !hb || ha.length !== hb.length) return 0.5;
    let same = 0;
    for (let i = 0; i < ha.length; i++) {
      if (ha[i] === hb[i]) same++;
    }
    return same / ha.length;
  }

  function lesionSim(la, lb) {
    if (!la || !lb) return 0.5;
    const keys = ["whiteOnGreen", "brownOnGreen", "darkOnGreen", "yellowOnGreen"];
    let diff = 0;
    for (const k of keys) {
      diff += Math.abs((la[k] || 0) - (lb[k] || 0));
    }
    return Math.max(0, 1 - Math.min(1, diff * 1.4));
  }

  function texturaSim(a, b) {
    return 1 - (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1])) / 2;
  }

  // Comparación detallada: separa parecido de color/síntomas vs estructura/silueta de hoja
  function compareDetailed(fa, fb) {
    const colorSim = histIntersection(fa.hist, fb.hist);
    const botSim = clasesSim(fa.clases, fb.clases);
    const centerBotSim = (fa.centerClases && fb.centerClases)
      ? clasesSim(fa.centerClases, fb.centerClases)
      : botSim;
    const clasesTotal = 0.6 * botSim + 0.4 * centerBotSim;

    const spatialColor = Math.max(gridSim(fa.grid, fb.grid), gridSim(fa.grid, mirrorGrid(fb.grid)));
    const leafMaskSim = (fa.greenGrid && fb.greenGrid)
      ? Math.max(gridSim(fa.greenGrid, fb.greenGrid), gridSim(fa.greenGrid, mirrorGreenGrid(fb.greenGrid)))
      : spatialColor;
    const dhashSim = hashSim(fa.structHash, fb.structHash);
    const structureSim = 0.45 * spatialColor + 0.35 * leafMaskSim + 0.20 * dhashSim;

    const texSim = texturaSim(fa.textura, fb.textura);
    const lesSim = lesionSim(fa.lesiones, fb.lesiones);

    const total = (0.30 * colorSim) + (0.24 * clasesTotal) + (0.22 * structureSim) + (0.12 * texSim) + (0.12 * lesSim);
    return {
      total: Math.max(0, Math.min(1, total)),
      colorSim,
      clasesSim: clasesTotal,
      structureSim,
      texturaSim: texSim,
      lesionSim: lesSim
    };
  }

  function compare(fa, fb) {
    return compareDetailed(fa, fb).total;
  }

  function recortar(rgba, w, h, x0, y0, cw, ch) {
    const out = new Uint8Array(cw * ch * 4);
    for (let y = 0; y < ch; y++) {
      for (let x = 0; x < cw; x++) {
        const si = ((y0 + y) * w + (x0 + x)) * 4;
        const di = (y * cw + x) * 4;
        out[di] = rgba[si]; out[di + 1] = rgba[si + 1]; out[di + 2] = rgba[si + 2]; out[di + 3] = rgba[si + 3];
      }
    }
    return out;
  }

  function normalizarExposicion(rgba) {
    let suma = 0, n = 0;
    for (let i = 0; i < rgba.length; i += 4) {
      suma += 0.299 * rgba[i] + 0.587 * rgba[i + 1] + 0.114 * rgba[i + 2];
      n++;
    }
    const media = n ? suma / n : 120;
    const gain = Math.max(0.72, Math.min(1.55, 120 / Math.max(media, 1)));
    if (Math.abs(gain - 1) < 0.04) return rgba;
    const out = new Uint8Array(rgba.length);
    for (let i = 0; i < rgba.length; i += 4) {
      out[i] = Math.min(255, rgba[i] * gain);
      out[i + 1] = Math.min(255, rgba[i + 1] * gain);
      out[i + 2] = Math.min(255, rgba[i + 2] * gain);
      out[i + 3] = rgba[i + 3];
    }
    return out;
  }

  // Características de la foto completa, recorte central (65%) y 4 cuadrantes
  function extractMulti(rgbaOriginal, w, h) {
    const rgba = normalizarExposicion(rgbaOriginal);
    const zw = Math.round(w * 0.64), zh = Math.round(h * 0.64);
    const ox = w - zw, oy = h - zh, cx = Math.round(ox / 2), cy = Math.round(oy / 2);
    const zonas = [[0, 0, w, h], [cx, cy, zw, zh], [0, 0, zw, zh], [ox, 0, zw, zh], [0, oy, zw, zh], [ox, oy, zw, zh]];
    return zonas.map(([x, y, cw, ch], i) => {
      const f = (i === 0) ? extractFeatures(rgba, w, h) : extractFeatures(recortar(rgba, w, h, x, y, cw, ch), cw, ch);
      f.zona = i;
      return f;
    });
  }

  function compareMultiDetailed(ma, mb) {
    let best = { total: 0, colorSim: 0, clasesSim: 0, structureSim: 0, texturaSim: 0, lesionSim: 0 };
    for (let i = 0; i < ma.length; i++) {
      for (let j = 0; j < mb.length; j++) {
        const peso = (i === 0 && j === 0) ? 1 : (i === 1 && j === 1 ? 0.99 : (i <= 1 || j <= 1 ? 0.96 : 0.92));
        const d = compareDetailed(ma[i], mb[j]);
        const weightedTotal = d.total * peso;
        if (weightedTotal > best.total) {
          best = {
            total: weightedTotal,
            colorSim: d.colorSim,
            clasesSim: d.clasesSim,
            structureSim: d.structureSim,
            texturaSim: d.texturaSim,
            lesionSim: d.lesionSim
          };
        }
      }
    }
    return best;
  }

  function compareMulti(ma, mb) {
    return compareMultiDetailed(ma, mb).total;
  }

  const api = {
    SIZE,
    extractFeatures,
    extractMulti,
    compare,
    compareDetailed,
    compareMulti,
    compareMultiDetailed
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Similitud = api;
})(typeof window !== "undefined" ? window : globalThis);
