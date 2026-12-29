import { Box3, ConeGeometry, CylinderGeometry, Group, IcosahedronGeometry, MeshStandardMaterial, Path, Shape, Vector3 } from 'three';
import {
  around, ball, bill, BLUE, bottle, box, bubble, can, car, coin, cone, DARK, flower, GOLD, GREEN, group, HAIR, hand, head, heart, lathe,
  mesh, outline, person, pill, PINK, plate, pot, put, RED, ring, shiny, SKIN, slab, sleepy, starShape, STEEL, times, tube, water, wheels,
  WHITE, WOOD, type XYZ,
} from './shapes3d';

/** How a picture moves while the crowd guesses. */
export type Motion = 'spin' | 'sway' | 'bounce' | 'shake' | 'float' | 'flip' | 'beat';

/**
 * A little 3D picture for each phrase, shown while the caller says it.
 * No picture shows the ball's number, unless the phrase itself says it.
 */
const PICTURES: Record<number, [Motion, () => Group]> = {
  /* ----- B ----- */

  // Long straight hair, with a comb
  1: ['sway', () => group(
    put(head({ hair: 'long' }), [-0.3, 0.2, 0]),
    ...[-1, 1].map((s) => box([0.42, 2.3, 0.5], HAIR, [-0.3 + s * 0.98, -0.75, -0.25])),
    box([0.22, 1.9, 0.14], PINK, [1.75, -0.2, 0.3]), ...times(9, (i) => box([0.34, 0.07, 0.1], PINK, [1.5, 0.6 - i * 0.2, 0.3])),
  )],
  // Down on one knee
  2: ['sway', () => put(group(
    person({ kneel: true, arms: ['down', 'front'], shirt: WHITE }),
    flower([0.42, 0.5, 0.95], RED, 0.22),
    tube([[0.42, 0.4, 0.93], [0.44, 0.1, 0.93], [0.42, -0.15, 0.9]], 0.03, GREEN),
  ), [0, 0, 0], 1, [0, 0.6, 0])],
  3: ['bounce', () => group(
    person({ arms: ['down', 'up'], shirt: RED, mouth: 'open' }),
    ball([0.7, 0.36, 0.7], GOLD, [0, 1.5, -0.05]), can(0.45, 0.45, 0.06, GOLD, [0, 1.45, 0.55]),
  )],
  4: ['float', () => group(
    slab(outline([-1.4, 0.3], [1.5, 0.45], [1.1, -0.4], [-1.1, -0.4]), 0.7, RED),
    box([1.9, 0.4, 0.62], WHITE, [-0.05, 0.6, 0]), box([1.2, 0.35, 0.5], WHITE, [-0.1, 0.95, 0]),
    ...times(5, (i) => ball(0.08, BLUE, [-0.75 + i * 0.36, 0.62, 0.32])),
    ...[-0.4, 0.2].flatMap((x) => [can(0.17, 0.2, 0.7, DARK, [x, 1.4, 0]), can(0.185, 0.19, 0.18, RED, [x, 1.5, 0])]),
    ball(0.2, '#e4e6ea', [-0.55, 1.95, 0]), ball(0.28, '#e4e6ea', [-0.85, 2.2, 0]),
    water(1.6, [0, -0.5, 0]),
  )],
  5: ['sway', () => put(group(
    plate(-0.6),
    ...([[-0.6, -0.25, 0.35], [0.6, -0.25, 0.35], [0, -0.25, -0.55], [0, 0.3, 0.05]] as XYZ[]).map((at) => put(group(
      can(0.5, 0.36, 0.45, '#fffdf6'), ball([0.5, 0.2, 0.5], '#fffdf6', [0, 0.22, 0]), box([0.34, 0.06, 0.2], '#ffb52b', [0, 0.42, 0], [0, 0.5, 0]),
    ), at)),
  ), [0, 0, 0], 1, [0.35, 0, 0])],
  // A red dress
  6: ['spin', () => group(
    pot([[0.3, 0.78], [0.42, 0.55], [0.4, 0.32], [0.24, 0], [0.46, -0.4], [0.42, -0.85], [0.75, -1.4]], RED, undefined, { rough: 0.2 }),
    ...[-0.25, 0.25].map((x) => tube([[x * 1.3, 0.72, 0.15], [x * 1.1, 1.05, 0], [x * 1.3, 0.72, -0.15]], 0.035, RED)),
    ring(0.27, 0.05, GOLD, [0, 0, 0], [Math.PI / 2, 0, 0], shiny),
    can(0.14, 0.17, 0.35, WOOD, [0, 0.95, 0]), ball(0.13, WOOD, [0, 1.18, 0]),
  )],
  7: ['sway', () => group(
    slab(outline([-0.6, 1], [0.7, 1], [0.7, 0.65], [0, -1], [-0.42, -1], [0.22, 0.6], [-0.6, 0.6]), 0.3, GOLD, [0.35, 0, 0], undefined, shiny),
    ...times(4, (i) => { const [x, y] = around(i + 0.5, 4, 0.36); return heart(0.32, GREEN, [-0.8 + x, -0.35 + y, 0.4], [0, 0, ((i + 0.5) / 4) * Math.PI * 2 - Math.PI / 2]); }),
    tube([[-0.8, -0.4, 0.3], [-0.75, -0.9, 0.3], [-0.95, -1.25, 0.3]], 0.05, GREEN),
  )],
  // A twisted, sugared doughnut
  8: ['spin', () => group(
    ...[0, Math.PI].map((start) => tube(times(25, (i): XYZ => { const a = start + i * 0.55; return [Math.cos(a) * 0.3, -1.3 + i * 0.108, Math.sin(a) * 0.3]; }), 0.29, start ? '#c98235' : '#dc9a4a')),
    ...times(50, (i) => ball(0.035, WHITE, [Math.cos(i * 2.4) * 0.57, -1.2 + i * 0.048, Math.sin(i * 2.4) * 0.57])),
  )],
  9: ['sway', () => group(
    head({ hair: 'long', blush: true }),
    cone(0.22, 0.42, PINK, [0.38, 1, 0.55], [0, 0, -1.57]), cone(0.22, 0.42, PINK, [0.78, 1, 0.55], [0, 0, 1.57]), ball(0.13, RED, [0.58, 1, 0.58]),
    ...[-1, 1].map((s) => ball(0.09, GOLD, [s * 1.05, -0.32, 0.1], shiny)),
  )],
  // Only one bite left
  10: ['shake', () => put(group(
    plate(-0.5),
    put(group(ring(0.62, 0.3, '#d08b45', undefined, undefined, {}, 1.5), ring(0.62, 0.27, PINK, [0, 0, 0.08], undefined, {}, 1.5)), [-0.3, -0.12, 0.5], 1, [-Math.PI / 2, 0, 0.8]),
    ...times(9, (i) => ball(0.05 + (i % 3) * 0.02, '#d08b45', [Math.cos(i * 2.1) * 0.8, -0.38, Math.sin(i * 2.1) * 0.7])),
    put(head({ mouth: 'sad' }), [0, 0.75, -0.9], 0.75),
  ), [0, 0, 0], 1, [0.3, 0, 0])],
  // A runny nose, two drips like the two ones
  11: ['shake', () => group(
    head({ mouth: 'sad' }), ball(0.17, '#e88f7a', [0, -0.1, 1.04]),
    ...[-1, 1].map((s) => pill(0.055, 0.26, '#a9d86e', [s * 0.09, -0.36, 1.06], undefined, { rough: 0.1 })),
  )],
  12: ['sway', () => put(group(
    box([2.6, 0.35, 2], '#9aa0ab', [0, -0.35, 0]),
    ...times(12, (i) => ball([0.27, 0.36, 0.27], i % 3 ? '#f4ddc0' : '#e2b78d', [-0.93 + (i % 4) * 0.62, 0, -0.62 + Math.floor(i / 4) * 0.62])),
  ), [0, 0, 0], 1, [0.75, 0, 0])],
  // The bag of silver
  13: ['shake', () => group(
    pot([[0, -1], [0.75, -0.98], [0.98, -0.5], [0.8, 0.1], [0.32, 0.5], [0.3, 0.6], [0.55, 0.95], [0.4, 0.9], [0, 0.6]], '#7a5230'),
    ring(0.33, 0.07, GOLD, [0, 0.55, 0], [Math.PI / 2, 0, 0]),
    ...times(9, (i) => can(0.26, 0.26, 0.07, STEEL, [Math.cos(i * 0.4) * 1.2, -0.95 + (i % 3) * 0.08, 0.3 + Math.sin(i * 0.4) * 0.9], [0.3 * (i % 3), 0, 0.2 * (i % 2)], shiny)),
  )],
  14: ['beat', () => group(
    heart(1.05, RED), can(0.05, 0.05, 3, GOLD, undefined, [0, 0, -1.15], shiny),
    cone(0.16, 0.36, GOLD, [1.45, 0.65, 0], [0, 0, -1.15], shiny),
    ...times(3, (i) => box([0.1, 0.46, 0.06], '#ff9db5', [-1.36 + i * 0.13, -0.61 + i * 0.058, 0], [0, 0, 0.42])),
  )],
  // Payday
  15: ['bounce', () => group(
    ...[-0.35, 0.05, 0.45].map((x, i) => bill([x, 0.4 + i * 0.08, -0.08 + i * 0.05], [0, 0, 1.75 - i * 0.2], i % 2 ? '#e0a33c' : '#6fb36a')),
    box([2.1, 1.3, 0.12], '#e7c58f', [0, -0.45, -0.18]),
    slab(outline([-1.02, 0.15], [0, -0.55], [1.02, 0.15], [1.02, -1.08], [-1.02, -1.08]), 0.08, '#f3d9a8', [0, 0, 0.25]),
    coin([0.7, -0.75, 0.45], undefined, 0.32),
  )],

  /* ----- I ----- */

  16: ['spin', () => group(
    can(0.78, 0.55, 0.8, PINK, [0, -0.7, 0]),
    ...times(16, (i) => { const [x, z] = around(i, 16, 0.68); return can(0.05, 0.04, 0.8, WHITE, [x, -0.7, z]); }),
    ball([0.85, 0.32, 0.85], WHITE, [0, -0.2, 0]), ball([0.64, 0.28, 0.64], '#ffd3e2', [0, 0.1, 0]), ball([0.42, 0.26, 0.42], WHITE, [0, 0.36, 0]),
    ball(0.2, RED, [0, 0.68, 0], { rough: 0.1 }), tube([[0, 0.8, 0], [0.08, 1.05, 0], [0.25, 1.2, 0]], 0.025, GREEN),
  )],
  // A disco ball with a crown
  17: ['spin', () => {
    const disco = mesh(new IcosahedronGeometry(0.95, 3), '#dfe6f5', [0, -0.25, 0], undefined, { metal: 0.55, rough: 0.15 });
    (disco.material as MeshStandardMaterial).flatShading = true;
    return group(
      disco,
      ...times(22, (i) => {
        const y = 0.75 - i * 0.075;
        const out = Math.sqrt(1 - y * y) * 0.96;
        return ball(0.1, [PINK, GOLD, BLUE, '#a35be0'][i % 4], [Math.cos(i * 2.4) * out, y * 0.95 - 0.25, Math.sin(i * 2.4) * out], { glow: 0.5 });
      }),
      can(0.5, 0.42, 0.22, GOLD, [0, 0.78, 0], undefined, shiny),
      ...times(7, (i) => { const [x, z] = around(i, 7, 0.44); return group(cone(0.13, 0.4, GOLD, [x, 1.05, z], undefined, shiny), ball(0.07, RED, [x, 1.28, z])); }),
    );
  }],
  // The debut cake
  18: ['spin', () => group(
    ...times(3, (i) => group(
      can(1.1 - i * 0.32, 1.1 - i * 0.32, 0.55, i % 2 ? '#ffd3e2' : WHITE, [0, -0.8 + i * 0.57, 0]),
      ...times(12 - i * 3, (k) => { const [x, z] = around(k, 12 - i * 3, 1.1 - i * 0.32); return ball(0.1, PINK, [x, -1.02 + i * 0.57, z]); }),
    )),
    ...times(3, (i) => { const [x, z] = around(i, 3, 0.2); return ball(0.18, RED, [x, 0.75, z]); }),
    slab(starShape(5, 0.32, 0.14), 0.06, GOLD, [0, 1.15, 0], undefined, shiny),
  )],
  // The apple and the snake
  19: ['sway', () => group(
    pot([[0, 0.55], [0.3, 0.78], [0.75, 0.7], [1, 0.2], [0.9, -0.45], [0.5, -0.9], [0.2, -0.85], [0, -0.75]], RED, undefined, { rough: 0.2 }),
    ball([0.4, 0.42, 0.42], '#fbeec1', [0.62, 0.35, 0.52]),
    can(0.05, 0.05, 0.5, WOOD, [0, 0.85, 0], [0, 0, 0.2]), ball([0.32, 0.07, 0.16], GREEN, [0.32, 0.98, 0], {}, [0, 0, 0.4]),
    tube(times(26, (i): XYZ => { const a = i * 0.32 - 0.1; return [Math.cos(a) * 1.12, -0.95 + i * 0.045, Math.sin(a) * 1.12]; }), 0.13, GREEN),
    ball([0.24, 0.17, 0.27], GREEN, [-0.12, 0.2, 1.2]), ...[-0.1, 0.1].map((x) => ball(0.045, DARK, [-0.12 + x, 0.32, 1.36])),
    tube([[-0.12, 0.16, 1.44], [-0.12, 0.1, 1.58], [-0.08, 0.08, 1.68]], 0.02, RED),
  )],
  20: ['sway', () => group(
    tube([[-0.15, 1.35, 0], [-0.05, 0.6, 0.12], [-0.1, 0.2, 0.05], [-0.2, -0.3, -0.12], [-0.05, -0.95, 0]], 0.3, SKIN),
    ball([0.3, 0.48, 0.32], SKIN, [-0.27, -0.15, -0.1]), can(0.36, 0.33, 0.35, WHITE, [-0.05, -0.8, 0]), can(0.42, 0.36, 0.4, BLUE, [-0.13, 1.35, 0]),
    box([1.05, 0.38, 0.55], RED, [0.22, -1.12, 0]), box([1.12, 0.14, 0.6], WHITE, [0.22, -1.32, 0]),
  )],
  21: ['sway', () => group(
    person({ arms: ['down', 'front'], shirt: '#2b8f7a' }), ball([0.42, 0.2, 0.3], HAIR, [0.12, 1.62, 0.25]),
    cone(0.28, 0.6, WHITE, [0.38, 0.1, 1], [Math.PI, 0, 0]),
    ...([[0.25, 0.5, 1.05], [0.5, 0.5, 1.05], [0.38, 0.65, 0.95]] as XYZ[]).map((at) => flower(at, PINK, 0.14)),
  )],
  // Two people kneeling
  22: ['sway', () => group(
    put(person({ kneel: true, arms: ['front', 'front'], shirt: WHITE }), [-0.8, 0, 0], 1, [0, 0.6, 0]),
    put(person({ kneel: true, arms: ['front', 'front'], shirt: PINK, hair: 'long' }), [0.8, 0, 0], 1, [0, -0.6, 0]),
    heart(0.24, RED, [0, 1.7, 0.4]),
  )],
  23: ['bounce', () => group(
    ball([0.95, 0.78, 0.65], WHITE, [-0.1, -0.2, 0]), ball(0.45, WHITE, [0.65, 0.6, 0]), ball([0.35, 0.55, 0.35], WHITE, [0.55, 0.2, 0], {}, [0, 0, -0.4]),
    ...times(3, (i) => ball([0.13, 0.2, 0.08], RED, [0.45 + i * 0.18, 1.08 - Math.abs(i - 1) * 0.06, 0])),
    cone(0.13, 0.35, '#f49a1c', [1.18, 0.55, 0], [0, 0, -1.57]), ball([0.09, 0.18, 0.07], RED, [1.02, 0.28, 0]),
    ...[-1, 1].flatMap((s) => [
      ball(0.07, DARK, [0.88, 0.7, s * 0.34]), ball([0.5, 0.36, 0.12], '#e6dccb', [-0.2, -0.12, s * 0.62]),
      can(0.05, 0.05, 0.5, '#f49a1c', [0, -1.1, s * 0.2]), box([0.4, 0.07, 0.25], '#f49a1c', [0.1, -1.35, s * 0.2]),
    ]),
    ...times(3, (i) => ball([0.5, 0.14, 0.12], ['#28704a', RED, '#e08b2c'][i], [-1.1, 0.25 + i * 0.22, 0], {}, [0, 0, -0.5 - i * 0.25])),
  )],
  // The night before Christmas: a parol, the moon, and a present
  24: ['sway', () => group(
    slab(starShape(5, 0.95, 0.42), 0.25, GOLD, [-0.35, 0.55, 0], undefined, { glow: 0.5 }), ring(1.05, 0.06, RED, [-0.35, 0.55, 0]),
    ...[-1, 1].map((s) => cone(0.16, 0.6, s < 0 ? RED : GREEN, [-0.35 + s * 0.5, -0.65, 0], [Math.PI, 0, 0])),
    ball(0.36, '#fff3c4', [1.35, 1.25, -0.2], { glow: 0.8 }),
    box([0.85, 0.7, 0.7], GREEN, [1.1, -0.7, 0.2]), box([0.16, 0.73, 0.73], RED, [1.1, -0.7, 0.2]), box([0.88, 0.73, 0.16], RED, [1.1, -0.7, 0.2]),
    ...[-1, 1].map((s) => ball([0.2, 0.12, 0.1], RED, [1.1 + s * 0.17, -0.26, 0.2], {}, [0, 0, s * 0.5])),
  )],
  // A parol
  25: ['sway', () => group(
    slab(starShape(5, 1.15, 0.52), 0.25, RED, undefined, undefined, { glow: 0.25 }), slab(starShape(5, 0.75, 0.34), 0.4, GOLD, undefined, undefined, { glow: 0.4 }),
    ball(0.2, WHITE, [0, 0, 0.25], { glow: 0.7 }), ring(1.25, 0.07, GREEN, undefined, undefined, { glow: 0.2 }),
    ...times(10, (i) => { const [x, y] = around(i + 0.25, 10, 1.25); return ball(0.11, i % 2 ? GOLD : BLUE, [x, y, 0.05], { glow: 0.7 }); }),
    ...[-1, 1].flatMap((s) => times(3, (i) => tube([[s * 0.72, -1.05, 0], [s * (0.78 + i * 0.1), -1.5, 0.05 * i], [s * (0.7 + i * 0.16), -1.95, 0]], 0.04, [GOLD, GREEN, RED][i]))),
  )],
  60: ['sway', () => put(person({ hair: 'long', dress: true, shirt: PINK, belly: 0.5, arms: ['down', 'front'] }), [0, 0, 0], 1, [0, 0.6, 0])],
  // A double-edged razor blade
  27: ['spin', () => {
    const blade = outline([-1.2, -0.6], [1.2, -0.6], [1.2, -0.35], [1.35, -0.35], [1.35, 0.35], [1.2, 0.35], [1.2, 0.6], [-1.2, 0.6], [-1.2, 0.35], [-1.35, 0.35], [-1.35, -0.35], [-1.2, -0.35]);
    blade.holes.push(new Path().moveTo(-0.9, -0.08).lineTo(-0.9, 0.08).lineTo(0.9, 0.08).lineTo(0.9, -0.08) as Path);
    for (const x of [-0.6, 0, 0.6]) for (const y of [0.27, -0.27]) blade.holes.push(new Path().absarc(x, y, 0.09, 0, Math.PI * 2, true) as Path);
    return put(group(
      slab(blade, 0.04, STEEL, undefined, undefined, { metal: 0.9, rough: 0.2 }),
      ...[-0.6, 0.6].map((y) => box([2.4, 0.09, 0.05], WHITE, [0, y, 0], undefined, { metal: 0.4, rough: 0.1, glow: 0.2 })),
    ), [0, 0, 0], 1, [0, 0, 0.35]);
  }],
  // A house in the flood
  28: ['float', () => group(
    water(1.6, [0, -0.7, 0]), box([1.4, 0.85, 1.05], '#f2d9a6', [0, -0.25, 0]), mesh(new ConeGeometry(1.2, 0.75, 4), RED, [0, 0.55, 0], [0, Math.PI / 4, 0]),
    ...[-0.4, 0.4].map((x) => box([0.32, 0.32, 0.1], '#8ccdf0', [x, -0.15, 0.52])),
    ...times(7, (i) => ball([0.07, 0.16, 0.07], '#5fb4ee', [-1.2 + i * 0.4, 1.05 + ((i * 7) % 5) * 0.14, 0.3])),
    ...[-0.35, 0.05, 0.42].map((x, i) => ball(0.36 + (i % 2) * 0.12, '#8d97a8', [x, 1.95, 0])),
    box([0.5, 0.18, 0.35], '#f08a24', [1.15, -0.45, 0.7], [0, 0.4, 0.1]),
  )],
  29: ['shake', () => {
    const stone = new Shape();
    stone.moveTo(-0.75, -1).lineTo(0.75, -1).lineTo(0.75, 0.4);
    stone.absarc(0, 0.4, 0.75, 0, Math.PI, false);
    return group(
      slab(stone, 0.3, '#a2a8b3'), box([0.14, 0.85, 0.1], '#5f6673', [0, 0.35, 0.2]), box([0.55, 0.14, 0.1], '#5f6673', [0, 0.5, 0.2]),
      ball([1.35, 0.25, 0.7], GREEN, [0, -1.05, 0.1]),
      can(0.1, 0.1, 0.5, WHITE, [-1, -0.75, 0.35]), ball([0.07, 0.14, 0.07], '#ffa726', [-1, -0.4, 0.35], { glow: 1 }), flower([0.95, -0.75, 0.45], PINK, 0.2),
    );
  }],
  30: ['bounce', () => put(group(
    can(0.45, 0.45, 1.5, BLUE, [0.45, 0.05, 0], [0, 0, Math.PI / 2]), box([0.95, 1.25, 1], RED, [-0.75, 0.25, 0]), box([1.15, 0.14, 1.2], DARK, [-0.75, 0.92, 0]),
    box([0.45, 0.42, 1.04], '#bfe3f7', [-0.75, 0.45, 0]), box([2.5, 0.2, 0.85], DARK, [0, -0.5, 0]), can(0.2, 0.14, 0.5, DARK, [0.8, 0.65, 0]),
    ball(0.19, GOLD, [0.25, 0.52, 0], shiny), ball(0.16, '#ffe9a0', [1.22, 0.1, 0], { glow: 0.8 }), ...wheels([-0.8, 0, 0.75], -0.65, 0.48, 0.32),
    ball(0.2, '#eceef2', [0.7, 1.15, 0]), ball(0.28, '#eceef2', [0.45, 1.45, 0]), cone(0.3, 0.4, GOLD, [1.35, -0.6, 0], [0, 0, -1.2]),
  ), [0, 0, 0], 1, [0, -0.5, 0])],

  /* ----- N ----- */

  // An angel
  31: ['float', () => group(
    head({ eyes: 'closed', blush: true }), ring(0.62, 0.08, '#ffe169', [0, 1.6, 0], [1.25, 0, 0], { glow: 0.6 }),
    ...[-1, 1].flatMap((s) => times(3, (i) => ball([0.6 - i * 0.12, 0.2, 0.12], WHITE, [s * (1.35 - i * 0.08), 0.1 - i * 0.28, -0.5], {}, [0, 0, s * (0.6 - i * 0.3)]))),
  )],
  32: ['bounce', () => group(...[1, -1].flatMap((s) => [
    ring(0.95, 0.26, '#ea6f7e', [0, s * 0.42, -0.35], [Math.PI / 2, 0, 0], {}, Math.PI),
    ...times(8, (i) => { const a = 0.25 + (i / 7) * (Math.PI - 0.5); return box([0.3, 0.42, 0.18], WHITE, [Math.cos(a), s * 0.21, Math.sin(a) - 0.35], [0, Math.PI / 2 - a, 0], { rough: 0.1 }); }),
  ]))],
  33: ['float', () => group(
    box([0.38, 2.4, 0.32], WOOD), box([1.5, 0.38, 0.32], WOOD, [0, 0.5, 0]), ring(0.62, 0.07, '#ffe169', [0, 0.5, -0.1], undefined, { glow: 0.7 }),
    ...times(12, (i) => { const [x, y] = around(i + 0.5, 12, 1.05); return pill(0.035, 0.3, '#ffe169', [x, 0.5 + y, -0.2], [0, 0, ((i + 0.5) / 12) * Math.PI * 2 - Math.PI / 2], { glow: 0.7 }); }),
  )],
  34: ['bounce', () => put(group(
    box([1.75, 1.15, 1], WHITE, [-0.45, 0.3, 0]), box([1.76, 0.28, 1.02], RED, [-0.45, 0.2, 0]), box([0.75, 0.85, 0.95], BLUE, [0.95, 0.1, 0]),
    box([0.3, 0.38, 0.97], '#bfe3f7', [1.19, 0.25, 0]), box([2.7, 0.16, 0.8], DARK, [0, -0.38, 0]), ...wheels([-0.95, -0.35, 0.95], -0.48, 0.42, 0.28),
    ...[-0.3, 0.3].map((z) => ball(0.09, '#ffe9a0', [1.33, -0.1, z], { glow: 0.8 })),
  ), [0, 0, 0], 1, [0, -0.5, 0])],
  // Gold bars and a diamond
  35: ['spin', () => group(
    ...times(6, (i) => {
      const x = i < 3 ? (i - 1) * 0.72 : i < 5 ? (i - 3.5) * 0.72 : 0;
      return box([0.62, 0.36, 1.2], GOLD, [x, -0.95 + (i < 3 ? 0 : i < 5 ? 1 : 2) * 0.4, 0], undefined, shiny);
    }),
    mesh(new CylinderGeometry(0.38, 0.62, 0.26, 8), '#8fe5ff', [0, 1.12, 0], undefined, { rough: 0.05, metal: 0.3, glow: 0.15 }),
    mesh(new ConeGeometry(0.62, 0.7, 8), '#8fe5ff', [0, 0.64, 0], [Math.PI, 0, 0], { rough: 0.05, metal: 0.3, glow: 0.15 }),
  )],
  // Liniment for sore muscles
  36: ['sway', () => group(
    bottle('#4e9c57', '#fff3c4', RED),
    ...[-1, 0, 1].map((s) => ball([0.1, 0.24, 0.04], GREEN, [s * 0.18, -0.36 - Math.abs(s) * 0.05, 0.6], {}, [0, 0, s * -0.7])),
    ...[-0.95, 0.95].map((x) => tube([[x, -0.5, 0], [x * 1.12, -0.15, 0], [x * 0.95, 0.2, 0], [x * 1.1, 0.55, 0]], 0.05, '#9fe0a8')),
  )],
  // The bottle of little balls
  37: ['shake', () => group(
    lathe([[0, -1], [0.7, -0.95], [0.95, -0.4], [0.8, 0.2], [0.4, 0.6], [0.36, 0.95], [0.46, 1.05]], '#b9803f'),
    ...times(5, (i) => ring([0.86, 0.95, 0.88, 0.66, 0.42][i], 0.05, '#7d5122', [0, [-0.7, -0.35, 0.05, 0.38, 0.7][i], 0], [Math.PI / 2, 0, 0])),
    ...times(8, (i) => ball(0.19, i % 2 ? WHITE : '#f1c886', [Math.cos(i * 0.45) * 1.2, -0.85, Math.sin(i * 0.45) * 1.05])),
    ...times(3, (i) => ball(0.19, i % 2 ? WHITE : '#f1c886', [-0.2 + i * 0.2, 1.12 + (i % 2) * 0.12, 0])),
  )],
  38: ['shake', () => group(
    head({ skin: '#e2705c', mouth: 'sad', blush: true }), box([1.3, 0.32, 0.2], WHITE, [0, 0.66, 0.82], [-0.5, 0, 0]),
    can(0.06, 0.06, 0.8, WHITE, [0.5, -0.68, 1.12], [0.4, 0, -1.2]), ball(0.1, RED, [0.13, -0.8, 1.05]),
    ...[-0.6, 0, 0.6].map((x) => tube([[x, 1.35, 0], [x + 0.12, 1.55, 0], [x - 0.05, 1.75, 0], [x + 0.08, 1.95, 0]], 0.04, '#ffb199')),
  )],
  // Off on another trip
  39: ['bounce', () => group(
    person({ hair: 'long', eyes: 'shades', dress: true, shirt: '#f29a2e', arms: ['up', 'down'] }),
    can(0.95, 0.95, 0.06, '#f5dfa8', [0, 1.45, -0.05]), ball([0.52, 0.4, 0.52], '#f5dfa8', [0, 1.5, -0.05]),
    put(group(box([0.75, 0.95, 0.35], RED), ring(0.18, 0.04, DARK, [0, 0.48, 0], undefined, {}, Math.PI), ...[-0.2, 0.2].map((x) => box([0.06, 0.97, 0.38], GOLD, [x, 0, 0]))), [1.15, -0.72, 0.1]),
  )],
  // The spongy ball inside a sprouted coconut
  40: ['sway', () => {
    const half = (at: XYZ, turn: XYZ, sponge: boolean) => put(group(
      lathe([[0, -0.95], [0.5, -0.82], [0.88, -0.4], [1, 0], [0.92, 0], [0.8, -0.36], [0.45, -0.72], [0, -0.82]], '#6d4526'),
      lathe([[0.93, 0.01], [0.78, 0.01], [0.66, -0.32], [0.35, -0.6], [0, -0.68]], WHITE),
      ...(sponge ? [ball(0.6, '#fff4c9', [0, 0.05, 0], { rough: 0.9 })] : []),
    ), at, 1, turn);
    return group(
      half([-0.5, -0.1, 0.35], [0.7, 0, 0.15], true), half([0.95, 0.2, -0.5], [1, 0, -0.6], false),
      tube([[-0.7, 0.4, 0], [-0.75, 1, 0], [-0.5, 1.5, 0]], 0.07, GREEN), ball([0.14, 0.5, 0.05], GREEN, [-0.3, 1.5, 0], {}, [0, 0, -0.6]), ball([0.12, 0.4, 0.05], GREEN, [-0.85, 1.45, 0], {}, [0, 0, 0.6]),
    );
  }],
  // A flag that stops short of the top
  41: ['sway', () => group(
    can(0.06, 0.06, 2.7, STEEL, [-0.7, 0, 0], undefined, shiny), ball(0.13, GOLD, [-0.7, 1.4, 0], shiny), can(0.4, 0.5, 0.2, WOOD, [-0.7, -1.4, 0]),
    ...times(8, (i) => box([0.22, 0.85, 0.05], i % 2 ? '#ffd24a' : '#f08a24', [-0.55 + i * 0.18, -0.15 + Math.sin(i * 0.9) * 0.05, Math.sin(i * 0.9) * 0.12], [0, Math.cos(i * 0.9) * -0.5, 0])),
  )],
  42: ['bounce', () => group(
    ball([0.55, 1, 0.3], SKIN, [0, -0.1, 0]), ball([0.42, 0.45, 0.32], SKIN, [-0.04, -0.85, 0]),
    ...times(5, (i) => ball([0.23 - i * 0.027, 0.27 - i * 0.03, 0.2], SKIN, [-0.42 + i * 0.235, 0.98 - i * i * 0.035, 0.05])),
    ball([0.4, 0.33, 0.1], '#eab48b', [0, 0.45, 0.26]), ball([0.28, 0.3, 0.1], '#eab48b', [-0.03, -0.85, 0.28]),
  )],
  // Palaspas for Palm Sunday
  43: ['sway', () => group(
    tube([[0, -1.4, 0], [0, 0, 0], [0.1, 1.3, 0]], 0.07, '#c9b458'),
    ...times(9, (i) => i).flatMap((i) => [-1, 1].map((s) => ball([0.6 - i * 0.045, 0.1, 0.04], i % 2 ? '#7cb342' : '#b9cf52', [s * (0.42 - i * 0.025) + i * 0.012, -0.3 + i * 0.2, 0], {}, [0, 0, s * 0.75]))),
    ...[-1, 1].map((s) => ring(0.24, 0.07, RED, [s * 0.24, -0.8, 0.12], [0, 0, s * 0.3])), ball(0.12, RED, [0, -0.8, 0.16]),
  )],
  44: ['sway', () => group(
    put(bottle('#7b3b1c', WHITE, WHITE), [-0.4, 0, 0]), box([0.1, 0.45, 0.06], RED, [-0.4, -0.4, 0.58]), box([0.45, 0.1, 0.06], RED, [-0.4, -0.4, 0.58]),
    put(group(ball([0.42, 0.14, 0.32], STEEL, undefined, shiny), ball([0.36, 0.1, 0.27], '#a8202e', [0, 0.07, 0], { rough: 0.05 }), pill(0.05, 0.9, STEEL, [0.85, 0.12, 0], [0, 0, -1.4], shiny)), [0.65, 0.35, 0.5], 1, [0.4, 0, 0]),
  )],
  // About to go off
  45: ['shake', () => group(
    ball(0.95, '#2b2b38', [0, -0.35, 0], { rough: 0.2 }), can(0.26, 0.3, 0.25, '#4a4a5c', [0.35, 0.55, 0], [0, 0, -0.4]), tube([[0.4, 0.65, 0], [0.55, 1, 0], [0.9, 1.05, 0]], 0.05, '#d8c49a'),
    ...times(9, (i) => { const [x, y] = around(i, 9, 0.28); return cone(0.08, 0.38, i % 2 ? '#ffd23c' : '#ff7a1a', [0.98 + x, 1.12 + y, 0], [0, 0, (i / 9) * Math.PI * 2 - Math.PI / 2], { glow: 0.9 }); }),
    ball(0.2, '#fff3a8', [0.98, 1.12, 0], { glow: 1 }), ball([0.2, 0.3, 0.05], '#7d7d96', [-0.42, 0, 0.75], {}, [0, -0.4, -0.5]),
  )],

  /* ----- G ----- */

  // Shy, behind a fan
  46: ['sway', () => group(
    put(head({ hair: 'bun', eyes: 'closed', mouth: 'small', blush: true }), [0, 0.1, 0], 1, [0.12, 0, 0.12]),
    ...times(9, (i) => { const a = 0.5 + (i / 8) * 2.1; return box([0.24, 0.95, 0.04], i % 2 ? PINK : WHITE, [0.45 + Math.cos(a) * 0.5, -1.25 + Math.sin(a) * 0.5, 1.05 + i * 0.012], [0, 0, a - Math.PI / 2]); }),
  )],
  // Nearly at the top
  47: ['bounce', () => group(
    ...times(5, (i) => box([0.5, 0.4 + i * 0.36, 0.9], i % 2 ? '#7fb0ea' : BLUE, [-1.1 + i * 0.52, -0.8 + i * 0.18, 0])),
    can(0.04, 0.04, 1, STEEL, [1.12, 1.3, 0]), slab(outline([0, 0.3], [0.7, 0], [0, -0.3]), 0.05, RED, [1.15, 1.5, 0]),
    put(person({ arms: ['up', 'up'], mouth: 'open', shirt: GOLD }), [0.46, 1.03, 0.1], 0.5),
  )],
  48: ['sway', () => head({ hair: 'curly', blush: true })],
  // Just one more
  49: ['bounce', () => hand([true, false, false, false])],
  // A golden present
  50: ['bounce', () => put(group(
    ...[[1.6, 1.25, -0.5], [1.78, 0.35, 0.22]].flatMap(([wide, tall, y]) => [
      box([wide, tall, wide], GOLD, [0, y, 0], undefined, { metal: 0.5, rough: 0.3 }),
      box([0.3, tall + 0.02, wide + 0.03], RED, [0, y, 0]), box([wide + 0.03, tall + 0.02, 0.3], RED, [0, y, 0]),
    ]),
    ...[-1, 1].map((s) => ring(0.32, 0.1, RED, [s * 0.34, 0.68, 0], [0, 0, s * 0.4])), ball(0.17, RED, [0, 0.52, 0]),
  ), [0, 0, 0], 1, [0.25, 0.5, 0])],
  51: ['beat', () => group(
    ball([1.15, 1.02, 1], SKIN, [0, 0, 0.1]), ball([0.09, 0.11, 0.06], '#8f5a38', [0, -0.12, 1.08]),
    ball([1.0, 0.75, 0.85], RED, [0, 0.75, -0.05]), ball([1.08, 0.7, 0.95], BLUE, [0, -0.8, 0]),
    ...[-1, 1].map((s) => group(tube([[s * 0.8, 0.95, 0], [s * 1.35, 0.5, 0.2], [s * 1.08, -0.1, 0.65]], 0.17, SKIN), ball(0.22, SKIN, [s * 1.0, -0.1, 0.7]))),
  )],
  52: ['bounce', () => group(
    person({ shirt: GREEN, arms: ['up', 'down'], bottom: '#b0853d', mouth: 'open' }),
    ball([0.68, 0.32, 0.66], RED, [0, 1.48, -0.05]), can(0.42, 0.42, 0.06, RED, [0, 1.42, 0.55]), box([0.95, 0.85, 0.35], '#f08a24', [0, 0.1, -0.45]),
  )],
  // The jeepney that went past the stop
  53: ['bounce', () => put(group(
    box([2.1, 0.62, 0.85], STEEL, [-0.1, -0.1, 0], undefined, shiny), box([1.75, 0.12, 0.95], RED, [-0.25, 0.72, 0]),
    ...times(5, (i) => i).flatMap((i) => [-0.4, 0.4].map((z) => box([0.08, 0.5, 0.06], BLUE, [-1.05 + i * 0.4, 0.42, z]))),
    box([0.55, 0.42, 0.75], RED, [1.15, -0.15, 0]), box([2.12, 0.14, 0.88], GOLD, [-0.1, -0.12, 0]), box([2.12, 0.1, 0.89], BLUE, [-0.1, 0.05, 0]),
    ...wheels([-0.75, 0.95], -0.45, 0.38, 0.28), ...[-0.25, 0.25].map((z) => ball(0.11, '#ffe9a0', [1.44, -0.1, z], { glow: 0.8 })),
    can(0.04, 0.04, 1.9, STEEL, [-1.6, 0.2, -0.3]), can(0.4, 0.4, 0.08, RED, [-1.6, 1.3, -0.3], [Math.PI / 2, 0, 0]), box([0.5, 0.12, 0.1], WHITE, [-1.6, 1.3, -0.26]),
  ), [0, 0, 0], 1, [0, -0.35, 0])],
  54: ['sway', () => put(group(
    box([2.9, 0.12, 1.8], '#4a4d57', [0, -0.75, 0]), ...times(5, (i) => box([0.32, 0.14, 0.09], '#ffd23c', [-1.15 + i * 0.57, -0.74, 0])),
    car(RED, [-0.75, -0.42, 0.45]), car(BLUE, [0.55, -0.42, 0.45]), car(GOLD, [-0.1, -0.42, -0.45]),
    can(0.05, 0.05, 1.6, DARK, [1.2, 0.05, -0.6]), box([0.42, 1.05, 0.3], DARK, [1.2, 1.05, -0.6]),
    ...[RED, '#ffb52b', GREEN].map((c, i) => ball(0.14, c, [1.2, 1.36 - i * 0.31, -0.42], { glow: i ? 0.1 : 0.9 })),
  ), [0, 0, 0], 1, [0.35, 0, 0])],
  55: ['sway', () => put(group(
    box([2.5, 0.5, 1.6], STEEL, undefined, undefined, shiny), box([2.25, 0.52, 1.36], '#b8421c', [0, 0.02, 0]),
    ...times(4, (i) => { const z = -0.5 + i * 0.33; return group(ball([0.95, 0.17, 0.15], '#8fa9bf', [-0.05, 0.3, z], { metal: 0.5, rough: 0.25 }), cone(0.15, 0.3, '#6e8aa3', [0.98, 0.3, z], [0, 0, 1.57]), ball(0.06, WHITE, [-0.72, 0.42, z + 0.05]), ball(0.035, DARK, [-0.74, 0.47, z + 0.07])); }),
    can(0.24, 0.24, 2.5, STEEL, [0, 0.45, -0.95], [0, 0, 1.57], shiny),
  ), [0, 0, 0], 1, [0.8, 0, 0])],
  // An open hand, asking
  56: ['sway', () => group(put(hand([true, true, true, true]), [0, -0.5, 0], 1, [-0.6, 0, 0]), coin([0, 0.35, 1.1], [-0.1, 0, 0.1], 0.42))],
  57: ['shake', () => group(
    head({ hair: 'long', mouth: 'open' }), bubble([1.5, 0.95, 0.4], 0.85), bubble([1.55, -0.15, 0.5], 0.6, '#ffd3e2'), bubble([-1.4, 0.95, 0.2], 0.65, '#cfe6ff'),
  )],
  // A sack of rice
  58: ['bounce', () => put(group(
    pot([[0, -1.1], [0.85, -1.05], [0.98, -0.5], [0.92, 0.2], [0.72, 0.6], [0.78, 0.75], [0.66, 0.78], [0.6, 0.6]], '#dcc08a', undefined, { rough: 0.95 }),
    ball([0.68, 0.3, 0.68], WHITE, [0, 0.62, 0]),
    ...times(30, (i) => ball([0.08, 0.035, 0.035], WHITE, i < 16 ? [Math.cos(i * 2.4) * 0.45, 0.86, Math.sin(i * 2.4) * 0.45] : [Math.cos(i * 1.1) * 1.15, -1.05, Math.sin(i * 1.1) * 1.05], {}, [0, i, 0])),
    ...[0.35, -0.75].map((y) => ring(y > 0 ? 0.86 : 0.97, 0.035, RED, [0, y, 0], [Math.PI / 2, 0, 0])),
  ), [0, 0, 0], 1, [0.3, 0, 0])],
  // Nearly time
  59: ['flip', () => group(
    ...[-1, 1].map((s) => can(0.85, 0.85, 0.18, WOOD, [0, s * 1.2, 0])), ...times(3, (i) => { const [x, z] = around(i + 0.25, 3, 0.72); return can(0.06, 0.06, 2.4, WOOD, [x, 0, z]); }),
    lathe([[0.55, -1.1], [0.55, -0.7], [0.08, 0], [0.55, 0.7], [0.55, 1.1]], '#cfeeff', undefined, { rough: 0.05, clear: 0.35 }),
    cone(0.48, 0.55, '#f2c46a', [0, -0.82, 0]), cone(0.36, 0.45, '#f2c46a', [0, 0.35, 0], [Math.PI, 0, 0]), can(0.025, 0.025, 0.9, '#f2c46a', [0, -0.3, 0]),
  )],
  // The tree leaning, its ornaments on the floor, and an empty present
  26: ['sway', () => group(
    put(group(
      can(0.14, 0.16, 0.5, WOOD, [0, -0.95, 0]), ...times(3, (i) => cone(0.95 - i * 0.22, 0.95, '#6f8f4e', [0, -0.35 + i * 0.55, 0])),
      ball(0.11, RED, [0.35, -0.3, 0.62], shiny), ball(0.11, GOLD, [-0.3, 0.25, 0.5], shiny),
    ), [-0.6, 0.2, 0], 1, [0, 0, 0.28]),
    slab(starShape(5, 0.3, 0.13), 0.12, GOLD, [0.35, -0.95, 0.75], [-1.2, 0, 0.4], { glow: 0.3 }),
    ball(0.15, BLUE, [-0.35, -0.98, 0.95], shiny), ball(0.15, RED, [-1.3, -0.98, 0.7], shiny),
    box([0.85, 0.08, 0.7], GREEN, [1.3, -1.05, 0]), ...[-1, 1].flatMap((s) => [box([0.06, 0.6, 0.7], GREEN, [1.3 + s * 0.4, -0.75, 0]), box([0.85, 0.6, 0.06], GREEN, [1.3, -0.75, s * 0.33])]),
    box([0.95, 0.1, 0.8], RED, [1.95, -0.6, 0.15], [0, 0, 1.1]),
  )],

  /* ----- O ----- */

  61: ['bounce', () => group(
    head({ hairColor: '#c9ced6', eyes: 'glasses' }), cone(0.42, 0.95, BLUE, [0, 1.6, 0]), ball(0.14, GOLD, [0, 2.1, 0]),
    ...times(3, (i) => ring(0.34 - i * 0.12, 0.035, GOLD, [0, 1.35 + i * 0.26, 0], [Math.PI / 2, 0, 0])),
  )],
  // Fast asleep
  62: ['float', () => group(
    put(head({ eyes: 'closed', mouth: 'small' }), [0, 0.1, 0.1], 0.85, [0, 0, 0.35]), box([2.6, 0.55, 1.2], WHITE, [0, -0.85, -0.1]),
    sleepy([0.95, 0.75, 0.3], 0.32), sleepy([1.3, 1.2, 0.3], 0.45), sleepy([1.75, 1.8, 0.3], 0.6),
  )],
  // Scissors and thread
  63: ['sway', () => group(
    ...[-1, 1].map((s) => put(group(slab(outline([-0.12, 0], [0.12, 0], [0, 1.5]), 0.05, STEEL, undefined, undefined, shiny), pill(0.08, 0.5, RED, [0, -0.3, 0]), ring(0.3, 0.09, RED, [s * -0.1, -0.85, 0])), [0, -0.1, s * 0.05], 1, [0, 0, s * -0.3])),
    ball(0.1, DARK, [0, -0.1, 0.1]),
    put(group(can(0.42, 0.42, 0.1, WOOD, [0, 0.45, 0]), can(0.42, 0.42, 0.1, WOOD, [0, -0.45, 0]), ...times(7, (i) => ring(0.27, 0.075, BLUE, [0, -0.33 + i * 0.11, 0], [Math.PI / 2, 0, 0]))), [1.25, -0.6, 0]),
    tube([[1.5, -0.4, 0.2], [1.6, 0.3, 0.3], [1, 0.7, 0.2], [1.15, 1.2, 0]], 0.025, BLUE),
  )],
  // A whale and someone very small
  64: ['float', () => put(group(
    ball([1.35, 0.85, 0.85], '#3c7fc4'), ball([1.2, 0.62, 0.76], '#d9ecfa', [0.12, -0.27, 0]), tube([[-1, 0.05, 0], [-1.5, 0.3, 0], [-1.75, 0.8, 0]], 0.2, '#3c7fc4'),
    ...[-1, 1].flatMap((s) => [
      ball([0.24, 0.1, 0.48], '#3c7fc4', [-1.85, 0.95, s * 0.35], {}, [0, s * 0.5, 0.3]),
      ball(0.1, DARK, [0.85, 0.18, s * 0.66]), ball([0.34, 0.08, 0.2], '#2f68a6', [0.15, -0.35, s * 0.88], {}, [s * 0.6, 0, -0.4]),
    ]),
    ...[-1, 0, 1].map((s) => tube([[0.2, 0.8, 0], [0.2 + s * 0.12, 1.25, 0], [0.2 + s * 0.5, 1.35 - Math.abs(s) * 0.12, 0]], 0.06, '#9bdcff')),
    put(person({ shirt: RED, arms: ['up', 'up'], mouth: 'open' }), [1.55, -0.75, 0.6], 0.3),
  ), [0, 0, 0], 1, [0, -0.35, 0])],
  65: ['sway', () => group(
    put(bottle('#a4591b', '#f7e3b0', GOLD), [-0.35, 0, 0]), slab(starShape(5, 0.24, 0.1), 0.04, RED, [-0.35, -0.4, 0.59]),
    can(0.32, 0.26, 0.55, '#dff3ff', [0.75, -0.9, 0.35], undefined, { clear: 0.4, rough: 0.05 }), can(0.27, 0.24, 0.32, '#c8741f', [0.75, -0.98, 0.35], undefined, { rough: 0.05 }),
  )],
  // Pressed down and running over
  66: ['shake', () => group(
    lathe([[0, -1], [0.7, -0.95], [0.98, 0.1], [1.05, 0.12], [1.05, 0.2]], '#b9803f'), ...times(4, (i) => ring(0.77 + i * 0.075, 0.05, '#7d5122', [0, -0.75 + i * 0.27, 0], [Math.PI / 2, 0, 0])),
    ...times(34, (i) => { const layer = i < 16 ? 0 : i < 28 ? 1 : 2; const r = [0.85, 0.52, 0.18][layer]; return ball(0.24, [RED, GOLD, GREEN, '#f08a24', PINK][i % 5], [Math.cos(i * 2.4) * r, 0.22 + layer * 0.3, Math.sin(i * 2.4) * r]); }),
    ...times(4, (i) => ball(0.22, [GREEN, RED, GOLD, PINK][i], [Math.cos(i * 0.9 + 0.2) * 1.3, -0.35 - (i % 2) * 0.45, Math.sin(i * 0.9 + 0.2) * 1.1])),
  )],
  67: ['sway', () => group(
    head({ eyes: 'shades' }), ball([0.6, 0.3, 0.42], HAIR, [0.15, 1.08, 0.42], {}, [0, 0, 0.25]),
    slab(starShape(4, 0.32, 0.09), 0.05, '#fff2a8', [1.2, 0.8, 0.7], undefined, { glow: 0.8 }), slab(starShape(4, 0.2, 0.06), 0.05, '#fff2a8', [-1.25, -0.4, 0.7], undefined, { glow: 0.8 }),
  )],
  // A fridge, a washing machine, and a TV
  68: ['bounce', () => put(group(
    box([1, 2.1, 0.85], '#e9eef4', [-0.6, 0, 0]), box([0.98, 0.03, 0.88], '#8f99a6', [-0.6, 0.4, 0]), ...[0.7, 0].map((y) => box([0.07, 0.42, 0.08], '#8f99a6', [-0.24, y, 0.46])),
    box([1.05, 1.15, 0.85], '#7fb0ea', [0.6, -0.47, 0]), ring(0.33, 0.07, WHITE, [0.6, -0.55, 0.43]), ball([0.29, 0.29, 0.07], '#2c4a6b', [0.6, -0.55, 0.43], { rough: 0.05 }),
    box([0.95, 0.65, 0.2], DARK, [0.6, 0.45, 0]), box([0.82, 0.5, 0.05], '#8ff0d2', [0.6, 0.45, 0.1], undefined, { glow: 0.4 }),
  ), [0, 0, 0], 1, [0, -0.3, 0])],
  // The same upside down
  69: ['flip', () => group(...[0, Math.PI].map((r, i) => {
    const color = i ? BLUE : RED;
    return put(group(ring(0.95, 0.17, color, undefined, undefined, {}, 2.3), cone(0.38, 0.6, color, [Math.cos(2.5) * 0.98, Math.sin(2.5) * 0.98, 0], [0, 0, 2.5])), [0, 0, 0], 1, [0, 0, r]);
  }))],
  70: ['sway', () => group(
    head({ hair: 'none' }), ball([0.28, 0.14, 0.04], WHITE, [-0.38, 0.8, 0.5], { glow: 0.8 }, [-0.9, -0.4, 0.4]),
    slab(starShape(4, 0.4, 0.1), 0.05, '#fff6bf', [0.62, 1.12, 0.35], undefined, { glow: 0.9 }),
  )],
  71: ['sway', () => head({ hair: 'one' })],
  72: ['shake', () => group(
    put(head({ hair: 'long', mouth: 'open' }), [-0.95, -0.2, 0], 0.8, [0, 0.6, 0]), put(head({ hair: 'bun', hairColor: '#5b2f1a', mouth: 'small', blush: true }), [0.95, -0.2, 0], 0.8, [0, -0.5, 0]),
    bubble([0, 1.15, 0.2], 0.95),
  )],
  // Fish sauce
  73: ['sway', () => group(
    bottle('#b5651d', '#ffe38a', RED),
    ball([0.28, 0.15, 0.05], BLUE, [-0.05, -0.4, 0.59]), cone(0.14, 0.2, BLUE, [0.28, -0.4, 0.55], [0, 0.4, 1.57]), ball(0.03, WHITE, [-0.2, -0.36, 0.64]),
    ...times(3, (i) => ball([0.09, 0.14, 0.09], '#c47a2c', [0.85, 0.5 - i * 0.45, 0.2], { rough: 0.05 })),
  )],
  74: ['sway', () => {
    const sole = new Shape();
    sole.moveTo(-1.2, -0.6).lineTo(0.2, -0.6);
    sole.quadraticCurveTo(1.1, -0.45, 1.45, 0).quadraticCurveTo(1.1, 0.45, 0.2, 0.6);
    sole.lineTo(-1.2, 0.6);
    return put(group(
      slab(sole, 0.14, STEEL, [0, -0.6, 0], [Math.PI / 2, 0, 0], shiny), put(slab(sole, 0.4, BLUE), [-0.05, -0.28, 0], 0.88, [Math.PI / 2, 0, 0]),
      tube([[-0.85, -0.1, 0], [-0.85, 0.5, 0], [-0.3, 0.7, 0], [0.4, 0.45, 0], [0.6, -0.1, 0]], 0.13, DARK),
      ...[-0.8, 0, 0.8].map((x, i) => tube([[x, 0.95 + (i % 2) * 0.1, 0], [x + 0.15, 1.2, 0], [x - 0.05, 1.45, 0], [x + 0.1, 1.7, 0]], 0.05, '#e6edf5')),
    ), [0, 0, 0], 1, [0.2, -0.35, 0]);
  }],
  75: ['sway', () => group(
    person({ hair: 'sides', hairColor: '#e4e7ec', eyes: 'glasses', shirt: '#8c6a4a', arms: ['down', 'front'] }), ball([0.34, 0.3, 0.2], '#e4e7ec', [0, 0.5, 0.52]),
    can(0.05, 0.05, 1.3, WOOD, [0.42, -0.55, 0.95]), ring(0.15, 0.05, WOOD, [0.42, 0.1, 0.8], [0, Math.PI / 2, 0], {}, Math.PI),
  )],
};

