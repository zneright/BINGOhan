import {
  BufferGeometry, CapsuleGeometry, CatmullRomCurve3, ConeGeometry, CylinderGeometry, ExtrudeGeometry, Group, LatheGeometry, Mesh,
  MeshStandardMaterial, Object3D, Shape, SphereGeometry, SplineCurve, TorusGeometry, TubeGeometry, Vector2, Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

/** Building blocks for the pictures in `pictures3d.ts`: simple shapes, props, and toy people. */

export type XYZ = [number, number, number];
export type Look = { metal?: number; rough?: number; glow?: number; clear?: number };

export const SKIN = '#d99a6c';
export const HAIR = '#2a1a14';
export const GOLD = '#f2bd3a';
export const RED = '#d8262f';
export const WHITE = '#fffaf0';
export const DARK = '#23202b';
export const WOOD = '#8a5528';
export const GREEN = '#3f9b45';
export const PINK = '#f27aa5';
export const BLUE = '#2f74d0';
export const STEEL = '#c3ccd6';
export const shiny: Look = { metal: 0.75, rough: 0.25 };

/* ----- Shapes ----- */

export function mesh(geometry: BufferGeometry, color: string, at: XYZ = [0, 0, 0], turn: XYZ = [0, 0, 0], look: Look = {}): Mesh {
  const made = new Mesh(
    geometry,
    new MeshStandardMaterial({
      color,
      roughness: look.rough ?? 0.45,
      metalness: look.metal ?? 0,
      emissive: color,
      emissiveIntensity: look.glow ?? 0,
      transparent: look.clear !== undefined,
      opacity: look.clear ?? 1,
    }),
  );
  made.position.set(...at);
  made.rotation.set(...turn);
  return made;
}

/** A sphere, or an egg shape when given three sizes. */
export const ball = (size: number | XYZ, color: string, at?: XYZ, look?: Look, turn?: XYZ) => {
  const made = mesh(new SphereGeometry(1, 32, 24), color, at, turn, look);
  if (typeof size === 'number') made.scale.setScalar(size);
  else made.scale.set(...size);
  return made;
};
export const box = (size: XYZ, color: string, at?: XYZ, turn?: XYZ, look?: Look) =>
  mesh(new RoundedBoxGeometry(...size, 3, Math.min(...size) * 0.18), color, at, turn, look);
export const can = (top: number, bottom: number, height: number, color: string, at?: XYZ, turn?: XYZ, look?: Look) =>
  mesh(new CylinderGeometry(top, bottom, height, 36), color, at, turn, look);
export const cone = (radius: number, height: number, color: string, at?: XYZ, turn?: XYZ, look?: Look) =>
  mesh(new ConeGeometry(radius, height, 28), color, at, turn, look);
export const ring = (radius: number, thick: number, color: string, at?: XYZ, turn?: XYZ, look?: Look, arc = Math.PI * 2) =>
  mesh(new TorusGeometry(radius, thick, 14, 48, arc), color, at, turn, look);
export const pill = (radius: number, length: number, color: string, at?: XYZ, turn?: XYZ, look?: Look) =>
  mesh(new CapsuleGeometry(radius, length, 8, 20), color, at, turn, look);
export const tube = (points: XYZ[], radius: number, color: string, look?: Look) =>
  mesh(
    new TubeGeometry(new CatmullRomCurve3(points.map((p) => new Vector3(...p))), Math.max(24, points.length * 5), radius, 12),
    color, undefined, undefined, look,
  );

/** Spins an outline of [radius, height] points into a pot, bottle, or dress. */
export const lathe = (points: [number, number][], color: string, at?: XYZ, look?: Look) => {
  const made = mesh(new LatheGeometry(points.map(([x, y]) => new Vector2(x, y)), 48), color, at, undefined, look);
  (made.material as MeshStandardMaterial).side = 2;
  return made;
};

/** The same, with the corners of the outline rounded into curves. */
export const pot = (points: [number, number][], color: string, at?: XYZ, look?: Look) =>
  lathe(new SplineCurve(points.map(([x, y]) => new Vector2(x, y))).getPoints(48).map((p): [number, number] => [Math.max(0, p.x), p.y]), color, at, look);

/** A flat shape with some thickness. */
export const slab = (shape: Shape, depth: number, color: string, at: XYZ = [0, 0, 0], turn?: XYZ, look?: Look) => {
  const geometry = new ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 24 });
  geometry.translate(0, 0, -depth / 2);
  return mesh(geometry, color, at, turn, look);
};
export const outline = (...points: [number, number][]) => new Shape(points.map(([x, y]) => new Vector2(x, y)));

export function group(...parts: Object3D[]): Group {
  const made = new Group();
  if (parts.length) made.add(...parts);
  return made;
}

