import { useEffect, useRef, useState } from 'react';

interface HeroPortraitRevealProps {
  baseSrc: string;
  revealSrc: string;
  onError: () => void;
}

const MASK_W = 448;
const MASK_H = 252;
const REVEAL_START_X_RATIO = 0.49; // Character strictly lives in right half (~52%..100%)
const TORSO_FILL_Y_RATIO = 0.60; // Fill bright interior hoodie / collar highlights cleanly

// Calmer, cleaner liquid ripple constants so the helmet reveals sharply without heavy warping
const LIFE = 1.5;
const FADE = 0.42;
const GROW = 0.45;
const D0 = 120;
const D1 = 240;
const MAX_RIPPLES = 36;
const AMOUNT = 16;

const VS_RIPPLE = `#version 300 es
in vec2 q;
in vec4 a;
in float s;
uniform vec2 size;
out vec2 p;
out float k;
void main() {
  p = q;
  k = s;
  float c = cos(a.w), n = sin(a.w);
  vec2 r = mat2(c, n, -n, c) * q * a.z + a.xy;
  gl_Position = vec4(r.x / size.x * 2.0 - 1.0, 1.0 - r.y / size.y * 2.0, 0.0, 1.0);
}`;

const FS_RIPPLE = `#version 300 es
precision highp float;
in vec2 p;
in float k;
out vec4 o;
void main() {
  float r = length(p);
  float a = atan(p.y, p.x);
  r *= 1.0 + 0.07 * sin(a * 3.0) + 0.05 * sin(a * 5.0 + 1.7);
  float ring = smoothstep(1.0, 0.5, r) * mix(0.84, 1.0, smoothstep(0.0, 0.45, r));
  o = vec4(ring * k, 0.0, 0.0, 1.0);
}`;

const VS_SCENE = `#version 300 es
in vec2 q;
out vec2 uv;
void main() {
  uv = vec2(q.x * 0.5 + 0.5, 0.5 - q.y * 0.5);
  gl_Position = vec4(q, 0.0, 1.0);
}`;

const FS_SCENE = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 o;
uniform sampler2D field;
uniform sampler2D tBase;
uniform sampler2D tHelmet;
uniform vec2 size;
uniform float amount;

