import { useEffect, useRef } from "react";
import "./styles/Particles.css";
import { readCssVar } from "../theme";

/**
 * Ambient particle field — glowing AFTERGLOW dust drifting, swaying and
 * twinkling behind the page. Always animated (no reduced-motion freeze).
 *
 * Perf design (same look, far fewer ops per frame):
 * - O(n) spatial hash for constellation links instead of O(n²) pair scans.
 * - Link lines batched into 6 alpha buckets → 6 strokes per frame instead of
 *   one beginPath/stroke per pair; pulse/alpha quantized to 4 levels.
 * - Glow dots are pre-rendered sprites drawn with drawImage; DPR capped at 1.5.
 * - Palette reads the active theme tokens; "hadi-theme" rebuilds the 3 sprites.
 */
type P = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
  color: 0 | 1 | 2;
  depth: number;
  sway: number;
  swaySpeed: number;
  twinkleSpeed: number;
  twinklePhase: number;
};

const LINK_DIST = 130;
const LINK_D2 = LINK_DIST * LINK_DIST;
const CELL = LINK_DIST;
const GRID_MARGIN = 64;
const MAX_PARTICLES = 120;

const ALPHA_BUCKETS = 4;
const BUCKET_SLOTS = ALPHA_BUCKETS - 1; // skip near-zero bucket
const MAX_ALPHA = 0.15;
const MAX_SEG_PER_BUCKET = 1024;
const BUCKET_KEYS = 2 * BUCKET_SLOTS;

function makeGlowSprite(rgb: string): HTMLCanvasElement {
  const size = 64;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  grad.addColorStop(0, `rgba(${rgb}, 1)`);
  grad.addColorStop(0.25, `rgba(${rgb}, 0.6)`);
  grad.addColorStop(1, `rgba(${rgb}, 0)`);
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}