export function put<T extends Object3D>(part: T, at: XYZ, scale = 1, turn: XYZ = [0, 0, 0]): T {
  part.position.set(...at);
  part.scale.multiplyScalar(scale);
  part.rotation.set(...turn);
  return part;
}

export const times = <T>(count: number, make: (i: number) => T): T[] => Array.from({ length: count }, (_, i) => make(i));

/** Point `i` of `count` on a circle. */
export const around = (i: number, count: number, radius: number): [number, number] => {
  const angle = (i / count) * Math.PI * 2;
  return [Math.cos(angle) * radius, Math.sin(angle) * radius];
};

/* ----- Props ----- */

export const starShape = (points: number, outer: number, inner: number) =>
  outline(
    ...times(points * 2, (i): [number, number] => {
      const angle = Math.PI / 2 + (i * Math.PI) / points;
      const radius = i % 2 ? inner : outer;
      return [Math.cos(angle) * radius, Math.sin(angle) * radius];
    }),
  );

export function heart(size: number, color: string, at: XYZ = [0, 0, 0], turn?: XYZ) {
  const s = new Shape();
  s.moveTo(0, -0.95);
  s.bezierCurveTo(-0.5, -0.5, -1.1, -0.1, -1.1, 0.4);
  s.bezierCurveTo(-1.1, 1.05, -0.25, 1.1, 0, 0.5);
  s.bezierCurveTo(0.25, 1.1, 1.1, 1.05, 1.1, 0.4);
  s.bezierCurveTo(1.1, -0.1, 0.5, -0.5, 0, -0.95);
  const geometry = new ExtrudeGeometry(s, { depth: 0.25, bevelEnabled: true, bevelSize: 0.14, bevelThickness: 0.2, bevelSegments: 8, curveSegments: 24 });
  geometry.translate(0, 0, -0.12);
  const made = mesh(geometry, color, at, turn, { rough: 0.2 });
  made.scale.setScalar(size);
  return made;
}

/** A gold coin with a peso sign. */
export function coin(at: XYZ, turn: XYZ = [0, 0, 0], size = 0.5) {
  const sign = group(
    box([0.13, 0.95, 0.1], DARK, [-0.2, 0, 0]),
    ring(0.24, 0.06, DARK, [-0.12, 0.22, 0], [0, 0, -Math.PI / 2], {}, Math.PI),
    box([0.8, 0.07, 0.08], DARK, [0, 0.3, 0]),
    box([0.8, 0.07, 0.08], DARK, [0, 0.14, 0]),
  );
  const made = group(
    can(1, 1, 0.2, GOLD, [0, 0, 0], [Math.PI / 2, 0, 0], shiny),
    ring(0.95, 0.09, GOLD, [0, 0, 0.08], undefined, shiny),
    put(sign, [0, 0, 0.11]),
  );
  return put(made, at, size, turn);
}

export const bill = (at: XYZ, turn: XYZ, color: string) =>
  put(group(box([1.5, 0.75, 0.05], color), box([1.3, 0.56, 0.07], '#d6edc9'), can(0.19, 0.19, 0.09, color, [0, 0, 0], [Math.PI / 2, 0, 0])), at, 1, turn);

export const wheels = (xs: number[], y: number, z: number, radius = 0.26) =>
  xs.flatMap((x) => [z, -z].map((side) =>
    put(group(
      can(radius, radius, 0.2, DARK, [0, 0, 0], [Math.PI / 2, 0, 0]),
      can(radius * 0.5, radius * 0.5, 0.23, STEEL, [0, 0, 0], [Math.PI / 2, 0, 0], shiny),
    ), [x, y, side]),
  ));

export const car = (color: string, at: XYZ) =>
  put(group(box([1.1, 0.32, 0.6], color), box([0.6, 0.3, 0.52], '#bfe3f7', [-0.05, 0.28, 0]), ...wheels([-0.32, 0.32], -0.18, 0.26, 0.14)), at);

export const flower = (at: XYZ, color = RED, size = 0.2) =>
  put(group(...times(5, (i) => { const [x, y] = around(i, 5, 0.8); return ball([0.62, 0.62, 0.3], color, [x, y, 0]); }), ball(0.5, GOLD, [0, 0, 0.15])), at, size);

/** A speech bubble with three dots. */
export const bubble = (at: XYZ, size = 1, color = WHITE) =>
  put(group(
    ball([0.7, 0.48, 0.2], color),
    cone(0.16, 0.4, color, [-0.32, -0.46, 0], [0, 0, 2.6]),
    ...times(3, (i) => ball(0.08, DARK, [-0.28 + i * 0.28, 0, 0.2])),
  ), at, size);