void main() {
  float v = texture(field, vec2(uv.x, 1.0 - uv.y)).r;
  float vc = clamp(v, 0.0, 1.0);

  // Solid, organic reveal window so the helmet reads crisply inside each calm wave
  float reveal = smoothstep(0.10, 0.32, v);
  // Focus liquid distortion on the wavy transition rim instead of scrambling the helmet center
  float rim = reveal * (1.0 - reveal) * 4.0;
  float a = vc * 6.2831853;
  float dispWeight = rim * 0.88 + vc * 0.06;
  vec2 rawUv = uv + vec2(sin(a), cos(a)) * dispWeight * amount / size;
  vec2 dx = dFdx(rawUv);
  vec2 dy = dFdy(rawUv);

  // Guard top/left/right edges cleanly; clamp bottom so the torso stays flush to the Hero edge
  float inBounds = step(0.0, rawUv.x) * step(rawUv.x, 1.0) * step(0.0, rawUv.y);
  vec2 sampleUv = vec2(clamp(rawUv.x, 0.0, 1.0), clamp(rawUv.y, 0.0, 1.0));

  vec4 b = textureGrad(tBase, sampleUv, dx, dy);
  vec4 h = textureGrad(tHelmet, sampleUv, dx, dy);

  float bLum = dot(b.rgb, vec3(0.2126, 0.7152, 0.0722));
  float hLum = dot(h.rgb, vec3(0.2126, 0.7152, 0.0722));

  vec4 bOut = vec4(vec3(bLum), b.a);
  vec4 hOut = vec4(vec3(hLum), h.a);
  o = mix(bOut, hOut, reveal) * inBounds;
}`;

interface Ripple {
  x: number;
  y: number;
  t: number;
  a: number;
  s: number;
}

const smooth = (a: number, b: number, x: number): number => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/**
 * Computes a clean alpha silhouette canvas for a high-key studio portrait
 * so both base and helmet portraits share crisp transparent backgrounds and
 * the liquid ripple ONLY operates on the character silhouette.
 */
function buildCharacterMaskCanvas(img: HTMLImageElement): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = MASK_W;
  c.height = MASK_H;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  if (!ctx) return c;

  ctx.drawImage(img, 0, 0, MASK_W, MASK_H);
  const imageData = ctx.getImageData(0, 0, MASK_W, MASK_H);
  const data = imageData.data;

  const minScanX = Math.floor(MASK_W * REVEAL_START_X_RATIO);
  const torsoStartY = Math.floor(MASK_H * TORSO_FILL_Y_RATIO);
  const alphaOut = new Uint8ClampedArray(MASK_W * MASK_H);

  for (let y = 0; y < MASK_H; y++) {
    let rowMinX = MASK_W;
    let rowMaxX = -1;

    for (let x = minScanX; x < MASK_W; x++) {
      const idx = (y * MASK_W + x) * 4;
      const lum = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];

      if (lum < 241) {
        const a = Math.max(0, Math.min(255, Math.round(((241 - lum) / 15) * 255)));
        alphaOut[y * MASK_W + x] = a;
        if (lum < 234) {
          if (x < rowMinX) rowMinX = x;
          if (x > rowMaxX) rowMaxX = x;
        }
      }
    }

    // Keep enclosed bright highlights (visor reflections, white hoodie, collar device) solid
    if (rowMaxX > rowMinX) {
      if (y >= torsoStartY) {
        for (let x = rowMinX; x <= rowMaxX; x++) {
          alphaOut[y * MASK_W + x] = 255;
        }
      } else {
        for (let x = rowMinX + 1; x < rowMaxX; x++) {
          alphaOut[y * MASK_W + x] = 255;
        }
      }
    }
  }

  for (let i = 0; i < MASK_W * MASK_H; i++) {
    const p = i * 4;
    data[p] = 255;
    data[p + 1] = 255;
    data[p + 2] = 255;
    data[p + 3] = alphaOut[i];
  }
  ctx.putImageData(imageData, 0, 0);

  const soft = document.createElement('canvas');
  soft.width = MASK_W;
  soft.height = MASK_H;
  const sCtx = soft.getContext('2d');
  if (sCtx) {
    sCtx.filter = 'blur(1.1px)';
    sCtx.drawImage(c, 0, 0);
    sCtx.filter = 'none';
  }
  return soft;
}

function createPreMaskedCanvas(
  img: HTMLImageElement,
  mask: HTMLCanvasElement,
  cw: number,
  ch: number,
): HTMLCanvasElement {
  const out = document.createElement('canvas');
  out.width = cw;
  out.height = ch;
  const ctx = out.getContext('2d');
  if (ctx) {
    ctx.drawImage(img, 0, 0, cw, ch);
    ctx.globalCompositeOperation = 'destination-in';
    ctx.drawImage(mask, 0, 0, cw, ch);
    ctx.globalCompositeOperation = 'source-over';
  }
  return out;
}

/**
 * Unified right-anchored framing keeps head/helmet headroom generous and the
 * right shoulder flush to the viewport edge across mobile, tablet, and desktop.
 */
const PORTRAIT_FRAME_CLASS =
  'absolute bottom-[5lvh] sm:-bottom-[6svh] lg:-bottom-[13svh] left-1/2 sm:left-[58%] lg:left-[60%] -translate-x-[72%] h-[72lvh] sm:h-[94svh] lg:h-[118svh] w-auto max-w-none select-none pointer-events-none';

export function HeroPortraitReveal({
  baseSrc,
  revealSrc,
  onError,
}: HeroPortraitRevealProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let disposed = false;
    let isReady = false;
    let rafId = 0;

    let gl: WebGL2RenderingContext | null = null;
    let ripProg: WebGLProgram | null = null;
    let scnProg: WebGLProgram | null = null;
    let uRipSize: WebGLUniformLocation | null = null;
    let uScnSize: WebGLUniformLocation | null = null;
    let uScnAmount: WebGLUniformLocation | null = null;
    let quadBuf: WebGLBuffer | null = null;
    let instBuf: WebGLBuffer | null = null;
    let vaoR: WebGLVertexArrayObject | null = null;
    let vaoS: WebGLVertexArrayObject | null = null;
    let fieldTex: WebGLTexture | null = null;
    let baseTex: WebGLTexture | null = null;
    let helmetTex: WebGLTexture | null = null;
    let fbo: WebGLFramebuffer | null = null;
    let fieldType: 'half' | 'byte' = 'byte';
    let fboW = 1;
    let fboH = 1;

    let viewW = 1;
    let viewH = 1;
    let scale = 1;
    let aspectRatio = 1344 / 756;

    const instData = new Float32Array(MAX_RIPPLES * 5);
    let ripples: Ripple[] = [];
    let spin = 0;
    let lastX = -99;
    let lastY = -99;
    let lastTime = -99;

    let resizeObserver: ResizeObserver | null = null;

    const compileProgram = (
      ctx: WebGL2RenderingContext,
      vsSrc: string,
      fsSrc: string,
    ): WebGLProgram => {
      const p = ctx.createProgram();
      if (!p) throw new Error('WebGL program allocation failed');
      const shaders: WebGLShader[] = [];
      for (const [type, src] of [
        [ctx.VERTEX_SHADER, vsSrc],
        [ctx.FRAGMENT_SHADER, fsSrc],
      ] as const) {
        const sh = ctx.createShader(type);
        if (!sh) throw new Error('WebGL shader allocation failed');
        ctx.shaderSource(sh, src);
        ctx.compileShader(sh);
        if (!ctx.getShaderParameter(sh, ctx.COMPILE_STATUS)) {
          const log = ctx.getShaderInfoLog(sh) || 'Shader compile error';
          ctx.deleteShader(sh);
          ctx.deleteProgram(p);
          throw new Error(log);
        }
        ctx.attachShader(p, sh);
        shaders.push(sh);
      }
      ctx.bindAttribLocation(p, 0, 'q');
      ctx.linkProgram(p);
      for (const sh of shaders) {
        ctx.detachShader(p, sh);
        ctx.deleteShader(sh);
      }
      if (!ctx.getProgramParameter(p, ctx.LINK_STATUS)) {
        const log = ctx.getProgramInfoLog(p) || 'Program link error';
        ctx.deleteProgram(p);
        throw new Error(log);
      }
      return p;
    };

    const uploadPortraitTexture = (
      ctx: WebGL2RenderingContext,
      unit: number,
      sourceCanvas: HTMLCanvasElement,
    ): WebGLTexture => {
      const tex = ctx.createTexture();
      if (!tex) throw new Error('Texture allocation failed');
      ctx.activeTexture(ctx.TEXTURE0 + unit);
      ctx.bindTexture(ctx.TEXTURE_2D, tex);
      ctx.pixelStorei(ctx.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      ctx.texImage2D(ctx.TEXTURE_2D, 0, ctx.RGBA8, ctx.RGBA, ctx.UNSIGNED_BYTE, sourceCanvas);
      ctx.pixelStorei(ctx.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      ctx.generateMipmap(ctx.TEXTURE_2D);
      ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_MIN_FILTER, ctx.LINEAR_MIPMAP_LINEAR);
      ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_MAG_FILTER, ctx.LINEAR);
      ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_WRAP_S, ctx.CLAMP_TO_EDGE);
      ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_WRAP_T, ctx.CLAMP_TO_EDGE);
      return tex;
    };

    const draw = (now: number): number => {
      if (!gl || !ripProg || !scnProg || !fbo || !vaoR || !vaoS || !instBuf) return 0;

      let n = 0;
      const maxAgeMs = LIFE * 1000;
      ripples = ripples.filter((r) => now - r.t < maxAgeMs);

      for (const r of ripples) {
        const t = Math.max(0, now - r.t) / 1000;
        const radius = ((D1 - (D1 - D0) * Math.exp(-t / GROW)) / 2) * scale;
        const angle = r.a + t * 0.5;
        const strength = Math.exp(-t / FADE) * (1 - smooth(LIFE - 0.6, LIFE, t)) * r.s;
        instData.set([r.x, r.y, radius, angle, strength], n * 5);
        n++;
      }

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.viewport(0, 0, fboW, fboH);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);

      if (n > 0) {
        gl.useProgram(ripProg);
        gl.bindVertexArray(vaoR);
        gl.bindBuffer(gl.ARRAY_BUFFER, instBuf);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, instData.subarray(0, n * 5));
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
        gl.disable(gl.BLEND);
      }

      const canvas = canvasRef.current;
      if (!canvas) return n;

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, fieldTex);
      gl.useProgram(scnProg);
      gl.bindVertexArray(vaoS);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      return n;
    };

    const tick = (now: number) => {
      rafId = 0;
      if (!isReady || disposed) return;
      const activeCount = draw(now);
      if (activeCount > 0 && !rafId) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const resize = () => {
      const canvas = canvasRef.current;
      if (!canvas || !gl || !fieldTex || !fbo || !scnProg || !ripProg) return;

      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      viewW = rect.width;
      viewH = rect.height;
      scale = Math.min(1.8, Math.max(0.45, viewH / 760));

      const dpr = Math.min(window.devicePixelRatio || 1, 2, 2400 / Math.max(viewW, 1));
      const targetW = Math.max(1, Math.round(viewW * dpr));
      const targetH = Math.max(1, Math.round(viewH * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      fboW = Math.max(1, Math.ceil(viewW / 2));
      fboH = Math.max(1, Math.ceil(viewH / 2));

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, fieldTex);
      if (fieldType === 'half') {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, fboW, fboH, 0, gl.RGBA, gl.HALF_FLOAT, null);
      } else {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, fboW, fboH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      }
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, fieldTex, 0);
      if (fieldType === 'half' && gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
        fieldType = 'byte';
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, fboW, fboH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, fieldTex, 0);
      }

      gl.useProgram(scnProg);
      gl.uniform2f(uScnSize, viewW, viewH);
      gl.uniform1f(uScnAmount, AMOUNT * scale);

      gl.useProgram(ripProg);
      gl.uniform2f(uRipSize, viewW, viewH);

      draw(performance.now());
    };

    const spawn = (clientX: number, clientY: number) => {
      if (prefersReduced || !isReady || !canvasRef.current) return;
      if (window.scrollY > window.innerHeight * 1.15) {
        lastX = -99;
        lastY = -99;
        return;
      }

      const rect = canvasRef.current.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const nx = x / rect.width;
      const ny = y / rect.height;

      // Only react when passing over the hero portrait silhouette area
      if (nx < 0.36 || nx > 1.08 || ny < -0.08 || ny > 1.08) {
        lastX = -99;
        lastY = -99;
        return;
      }

      const now = performance.now();
      if (Math.hypot(x - lastX, y - lastY) <= 10 || now - lastTime < 45) return;

      lastX = x;
      lastY = y;
      lastTime = now;
      spin += 2.4;

      if (ripples.length >= MAX_RIPPLES) ripples.shift();
      ripples.push({ x, y, t: now, a: spin, s: 0.65 });

      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') {
        spawn(e.clientX, e.clientY);
      }
    };

    const handleTouch = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (touch) spawn(touch.clientX, touch.clientY);
    };

    const handlePointerReset = () => {
      lastX = -99;
      lastY = -99;
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      isReady = false;
      setReady(false);
    };

    const cleanupGl = () => {
      if (!gl) return;
      if (baseTex) gl.deleteTexture(baseTex);
      if (helmetTex) gl.deleteTexture(helmetTex);
      if (fieldTex) gl.deleteTexture(fieldTex);
      if (fbo) gl.deleteFramebuffer(fbo);
      if (quadBuf) gl.deleteBuffer(quadBuf);
      if (instBuf) gl.deleteBuffer(instBuf);
      if (vaoR) gl.deleteVertexArray(vaoR);
      if (vaoS) gl.deleteVertexArray(vaoS);
      if (ripProg) gl.deleteProgram(ripProg);
      if (scnProg) gl.deleteProgram(scnProg);
      baseTex = null;
      helmetTex = null;
      fieldTex = null;
      fbo = null;
      quadBuf = null;
      instBuf = null;
      vaoR = null;
      vaoS = null;
      ripProg = null;
      scnProg = null;
      gl = null;
    };

    const setup = async () => {
      try {
        const [loadedBase, loadedHelmet] = await Promise.all([
          loadImage(baseSrc),
          loadImage(revealSrc),
        ]);
        if (disposed) return;

        const cw = loadedBase.naturalWidth || 1344;
        const ch = loadedBase.naturalHeight || 756;
        aspectRatio = cw / ch;

        const baseMask = buildCharacterMaskCanvas(loadedBase);
        const helmetMask = buildCharacterMaskCanvas(loadedHelmet);

        const preMaskedBase = createPreMaskedCanvas(loadedBase, baseMask, cw, ch);
        const preMaskedHelmet = createPreMaskedCanvas(loadedHelmet, helmetMask, cw, ch);

        const canvas = canvasRef.current;
        if (!canvas || disposed) return;

        // Keep the intrinsic aspect ratio locked to the portrait before WebGL sizing
        canvas.width = cw;
        canvas.height = ch;

        const context = canvas.getContext('webgl2', {
          alpha: true,
          premultipliedAlpha: true,
          antialias: false,
          powerPreference: 'high-performance',
        });
        if (!context) return;

        gl = context;
        fieldType =
          gl.getExtension('EXT_color_buffer_float') ||
          gl.getExtension('EXT_color_buffer_half_float')
            ? 'half'
            : 'byte';

        ripProg = compileProgram(gl, VS_RIPPLE, FS_RIPPLE);
        scnProg = compileProgram(gl, VS_SCENE, FS_SCENE);
        uRipSize = gl.getUniformLocation(ripProg, 'size');
        uScnSize = gl.getUniformLocation(scnProg, 'size');
        uScnAmount = gl.getUniformLocation(scnProg, 'amount');

        quadBuf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

        vaoS = gl.createVertexArray();
        gl.bindVertexArray(vaoS);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

        vaoR = gl.createVertexArray();
        gl.bindVertexArray(vaoR);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

        instBuf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, instBuf);
        gl.bufferData(gl.ARRAY_BUFFER, instData.byteLength, gl.DYNAMIC_DRAW);

        const locA = gl.getAttribLocation(ripProg, 'a');
        const locS = gl.getAttribLocation(ripProg, 's');
        gl.enableVertexAttribArray(locA);
        gl.vertexAttribPointer(locA, 4, gl.FLOAT, false, 20, 0);
        gl.vertexAttribDivisor(locA, 1);
        gl.enableVertexAttribArray(locS);
        gl.vertexAttribPointer(locS, 1, gl.FLOAT, false, 20, 16);
        gl.vertexAttribDivisor(locS, 1);

        baseTex = uploadPortraitTexture(gl, 1, preMaskedBase);
        helmetTex = uploadPortraitTexture(gl, 2, preMaskedHelmet);

        gl.useProgram(scnProg);
        gl.uniform1i(gl.getUniformLocation(scnProg, 'field'), 0);
        gl.uniform1i(gl.getUniformLocation(scnProg, 'tBase'), 1);
        gl.uniform1i(gl.getUniformLocation(scnProg, 'tHelmet'), 2);

        fieldTex = gl.createTexture();
        fbo = gl.createFramebuffer();

        // Keep exact portrait aspect ratio when CSS sets h-[...svh] w-auto
        canvas.style.aspectRatio = String(aspectRatio);

        isReady = true;
        resize();

        resizeObserver = new ResizeObserver(() => resize());
        resizeObserver.observe(canvas);

        setReady(true);
      } catch {
        cleanupGl();
        // Keep graceful base portrait <img> fallback
      }
    };

    const canvasEl = canvasRef.current;
    canvasEl?.addEventListener('webglcontextlost', handleContextLost);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('touchstart', handleTouch, { passive: true });
    window.addEventListener('touchmove', handleTouch, { passive: true });
    window.addEventListener('pointerleave', handlePointerReset, { passive: true });
    window.addEventListener('blur', handlePointerReset);

    setup();

    return () => {
      disposed = true;
      isReady = false;
      cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      canvasEl?.removeEventListener('webglcontextlost', handleContextLost);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('touchstart', handleTouch);
      window.removeEventListener('touchmove', handleTouch);
      window.removeEventListener('pointerleave', handlePointerReset);
      window.removeEventListener('blur', handlePointerReset);
      cleanupGl();
    };
  }, [baseSrc, revealSrc]);

  return (
    <div className="relative w-full h-full bg-[#F2F2F0] overflow-hidden">
      {/* Instant-paint fallback until WebGL2 dual-silhouette shader finishes initializing */}
      {!ready && (
        <img
          src={baseSrc}
          alt="Retrato editorial en blanco y negro de Marlon Pimienta"
          referrerPolicy="no-referrer"
          onError={onError}
          className={`${PORTRAIT_FRAME_CLASS} grayscale brightness-[1.08] contrast-[1.03] mix-blend-multiply`}
        />
      )}

      {/* Single unified WebGL2 canvas renders organic liquid ripples strictly on the silhouette */}
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="Retrato editorial en blanco y negro de Marlon Pimienta"
        className={`${PORTRAIT_FRAME_CLASS} grayscale brightness-[1.03] contrast-[1.02] transition-opacity duration-300 ${
          ready ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