const Particles = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", {
      alpha: true,
      desynchronized: true,
    });
    if (!ctx) return;

    let palette: [string, string, string] = [
      readCssVar("--accent-rgb", "255, 77, 157"),
      readCssVar("--accent2-rgb", "178, 107, 255"),
      readCssVar("--accent-soft-rgb", "255, 209, 227"),
    ];
    let sprites: HTMLCanvasElement[] = palette.map((c) => makeGlowSprite(c));
    const linkColors: [string, string] = [palette[0], palette[1]];

    const refreshTheme = () => {
      palette = [
        readCssVar("--accent-rgb", "255, 77, 157"),
        readCssVar("--accent2-rgb", "178, 107, 255"),
        readCssVar("--accent-soft-rgb", "255, 209, 227"),
      ];
      sprites = palette.map((c) => makeGlowSprite(c));
      linkColors[0] = palette[0];
      linkColors[1] = palette[1];
    };

    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles: P[] = [];
    let raf = 0;
    let t = 0;
    let last = performance.now();
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };

    // --- spatial grid (reused typed buffers, zero per-frame allocation) ---
    let cols = 0;
    let rows = 0;
    let cellHead = new Int32Array(0);
    const nextIdx = new Int32Array(MAX_PARTICLES);
    const segData = new Float32Array(BUCKET_KEYS * MAX_SEG_PER_BUCKET * 4);
    const segCount = new Int32Array(BUCKET_KEYS);

    const spawn = (fromTop: boolean): P => {
      const depth = 0.35 + Math.random() * 0.95; // 0.35 (far, slow) → 1.3 (near, fast)
      const dir = Math.random() < 0.5 ? -1 : 1;
      return {
        x: Math.random() * width,
        y: fromTop ? height + 30 : Math.random() * height,
        vx: dir * (4 + Math.random() * 16) * depth, // px/s sideways drift
        vy: -(26 + Math.random() * 70) * depth, // px/s rising
        r: 0.9 + Math.random() * 2.3,
        phase: Math.random() * Math.PI * 2,
        color: Math.floor(Math.random() * 3) as 0 | 1 | 2,
        depth,
        sway: 8 + Math.random() * 24, // px/s sinusoidal wave
        swaySpeed: 0.5 + Math.random() * 1.3, // rad/s
        twinkleSpeed: 0.8 + Math.random() * 2.2, // rad/s
        twinklePhase: Math.random() * Math.PI * 2,
      };
    };

    const seed = () => {
      const count = Math.round(
        Math.min(
          MAX_PARTICLES,
          Math.max(55, (width * height) / 15000)
        )
      );
      particles = Array.from({ length: count }, () => spawn(false));
    };

    const resize = () => {
      // 1.5 DPR cap keeps the glow crisp while halving fill-rate on 2x/3x screens
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil((width + GRID_MARGIN * 2) / CELL);
      rows = Math.ceil((height + GRID_MARGIN * 2) / CELL);
      cellHead = new Int32Array(cols * rows);
      if (!particles.length) seed();
    };

    const step = (dt: number) => {
      for (const p of particles) {
        p.x += (p.vx + Math.sin(t * p.swaySpeed + p.phase) * p.sway) * dt;
        p.y +=
          (p.vy +
            Math.cos(t * p.swaySpeed * 0.7 + p.phase * 1.7) * p.sway * 0.55) *
          dt;
        if (p.y < -30) {
          const np = spawn(true);
          Object.assign(p, np, { x: Math.random() * width });
        }
        if (p.y > height + 30) p.y = -30;
        if (p.x < -30) p.x = width + 30;
        if (p.x > width + 30) p.x = -30;
      }
    };

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      mouse.x += (mouse.tx - mouse.x) * 0.06;
      mouse.y += (mouse.ty - mouse.y) * 0.06;
      const mx = mouse.x * 28;
      const my = mouse.y * 28;
      const n = particles.length;

      // 1) hash particle indices into grid cells
      cellHead.fill(-1);
      for (let i = 0; i < n; i++) {
        const p = particles[i];
        let cx = Math.floor((p.x + GRID_MARGIN) / CELL);
        if (cx < 0) cx = 0;
        else if (cx >= cols) cx = cols - 1;
        let cy = Math.floor((p.y + GRID_MARGIN) / CELL);
        if (cy < 0) cy = 0;
        else if (cy >= rows) cy = rows - 1;
        const c = cy * cols + cx;
        nextIdx[i] = cellHead[c];
        cellHead[c] = i;
      }

      // 2) collect constellation links from the 3x3 neighboring cells
      segCount.fill(0);
      for (let i = 0; i < n; i++) {
        const a = particles[i];
        let cx = Math.floor((a.x + GRID_MARGIN) / CELL);
        if (cx < 0) cx = 0;
        else if (cx >= cols) cx = cols - 1;
        let cy = Math.floor((a.y + GRID_MARGIN) / CELL);
        if (cy < 0) cy = 0;
        else if (cy >= rows) cy = rows - 1;
        const axPar = a.x + mx * a.depth;
        const ayPar = a.y + my * a.depth;

        for (let oy = -1; oy <= 1; oy++) {
          const gy = cy + oy;
          if (gy < 0 || gy >= rows) continue;
          const rowBase = gy * cols;
          for (let ox = -1; ox <= 1; ox++) {
            const gx = cx + ox;
            if (gx < 0 || gx >= cols) continue;
            for (let j = cellHead[rowBase + gx]; j !== -1; j = nextIdx[j]) {
              if (j <= i) continue;
              const b = particles[j];
              const dx = a.x - b.x;
              const dy = a.y - b.y;
              const d2 = dx * dx + dy * dy;
              if (d2 >= LINK_D2) continue;

              const pulse = 0.65 + 0.35 * Math.sin(t * 0.9 + i * 0.6 + j * 0.35);
              const alpha =
                (1 - d2 / LINK_D2) *
                MAX_ALPHA *
                Math.min(1, (a.depth + b.depth) * 0.5) *
                pulse;
              const bucket = Math.floor((alpha / MAX_ALPHA) * ALPHA_BUCKETS);
              if (bucket <= 0) continue;
              const slot = bucket > BUCKET_SLOTS ? BUCKET_SLOTS - 1 : bucket - 1;
              const colorIdx = (i + j) % 2 ? 0 : 1;
              const key = colorIdx * BUCKET_SLOTS + slot;
              const count = segCount[key];
              if (count >= MAX_SEG_PER_BUCKET) continue;
              const base = (key * MAX_SEG_PER_BUCKET + count) * 4;
              segData[base] = axPar;
              segData[base + 1] = ayPar;
              segData[base + 2] = b.x + mx * b.depth;
              segData[base + 3] = b.y + my * b.depth;
              segCount[key] = count + 1;
            }
          }
        }
      }

      // 3) one path + one stroke per (color, alpha-bucket)
      ctx.lineWidth = 0.7;
      for (let key = 0; key < BUCKET_KEYS; key++) {
        const count = segCount[key];
        if (!count) continue;
        const colorIdx = key < BUCKET_SLOTS ? 0 : 1;
        const k = (key % BUCKET_SLOTS) + 1;
        const alpha = ((k + 0.5) / ALPHA_BUCKETS) * MAX_ALPHA;
        ctx.strokeStyle = `rgba(${linkColors[colorIdx]}, ${alpha})`;
        ctx.beginPath();
        const keyBase = key * MAX_SEG_PER_BUCKET * 4;
        for (let c = 0; c < count; c++) {
          const b = keyBase + c * 4;
          ctx.moveTo(segData[b], segData[b + 1]);
          ctx.lineTo(segData[b + 2], segData[b + 3]);
        }
        ctx.stroke();
      }

      // 4) glowing dots (pre-rendered sprites, one drawImage each)
      for (let i = 0; i < n; i++) {
        const p = particles[i];
        const twinkle =
          0.25 + 0.55 * (0.5 + 0.5 * Math.sin(p.twinklePhase + t * p.twinkleSpeed));
        const px = p.x + mx * p.depth;
        const py = p.y + my * p.depth;
        const size = p.r * 7;
        ctx.globalAlpha = twinkle;
        ctx.drawImage(
          sprites[p.color],
          px - size / 2,
          py - size / 2,
          size,
          size
        );
      }
      ctx.globalAlpha = 1;
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      t += dt;
      step(dt);
      render();
      raf = requestAnimationFrame(frame);
    };

    const onMove = (e: MouseEvent) => {
      mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("hadi-theme", refreshTheme);
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("hadi-theme", refreshTheme);
    };
  }, []);

  return (
    <div className="particles-bg" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
};

export default Particles;