/** The Z of a good sleep. */
export function sleepy(at: XYZ, size: number) {
  const z = slab(
    outline([-0.5, 0.5], [0.5, 0.5], [0.5, 0.28], [-0.1, -0.28], [0.5, -0.28], [0.5, -0.5], [-0.5, -0.5], [-0.5, -0.28], [0.1, 0.28], [-0.5, 0.28]),
    0.12, BLUE, at,
  );
  z.scale.setScalar(size);
  return z;
}

export const water = (radius: number, [x, y, z]: XYZ) =>
  group(
    can(radius, radius * 0.96, 0.3, '#3d9be0', [x, y, z], undefined, { rough: 0.15 }),
    ...times(3, (i) => ring(radius * (0.35 + i * 0.24), 0.035, '#bfe6ff', [x, y + 0.16, z], [Math.PI / 2, 0, 0])),
  );

export const plate = (y: number) => lathe([[0, 0], [0.84, 0], [1.4, 0.18], [1.4, 0.24], [0.84, 0.07], [0, 0.07]], WHITE, [0, y, 0], { rough: 0.2 });

/** A bottle with a label. */
export const bottle = (glass: string, label: string, cap: string) =>
  group(
    lathe([[0, -1.2], [0.52, -1.2], [0.56, -1.1], [0.56, 0.25], [0.45, 0.5], [0.2, 0.72], [0.2, 1.1], [0, 1.1]], glass, undefined, { rough: 0.1 }),
    can(0.575, 0.575, 0.75, label, [0, -0.4, 0]),
    can(0.25, 0.25, 0.28, cap, [0, 1.15, 0]),
  );

/* ----- People ----- */

interface Face {
  hair?: 'short' | 'long' | 'curly' | 'bun' | 'one' | 'sides' | 'none';
  hairColor?: string;
  skin?: string;
  eyes?: 'open' | 'closed' | 'wink' | 'shades' | 'glasses';
  mouth?: 'smile' | 'open' | 'sad' | 'small';
  blush?: boolean;
}

/** A round toy head, looking at the crowd. */
export function head({ hair = 'short', hairColor = HAIR, skin = SKIN, eyes = 'open', mouth = 'smile', blush }: Face = {}): Group {
  const made = group(ball(1, skin), ball(0.2, skin, [-1, -0.05, 0]), ball(0.2, skin, [1, -0.05, 0]), ball(0.1, skin, [0, -0.1, 1.02]));
  const arc = Math.PI;
  for (const side of [-1, 1]) {
    const x = side * 0.36;
    if (eyes === 'closed' || (eyes === 'wink' && side === 1)) {
      made.add(ring(0.15, 0.035, DARK, [x, 0.12, 0.93], [0, side * 0.35, Math.PI], {}, arc));
    } else if (eyes === 'shades') {
      made.add(box([0.62, 0.4, 0.12], '#111118', [x, 0.12, 0.96], [0, side * 0.25, 0], { rough: 0.08, metal: 0.4 }));
    } else {
      made.add(ball([0.12, 0.17, 0.08], DARK, [x, 0.1, 0.91], { rough: 0.1 }), ball(0.04, WHITE, [x + 0.04, 0.17, 0.985], { glow: 0.5 }));
    }
    if (eyes === 'glasses') made.add(ring(0.25, 0.035, DARK, [x, 0.1, 1.0], [0, side * 0.25, 0]));
    if (eyes !== 'shades') made.add(pill(0.035, 0.2, hair === 'none' ? HAIR : hairColor, [x, 0.42, 0.88], [0, 0, Math.PI / 2 - side * 0.15]));
    if (blush) made.add(ball([0.17, 0.11, 0.05], '#ef7d7d', [side * 0.6, -0.22, 0.77], {}, [0, side * 0.6, 0]));
  }
  if (eyes === 'shades' || eyes === 'glasses') made.add(box([0.24, 0.06, 0.06], DARK, [0, 0.14, 1.02]));

  if (mouth === 'open') made.add(ball([0.27, 0.25, 0.1], '#7c1a24', [0, -0.47, 0.85]), ball([0.17, 0.09, 0.08], PINK, [0, -0.6, 0.88]));
  else if (mouth === 'small') made.add(ball([0.09, 0.06, 0.06], '#b8414b', [0, -0.45, 0.89]));
  else if (mouth === 'sad') made.add(ring(0.24, 0.045, '#8e2a32', [0, -0.62, 0.86], [0.45, 0, 0], {}, arc));
  else made.add(ring(0.26, 0.045, '#8e2a32', [0, -0.34, 0.9], [0, 0, Math.PI], {}, arc));

  if (hair === 'curly') {
    for (let i = 0; i < 60; i++) {
      const y = 1 - (i / 60) * 1.5;
      const angle = i * 2.4;
      const out = Math.sqrt(Math.max(0, 1 - y * y));
      const [x, z] = [Math.cos(angle) * out, Math.sin(angle) * out];
      if (z > 0.3 && y < 0.62) continue; // Keep the face clear.
      made.add(ring(0.17, 0.09, hairColor, [x * 1.12, y * 1.12, z * 1.12], [i, i * 2, 0]));
    }
  } else if (hair === 'one') {
    made.add(tube([[0, 0.98, 0], [0.05, 1.35, 0], [0.3, 1.6, 0], [0.5, 1.45, 0], [0.4, 1.3, 0]], 0.04, hairColor));
  } else if (hair === 'sides') {
    for (const side of [-1, 1]) {
      made.add(...times(4, (i) => ball(0.24, hairColor, [side * (0.98 - i * 0.04), 0.3 - i * 0.12, -0.1 - i * 0.18])));
    }
  } else if (hair !== 'none') {
    made.add(ball(1.06, hairColor, [0, 0.16, -0.16]));
    if (hair === 'long') made.add(ball([1.16, 1.25, 0.6], hairColor, [0, -0.42, -0.5]));
    if (hair === 'bun') made.add(ball(0.42, hairColor, [0, 1.25, -0.25]));
  }
  return made;
}

