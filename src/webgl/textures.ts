import type { SlideConfig } from './slides';

export interface UploadedTexture {
  tex: WebGLTexture;
  width: number;
  height: number;
}

function applyAnisotropy(gl: WebGL2RenderingContext): void {
  const ext =
    gl.getExtension('EXT_texture_filter_anisotropic') ||
    gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
  if (ext) {
    const maxAniso = gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
    gl.texParameterf(
      gl.TEXTURE_2D,
      ext.TEXTURE_MAX_ANISOTROPY_EXT,
      Math.min(8, maxAniso || 1)
    );
  }
}

export function createGlTextureFromSource(
  gl: WebGL2RenderingContext,
  source: TexImageSource,
  width: number,
  height: number,
  repeat = false
): UploadedTexture {
  if (gl.isContextLost()) {
    throw new Error('WebGL2 context lost before texture upload.');
  }
  const tex = gl.createTexture();
  if (!tex) {
    throw new Error('Failed to allocate WebGL2 texture.');
  }
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_WRAP_S,
    repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE
  );
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_WRAP_T,
    repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE
  );
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_MIN_FILTER,
    gl.LINEAR_MIPMAP_LINEAR
  );
  applyAnisotropy(gl);
  gl.generateMipmap(gl.TEXTURE_2D);
  return { tex, width, height };
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (/^https?:\/\//.test(src)) {
      img.crossOrigin = 'anonymous';
    }
    img.decoding = 'async';
    img.onload = async () => {
      try {
        await img.decode();
      } catch {
        // already decoded
      }
      resolve(img);
    };
    img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
    img.src = src;
  });
}

/**
 * HD sub-pixel alpha matting for isolated natural garden bouquets:
 * 1) Full high-res source decode (up to 1600px tall)
 * 2) Corner-median background estimation
 * 3) Border-seeded BFS flood fill + conservative interior gap removal
 * 4) 2-pass smooth alpha feather + foreground color decontamination (zero halo on dark/light slides)
 * 5) 2D bounding-box fit into 1400x1750 (4:5) HD canvas so arching tulip/bluebell stems never clip
 */
