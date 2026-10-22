import { onMounted, onUnmounted, watch, type Ref } from "vue";

type Vec3 = [number, number, number];

interface Palette {
  bg: Vec3;
  c1: Vec3;
  c2: Vec3;
  c3: Vec3;
  c4: Vec3;
  b1: Vec3;
  b2: Vec3;
  b3: Vec3;
  b4: Vec3;
}

const PALETTES: Palette[] = [
  {
    bg: [0.008, 0.015, 0.035],
    c1: [0.24, 0.78, 1.0],
    c2: [0.0, 0.26, 0.93],
    c3: [0.04, 0.14, 0.52],
    c4: [0.55, 0.88, 1.0],
    b1: [0.5, 0.4, 0.65],
    b2: [0.48, 0.22, 0.88],
    b3: [0.52, 0.46, 0.98],
    b4: [0.5, 0.34, 0.45],
  },
  {
    bg: [0.024, 0.027, 0.078],
    c1: [0.73, 0.86, 1.0],
    c2: [1.0, 0.29, 0.89],
    c3: [0.52, 0.2, 0.82],
    c4: [0.18, 0.09, 0.38],
    b1: [0.75, 0.8, 0.7],
    b2: [0.44, 0.28, 0.8],
    b3: [0.58, 0.42, 0.9],
    b4: [0.3, 0.16, 0.6],
  },
  {
    bg: [0.024, 0.043, 0.059],
    c1: [0.37, 0.73, 0.43],
    c2: [0.53, 0.62, 0.94],
    c3: [0.84, 0.72, 0.43],
    c4: [0.05, 0.28, 0.2],
    b1: [0.3, 0.3, 0.76],
    b2: [0.74, 0.52, 0.72],
    b3: [0.28, 0.74, 0.6],
    b4: [0.5, 0.24, 0.85],
  },
  {
    bg: [0.071, 0.102, 0.071],
    c1: [0.95, 0.63, 0.17],
    c2: [0.85, 0.4, 0.08],
    c3: [0.58, 0.55, 0.62],
    c4: [0.2, 0.15, 0.1],
    b1: [0.5, 0.22, 0.85],
    b2: [0.48, 0.12, 0.78],
    b3: [0.5, 0.48, 0.75],
    b4: [0.4, 0.32, 0.9],
  },
  {
    bg: [0.055, 0.0, 0.01],
    c1: [0.94, 0.0, 0.2],
    c2: [1.0, 0.28, 0.58],
    c3: [0.48, 0.03, 0.14],
    c4: [0.2, 0.0, 0.05],
    b1: [0.48, 0.2, 0.76],
    b2: [0.66, 0.14, 0.65],
    b3: [0.5, 0.34, 0.9],
    b4: [0.34, 0.16, 0.7],
  },
];

