import {
  BufferGeometry,
  Float32BufferAttribute,
  Group,
  LinearSRGBColorSpace,
  Mesh,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  type Texture,
  TextureLoader,
  WebGLRenderer,
} from 'three';
import { christmas } from '@/lib/season';

/**
 * Globo de fotos: una esfera armada con azulejos curvos de esquinas redondeadas. Cada azulejo muestra un
 * recorte de una captura de un proyecto (más algún azulejo dorado con la estrella de la marca).
 *
 * - Entrada: la esfera sube desde abajo, se infla y gira mientras los azulejos aparecen de abajo hacia arriba.
 * - El scroll la hace girar y frena sola; se puede arrastrar y suelta con inercia.
 * - Con "reducir movimiento" aparece ya armada, sin entrada ni giro por scroll (el arrastre sigue funcionando).
 */

type Source = { kind: 'img'; src: string; w: number; h: number } | { kind: 'brand'; src: string };

/** Capturas livianas (public/globo). Se intercalan escritorio y celular; el último es el azulejo dorado. */
const SOURCES: Source[] = [
  { kind: 'img', src: '/globo/menotti-d.webp', w: 1024, h: 640 },
  { kind: 'img', src: '/globo/zona-cero-m.webp', w: 512, h: 1108 },
  { kind: 'img', src: '/globo/quinzo-1-d.webp', w: 1024, h: 640 },
  { kind: 'img', src: '/globo/estudio-brady-m.webp', w: 512, h: 1108 },
  { kind: 'img', src: '/globo/drop-rugby-d.webp', w: 1024, h: 640 },
  { kind: 'img', src: '/globo/menotti-m.webp', w: 512, h: 1108 },
  { kind: 'img', src: '/globo/zona-cero-d.webp', w: 1024, h: 640 },
  { kind: 'img', src: '/globo/quinzo-1-m.webp', w: 512, h: 1108 },
  { kind: 'img', src: '/globo/estudio-brady-d.webp', w: 1024, h: 640 },
  { kind: 'img', src: '/globo/drop-rugby-m.webp', w: 512, h: 1108 },
  { kind: 'brand', src: '/globo/logo-navidad.webp' },
];

const DEG = Math.PI / 180;
const TWO_PI = Math.PI * 2;
const BANDS = [11, 14, 17, 21, 24, 21, 17, 14, 11]; // alto de cada franja de latitud, en grados
const GAP = 2.1; // separación entre franjas y entre azulejos, en grados
const BASE_TILT = 0.2;
const SEED = 20261113;

const VERT = /* glsl */ `
  uniform float uTime;
  attribute vec4 aRect;
  attribute vec2 aMeta; // x: proporción del azulejo, y: retraso de entrada (s)
  varying vec2 vUv;
  varying vec4 vRect;
  varying float vAspect;
  varying float vOpacity;
  varying float vFacing;
  float easeOut(float x) {
    float k = 1.0 - clamp(x, 0.0, 1.0);
    return 1.0 - k * k * k;
  }
  void main() {
    vUv = uv;
    vRect = aRect;
    vAspect = aMeta.x;
    vOpacity = easeOut((uTime - aMeta.y) / 0.5);
    vec3 n = normalize(normalMatrix * position); // en una esfera unitaria la normal es la posición
    vec4 mv = modelViewMatrix * vec4(position * (0.9 + 0.1 * vOpacity), 1.0);
    vFacing = clamp(dot(n, normalize(-mv.xyz)), 0.0, 1.0);
    gl_Position = projectionMatrix * mv;
  }
`;

const FRAG = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec3 uPaper;
  varying vec2 vUv;
  varying vec4 vRect;
  varying float vAspect;
  varying float vOpacity;
  varying float vFacing;
  float sdRoundBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }
  void main() {
    vec2 size = vec2(vAspect, 1.0);
    float d = sdRoundBox((vUv - 0.5) * size, size * 0.5, 0.085);
    float fw = fwidth(d);
    float mask = 1.0 - smoothstep(-1.2 * fw, 1.2 * fw, d);
    float a = mask * vOpacity;
    if (a < 0.003) discard;
    vec3 c = texture2D(uMap, vRect.xy + vUv * vRect.zw).rgb;
    c = mix(c, uPaper, pow(1.0 - vFacing, 2.2) * 0.62);
    gl_FragColor = vec4(c * a, a);
  }
