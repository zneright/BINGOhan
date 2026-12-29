import { useEffect, useRef } from 'react';

const COLORS = ['#ffc93c', '#ff4fa3', '#35d3f2', '#4fe08a', '#ff5a4d', '#ffffff'];

/** Two bursts from the bottom corners, then a steady fall. Stops by itself. */
export function Confetti() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const width = (canvas.width = innerWidth);
    const height = (canvas.height = innerHeight);
    const pieces = Array.from({ length: 220 }, (_, i) => {
      const left = i % 2 === 0;
      return {
        x: left ? 0 : width,
        y: height,
        vx: (left ? 1 : -1) * (0.1 + Math.random() * 0.75) * width * 0.9,
        vy: -(0.6 + Math.random() * 0.9) * height * 1.2,
        size: 7 + Math.random() * 9,
        spin: Math.random() * 12 - 6,
        color: COLORS[i % COLORS.length],
      };
    });
    const start = performance.now();
    let last = start;
    let frame = 0;
    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, width, height);
      let visible = false;
      for (const p of pieces) {
        p.vx *= 1 - 0.9 * dt;
        p.vy = Math.min(p.vy + height * 1.1 * dt, height * 0.28);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.y > height + 20 && p.vy > 0) continue;
        visible = true;
        const angle = ((now - start) / 1000) * p.spin;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(angle);
        ctx.scale(1, Math.cos(angle * 1.7));
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
        ctx.restore();
      }
      if (visible) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, []);
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-10 size-full" />;
}