/** Where a right hand goes. The left one mirrors it. */
const HANDS = { down: [0.72, -0.35, 0.15], up: [0.95, 0.95, 0.1], front: [0.42, 0.05, 0.85] } as const;
type Arm = keyof typeof HANDS;

interface Person extends Face {
  shirt?: string;
  bottom?: string;
  dress?: boolean;
  belly?: number;
  arms?: [Arm, Arm];
  kneel?: boolean;
}

/** A whole toy person. */
export function person({ shirt = BLUE, bottom = '#3a4a75', dress, belly, arms = ['down', 'down'], kneel, ...face }: Person = {}): Group {
  const skin = face.skin ?? SKIN;
  const made = group(
    put(head(face), [0, 1.02, 0], 0.62),
    dress ? lathe([[0.2, 0.5], [0.36, 0.25], [0.28, 0], [0.75, -0.85], [0, -0.85]], shirt) : pill(0.36, 0.42, shirt, [0, 0.08, 0]),
  );
  if (belly) made.add(ball(belly, shirt, [0, -0.12, 0.3]));
  arms.forEach((way, i) => {
    const side = i ? 1 : -1;
    const [x, y, z] = HANDS[way];
    made.add(
      tube([[side * 0.3, 0.3, 0], [side * (x * 0.6 + 0.25), (0.3 + y) / 2 - 0.08, z * 0.45], [side * x, y, z]], 0.11, shirt),
      ball(0.15, skin, [side * x, y, z]),
    );
  });
  if (kneel) {
    made.add(
      tube([[-0.2, -0.3, 0], [-0.22, -0.4, 0.6], [-0.22, -0.62, 0.68], [-0.22, -1, 0.66]], 0.17, bottom),
      box([0.3, 0.18, 0.5], DARK, [-0.22, -1.05, 0.76]),
      tube([[0.2, -0.3, 0], [0.22, -0.85, 0.12], [0.22, -1, -0.1], [0.22, -1, -0.7]], 0.17, bottom),
      box([0.28, 0.42, 0.18], DARK, [0.22, -0.98, -0.85]),
    );
  } else {
    for (const side of [-1, 1]) {
      made.add(pill(0.16, 0.5, dress ? skin : bottom, [side * 0.2, -0.72, 0]), box([0.32, 0.2, 0.5], DARK, [side * 0.2, -1.12, 0.08]));
    }
  }
  return made;
}

/** A hand from the front. Each of the four fingers is up (true) or folded. */
export function hand(up: boolean[]): Group {
  const made = group(ball([0.55, 0.6, 0.3], SKIN), can(0.3, 0.34, 0.7, SKIN, [0, -0.75, 0]), can(0.42, 0.42, 0.35, BLUE, [0, -1.1, 0]));
  up.forEach((open, i) => {
    const x = -0.39 + i * 0.26;
    made.add(
      open
        ? pill(0.14, 0.75, SKIN, [x, 0.85 - Math.abs(i - 1.4) * 0.08, 0], [0, 0, (1.5 - i) * 0.1])
        : ball([0.15, 0.24, 0.2], SKIN, [x, 0.32, 0.24]),
    );
  });
  made.add(up.every(Boolean) ? pill(0.14, 0.5, SKIN, [0.68, 0.1, 0], [0, 0, -0.9]) : pill(0.14, 0.45, SKIN, [0.1, 0.02, 0.36], [0, 0, 1.3]));
  return made;
}