`;

/** Guirnalda de luces: puntos con brillo que se ven solo del lado de la esfera que da a cámara. */
const G_VERT = /* glsl */ `
  uniform float uClock;
  uniform float uPx;
  uniform float uShow;
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aPhase; // < 0: tramo de cable; >= 0: foco (fase del parpadeo)
  varying vec3 vColor;
  varying float vAlpha;
  varying float vWire;
  void main() {
    vec3 n = normalize(normalMatrix * position);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    float facing = dot(n, normalize(-mv.xyz));
    float vis = smoothstep(0.0, 0.22, facing);
    float tw = aPhase < 0.0 ? 1.0 : 0.62 + 0.38 * sin(uClock * 2.4 + aPhase);
    vAlpha = vis * tw * uShow;
    vColor = aColor;
    vWire = aPhase < 0.0 ? 1.0 : 0.0;
    gl_PointSize = aSize * uPx;
    gl_Position = projectionMatrix * mv;
  }
`;

const G_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vWire;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    if (d > 1.0) discard;
    float core = 1.0 - smoothstep(0.2, 0.3, d);
    float a = vWire > 0.5 ? (1.0 - smoothstep(0.55, 1.0, d)) * 0.9 : clamp(core + exp(-d * d * 4.5) * 0.95, 0.0, 1.0);
    a *= vAlpha;
    vec3 c = mix(vColor, vec3(1.0), vWire > 0.5 ? 0.0 : core * 0.55);
    gl_FragColor = vec4(c * a, a);
  }
`;

/** Generador pseudoaleatorio fijo (Park–Miller): el globo sale igual en cada visita. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

const easeOut = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

/** Color de fondo de la página (--bg) como valores 0–1, para que los bordes del globo se fundan con él. */
function readPaper(): [number, number, number] {
  const raw = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim().replace('#', '');
  const hex = raw.length === 3 ? raw.replace(/./g, (c) => c + c) : raw;
  if (!/^[0-9a-f]{6}$/i.test(hex)) return [0.04, 0.04, 0.04];
  return [
    parseInt(hex.slice(0, 2), 16) / 255,
    parseInt(hex.slice(2, 4), 16) / 255,
    parseInt(hex.slice(4, 6), 16) / 255,
  ];
}

/** Todos los azulejos que comparten una captura se juntan en una sola malla: un solo dibujo por captura. */
type Batch = { pos: number[]; uv: number[]; index: number[]; count: number };

type Tile = {
  batch: Batch;
  first: number; // primer vértice del azulejo dentro de su lote
  verts: number;
  aspect: number;
  rect: [number, number, number, number];
  delay: number;
};