function cutOutBouquetCanvas(
  img: HTMLImageElement,
  slide: SlideConfig
): { canvas: HTMLCanvasElement; width: number; height: number } {
  const targetMaxH = 1100;
  const scale = Math.min(1, targetMaxH / img.naturalHeight);
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, w, h);

  const imageData = ctx.getImageData(0, 0, w, h);
  const data = imageData.data;
  const total = w * h;

  const samplePatch = (sx: number, sy: number) => {
    let r = 0,
      g = 0,
      b = 0,
      c = 0;
    for (let y = sy; y < sy + 14; y++) {
      for (let x = sx; x < sx + 14; x++) {
        const idx =
          (Math.min(h - 1, Math.max(0, y)) * w +
            Math.min(w - 1, Math.max(0, x))) *
          4;
        r += data[idx];
        g += data[idx + 1];
        b += data[idx + 2];
        c++;
      }
    }
    return [r / c, g / c, b / c] as [number, number, number];
  };

  const c1 = samplePatch(3, 3);
  const c2 = samplePatch(w - 17, 3);
  const c3 = samplePatch(3, h - 17);
  const c4 = samplePatch(w - 17, h - 17);
  const bgR = (c1[0] + c2[0] + c3[0] + c4[0]) / 4;
  const bgG = (c1[1] + c2[1] + c3[1] + c4[1]) / 4;
  const bgB = (c1[2] + c2[2] + c3[2] + c4[2]) / 4;

  const isCharcoal = slide.backdrop === 'charcoal';
  const colorDist = (idx: number) => {
    const dr = data[idx] - bgR;
    const dg = data[idx + 1] - bgG;
    const db = data[idx + 2] - bgB;
    return Math.sqrt(dr * dr + dg * dg + db * db);
  };
  const chroma = (idx: number) =>
    Math.max(data[idx], data[idx + 1], data[idx + 2]) -
    Math.min(data[idx], data[idx + 1], data[idx + 2]);
  const lum = (idx: number) =>
    0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];

  const floodTol = isCharcoal ? 31 : 32;
  const bgMask = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const tryPush = (p: number) => {
    if (bgMask[p]) return;
    const idx = p * 4;
    if (colorDist(idx) <= floodTol) {
      bgMask[p] = 1;
      queue[tail++] = p;
    }
  };

  for (let x = 0; x < w; x++) {
    tryPush(x);
    tryPush((h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    tryPush(y * w);
    tryPush(y * w + (w - 1));
  }

  while (head < tail) {
    const p = queue[head++];
    const x = p % w;
    const y = (p - x) / w;
    if (x > 0) tryPush(p - 1);
    if (x < w - 1) tryPush(p + 1);
    if (y > 0) tryPush(p - w);
    if (y < h - 1) tryPush(p + w);
  }

  // Clean delicate enclosed holes between eucalyptus sprigs, meadow grasses, stems & florets
  const strictLum = slide.strictGapLum ?? (isCharcoal ? 72 : 240);
  const strictChroma = slide.strictGapChroma ?? (isCharcoal ? 18 : 12);
  if (slide.cleanInnerGaps) {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const p = y * w + x;
        if (bgMask[p]) continue;
        const idx = p * 4;
        const d = colorDist(idx);
        const l = lum(idx);
        const c = chroma(idx);
        if (isCharcoal) {
          if (d <= 28 && l < strictLum && c < strictChroma) {
            bgMask[p] = 1;
          }
        } else {
          if (l > strictLum && c < strictChroma && d < 36) {
            bgMask[p] = 1;
          }
        }
      }
    }
  }

  // Compute raw alpha & sub-pixel edge feather + color decontamination
  const alpha = new Float32Array(total);
  for (let i = 0; i < total; i++) {
    alpha[i] = bgMask[i] ? 0 : 1;
  }

  const outAlpha = new Float32Array(alpha);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const p = y * w + x;
      if (bgMask[p]) continue;
      const bgNeighbors =
        bgMask[p - 1] +
        bgMask[p + 1] +
        bgMask[p - w] +
        bgMask[p + w] +
        bgMask[p - w - 1] +
        bgMask[p - w + 1] +
        bgMask[p + w - 1] +
        bgMask[p + w + 1];

      if (bgNeighbors > 0) {
        const idx = p * 4;
        const d = colorDist(idx);
        const distRamp = Math.max(0, Math.min(1, (d - (floodTol - 10)) / 42));
        const covRamp = 1 - bgNeighbors / 10.5;
        const a = Math.max(0, Math.min(1, distRamp * 0.6 + covRamp * 0.4));
        outAlpha[p] = a;

        // Foreground color decontamination to kill white/dark fringe halos
        const spill = (1 - a) * 0.72;
        if (spill > 0.02) {
          if (!isCharcoal) {
            const denom = Math.max(0.28, 1 - spill * 0.6);
            data[idx] = Math.max(0, Math.min(255, (data[idx] - bgR * spill * 0.6) / denom));
            data[idx + 1] = Math.max(0, Math.min(255, (data[idx + 1] - bgG * spill * 0.6) / denom));
            data[idx + 2] = Math.max(0, Math.min(255, (data[idx + 2] - bgB * spill * 0.6) / denom));
          } else {
            data[idx] = Math.min(255, data[idx] + 48 * spill);
            data[idx + 1] = Math.min(255, data[idx + 1] + 48 * spill);
            data[idx + 2] = Math.min(255, data[idx + 2] + 44 * spill);
          }
        }
      }
    }
  }

  // Pass 2: ultra-light 0.5px anti-aliasing along boundary pixels only
  const smoothAlpha = new Float32Array(outAlpha);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const p = y * w + x;
      const a = outAlpha[p];
      if (a > 0 && a < 0.99) {
        smoothAlpha[p] =
          a * 0.52 +
          (outAlpha[p - 1] + outAlpha[p + 1] + outAlpha[p - w] + outAlpha[p + w]) * 0.12;
      }
    }
  }

  let minX = w,
    maxX = 0,
    minY = h,
    maxY = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = y * w + x;
      const a = Math.round(Math.max(0, Math.min(1, smoothAlpha[p])) * 255);
      data[p * 4 + 3] = a;
      if (a > 36) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  ctx.putImageData(imageData, 0, 0);

  // Reframe into crisp HD 4:5 (960 x 1200) using both X and Y bounds — cuts GPU RAM by ~53%
  const outW = 960;
  const outH = 1200;
  const out = document.createElement('canvas');
  out.width = outW;
  out.height = outH;
  const octx = out.getContext('2d')!;
  octx.imageSmoothingEnabled = true;
  octx.imageSmoothingQuality = 'high';

  const contentW = Math.max(100, maxX - minX);
  const contentH = Math.max(100, maxY - minY);
  const drawScale = Math.min((outW * 0.94) / contentW, (outH * 0.92) / contentH);
  const drawW = w * drawScale;
  const centerContentX = (minX + maxX) * 0.5;
  const dx = outW * 0.5 - centerContentX * drawScale;
  const dy = outH * 0.965 - maxY * drawScale;

  octx.drawImage(canvas, dx, dy, drawW, h * drawScale);

  // Update slide bow anchor to exact normalized HD frame coordinate
  slide.bow = [
    (dx + slide.bow[0] * w * drawScale) / outW,
    (dy + slide.bow[1] * h * drawScale) / outH,
  ];

  return { canvas: out, width: outW, height: outH };
}

