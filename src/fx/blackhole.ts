// A ray-marched black hole with gravitational lensing, an accretion disk and a starfield.
// Plain WebGL1, no libraries. The cursor acts as a tiny gravitational lens and taps send ripples.

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uCam;      // yaw, pitch
uniform float uDist;    // camera distance (event horizon radius = 1)
uniform vec2 uOffset;   // black hole screen offset (uv units)
uniform float uDim;     // 0..1, darkens the scene behind text
uniform vec2 uLens;     // cursor position (uv units)
uniform float uLensK;   // cursor lens strength
uniform vec4 uRipple;   // x, y, age (s), strength
uniform float uSteps;
#define MAX_STEPS 120

float hash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float noise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
    f.z);
}
float fbm(vec3 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
  return v;
}

vec3 sky(vec3 d) {
  vec3 col = vec3(0.0);
  float n = fbm(d * 2.2 + vec3(0.0, 0.0, uTime * 0.004));
  float n2 = fbm(d * 4.5 + 3.1);
  col += vec3(0.22, 0.10, 0.42) * pow(n, 3.0) * 1.3;
  col += vec3(0.04, 0.14, 0.34) * pow(n2, 4.0) * 1.8;
  for (int l = 0; l < 3; l++) {
    float fl = float(l);
    float s = 55.0 + fl * 85.0;
    vec3 p = d * s;
    vec3 id = floor(p);
    vec3 f = fract(p) - 0.5;
    float h = hash(id + fl * 17.0);
    if (h > 0.84) {
      vec3 o = vec3(hash(id + 1.3), hash(id + 2.7), hash(id + 5.1)) - 0.5;
      float dd = length(f - o * 0.6);
      float size = 0.035 + 0.07 * hash(id + 9.0);
      float b = smoothstep(size, 0.0, dd);
      float tw = 0.65 + 0.35 * sin(uTime * (1.0 + h * 3.0) + h * 40.0);
      vec3 tint = mix(vec3(1.0, 0.82, 0.66), vec3(0.68, 0.84, 1.0), hash(id + 4.0));
      col += tint * b * tw * (1.6 - fl * 0.4);
    }
  }
  return col;
}