/** Witty lines about something other than the straight phrase get their own picture. */
const WITTY_PICTURES: typeof PICTURES = {
  26: ['sway', () => group(
    put(head({ hair: 'long', eyes: 'wink', blush: true }), [0, 0, 0], 1, [0, 0, 0.15]), flower([-0.72, 0.68, 0.62], RED, 0.24),
    heart(0.24, RED, [1.35, 0.75, 0.4], [0, 0, -0.2]), heart(0.16, PINK, [1.55, 1.3, 0.3], [0, 0, 0.2]),
  )],
  // Loose change in the morning sun
  1: ['sway', () => group(
    ball(0.62, '#ffc629', [0, 0.75, -0.5], { glow: 0.5 }),
    ...times(10, (i) => { const [x, y] = around(i, 10, 0.95); return cone(0.11, 0.32, '#ffb01f', [x, 0.75 + y, -0.5], [0, 0, (i / 10) * Math.PI * 2 - Math.PI / 2], { glow: 0.5 }); }),
    ...times(4, (i) => can(0.42, 0.42, 0.13, i % 2 ? STEEL : GOLD, [-0.6, -0.95 + i * 0.15, 0.3], undefined, shiny)),
    ...times(2, (i) => can(0.42, 0.42, 0.13, GOLD, [0.55, -0.95 + i * 0.15, 0.3], undefined, shiny)),
    coin([0.1, -0.35, 0.65], [0, 0, 0.1], 0.45),
  )],
  // No cheating
  11: ['sway', () => group(
    coin([0, 0, 0], undefined, 0.85), ring(1.2, 0.17, RED, [0, 0, 0.2]), box([2.3, 0.3, 0.2], RED, [0, 0, 0.3], [0, 0, -0.78]),
  )],
  24: ['sway', () => group(
    can(1.2, 1.2, 0.3, RED, undefined, [Math.PI / 2, 0, 0]), can(1.02, 1.02, 0.33, WHITE, [0, 0, 0.01], [Math.PI / 2, 0, 0]),
    ...times(12, (i) => { const [x, y] = around(i, 12, 0.85); return ball(i % 3 ? 0.05 : 0.09, DARK, [x, y, 0.18]); }),
    box([0.09, 0.55, 0.05], DARK, [-0.18, 0.18, 0.22], [0, 0, 0.8]), box([0.07, 0.78, 0.05], RED, [0.2, 0.3, 0.25], [0, 0, -0.6]), ball(0.09, GOLD, [0, 0, 0.26], shiny),
    ...[-1, 1].flatMap((s) => [ball(0.36, GOLD, [s * 0.75, 1.15, 0], shiny), can(0.08, 0.08, 0.4, DARK, [s * 0.8, -1.2, 0], [0, 0, s * 0.5])]),
  )],
  // Tidy after on the right, messy before on the left, and an arrow going back
  4: ['sway', () => group(
    put(group(head({ hair: 'none', mouth: 'small' }), ...times(7, (i) => cone(0.09, 0.55, HAIR, [-0.6 + i * 0.2, 1.05 - Math.abs(i - 3) * 0.09, 0], [0, 0, (3 - i) * 0.32]))), [-1.15, -0.35, 0], 0.8, [0, 0.3, 0]),
    put(head({ hair: 'short', blush: true }), [1.15, -0.35, 0], 0.8, [0, -0.3, 0]),
    slab(outline([-0.75, 0], [-0.25, 0.36], [-0.25, 0.14], [0.7, 0.14], [0.7, -0.14], [-0.25, -0.14], [-0.25, -0.36]), 0.16, GOLD, [0, 1.35, 0]),
  )],
  // A smelly sock, with flies
  56: ['shake', () => group(
    pill(0.42, 1.0, WHITE, [-0.25, 0.1, 0]), pill(0.4, 0.75, WHITE, [0.2, -0.75, 0], [0, 0, 1.45]), ball(0.41, '#9aa35c', [0.68, -0.72, 0]),
    ...[RED, BLUE].map((c, k) => can(0.45, 0.45, 0.12, c, [-0.25, 0.62 - k * 0.24, 0])),
    ...[-0.9, 0.55, 1.15].map((x, k) => tube(times(7, (j) => [x + Math.sin(j * 1.3) * 0.13, k ? -0.05 + j * 0.2 : -0.6 + j * 0.24, 0.1] as XYZ), 0.05, '#8fbf3f', { glow: 0.3 })),
    ...([[0.35, 1.45, 0.3], [-0.65, 1.55, 0.1], [1.5, 0.45, 0.2]] as XYZ[]).map(([x, y, z]) => group(ball(0.1, DARK, [x, y, z]), ball([0.12, 0.03, 0.07], '#dfe9f5', [x - 0.1, y + 0.1, z], {}, [0, 0, -0.5]), ball([0.12, 0.03, 0.07], '#dfe9f5', [x + 0.1, y + 0.1, z], {}, [0, 0, 0.5]))),
  )],
};

/** Builds the picture for a ball's phrase, centered and about `size` units across. */
export function makePicture(n: number, size: number, witty = false): { body: Group; motion: Motion } | null {
  const entry = (witty && WITTY_PICTURES[n]) || PICTURES[n];
  if (!entry) return null;
  const [motion, build] = entry;
  const picture = group(build());
  const bounds = new Box3().setFromObject(picture, true);
  const extent = bounds.getSize(new Vector3());
  const scale = size / Math.max(extent.x, extent.y, extent.z * 0.8);
  picture.position.copy(bounds.getCenter(new Vector3())).multiplyScalar(-scale);
  picture.scale.setScalar(scale);
  return { body: group(picture), motion };
}