export function startGlobe(wrap: HTMLElement, canvas: HTMLCanvasElement): () => void {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let renderer: WebGLRenderer;
  try {
    // Sin antialias de pantalla (los bordes redondeados ya se suavizan en el shader) y sin buffer de profundidad
    renderer = new WebGLRenderer({
      canvas,
      antialias: false,
      depth: false,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    document.documentElement.classList.add('no-webgl');
    return () => {};
  }
  // Resolución de dibujo: arranca en hasta 1.5x y baja sola si el equipo no llega a ~40 cuadros por segundo
  const MIN_RATIO = 0.7;
  let ratio = Math.min(window.devicePixelRatio || 1, 1.5);
  renderer.setPixelRatio(ratio);
  renderer.outputColorSpace = LinearSRGBColorSpace; // los colores de las fotos pasan tal cual, igual que en CSS
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(((2 * Math.asin(1 / 3.7)) / DEG) * 1.075, 1, 0.1, 20);
  camera.position.z = 3.7;
  const group = new Group(); // posición y escala (entrada)
  const spinner = new Group(); // giro y cabeceo
  group.add(spinner);
  scene.add(group);

  const paper = { value: readPaper() };
  const time = { value: reduce ? 1000 : -1 }; // segundos de entrada; 1000 = todo ya visible
  const loader = new TextureLoader();
  const maxAniso = Math.min(4, renderer.capabilities.getMaxAnisotropy());

  /* ---------- Texturas ---------- */
  let loaded = 0;
  let onAllLoaded: () => void = () => {};
  const textures: Texture[] = SOURCES.map((s) => {
    const t = loader.load(
      s.src,
      (tex) => {
        renderer.initTexture(tex); // sube a la GPU ahora, no en el primer cuadro
        loaded += 1;
        if (loaded >= SOURCES.length) onAllLoaded();
      },
      undefined,
      () => {
        loaded += 1; // si una falla, no se frena la entrada
        if (loaded >= SOURCES.length) onAllLoaded();
      },
    );
    t.anisotropy = maxAniso;
    return t;
  });

  /* ---------- Azulejos ---------- */
  const rnd = seeded(SEED);
  const tiles: Tile[] = [];
  const batches: Batch[] = SOURCES.map(() => ({ pos: [], uv: [], index: [], count: 0 }));
  const totalDeg = BANDS.reduce((a, b) => a + b, 0) + GAP * (BANDS.length - 1);
  let bandTop = (180 - totalDeg) / 2;
  let n = 0;

  BANDS.forEach((h, ring) => {
    const centerPolar = (bandTop + h / 2) * DEG;
    const sinC = Math.sin(centerPolar);
    const gapLon = (GAP * DEG) / sinC;

    // Anchos de los azulejos de esta franja, hasta cerrar la vuelta completa
    let widths: number[] = [];
    let sum = 0;
    for (;;) {
      const w = (h * DEG * (0.82 + rnd() * 0.62)) / sinC;
      const need = w + gapLon;
      if (sum + need <= TWO_PI) {
        widths.push(w);
        sum += need;
        continue;
      }
      if (TWO_PI - sum >= 0.55 * need) {
        widths.push(w);
        sum += need;
      }
      break;
    }
    const f = TWO_PI / sum; // se escalan anchos y separaciones juntos para que el anillo cierre exacto
    widths = widths.map((w) => w * f);
    const gap = gapLon * f;
    let lon = rnd() * TWO_PI;
    const ringTiles: { tile: Tile; lon: number }[] = [];

    widths.forEach((phiLen) => {
      // Collage: el 45% de los azulejos se acorta, pegado arriba o abajo de la franja
      let thetaStart = bandTop * DEG;
      let thetaLen = h * DEG;
      if (rnd() < 0.45) {
        const shrink = rnd() * 0.2 * thetaLen;
        const flushTop = rnd() < 0.5;
        thetaLen -= shrink;
        if (!flushTop) thetaStart += shrink;
      }
      const aspect = (phiLen * Math.sin(thetaStart + thetaLen / 2)) / thetaLen;

      // Recorte de la captura con la proporción del azulejo
      const i = n % SOURCES.length;
      const src = SOURCES[i]!;
      const A = src.kind === 'img' ? src.w / src.h : 1;
      let ch = 0.4 + rnd() * 0.45;
      let cw = (ch * aspect) / A;
      if (cw > 0.93) {
        const k = 0.93 / cw;
        cw *= k;
        ch *= k;
      }
      let x0 = 0;
      let y0 = 0;
      if (src.kind === 'brand') {
        // El logo con gorro: se muestra siempre completo (gorro y estrella), centrado un poco arriba
        let h = Math.max(0.62, 0.62 / aspect);
        let w = h * aspect;
        const k = Math.min(1, 1 / w, 1 / h);
        w *= k;
        h *= k;
        cw = w;
        ch = h;
        x0 = Math.min(1 - w, Math.max(0, 0.47 - w / 2));
        y0 = Math.min(1 - h, Math.max(0, 0.43 - h / 2));
      } else {
        x0 = 0.035 + rnd() * Math.max(0, 0.93 - cw);
        y0 = 0.035 + rnd() * Math.max(0, 0.93 - ch);
      }

      const geo = new SphereGeometry(
        1,
        Math.max(5, Math.ceil(phiLen / DEG / 4)),
        Math.max(5, Math.ceil(thetaLen / DEG / 4)),
        lon,
        phiLen,
        thetaStart,
        thetaLen,
      );
      const batch = batches[i]!;
      const first = batch.count;
      const pos = geo.attributes.position!.array;
      const uv = geo.attributes.uv!.array;
      const verts = pos.length / 3;
      for (let k = 0; k < pos.length; k += 1) batch.pos.push(pos[k]!);
      for (let k = 0; k < uv.length; k += 1) batch.uv.push(uv[k]!);
      const idx = geo.index!.array;
      for (let k = 0; k < idx.length; k += 1) batch.index.push(idx[k]! + first);
      batch.count += verts;
      geo.dispose();
      const tile: Tile = { batch, first, verts, aspect, rect: [x0, 1 - (y0 + ch), cw, ch], delay: 0 };
      tiles.push(tile);
      ringTiles.push({ tile, lon: ((lon % TWO_PI) + TWO_PI) % TWO_PI });
      lon += phiLen + gap;
      n += 1;
    });

    // La entrada va de abajo hacia arriba y, en cada anillo, tile por tile alrededor
    const fromBottom = BANDS.length - 1 - ring;
    ringTiles
      .sort((a, b) => a.lon - b.lon)
      .forEach((t, rank) => {
        t.tile.delay = fromBottom * 0.2 + (rank / ringTiles.length) * 0.42;
      });
    bandTop += h + GAP;
  });
  const sequenceEnd = tiles.reduce((m, t) => Math.max(m, t.delay), 0) + 0.5;

  /* ---------- Una malla por captura ---------- */
  const geometries: BufferGeometry[] = [];
  const materials: ShaderMaterial[] = [];
  batches.forEach((batch, i) => {
    if (batch.count === 0) return;
    const rect = new Float32Array(batch.count * 4);
    const meta = new Float32Array(batch.count * 2);
    for (const t of tiles) {
      if (t.batch !== batch) continue;
      for (let v = 0; v < t.verts; v += 1) {
        rect.set(t.rect, (t.first + v) * 4);
        meta[(t.first + v) * 2] = t.aspect;
        meta[(t.first + v) * 2 + 1] = t.delay;
      }
    }
    const geo = new BufferGeometry();
    geo.setAttribute('position', new Float32BufferAttribute(batch.pos, 3));
    geo.setAttribute('uv', new Float32BufferAttribute(batch.uv, 2));
    geo.setAttribute('aRect', new Float32BufferAttribute(rect, 4));
    geo.setAttribute('aMeta', new Float32BufferAttribute(meta, 2));
    geo.setIndex(batch.index);
    const material = new ShaderMaterial({
      uniforms: { uMap: { value: textures[i]! }, uTime: time, uPaper: paper },
      vertexShader: VERT,
      fragmentShader: FRAG,
      transparent: true,
      premultipliedAlpha: true,
      depthTest: false,
      depthWrite: false,
    });
    const mesh = new Mesh(geo, material);
    mesh.frustumCulled = false;
    spinner.add(mesh);
    geometries.push(geo);
    materials.push(material);
  });

  /* ---------- Guirnalda de luces alrededor del globo (gira con él) ---------- */
  const clock = { value: 0 };
  const show = { value: reduce ? 1 : 0 };
  const px = { value: ratio };
  const WIRE = 1500;
  const BULBS = 44;
  const TURNS = 2.6;
  const TH0 = 30 * DEG;
  const TH1 = 150 * DEG;
  const PALETTE: [number, number, number][] = [
    [1, 0.3, 0.24],
    [1, 0.76, 0.1],
    [0.37, 0.88, 0.56],
    [0.35, 0.66, 1],
    [1, 0.95, 0.82],
  ];
  const gCount = WIRE + BULBS;
  const gPos = new Float32Array(gCount * 3);
  const gCol = new Float32Array(gCount * 3);
  const gSize = new Float32Array(gCount);
  const gPhase = new Float32Array(gCount);
  const place = (k: number, s: number, hang: number, radius: number) => {
    const sag = 0.05 * Math.sin(Math.PI * ((s * BULBS) % 1)); // el cable cae entre foco y foco
    const theta = TH0 + (TH1 - TH0) * s + sag + hang;
    const lon = s * TURNS * TWO_PI;
    gPos[k * 3] = radius * Math.sin(theta) * Math.cos(lon);
    gPos[k * 3 + 1] = radius * Math.cos(theta);
    gPos[k * 3 + 2] = radius * Math.sin(theta) * Math.sin(lon);
  };
  for (let w = 0; w < WIRE; w += 1) {
    place(w, w / (WIRE - 1), 0, 1.03);
    gCol.set([0.25, 0.68, 0.43], w * 3);
    gSize[w] = 3.4;
    gPhase[w] = -1;
  }
  for (let b = 0; b < BULBS; b += 1) {
    const k = WIRE + b;
    place(k, (b + 0.5) / BULBS, 0.022, 1.045);
    gCol.set(PALETTE[b % PALETTE.length]!, k * 3);
    gSize[k] = 46;
    gPhase[k] = b * 1.7;
  }
  const garlandGeo = new BufferGeometry();
  garlandGeo.setAttribute('position', new Float32BufferAttribute(gPos, 3));
  garlandGeo.setAttribute('aColor', new Float32BufferAttribute(gCol, 3));
  garlandGeo.setAttribute('aSize', new Float32BufferAttribute(gSize, 1));
  garlandGeo.setAttribute('aPhase', new Float32BufferAttribute(gPhase, 1));
  const garlandMat = new ShaderMaterial({
    uniforms: { uClock: clock, uPx: px, uShow: show },
    vertexShader: G_VERT,
    fragmentShader: G_FRAG,
    transparent: true,
    premultipliedAlpha: true,
    depthTest: false,
    depthWrite: false,
  });
  const garland = new Points(garlandGeo, garlandMat);
  garland.frustumCulled = false;
  garland.renderOrder = 1;
  if (christmas) spinner.add(garland);

  /* ---------- Estado ---------- */
  let rotY = -0.6;
  let tilt = BASE_TILT;
  let vel = 0; // velocidad angular (rad/s)
  let size = 1;
  let introStart: number | null = null;
  let introDone = reduce;
  let ready = false;
  let visible = true;
  let dragging = false;
  let disposed = false;
  let raf = 0;
  let last = 0;
  let idle = 0;
  let watched = 0; // cuadros seguidos medidos (los primeros se ignoran: compilación de shaders, subida de texturas)
  let spent = 0; // milisegundos acumulados en la tanda actual

  const apply = (p: number, scaleBoost: number) => {
    group.scale.set(scaleBoost, scaleBoost * (0.22 + 0.78 * p), scaleBoost);
    group.position.y = -(1 - p) * 0.62;
  };
  if (reduce) apply(1, 1);
  else apply(0, 0.42);

  const setSize = () => {
    size = Math.max(1, Math.round(wrap.clientWidth));
    renderer.setSize(size, size, false);
    camera.aspect = 1;
    camera.updateProjectionMatrix();
    kick();
  };

  const update = (dt: number, now: number) => {
    if (introStart !== null && !introDone) {
      const t = (now - introStart) / 1000;
      const p = easeOut(t / 1.1);
      apply(p, 0.42 + 0.58 * p);
      rotY += (1 - p) * (1 - p) * 2.6 * dt;
      time.value = t;
      show.value = Math.min(1, Math.max(0, (t - (sequenceEnd - 0.4)) / 0.8));
      if (t > Math.max(1.1, sequenceEnd)) {
        time.value = 1000;
        show.value = 1;
        apply(1, 1);
        introDone = true;
      }
    }
    if (!dragging) {
      rotY += vel * dt;
      vel *= Math.exp(-2.6 * dt);
      if (Math.abs(vel) < 0.002) vel = 0;
      tilt += (BASE_TILT - tilt) * (1 - Math.exp(-2.2 * dt));
      if (Math.abs(tilt - BASE_TILT) < 0.0008) tilt = BASE_TILT;
    }
    spinner.rotation.set(tilt, rotY, 0);
  };

  const needsFrames = () =>
    ready &&
    (!introDone || dragging || vel !== 0 || tilt !== BASE_TILT) &&
    (visible || !introDone || dragging);

  const frame = (now: number) => {
    raf = 0;
    if (disposed) return;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    if (last) {
      watched += 1;
      if (watched > 8) {
        spent += now - last;
        if (watched === 8 + 14) {
          if (spent / 14 > 25 && ratio > MIN_RATIO) {
            ratio = Math.max(MIN_RATIO, ratio * 0.8);
            renderer.setPixelRatio(ratio);
            px.value = ratio;
          }
          watched = 8; // sigue vigilando por tandas de 14 cuadros
          spent = 0;
        }
      }
    }
    last = now;
    clock.value = (now / 1000) % 1000;
    update(dt, now);
    renderer.render(scene, camera);
    if (needsFrames()) raf = requestAnimationFrame(frame);
    else {
      last = 0;
      watched = 0;
      spent = 0;
      // Quieto pero a la vista: se redibuja unas 9 veces por segundo solo para que titilen las luces
      if (christmas && !reduce && visible && introDone) {
        idle = window.setTimeout(() => {
          idle = 0;
          kick();
        }, 110);
      }
    }
  };

  function kick() {
    if (disposed || raf || !ready) return;
    raf = requestAnimationFrame(frame);
  }

  /* ---------- Arranque: cuando cargan las texturas (o a los 4 s) ---------- */
  const start = () => {
    if (ready || disposed) return;
    ready = true;
    if (!reduce) introStart = performance.now();
    kick();
  };
  onAllLoaded = start;
  if (loaded >= SOURCES.length) start();
  const failsafe = window.setTimeout(start, 4000);

  /* ---------- Entradas del usuario ---------- */
  let lastScrollY = window.scrollY;
  const onScroll = () => {
    const dy = window.scrollY - lastScrollY;
    lastScrollY = window.scrollY;
    if (reduce) return;
    vel = Math.max(-6, Math.min(6, vel + dy * 0.0042));
    kick();
  };
  if (!reduce) window.addEventListener('scroll', onScroll, { passive: true });

  let lx = 0;
  let ly = 0;
  let lt = 0;
  let trackedVel = 0;
  const onDown = (e: PointerEvent) => {
    dragging = true;
    vel = 0;
    trackedVel = 0;
    lx = e.clientX;
    ly = e.clientY;
    lt = performance.now();
    canvas.setPointerCapture(e.pointerId);
    wrap.classList.add('drag');
    kick();
  };
  const onMove = (e: PointerEvent) => {
    if (!dragging) return;
    const k = 2.6 / Math.max(1, wrap.clientWidth);
    const dx = e.clientX - lx;
    const dy = e.clientY - ly;
    const now = performance.now();
    const dtm = Math.max(1, now - lt) / 1000;
    rotY += dx * k;
    tilt = Math.max(-0.55, Math.min(0.75, tilt + dy * k * 0.8));
    trackedVel = 0.6 * trackedVel + 0.4 * ((dx * k) / dtm);
    lx = e.clientX;
    ly = e.clientY;
    lt = now;
    kick();
  };
  const onUp = (e: PointerEvent) => {
    if (!dragging) return;
    dragging = false;
    vel = Math.max(-6, Math.min(6, trackedVel));
    if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
    wrap.classList.remove('drag');
    kick();
  };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);

  /* ---------- Tamaño, visibilidad y tema ---------- */
  const ro = new ResizeObserver(setSize);
  ro.observe(wrap);
  setSize();

  const io = new IntersectionObserver(
    ([entry]) => {
      visible = !!entry?.isIntersecting;
      if (visible) kick();
    },
    { rootMargin: '120px' },
  );
  io.observe(wrap);

  const mo = new MutationObserver(() => {
    paper.value = readPaper();
    kick();
  });
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

  return () => {
    disposed = true;
    window.clearTimeout(failsafe);
    window.clearTimeout(idle);
    cancelAnimationFrame(raf);
    window.removeEventListener('scroll', onScroll);
    canvas.removeEventListener('pointerdown', onDown);
    canvas.removeEventListener('pointermove', onMove);
    canvas.removeEventListener('pointerup', onUp);
    canvas.removeEventListener('pointercancel', onUp);
    ro.disconnect();
    io.disconnect();
    mo.disconnect();
    geometries.forEach((g) => g.dispose());
    garlandGeo.dispose();
    garlandMat.dispose();
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
    renderer.dispose();
    renderer.forceContextLoss();
    wrap.classList.remove('drag');
  };
}