const VS_SOURCE = `
  attribute vec2 a_position;
  varying vec2 v_uv;
  void main() {
    v_uv = (a_position + 1.0) * 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FS_SOURCE = `
  #ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
  #else
  precision mediump float;
  #endif
  varying vec2 v_uv;
  uniform vec2 u_resolution;
  uniform float u_time;
  uniform vec2 u_mouse;
  uniform vec3 u_bg;
  uniform vec3 u_c1;
  uniform vec3 u_c2;
  uniform vec3 u_c3;
  uniform vec3 u_c4;
  uniform vec3 u_b1;
  uniform vec3 u_b2;
  uniform vec3 u_b3;
  uniform vec3 u_b4;
  float softOrb(vec2 p, vec2 center, float radius, vec2 aspectScale) {
    vec2 d = (p - center) * aspectScale;
    float distSq = dot(d, d);
    float rSq = radius * radius;
    return exp(-distSq / max(rSq * 0.65, 0.001));
  }
  void main() {
    vec2 st = gl_FragCoord.xy / u_resolution.xy;
    float aspect = u_resolution.x / u_resolution.y;
    vec2 p = st;
    vec2 aspectScale = vec2(max(1.0, aspect), max(1.0, 1.0 / aspect));
    float t = u_time * 0.75;
    vec2 mouseShift = (u_mouse - 0.5) * 0.12;
    vec2 warp = vec2(
      sin(p.y * 1.5 + t * 0.8) * 0.10 + cos(p.x * 1.2 - t * 0.6) * 0.06,
      cos(p.x * 1.5 - t * 0.7) * 0.10 + sin(p.y * 1.2 + t * 0.5) * 0.06
    );
    vec2 warpedP = p + warp + mouseShift;
    vec2 pos1 = u_b1.xy + vec2(sin(t * 0.9) * 0.12, cos(t * 0.7) * 0.09);
    vec2 pos2 = u_b2.xy + vec2(cos(t * 0.7) * 0.14, sin(t * 0.8) * 0.11);
    vec2 pos3 = u_b3.xy + vec2(-sin(t * 0.6) * 0.12, cos(t * 0.8) * 0.09);
    vec2 pos4 = u_b4.xy + vec2(cos(t * 0.8) * 0.10, -sin(t * 0.5) * 0.08);
    float w1 = softOrb(warpedP, pos1, u_b1.z, aspectScale);
    float w2 = softOrb(warpedP, pos2, u_b2.z, aspectScale);
    float w3 = softOrb(warpedP, pos3, u_b3.z, aspectScale);
    float w4 = softOrb(warpedP, pos4, u_b4.z, aspectScale);
    vec3 color = u_bg;
    color = mix(color, u_c4, clamp(w4 * 0.85, 0.0, 1.0));
    color = mix(color, u_c3, clamp(w3 * 0.82, 0.0, 1.0));
    color = mix(color, u_c2, clamp(w2 * 0.90, 0.0, 1.0));
    color = mix(color, u_c1, clamp(w1 * 0.96, 0.0, 1.0));
    float centerGlow = pow(clamp(w1 * 0.65 + w2 * 0.55, 0.0, 1.0), 1.5);
    color += (u_c1 * 0.22 + u_c2 * 0.15) * centerGlow;
    float grain = (fract(sin(dot(gl_FragCoord.xy * 0.05 + fract(u_time * 0.02) * 20.0, vec2(12.9898, 78.233))) * 437.5854) - 0.5) * 0.035;
    color += vec3(grain);
    float topVoid = smoothstep(0.98, 0.45, st.y);
    color = mix(u_bg, color, 0.35 + 0.65 * topVoid);
    gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
  }