vec4 disk(vec3 p, vec3 rd) {
  float r = length(p.xz);
  if (r < 2.4 || r > 15.0) return vec4(0.0);
  float ang = atan(p.z, p.x);
  float spin = uTime * 2.2 / pow(r, 1.5);
  vec3 q = vec3(cos(ang + spin) * r, sin(ang + spin) * r, 0.0);
  float n = fbm(q * 0.9 + vec3(0.0, 0.0, uTime * 0.03));
  float bands = 0.72 + 0.28 * sin(r * 4.0 + n * 9.0);
  float t = clamp((r - 2.4) / 12.6, 0.0, 1.0);
  float inner = pow(1.0 - t, 2.4);
  vec3 hot = vec3(1.0, 0.93, 0.82);
  vec3 warm = vec3(1.0, 0.56, 0.2);
  vec3 cool = vec3(0.5, 0.11, 0.04);
  vec3 c = mix(cool, mix(warm, hot, smoothstep(0.35, 1.0, inner)), smoothstep(0.0, 0.55, inner));
  vec3 v = normalize(vec3(-p.z, 0.0, p.x));
  float dop = 1.0 + 0.6 * dot(v, -rd);
  float edge = smoothstep(2.4, 3.1, r) * smoothstep(15.0, 7.0, r);
  float a = edge * (0.3 + 0.7 * n) * bands;
  return vec4(c * dop * dop * (0.5 + 2.4 * inner), clamp(a, 0.0, 1.0));
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;

  if (uRipple.w > 0.0) {
    vec2 d = uv - uRipple.xy;
    float r = length(d) + 1e-4;
    float wave = sin(r * 38.0 - uRipple.z * 13.0) * exp(-r * 3.5) * exp(-uRipple.z * 1.6);
    uv += (d / r) * wave * 0.025 * uRipple.w;
  }

  vec2 ld = uv - uLens;
  float lr = length(ld) + 1e-4;
  uv -= (ld / lr) * uLensK * 0.0022 / (lr + 0.015) * smoothstep(0.32, 0.0, lr);

  uv -= uOffset;

  float yaw = uCam.x;
  float pitch = uCam.y;
  vec3 ro = vec3(sin(yaw) * cos(pitch), sin(pitch), cos(yaw) * cos(pitch)) * uDist;
  vec3 fw = normalize(-ro);
  vec3 rt = normalize(cross(fw, vec3(0.0, 1.0, 0.0)));
  vec3 up = cross(rt, fw);
  vec3 rd = normalize(fw * 1.5 + uv.x * rt + uv.y * up);

  vec3 pos = ro;
  vec3 vel = rd;
  vec3 hv = cross(pos, vel);
  float h2 = dot(hv, hv);
  vec3 col = vec3(0.0);
  float alpha = 0.0;
  float glow = 0.0;
  bool captured = false;

  for (int i = 0; i < MAX_STEPS; i++) {
    if (float(i) >= uSteps) break;
    float r = length(pos);
    float dt = clamp(0.085 * r, 0.035, 1.3);
    vec3 prev = pos;
    vel += -1.5 * h2 * pos / pow(r, 5.0) * dt;
    pos += vel * dt;
    glow += exp(-pow((r - 1.55) * 2.6, 2.0)) * dt * 0.05;
    if (prev.y * pos.y < 0.0) {
      float t = prev.y / (prev.y - pos.y);
      vec4 d = disk(mix(prev, pos, t), normalize(vel));
      col += (1.0 - alpha) * d.rgb * d.a;
      alpha += (1.0 - alpha) * d.a;
    }
    if (r < 1.0) { captured = true; break; }
    if (r > uDist * 1.4 && dot(pos, vel) > 0.0) break;
    if (alpha > 0.98) break;
  }
  if (!captured) col += (1.0 - alpha) * sky(normalize(vel));
  col += vec3(1.0, 0.62, 0.32) * glow;

  col = 1.0 - exp(-col * 1.35);
  vec2 sv = gl_FragCoord.xy / uRes;
  float vig = smoothstep(1.25, 0.35, length(sv - 0.5) * 1.6);
  col *= mix(0.55, 1.0, vig);
  col *= mix(1.0, 0.42, uDim);
  col += (fract(sin(dot(gl_FragCoord.xy + uTime, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.025;
  gl_FragColor = vec4(col, 1.0);
}
`;

export interface BlackHoleState {
  /** Mouse position in 0..1 viewport coordinates. */
  mouse: { x: number; y: number };
  /** Whether a real mouse is over the page (lens follows it). */
  hover: boolean;
  scrollY: number;
  docH: number;
}

export class BlackHole {
  private gl: WebGLRenderingContext;
  private u: Record<string, WebGLUniformLocation | null> = {};
  private raf = 0;
  private start = performance.now();
  private scale: number;
  private steps: number;
  private frameTimes: number[] = [];
  private lastFrame = performance.now();
  private cam = { x: 0, y: 0.1 };
  private lens = { x: 0, y: 0, k: 0 };
  private offset = { x: 0, y: 0 };
  private dim = 0;
  private dist = 20;
  private ripple = { x: 0, y: 0, t: 0, s: 0 };
  private reduced: boolean;
  private mobile: boolean;
  private onResize = () => this.resize();

  constructor(
    private canvas: HTMLCanvasElement,
    private state: BlackHoleState,
    opts: { mobile: boolean; reducedMotion: boolean },
  ) {
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    if (!gl) throw new Error('WebGL not available');
    this.gl = gl;
    this.mobile = opts.mobile;
    this.reduced = opts.reducedMotion;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.scale = this.mobile ? Math.min(dpr * 0.45, 0.8) : Math.min(dpr * 0.62, 1.1);
    this.steps = this.mobile ? 64 : 104;

    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader error');
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || 'link error');
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    for (const n of ['uRes', 'uTime', 'uCam', 'uDist', 'uOffset', 'uDim', 'uLens', 'uLensK', 'uRipple', 'uSteps']) {
      this.u[n] = gl.getUniformLocation(prog, n);
    }
    window.addEventListener('resize', this.onResize);
    this.resize();
  }

  /** Send a gravitational ripple out from a point (client pixels). */
  pulse(clientX: number, clientY: number, strength = 1) {
    const [x, y] = this.toUv(clientX / window.innerWidth, clientY / window.innerHeight);
    this.ripple = { x, y, t: 0, s: strength };
  }

  startLoop() {
    const tick = () => {
      this.frame();
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    window.removeEventListener('resize', this.onResize);
  }

  private toUv(nx: number, ny: number): [number, number] {
    const w = window.innerWidth;
    const h = window.innerHeight;
    return [((nx - 0.5) * w) / h, (0.5 - ny)];
  }

  private resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.canvas.width = Math.max(1, Math.round(w * this.scale));
    this.canvas.height = Math.max(1, Math.round(h * this.scale));
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }

  /** Lower or raise the render resolution to hold a smooth frame rate. */
  private adapt(ms: number) {
    this.frameTimes.push(ms);
    if (this.frameTimes.length < 40) return;
    const avg = this.frameTimes.reduce((a, b) => a + b, 0) / this.frameTimes.length;
    this.frameTimes = [];
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const maxScale = this.mobile ? Math.min(dpr * 0.6, 1) : Math.min(dpr * 0.85, 1.5);
    if (avg > 22 && this.scale > 0.28) {
      this.scale = Math.max(0.28, this.scale * 0.82);
      this.steps = Math.max(48, this.steps - 8);
      this.resize();
    } else if (avg < 13 && this.scale < maxScale) {
      this.scale = Math.min(maxScale, this.scale * 1.08);
      this.resize();
    }
  }

  private frame() {
    const now = performance.now();
    const ms = now - this.lastFrame;
    this.lastFrame = now;
    if (!this.reduced) this.adapt(ms);
    const dt = Math.min(0.05, ms / 1000);
    const t = this.reduced ? 12 : (now - this.start) / 1000;
    const k = 1 - Math.exp(-dt * 4);

    const vh = window.innerHeight;
    const aspect = window.innerWidth / vh;
    const { scrollY, docH, mouse, hover } = this.state;
    const heroP = Math.min(1, Math.max(0, scrollY / (vh * 0.9)));
    const endP = Math.min(1, Math.max(0, (scrollY - (docH - vh * 2.1)) / (vh * 1.1)));
    const midP = Math.min(1, Math.max(0, scrollY / Math.max(1, docH - vh)));
    const narrow = aspect < 0.9;

    // where the black hole sits for this part of the page
    const tx = narrow ? 0 : 0.38 * Math.min(aspect, 1.9) * heroP * (1 - endP);
    const ty = narrow ? 0.28 * heroP * (1 - endP) : -0.04 * heroP * (1 - endP);
    const tDim = 0.62 * heroP * (1 - endP);
    const tDist = (narrow ? 29 : 21) - 3 * heroP + (-5 * endP);
    const mx = hover || this.mobile ? mouse.x - 0.5 : 0;
    const my = hover || this.mobile ? mouse.y - 0.5 : 0;
    const tYaw = mx * 0.55 + midP * 1.4 + (this.reduced ? 0 : t * 0.01);
    const tPitch = 0.11 + my * 0.16 + heroP * 0.12 * (1 - endP);

    this.offset.x += (tx - this.offset.x) * k;
    this.offset.y += (ty - this.offset.y) * k;
    this.dim += (tDim - this.dim) * k;
    this.dist += (tDist - this.dist) * k;
    this.cam.x += (tYaw - this.cam.x) * k;
    this.cam.y += (tPitch - this.cam.y) * k;
    const [lx, ly] = this.toUv(mouse.x, mouse.y);
    const kl = 1 - Math.exp(-dt * 14);
    this.lens.x += (lx - this.lens.x) * kl;
    this.lens.y += (ly - this.lens.y) * kl;
    this.lens.k += ((hover ? 1 : 0) - this.lens.k) * k;
    if (this.ripple.s > 0) {
      this.ripple.t += dt;
      if (this.ripple.t > 3) this.ripple.s = 0;
    }
    void aspect;

    const gl = this.gl;
    const u = this.u;
    gl.uniform2f(u.uRes, this.canvas.width, this.canvas.height);
    gl.uniform1f(u.uTime, t);
    gl.uniform2f(u.uCam, this.cam.x, this.cam.y);
    gl.uniform1f(u.uDist, this.dist);
    gl.uniform2f(u.uOffset, this.offset.x, this.offset.y);
    gl.uniform1f(u.uDim, this.dim);
    gl.uniform2f(u.uLens, this.lens.x, this.lens.y);
    gl.uniform1f(u.uLensK, this.lens.k);
    gl.uniform4f(u.uRipple, this.ripple.x, this.ripple.y, this.ripple.t, this.ripple.s);
    gl.uniform1f(u.uSteps, this.steps);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