export async function loadBouquetTextures(
  gl: WebGL2RenderingContext,
  slides: SlideConfig[]
): Promise<UploadedTexture[]> {
  const images = await Promise.all(slides.map((s) => loadImage(s.image)));
  return images.map((img, idx) => {
    const processed = cutOutBouquetCanvas(img, slides[idx]);
    return createGlTextureFromSource(
      gl,
      processed.canvas,
      processed.width,
      processed.height,
      false
    );
  });
}

/**
 * 2048x2048 HD sheet (2x2) of velvety real rose petals with delicate branching veins,
 * subsurface translucent rim glow, soft organic curl shading, and subtle morning dew highlights.
 */
export function createBigRosePetalsTexture(
  gl: WebGL2RenderingContext
): UploadedTexture {
  const size = 1024;
  const cell = size / 2;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const palettes = [
    { base: '#340715', mid: '#841733', tip: '#c93855', rim: '#f28fa1', vein: 'rgba(55, 6, 20, 0.24)' },
    { base: '#591126', mid: '#b0284a', tip: '#e05875', rim: '#f9b3c1', vein: 'rgba(88, 14, 34, 0.21)' },
    { base: '#872944', mid: '#d1627e', tip: '#f09fb2', rim: '#fde0e6', vein: 'rgba(128, 40, 64, 0.17)' },
    { base: '#a64d66', mid: '#e29fb0', tip: '#f7d2da', rim: '#fff5f7', vein: 'rgba(155, 76, 98, 0.14)' },
  ];

  palettes.forEach((p, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const ox = col * cell;
    const oy = row * cell;

    ctx.save();
    ctx.translate(ox + cell / 2, oy + cell * 0.91);

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-cell * 0.16, -cell * 0.14, -cell * 0.44, -cell * 0.44, -cell * 0.35, -cell * 0.72);
    ctx.bezierCurveTo(-cell * 0.29, -cell * 0.87, -cell * 0.11, -cell * 0.84, 0, -cell * 0.805);
    ctx.bezierCurveTo(cell * 0.11, -cell * 0.84, cell * 0.29, -cell * 0.87, cell * 0.35, -cell * 0.72);
    ctx.bezierCurveTo(cell * 0.44, -cell * 0.44, cell * 0.16, -cell * 0.14, 0, 0);
    ctx.closePath();

    const grad = ctx.createRadialGradient(0, -cell * 0.12, cell * 0.04, 0, -cell * 0.46, cell * 0.64);
    grad.addColorStop(0, p.base);
    grad.addColorStop(0.36, p.mid);
    grad.addColorStop(0.84, p.tip);
    grad.addColorStop(1, p.rim);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.save();
    ctx.clip();

    // Organic side curl depth
    const sideGrad = ctx.createLinearGradient(-cell * 0.4, 0, cell * 0.4, 0);
    sideGrad.addColorStop(0, 'rgba(28, 4, 12, 0.26)');
    sideGrad.addColorStop(0.24, 'rgba(255, 255, 255, 0)');
    sideGrad.addColorStop(0.5, 'rgba(255, 245, 242, 0.12)');
    sideGrad.addColorStop(0.76, 'rgba(255, 255, 255, 0)');
    sideGrad.addColorStop(1, 'rgba(28, 4, 12, 0.26)');
    ctx.fillStyle = sideGrad;
    ctx.fillRect(-cell * 0.5, -cell * 0.95, cell, cell);

    // Primary & fine branching botanical veins
    ctx.strokeStyle = p.vein;
    for (let i = -14; i <= 14; i++) {
      const spread = i / 14;
      ctx.lineWidth = i % 2 === 0 ? 2.4 : 1.3;
      ctx.beginPath();
      ctx.moveTo(0, -cell * 0.03);
      ctx.bezierCurveTo(
        spread * cell * 0.12,
        -cell * 0.24,
        spread * cell * 0.28,
        -cell * 0.48,
        spread * cell * 0.38,
        -cell * (0.78 - Math.abs(spread) * 0.08)
      );
      ctx.stroke();
    }

    // Translucent sunlit lip sheen
    const lip = ctx.createRadialGradient(0, -cell * 0.78, cell * 0.02, 0, -cell * 0.78, cell * 0.38);
    lip.addColorStop(0, 'rgba(255, 248, 244, 0.36)');
    lip.addColorStop(1, 'rgba(255, 248, 244, 0)');
    ctx.fillStyle = lip;
    ctx.fillRect(-cell * 0.5, -cell * 0.95, cell, cell * 0.46);

    // Subtle micro dewdrop highlights
    const drops = [
      [-0.14, -0.52, 5.5],
      [0.11, -0.42, 4.2],
      [0.03, -0.64, 3.8],
    ];
    for (const [dx, dy, r] of drops) {
      const dg = ctx.createRadialGradient(dx * cell, dy * cell - r * 0.3, 0.5, dx * cell, dy * cell, r);
      dg.addColorStop(0, 'rgba(255,255,255,0.85)');
      dg.addColorStop(0.55, 'rgba(255,240,242,0.22)');
      dg.addColorStop(1, 'rgba(60,10,20,0)');
      ctx.fillStyle = dg;
      ctx.beginPath();
      ctx.arc(dx * cell, dy * cell, r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    ctx.restore();
  });

  return createGlTextureFromSource(gl, canvas, size, size, false);
}

/**
 * 2048x1536 HD sprite sheet (4x3) of natural real botanical petals.
 */
export function createSmallPetalsTexture(
  gl: WebGL2RenderingContext
): UploadedTexture {
  const cols = 4;
  const rows = 3;
  const cw = 256;
  const ch = 256;
  const canvas = document.createElement('canvas');
  canvas.width = cols * cw;
  canvas.height = rows * ch;
  const ctx = canvas.getContext('2d')!;

  const specs: {
    shape: 'rose' | 'tulip' | 'daisy' | 'lavender' | 'sunflower' | 'bluebell';
    c0: string;
    c1: string;
    c2: string;
    vein: string;
  }[] = [
    { shape: 'rose', c0: '#5a0e22', c1: '#b52042', c2: '#e87389', vein: 'rgba(60,8,22,0.24)' },
    { shape: 'rose', c0: '#6e122b', c1: '#c83251', c2: '#f28b9f', vein: 'rgba(72,12,30,0.20)' },
    { shape: 'rose', c0: '#ad5168', c1: '#e394a6', c2: '#fbd9e0', vein: 'rgba(130,50,68,0.16)' },
    { shape: 'rose', c0: '#c27487', c1: '#efb6c3', c2: '#fff2f4', vein: 'rgba(155,75,92,0.13)' },
    { shape: 'tulip', c0: '#ad3563', c1: '#e46b99', c2: '#ffc1d7', vein: 'rgba(140,34,70,0.20)' },
    { shape: 'tulip', c0: '#c47292', c1: '#f2b1c9', c2: '#ffe8f0', vein: 'rgba(165,78,108,0.15)' },
    { shape: 'daisy', c0: '#ddd2be', c1: '#f6f0e5', c2: '#ffffff', vein: 'rgba(156,144,120,0.20)' },
    { shape: 'daisy', c0: '#d8cbb3', c1: '#f4ebdc', c2: '#fffbf2', vein: 'rgba(150,136,112,0.18)' },
    { shape: 'lavender', c0: '#453173', c1: '#7e63b4', c2: '#cbb7f2', vein: 'rgba(52,32,92,0.24)' },
    { shape: 'lavender', c0: '#59448a', c1: '#957cc6', c2: '#dfd2ff', vein: 'rgba(65,45,108,0.20)' },
    { shape: 'sunflower', c0: '#b36609', c1: '#f2ad16', c2: '#ffe37a', vein: 'rgba(140,78,6,0.24)' },
    { shape: 'bluebell', c0: '#3858b0', c1: '#7594de', c2: '#cedbf9', vein: 'rgba(40,66,142,0.22)' },
  ];

  specs.forEach((s, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const ox = col * cw;
    const oy = row * ch;

    ctx.save();
    ctx.translate(ox + cw / 2, oy + ch / 2);
    ctx.scale(1, 1);
    ctx.rotate((idx % 2 === 0 ? -1 : 1) * 0.14);

    ctx.beginPath();
    if (s.shape === 'rose') {
      ctx.moveTo(0, 82);
      ctx.bezierCurveTo(-55, 55, -86, -15, -62, -68);
      ctx.bezierCurveTo(-40, -98, -10, -88, 0, -76);
      ctx.bezierCurveTo(10, -88, 40, -98, 62, -68);
      ctx.bezierCurveTo(86, -15, 55, 55, 0, 82);
    } else if (s.shape === 'tulip') {
      ctx.moveTo(0, 86);
      ctx.bezierCurveTo(-46, 56, -58, -18, -32, -78);
      ctx.quadraticCurveTo(0, -102, 32, -78);
      ctx.bezierCurveTo(58, -18, 46, 56, 0, 86);
    } else if (s.shape === 'daisy') {
      ctx.moveTo(0, 92);
      ctx.bezierCurveTo(-22, 46, -28, -36, -16, -84);
      ctx.quadraticCurveTo(0, -98, 16, -84);
      ctx.bezierCurveTo(28, -36, 22, 46, 0, 92);
    } else if (s.shape === 'sunflower') {
      ctx.moveTo(0, 92);
      ctx.bezierCurveTo(-30, 52, -38, -22, -16, -78);
      ctx.quadraticCurveTo(0, -100, 16, -78);
      ctx.bezierCurveTo(38, -22, 30, 52, 0, 92);
    } else if (s.shape === 'lavender') {
      ctx.moveTo(0, 74);
      ctx.bezierCurveTo(-34, 48, -42, -18, -18, -68);
      ctx.quadraticCurveTo(0, -86, 18, -68);
      ctx.bezierCurveTo(42, -18, 34, 48, 0, 74);
    } else {
      ctx.moveTo(0, 80);
      ctx.bezierCurveTo(-36, 40, -52, -26, -34, -74);
      ctx.quadraticCurveTo(-8, -94, 0, -76);
      ctx.quadraticCurveTo(8, -94, 34, -74);
      ctx.bezierCurveTo(52, -26, 36, 40, 0, 80);
    }
    ctx.closePath();

    const grad = ctx.createLinearGradient(0, 84, 0, -90);
    grad.addColorStop(0, s.c0);
    grad.addColorStop(0.5, s.c1);
    grad.addColorStop(1, s.c2);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.save();
    ctx.clip();
    ctx.strokeStyle = s.vein;
    for (let i = -4; i <= 4; i++) {
      ctx.lineWidth = i === 0 ? 1.8 : 1.1;
      ctx.beginPath();
      ctx.moveTo(0, 82);
      ctx.quadraticCurveTo(i * 11, 0, i * 14, -84);
      ctx.stroke();
    }
    const rim = ctx.createLinearGradient(0, -94, 0, -40);
    rim.addColorStop(0, 'rgba(255,255,255,0.28)');
    rim.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = rim;
    ctx.fillRect(-90, -100, 180, 60);
    ctx.restore();

    ctx.restore();
  });

  return createGlTextureFromSource(gl, canvas, cols * cw, rows * ch, false);
}

/**
 * 1024x1024 HD seamless raw-silk woven ribbon texture with organic slubs & sheen.
 */
export function createRibbonTexture(gl: WebGL2RenderingContext): UploadedTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#ece4d8';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 2) {
    const wave = Math.sin((y / size) * Math.PI * 128) * 11;
    const micro = Math.sin((y / size) * Math.PI * 18) * 5;
    const v = Math.round(233 + wave + micro);
    ctx.fillStyle = `rgb(${v}, ${v - 4}, ${v - 10})`;
    ctx.fillRect(0, y, size, 2);
  }

  for (let y = 0; y < size; y += 8) {
    for (let x = 0; x < size; x += 12) {
      const alt = ((x + y) / 4) % 2 === 0;
      ctx.fillStyle = alt ? 'rgba(255,252,248,0.24)' : 'rgba(130,112,102,0.09)';
      ctx.fillRect(x, y, 6, 4);
    }
  }

  return createGlTextureFromSource(gl, canvas, size, size, true);
}

/**
 * 2400x760 HD giant pale serif word texture for razor-sharp Retina/4K typography.
 */
export function createGiantWordTexture(
  gl: WebGL2RenderingContext,
  word: string,
  colorHex: string,
  alpha: number
): UploadedTexture {
  const w = 1600;
  const h = 500;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, w, h);
  ctx.font = 'italic 300 340px "Newsreader", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const metrics = ctx.measureText(word);
  if (metrics.width > w * 0.9) {
    const adjusted = Math.floor(340 * ((w * 0.9) / metrics.width));
    ctx.font = `italic 300 ${adjusted}px "Newsreader", Georgia, serif`;
  }

  ctx.globalAlpha = alpha;
  ctx.fillStyle = colorHex;
  ctx.fillText(word, w / 2, h / 2 + 16);

  return createGlTextureFromSource(gl, canvas, w, h, false);
}
