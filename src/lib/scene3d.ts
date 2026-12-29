import {
  BufferGeometry, CanvasTexture, Color, ConeGeometry, CylinderGeometry, DirectionalLight, Group, Mesh,
  MeshPhysicalMaterial, MeshStandardMaterial, Object3D, OctahedronGeometry, PerspectiveCamera, PMREMGenerator, Scene, SphereGeometry, SRGBColorSpace,
  TorusGeometry, Vector3, WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { BanterStyle } from '../data/banter';
import type { ThemeId } from '../data/themes';
import type { Phase } from '../hooks/useBingoGame';
import { letterOf, LETTERS } from './bingo';
import { makePicture, type Motion } from './pictures3d';

const BALL_SIZE = 1.45;
const CAGE = 1.5;
const MINI = 0.27;
const PICTURE_SIZE = 3.5;
const SPARKS = 36;
/** Keeps the big center-stage view smooth on modest computers. */
const MAX_PIXELS = 1100;
const TURN = Math.PI * 2;
const FORWARD = new Vector3(0, 0, 1);

const css = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** A sphere bent into the theme's shape. Its texture still wraps it like a ball. */
function ballGeometry(theme: ThemeId, detail: number): BufferGeometry {
  const geometry = new SphereGeometry(1, detail, detail);
  const position = geometry.attributes.position;
  const v = new Vector3();
  for (let i = 0; i < position.count; i++) {
    v.fromBufferAttribute(position, i);
    if (theme === 'valentine') {
      const side = Math.abs(v.x);
      v.set(v.x * 1.1, v.y * 0.92 + side * Math.sqrt(Math.max(0, 1.35 - side)) * 0.62 - 0.22, v.z * 0.72);
    } else if (theme === 'halloween') {
      const around = Math.atan2(v.z, v.x);
      const rib = 1 - 0.07 * Math.abs(Math.cos(around * 5)) ** 6 * (1 - v.y * v.y);
      v.set(v.x * rib * 1.06, v.y * 0.9, v.z * rib * 1.06);
    } else if (theme === 'binondo') {
      const rib = 1 - 0.045 * Math.abs(Math.cos(Math.atan2(v.z, v.x) * 6)) ** 8 * (1 - v.y * v.y);
      v.set(v.x * rib * 1.08, v.y * 0.86, v.z * rib * 1.08);
    } else if (theme === 'birthday') {
      v.y *= v.y < 0 ? 1.16 : 1.02;
      if (v.y < 0) v.x *= 1 - v.y * v.y * 0.08;
    }
    position.setXYZ(i, v.x, v.y, v.z);
  }
  geometry.computeVertexNormals();
  return geometry;
}

/** Paints the ball's skin, with the number on the front and the back. */
function paintBall(theme: ThemeId, color: string, lines: string[]): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;
  const c = canvas.getContext('2d')!;
  c.fillStyle = color;
  c.fillRect(0, 0, 2048, 1024);
  if (theme === 'fiesta' || theme === 'newyear') {
    c.fillStyle = theme === 'fiesta' ? '#fff3d0' : '#d9ae45';
    const stripes = theme === 'fiesta' ? 16 : 40;
    for (let i = 0; i < stripes; i++) c.fillRect((i * 2048) / stripes, 0, 1024 / stripes, 1024);
  } else if (theme === 'classic' || theme === 'pasko') {
    c.fillStyle = theme === 'classic' ? '#ffffff' : '#f0bf4c';
    const band = theme === 'classic' ? 230 : 26;
    const top = theme === 'classic' ? 0 : 210;
    c.fillRect(0, top, 2048, band);
    c.fillRect(0, 1024 - top - band, 2048, band);
  } else if (theme === 'beach') {
    c.fillStyle = '#ffffff';
    for (let i = 0; i < 4; i++) c.fillRect(i * 512, 0, 256, 1024);
  } else if (theme === 'jeepney') {
    // Painted pinstripes over the body color.
    for (const [paint, y, height] of [['#e6ecf1', 0, 130], ['#101820', 130, 16], ['#ffcf1a', 160, 40], ['#e4262d', 212, 26], ['#1d56d6', 250, 20]] as const) {
      c.fillStyle = paint;
      c.fillRect(0, y, 2048, height);
      c.fillRect(0, 1024 - y - height, 2048, height);
    }
  } else if (theme === 'videoke') {
    // The little mirrors of a disco ball.
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 32; x++) {
        c.fillStyle = (x * 7 + y * 5) % 4 ? `rgba(255,255,255,${((x * 13 + y * 29) % 10) / 14})` : 'rgba(5,8,60,0.35)';
        c.fillRect(x * 64 + 3, y * 64 + 3, 58, 58);
      }
    }
  } else if (theme === 'tindahan') {
    // Peppermint swirl.
    c.strokeStyle = '#fff6e0';
    c.lineWidth = 60;
    for (let i = -8; i < 24; i++) {
      c.beginPath();
      c.moveTo(i * 128, 0);
      c.lineTo(i * 128 + 1024, 1024);
      c.stroke();
    }
  } else if (theme === 'kasalan') {
    // Pearl, with a lace edge above and below.
    c.fillStyle = 'rgba(255,253,248,0.55)';
    c.fillRect(0, 0, 2048, 1024);
    c.fillStyle = '#ffffff';
    for (let i = 0; i < 32; i++) {
      for (const [y, size] of [[205, 34], [819, 34], [150, 15], [874, 15]]) {
        c.beginPath();
        c.arc(32 + i * 64, y, size, 0, TURN);
        c.fill();
      }
    }
  } else if (theme === 'binondo') {
    c.fillStyle = '#ffcf4a';
    for (let i = 0; i < 12; i++) c.fillRect((i * 2048) / 12 - 6, 0, 12, 1024);
    c.fillRect(0, 170, 2048, 34);
    c.fillRect(0, 820, 2048, 34);
  } else if (theme === 'perya') {
    c.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 16; i++) {
      for (const y of [150, 874]) {
        c.beginPath();
        c.arc(64 + i * 128, y, 20, 0, TURN);
        c.fill();
      }
    }
  }
  if (lines.length) {
    const dark = theme === 'newyear' || theme === 'halloween';
    for (const x of [512, 1536]) {
      c.fillStyle = dark ? '#0d0a14' : '#ffffff';
      c.beginPath();
      c.arc(x, 512, 232, 0, TURN);
      c.fill();
      c.fillStyle = dark ? color : '#14141c';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      if (lines.length === 1) {
        c.font = `300px ${css('--display')}`;
        c.fillText(lines[0], x, 525);
      } else {
        c.font = `120px ${css('--display')}`;
        c.fillText(lines[0], x, 385);
        c.font = `220px ${css('--display')}`;
        c.fillText(lines[1], x, 560, 380);
      }
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

const GLOSS: Record<ThemeId, { roughness: number; metalness: number }> = {
  perya: { roughness: 0.25, metalness: 0 },
  fiesta: { roughness: 0.6, metalness: 0 },
  pasko: { roughness: 0.12, metalness: 0.35 },
  birthday: { roughness: 0.18, metalness: 0 },
  newyear: { roughness: 0.25, metalness: 0.55 },
  valentine: { roughness: 0.22, metalness: 0 },
  halloween: { roughness: 0.55, metalness: 0 },
  beach: { roughness: 0.2, metalness: 0 },
  jeepney: { roughness: 0.2, metalness: 0.4 },
  videoke: { roughness: 0.15, metalness: 0.5 },
  tindahan: { roughness: 0.15, metalness: 0 },
  kasalan: { roughness: 0.15, metalness: 0.1 },
  binondo: { roughness: 0.5, metalness: 0 },
  classic: { roughness: 0.3, metalness: 0 },
};

const easeOut = (t: number) => 1 - (1 - t) ** 3;

export interface BallScene {
  /** `pictured`: during the banter, show a picture of the phrase in place of the mystery ball. */
  show: (phase: Phase, ball: number | null, pictured: BanterStyle | null) => void;
  /** Draws with enough detail to be shown this many times larger. */
  sharpen: (zoom: number) => void;
  dispose: () => void;
}

/** The 3D draw: balls tumble in a cage, one flies out spinning, then lands on its number. */
export async function createBallScene(canvas: HTMLCanvasElement, theme: ThemeId): Promise<BallScene> {
  await document.fonts.load(`100px ${css('--display')}`, 'BINGO0123456789?').catch(() => {});

  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const room = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = room.texture;
  scene.environmentIntensity = 0.45;
  const sun = new DirectionalLight('#ffffff', 1.5);
  sun.position.set(-3, 5, 6);
  scene.add(sun);
  const camera = new PerspectiveCamera(35, 1, 0.1, 50);
  camera.position.z = 7.6;

  /* ----- The drawn ball ----- */
  const skin = new MeshPhysicalMaterial({ ...GLOSS[theme], clearcoat: 0.6, clearcoatRoughness: 0.2 });
  const hero = new Group();
  hero.add(new Mesh(ballGeometry(theme, 64), skin));
  const trim = new MeshStandardMaterial({ color: theme === 'halloween' ? '#5d8a2a' : '#e0b34a', roughness: 0.3, metalness: theme === 'halloween' ? 0 : 0.8 });
  if (theme === 'pasko' || theme === 'halloween') {
    const cap = new Mesh(new CylinderGeometry(theme === 'pasko' ? 0.2 : 0.07, theme === 'pasko' ? 0.2 : 0.14, 0.26, 20), trim);
    cap.position.y = theme === 'pasko' ? 1.06 : 0.98;
    if (theme === 'halloween') cap.rotation.z = 0.25;
    hero.add(cap);
  }
  if (theme === 'binondo') {
    for (const y of [0.86, -0.86]) {
      const rim = new Mesh(new CylinderGeometry(0.36, 0.36, 0.16, 28), trim);
      rim.position.y = y;
      hero.add(rim);
    }
    const tassel = new Mesh(new ConeGeometry(0.13, 0.42, 16), trim);
    tassel.position.y = -1.1;
    hero.add(tassel);
  } else if (theme === 'tindahan') {
    // The twisted ends of the wrapper.
    for (const side of [1, -1]) {
      const twist = new Mesh(new ConeGeometry(0.34, 0.4, 14), trim);
      twist.position.x = side * 1.1;
      twist.rotation.z = (side * Math.PI) / 2;
      hero.add(twist);
    }
  }
  hero.visible = false;
  scene.add(hero);

  /* ----- The cage and its balls ----- */
  const cage = new Group();
  const wire = new MeshStandardMaterial({ color: new Color(css('--accent')), roughness: 0.25, metalness: 0.7 });
  const bars = new Group();
  for (let i = 0; i < 6; i++) {
    const bar = new Mesh(new TorusGeometry(CAGE, 0.026, 10, 72), wire);
    bar.rotation.y = (i * Math.PI) / 6;
    bars.add(bar);
  }
  const belt = new Mesh(new TorusGeometry(CAGE, 0.045, 10, 72), wire);
  belt.rotation.x = Math.PI / 2;
  bars.add(belt);
  bars.rotation.x = 0.25;
  cage.add(bars);
  const miniShape = ballGeometry(theme, 20);
  const minis = Array.from({ length: 24 }, (_, i) => {
    const material = new MeshStandardMaterial({ ...GLOSS[theme], color: new Color(css(`--ball-${LETTERS[i % 5].toLowerCase()}`)) });
    const mesh = new Mesh(miniShape, material);
    mesh.scale.setScalar(MINI);
    mesh.position.randomDirection().multiplyScalar(Math.random() * 0.9);
    cage.add(mesh);
    return { mesh, velocity: new Vector3().randomDirection() };
  });
  cage.visible = false;
  scene.add(cage);

  const push = new Vector3();
  /** Gravity, a spinning cage, and balls that bounce off it and each other. */
  const tumble = (dt: number) => {
    bars.rotation.z += dt * 5;
    for (const { mesh, velocity } of minis) {
      const p = mesh.position;
      velocity.y -= 7 * dt;
      velocity.x += -p.y * 9 * dt;
      velocity.y += p.x * 9 * dt;
      velocity.z += (Math.random() - 0.5) * 9 * dt;
      p.addScaledVector(velocity, dt);
      const limit = CAGE - MINI - 0.04;
      if (p.length() > limit) {
        push.copy(p).normalize();
        const out = velocity.dot(push);
        if (out > 0) velocity.addScaledVector(push, -1.7 * out);
        p.setLength(limit);
      }
      velocity.clampLength(0, 6);
      mesh.rotation.x += velocity.y * dt * 2.5;
      mesh.rotation.y += velocity.x * dt * 2.5;
    }
    for (let i = 0; i < minis.length; i++) {
      for (let j = i + 1; j < minis.length; j++) {
        push.subVectors(minis[i].mesh.position, minis[j].mesh.position);
        const overlap = MINI * 2 - push.length();
        if (overlap <= 0) continue;
        push.normalize();
        minis[i].mesh.position.addScaledVector(push, overlap / 2);
        minis[j].mesh.position.addScaledVector(push, -overlap / 2);
        minis[i].velocity.addScaledVector(push, 0.5);
        minis[j].velocity.addScaledVector(push, -0.5);
      }
    }
  };

  /* ----- The phrase's picture, and sparks when it appears ----- */
  let picture: { body: Group; motion: Motion } | null = null;
  const free = (root: Object3D) =>
    root.traverse((node) => {
      if (!(node instanceof Mesh)) return;
      node.geometry.dispose();
      node.material.dispose();
    });
  const clearPicture = () => {
    if (!picture) return;
    scene.remove(picture.body);
    free(picture.body);
    picture = null;
  };

  const sparkShape = new OctahedronGeometry(0.09);
  const sparks = Array.from({ length: SPARKS }, (_, i) => {
    const color = new Color(css(`--ball-${LETTERS[i % 5].toLowerCase()}`));
    const mesh = new Mesh(sparkShape, new MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.5, roughness: 0.3 }));
    mesh.visible = false;
    scene.add(mesh);
    const angle = (i / SPARKS) * TURN;
    return { mesh, way: new Vector3(Math.cos(angle), Math.sin(angle), 0).multiplyScalar(1.7 + Math.random() * 0.9), twist: Math.random() * 9 };
  });
  /** A burst from the middle; some sparks stay and circle the picture. */
  const sparkle = (t: number) => {
    const out = easeOut(Math.min(1, t / 0.7));
    sparks.forEach(({ mesh, way, twist }, i) => {
      const stays = i % 4 === 0;
      const size = stays ? 0.7 + Math.sin(t * 5 + i) * 0.4 : 1 - t / 0.9;
      mesh.visible = size > 0;
      mesh.position.copy(way).multiplyScalar(out);
      if (stays) mesh.position.applyAxisAngle(FORWARD, t * 0.5);
      mesh.position.z = -0.8;
      mesh.rotation.set(t * twist, t * 4, 0);
      mesh.scale.setScalar(Math.max(0.01, size));
    });
  };

  /** Bursts out of the cage with a spin, then moves in its own way. */
  const perform = ({ body, motion }: { body: Group; motion: Motion }, t: number) => {
    const enter = Math.min(1, t / 0.7);
    const pop = enter < 1 ? easeOut(enter) * (1 + Math.sin(enter * Math.PI) * 0.18) : 1;
    const live = Math.min(1, Math.max(0, t - 0.6) * 3);
    const wave = (speed: number) => Math.sin((t - 0.6) * speed) * live;
    body.scale.setScalar(Math.max(0.01, pop));
    body.position.set(0, 0, Math.sin(enter * Math.PI) * 1.2);
    body.rotation.set(0, (1 - easeOut(enter)) * -TURN, 0);
    if (motion === 'spin') body.rotation.y += Math.max(0, t - 0.6) * 1.9;
    else body.rotation.y += wave(1.8) * (motion === 'sway' ? 0.5 : 0.25);
    if (motion === 'sway') body.rotation.z = wave(1.8) * 0.05;
    if (motion === 'bounce') {
      const hop = Math.abs(wave(5));
      body.position.y = hop * 0.28;
      body.scale.y *= 1 - (1 - hop) * 0.07 * live;
    }
    if (motion === 'shake') body.rotation.z = Math.sin(t * 26) * 0.09 * Math.max(0, Math.sin(t * 3)) * live;
    if (motion === 'float') {
      body.position.y = wave(2) * 0.16;
      body.rotation.z = wave(1.4) * 0.07;
    }
    // Turns over, rests, and turns back.
    if (motion === 'flip') body.rotation.z = Math.max(0, t - 0.8) * 1.4 - Math.sin(Math.max(0, t - 0.8) * 2.8) * 0.5;
    if (motion === 'beat') body.scale.multiplyScalar(1 + Math.max(0, Math.sin(t * 7)) ** 6 * 0.12 * live);
  };

  /* ----- Animation ----- */
  let phase: Phase = 'idle';
  let since = 0;
  let previous: Phase = 'idle';
  let landFrom = 0;
  let landTo = 0;
  /** True when the ball takes over from a picture, so it needs to fly in. */
  let fromPicture = false;
  let frame = 0;
  let last = 0;
  let disposed = false;
  let shown: number | null = null;

  const setSkin = (color: string, lines: string[]) => {
    skin.map?.dispose();
    skin.map = paintBall(theme, color, lines);
    skin.needsUpdate = true;
  };

  /** The ball bursts out of the cage toward the viewer, then drops back. */
  const flight = (t: number, height: number) => {
    const k = Math.min(1, t);
    hero.scale.setScalar(BALL_SIZE * (0.15 + 0.85 * easeOut(Math.min(1, k * 1.6))));
    hero.position.set(0, Math.sin(k * Math.PI) * 0.25, Math.sin(k * Math.PI) * height);
  };

  const draw = (now: number) => {
    const dt = Math.min(0.033, (now - last) / 1000 || 0);
    last = now;
    const t = (now - since) / 1000;
    let moving = phase !== 'idle';

    if (phase === 'rolling') {
      cage.scale.setScalar(easeOut(Math.min(1, t * 3)));
      tumble(dt);
      cage.rotation.y = Math.sin(t * 2) * 0.25;
    } else if (cage.visible) {
      const leave = Math.min(1, t * 2.5);
      cage.scale.setScalar(1 - leave * 0.9);
      cage.position.z = -5 * leave;
      tumble(dt);
      if (leave === 1) cage.visible = false;
    }

    if (phase === 'banter' && picture) {
      perform(picture, t);
      sparkle(t);
    } else if (phase === 'banter') {
      flight(t / 0.8, 2);
      hero.rotation.y += dt * (t < 0.8 ? 14 : 3.2);
      hero.rotation.x = Math.sin(t * 2.4) * 0.16;
      hero.rotation.z = Math.sin(t * 1.7) * 0.12;
    } else if (phase === 'revealed') {
      if (picture) {
        // The picture shrinks away as its ball bursts through.
        const left = 1 - t / 0.25;
        if (left > 0) picture.body.scale.setScalar(left);
        else clearPicture();
      }
      const k = Math.min(1, t / 1.15);
      hero.rotation.y = landFrom + (landTo - landFrom) * easeOut(k);
      hero.rotation.x *= 0.9;
      hero.rotation.z *= 0.9;
      if (previous === 'banter' && !fromPicture) {
        hero.scale.setScalar(BALL_SIZE);
        hero.position.set(0, 0, Math.sin(Math.min(1, t / 0.7) * Math.PI) * 1.7);
      } else {
        flight(t / 0.9, 2);
      }
      moving = k < 1 || Math.abs(hero.rotation.x) > 0.001;
    }

    renderer.render(scene, camera);
    frame = moving && !disposed ? requestAnimationFrame(draw) : 0;
  };

  const wake = () => {
    if (frame || disposed) return;
    last = performance.now();
    frame = requestAnimationFrame(draw);
  };

  let zoom = 1;
  const resize = () => {
    const size = canvas.clientWidth;
    if (!size || disposed) return;
    renderer.setPixelRatio(Math.min(Math.min(devicePixelRatio, 2) * zoom, MAX_PIXELS / size));
    renderer.setSize(size, size, false);
    // Resizing clears the canvas, so redraw before anyone sees it empty.
    renderer.render(scene, camera);
    wake();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  return {
    show(next, ball, pictured) {
      // Asked again with nothing new, such as when the host edits a phrase.
      if (next === phase && ball === shown) return;
      shown = ball;
      previous = phase;
      phase = next;
      since = performance.now();
      if (next !== 'revealed') clearPicture();
      for (const { mesh } of sparks) mesh.visible = false;
      if (next === 'rolling') {
        hero.visible = false;
        cage.visible = true;
        cage.position.z = 0;
      } else if (next === 'banter' && ball !== null && pictured && (picture = makePicture(ball, PICTURE_SIZE, pictured === 'witty'))) {
        picture.body.scale.setScalar(0.01);
        scene.add(picture.body);
        hero.visible = false;
      } else if (next === 'banter') {
        setSkin(css('--accent'), ['?']);
        hero.visible = true;
        hero.rotation.set(0, 0, 0);
      } else if (next === 'revealed' && ball !== null) {
        const letter = letterOf(ball);
        setSkin(css(`--ball-${letter.toLowerCase()}`), [letter, String(ball)]);
        hero.visible = true;
        fromPicture = picture !== null;
        if (fromPicture) hero.rotation.set(0, 0, 0);
        landFrom = hero.rotation.y;
        // Spin on for two more turns and stop facing the crowd.
        landTo = (Math.ceil(landFrom / TURN) + 2) * TURN;
        if (previous === 'idle') {
          // Restored after a refresh or a theme change: no show, just the ball.
          landFrom = landTo;
          since -= 5000;
          cage.visible = false;
        }
      }
      wake();
    },
    sharpen(next) {
      if (next === zoom) return;
      zoom = next;
      resize();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      free(scene);
      skin.map?.dispose();
      room.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