`;

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function lerpVec3(v1: Vec3, v2: Vec3, t: number): Vec3 {
  return [lerp(v1[0], v2[0], t), lerp(v1[1], v2[1], t), lerp(v1[2], v2[2], t)];
}

function rgbToString(c: Vec3) {
  return `rgb(${Math.round(c[0] * 255)}, ${Math.round(c[1] * 255)}, ${Math.round(c[2] * 255)})`;
}

function createShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(gl: WebGLRenderingContext, vs: WebGLShader, fs: WebGLShader) {
  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

export function useWebGLPosterGradient(
  canvasRef: Ref<HTMLCanvasElement | null>,
  pageRef?: Ref<HTMLElement | null>,
  reduceMotion: boolean | Ref<boolean> = false,
  options?: { initialPaletteIndex?: number },
) {
  let raf = 0;
  let cleanup: (() => void) | null = null;

  onMounted(() => {
    const canvas = canvasRef.value;
    if (!canvas) return;

    const isReduced = () =>
      typeof reduceMotion === "object" && "value" in reduceMotion ? reduceMotion.value : reduceMotion;

    const mouse = { x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5 };
    const initialIdx = Math.min(
      Math.max(0, options?.initialPaletteIndex ?? 0),
      PALETTES.length - 1,
    );
    let paletteIdx = initialIdx;
    let currentP = { ...PALETTES[initialIdx]! };
    let targetP = { ...PALETTES[initialIdx]! };
    let transitionProgress = 1;
    const transitionDuration = 2.4;
    const stayDuration = 2.5;
    let lastSwitchTime = performance.now() / 1000;

    let gl: WebGLRenderingContext | null = null;

    const onResize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      if (gl) gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const onMouseMove = (e: MouseEvent) => {
      mouse.targetX = e.clientX / window.innerWidth;
      mouse.targetY = 1.0 - e.clientY / window.innerHeight;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        mouse.targetX = e.touches[0].clientX / window.innerWidth;
        mouse.targetY = 1.0 - e.touches[0].clientY / window.innerHeight;
      }
    };

    const nextPalette = () => {
      paletteIdx = (paletteIdx + 1) % PALETTES.length;
      targetP = PALETTES[paletteIdx];
      transitionProgress = 0;
      lastSwitchTime = performance.now() / 1000;
    };

    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });

    gl = (canvas.getContext("webgl", { antialias: false, alpha: false, depth: false }) ||
      canvas.getContext("experimental-webgl")) as WebGLRenderingContext | null;

    onResize();

    if (gl) {
      const vs = createShader(gl, gl.VERTEX_SHADER, VS_SOURCE);
      const fs = createShader(gl, gl.FRAGMENT_SHADER, FS_SOURCE);
      if (!vs || !fs) {
        pageRef?.value?.classList.add("no-webgl");
      } else {
        const program = createProgram(gl, vs, fs);
        if (!program) {
          pageRef?.value?.classList.add("no-webgl");
        } else {
          const positionBuffer = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
          gl.bufferData(
            gl.ARRAY_BUFFER,
            new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
            gl.STATIC_DRAW,
          );
          const aPosition = gl.getAttribLocation(program, "a_position");
          gl.enableVertexAttribArray(aPosition);
          gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 0, 0);

          const uResolution = gl.getUniformLocation(program, "u_resolution");
          const uTime = gl.getUniformLocation(program, "u_time");
          const uMouse = gl.getUniformLocation(program, "u_mouse");
          const uBg = gl.getUniformLocation(program, "u_bg");
          const uC1 = gl.getUniformLocation(program, "u_c1");
          const uC2 = gl.getUniformLocation(program, "u_c2");
          const uC3 = gl.getUniformLocation(program, "u_c3");
          const uC4 = gl.getUniformLocation(program, "u_c4");
          const uB1 = gl.getUniformLocation(program, "u_b1");
          const uB2 = gl.getUniformLocation(program, "u_b2");
          const uB3 = gl.getUniformLocation(program, "u_b3");
          const uB4 = gl.getUniformLocation(program, "u_b4");

          const animate = (nowMs: number) => {
            const nowSec = nowMs * 0.001;
            if (nowSec - lastSwitchTime > stayDuration + transitionDuration) nextPalette();
            if (transitionProgress < 1) {
              transitionProgress = Math.min(transitionProgress + 0.016 / transitionDuration, 1);
            }
            mouse.x += (mouse.targetX - mouse.x) * 0.05;
            mouse.y += (mouse.targetY - mouse.y) * 0.05;
            const smoothT = transitionProgress * transitionProgress * (3 - 2 * transitionProgress);
            const curBg = lerpVec3(currentP.bg, targetP.bg, smoothT);
            const curC1 = lerpVec3(currentP.c1, targetP.c1, smoothT);
            const curC2 = lerpVec3(currentP.c2, targetP.c2, smoothT);
            const curC3 = lerpVec3(currentP.c3, targetP.c3, smoothT);
            const curC4 = lerpVec3(currentP.c4, targetP.c4, smoothT);
            const curB1 = lerpVec3(currentP.b1, targetP.b1, smoothT);
            const curB2 = lerpVec3(currentP.b2, targetP.b2, smoothT);
            const curB3 = lerpVec3(currentP.b3, targetP.b3, smoothT);
            const curB4 = lerpVec3(currentP.b4, targetP.b4, smoothT);
            if (transitionProgress >= 1) currentP = { ...targetP };

            gl.useProgram(program);
            gl.uniform2f(uResolution, canvas.width, canvas.height);
            gl.uniform1f(uTime, nowSec);
            gl.uniform2f(uMouse, mouse.x, mouse.y);
            gl.uniform3fv(uBg, curBg);
            gl.uniform3fv(uC1, curC1);
            gl.uniform3fv(uC2, curC2);
            gl.uniform3fv(uC3, curC3);
            gl.uniform3fv(uC4, curC4);
            gl.uniform3fv(uB1, curB1);
            gl.uniform3fv(uB2, curB2);
            gl.uniform3fv(uB3, curB3);
            gl.uniform3fv(uB4, curB4);
            gl.drawArrays(gl.TRIANGLES, 0, 6);
            if (!isReduced()) raf = requestAnimationFrame(animate);
          };

          const startLoop = () => {
            cancelAnimationFrame(raf);
            if (isReduced()) {
              animate(performance.now());
              return;
            }
            raf = requestAnimationFrame(animate);
          };

          const stopLoop = () => {
            cancelAnimationFrame(raf);
            raf = 0;
          };

          startLoop();

          if (typeof reduceMotion === "object" && "value" in reduceMotion) {
            watch(reduceMotion as Ref<boolean>, (val) => {
              if (val) {
                stopLoop();
                animate(performance.now());
              } else {
                startLoop();
              }
            });
          }

          cleanup = () => {
            stopLoop();
            window.removeEventListener("resize", onResize);
            window.removeEventListener("mousemove", onMouseMove);
            window.removeEventListener("touchmove", onTouchMove);
          };
          return;
        }
      }
    }

    pageRef?.value?.classList.add("no-webgl");
    const ctx2d = canvas.getContext("2d");
    if (ctx2d) {
      const animate2D = (nowMs: number) => {
        const nowSec = nowMs * 0.001;
        if (nowSec - lastSwitchTime > stayDuration + transitionDuration) nextPalette();
        if (transitionProgress < 1) {
          transitionProgress = Math.min(transitionProgress + 0.016 / transitionDuration, 1);
        }
        const smoothT = transitionProgress * transitionProgress * (3 - 2 * transitionProgress);
        const curBg = lerpVec3(currentP.bg, targetP.bg, smoothT);
        const curC1 = lerpVec3(currentP.c1, targetP.c1, smoothT);
        const curC2 = lerpVec3(currentP.c2, targetP.c2, smoothT);
        const w = canvas.width;
        const h = canvas.height;
        ctx2d.fillStyle = rgbToString(curBg);
        ctx2d.fillRect(0, 0, w, h);
        const time = nowSec * 0.75;
        const x1 = w * (0.5 + Math.sin(time * 0.9) * 0.15);
        const y1 = h * (0.65 + Math.cos(time * 0.7) * 0.12);
        const r1 = Math.min(w, h) * 0.65;
        const grad1 = ctx2d.createRadialGradient(x1, y1, 0, x1, y1, r1);
        grad1.addColorStop(0, rgbToString(curC1));
        grad1.addColorStop(0.5, rgbToString(curC2));
        grad1.addColorStop(1, "transparent");
        ctx2d.globalCompositeOperation = "screen";
        ctx2d.fillStyle = grad1;
        ctx2d.fillRect(0, 0, w, h);
        ctx2d.globalCompositeOperation = "source-over";
        if (!isReduced()) raf = requestAnimationFrame(animate2D);
      };

      const startLoop2D = () => {
        cancelAnimationFrame(raf);
        if (isReduced()) {
          animate2D(performance.now());
          return;
        }
        raf = requestAnimationFrame(animate2D);
      };

      const stopLoop2D = () => {
        cancelAnimationFrame(raf);
        raf = 0;
      };

      startLoop2D();

      if (typeof reduceMotion === "object" && "value" in reduceMotion) {
        watch(reduceMotion as Ref<boolean>, (val) => {
          if (val) {
            stopLoop2D();
            animate2D(performance.now());
          } else {
            startLoop2D();
          }
        });
      }

      cleanup = () => {
        stopLoop2D();
        window.removeEventListener("resize", onResize);
        window.removeEventListener("mousemove", onMouseMove);
        window.removeEventListener("touchmove", onTouchMove);
      };
    }
  });

  onUnmounted(() => cleanup?.());
}
