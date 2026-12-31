import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

export interface FireworksCanvasHandle {
  launchVolley: (count?: number, customPalette?: string[]) => void;
  launchAt: (x: number, y: number, customPalette?: string[]) => void;
}

interface Star {
  x: number;
  y: number;
  radius: number;
  baseAlpha: number;
  phase: number;
  speed: number;
  color: string;
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  palette: string[];
  type: BurstType;
  trail: Array<{ x: number; y: number }>;
  brightness: number;
}

interface Particle {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  gravity: number;
  friction: number;
  alpha: number;
  decay: number;
  color: string;
  size: number;
  flicker: boolean;
  glitter: boolean;
}

interface Flash {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  color: string;
}

type BurstType = 'chrysanthemum' | 'willow' | 'ring' | 'dual';

const CELEBRATION_PALETTES: string[][] = [
  ['#ffd98a', '#ffbe5c', '#fff3d1'], // Champagne gold
  ['#ff9eb8', '#ffd1dc', '#ffe9ef'], // Rose quartz
  ['#8cc8ff', '#cce7ff', '#ffd98a'], // Celestial sapphire & gold
  ['#ffb38a', '#ffd5b8', '#ff8c69'], // Warm sunset coral
  ['#d4a5ff', '#eed9ff', '#ffdf9e'], // Soft amethyst & ivory
  ['#7ee8c7', '#c2ffe9', '#ffe8a3'], // Seafoam pearl & gold
  ['#ff7a7a', '#ffb89e', '#fff0cf'], // Ruby ember
];

const STAR_COLORS = ['#ffffff', '#fff7e8', '#ffecc9', '#e6efff'];
const MAX_PARTICLES = 1100;

function randomRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function pickPalette(): string[] {
  return CELEBRATION_PALETTES[Math.floor(Math.random() * CELEBRATION_PALETTES.length)];
}

function pickBurstType(): BurstType {
  const roll = Math.random();
  if (roll < 0.42) return 'chrysanthemum';
  if (roll < 0.66) return 'dual';
  if (roll < 0.85) return 'willow';
  return 'ring';
}

export const FireworksCanvas = forwardRef<FireworksCanvasHandle>(function FireworksCanvas(_, ref) {
  const starCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fxCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const rocketsRef = useRef<Rocket[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const flashesRef = useRef<Flash[]>([]);
  const timersRef = useRef<number[]>([]);
  const sizeRef = useRef({ width: 0, height: 0, dpr: 1 });

  const spawnRocket = (startX?: number, targetX?: number, targetY?: number, customPalette?: string[]) => {
    const { width, height } = sizeRef.current;
    if (width === 0 || height === 0) return;

    const originX = startX ?? randomRange(width * 0.14, width * 0.86);
    const destY = targetY ?? randomRange(height * 0.14, height * 0.44);
    const destX = targetX ?? originX + randomRange(-width * 0.08, width * 0.08);
    const clampedDestY = Math.max(height * 0.08, Math.min(height * 0.68, destY));

    const gravity = 0.125;
    const distanceY = Math.max(120, height + 10 - clampedDestY);
    // Calculate initial upward velocity so the rocket apex lands gracefully near targetY
    const vy = -Math.sqrt(2 * gravity * distanceY) * randomRange(0.98, 1.04);
    const flightTime = Math.abs(vy) / gravity;
    const vx = (destX - originX) / Math.max(flightTime, 1);

    const palette = customPalette && customPalette.length > 0 ? customPalette : pickPalette();
    const type = customPalette ? (Math.random() < 0.5 ? 'chrysanthemum' : 'dual') : pickBurstType();

    rocketsRef.current.push({
      x: originX,
      y: height + 10,
      vx,
      vy,
      targetY: clampedDestY,
      palette,
      type,
      trail: [{ x: originX, y: height + 10 }],
      brightness: randomRange(0.85, 1),
    });
  };

  const explode = (rocket: Rocket) => {
    const { x, y, palette, type } = rocket;
    const particles = particlesRef.current;

    // Gentle sky illumination glow
    flashesRef.current.push({
      x,
      y,
      radius: randomRange(90, 140),
      alpha: 0.24,
      color: palette[0],
    });

    const addParticle = (p: Particle) => {
      if (particles.length >= MAX_PARTICLES) {
        particles.shift();
      }
      particles.push(p);
    };

    if (type === 'willow') {
      const count = 88;
      const goldColor = palette[0] === '#ffd98a' ? '#ffd889' : '#f7d388';
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + randomRange(-0.08, 0.08);
        const speed = randomRange(1.6, 4.9);
        addParticle({
          x,
          y,
          prevX: x,
          prevY: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.6,
          gravity: 0.058,
          friction: 0.968,
          alpha: 1,
          decay: randomRange(0.0055, 0.011),
          color: i % 3 === 0 ? '#fff5dc' : goldColor,
          size: randomRange(1.5, 2.5),
          flicker: Math.random() < 0.35,
          glitter: true,
        });
      }
      return;
    }

    if (type === 'ring') {
      const ringCount = 56;
      const ringSpeed = randomRange(4.1, 5.4);
      for (let i = 0; i < ringCount; i++) {
        const angle = (Math.PI * 2 * i) / ringCount;
        const speed = ringSpeed + randomRange(-0.22, 0.22);
        addParticle({
          x,
          y,
          prevX: x,
          prevY: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          gravity: 0.042,
          friction: 0.972,
          alpha: 1,
          decay: randomRange(0.01, 0.016),
          color: palette[i % palette.length],
          size: randomRange(1.8, 2.7),
          flicker: Math.random() < 0.2,
          glitter: false,
        });
      }
      // Subtle glowing inner core
      for (let i = 0; i < 24; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = randomRange(0.6, 2.1);
        addParticle({
          x,
          y,
          prevX: x,
          prevY: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          gravity: 0.04,
          friction: 0.96,
          alpha: 1,
          decay: randomRange(0.015, 0.024),
          color: '#fff9ea',
          size: randomRange(1.4, 2.1),
          flicker: true,
          glitter: true,
        });
      }
      return;
    }

    if (type === 'dual') {
      const outerCount = 68;
      const innerCount = 34;
      const outerColor = palette[0];
      const innerColor = palette[1] ?? '#fff4da';

      for (let i = 0; i < outerCount; i++) {
        const angle = (Math.PI * 2 * i) / outerCount + randomRange(-0.05, 0.05);
        const speed = randomRange(3.6, 6.2);
        addParticle({
          x,
          y,
          prevX: x,
          prevY: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          gravity: 0.052,
          friction: 0.965,
          alpha: 1,
          decay: randomRange(0.009, 0.016),
          color: outerColor,
          size: randomRange(1.8, 2.8),
          flicker: Math.random() < 0.25,
          glitter: Math.random() < 0.35,
        });
      }

      for (let i = 0; i < innerCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = randomRange(1.2, 3.0);
        addParticle({
          x,
          y,
          prevX: x,
          prevY: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          gravity: 0.045,
          friction: 0.962,
          alpha: 1,
          decay: randomRange(0.012, 0.02),
          color: innerColor,
          size: randomRange(1.5, 2.4),
          flicker: true,
          glitter: true,
        });
      }
      return;
    }

    // Chrysanthemum
    const count = 92;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.pow(Math.random(), 0.55) * 6.4;
      addParticle({
        x,
        y,
        prevX: x,
        prevY: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        gravity: 0.048,
        friction: 0.966,
        alpha: 1,
        decay: randomRange(0.0085, 0.0155),
        color: palette[Math.floor(Math.random() * palette.length)],
        size: randomRange(1.6, 2.8),
        flicker: Math.random() < 0.28,
        glitter: Math.random() < 0.3,
      });
    }
  };

  useImperativeHandle(ref, () => ({
    launchVolley: (count = 5, customPalette?: string[]) => {
      const { width, height } = sizeRef.current;
      if (width === 0 || height === 0) return;

      // Launch the first rocket immediately for instant tactile feedback
      spawnRocket(
        randomRange(width * 0.22, width * 0.78),
        undefined,
        randomRange(height * 0.16, height * 0.36),
        customPalette
      );

      for (let i = 1; i < count; i++) {
        const delay = i * 190 + randomRange(-50, 90);
        const timerId = window.setTimeout(() => {
          const lane = width * (0.14 + (0.72 * ((i % 4) + randomRange(-0.2, 0.2))) / 3.2);
          spawnRocket(
            Math.max(width * 0.1, Math.min(width * 0.9, lane)),
            undefined,
            randomRange(height * 0.14, height * 0.42),
            customPalette
          );
        }, Math.max(80, delay));
        timersRef.current.push(timerId);
      }
    },
    launchAt: (x: number, y: number, customPalette?: string[]) => {
      const { width } = sizeRef.current;
      const clampedStartX = Math.max(
        width * 0.08,
        Math.min(width * 0.92, x + randomRange(-60, 60))
      );
      spawnRocket(clampedStartX, x, y, customPalette);
    },
  }));

  useEffect(() => {
    const starCanvas = starCanvasRef.current;
    const fxCanvas = fxCanvasRef.current;
    if (!starCanvas || !fxCanvas) return;

    const starCtx = starCanvas.getContext('2d');
    const fxCtx = fxCanvas.getContext('2d');
    if (!starCtx || !fxCtx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let stars: Star[] = [];

    const initStars = (width: number, height: number) => {
      const density = Math.min(180, Math.max(70, Math.floor((width * height) / 9500)));
      stars = Array.from({ length: density }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() < 0.16 ? randomRange(1.2, 1.85) : randomRange(0.45, 1.15),
        baseAlpha: randomRange(0.22, 0.85),
        phase: Math.random() * Math.PI * 2,
        speed: randomRange(0.0007, 0.0022),
        color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
      }));
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = window.innerWidth;
      const height = window.innerHeight;
      sizeRef.current = { width, height, dpr };

      for (const canvas of [starCanvas, fxCanvas]) {
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
      }

      starCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      initStars(width, height);
    };

    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;

    const drawStars = (time: number) => {
      const { width, height } = sizeRef.current;
      starCtx.clearRect(0, 0, width, height);

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const twinkle = prefersReducedMotion
          ? 0.85
          : 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(time * s.speed + s.phase));
        const alpha = s.baseAlpha * twinkle;

        starCtx.globalAlpha = alpha;
        starCtx.fillStyle = s.color;
        starCtx.beginPath();
        starCtx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        starCtx.fill();
      }
      starCtx.globalAlpha = 1;
    };

    const drawFireworks = () => {
      const { width, height } = sizeRef.current;
      const rockets = rocketsRef.current;
      const particles = particlesRef.current;
      const flashes = flashesRef.current;

      // Softly decay previous frame while keeping canvas transparent over pure #000000
      fxCtx.globalCompositeOperation = 'destination-out';
      fxCtx.fillStyle = 'rgba(0, 0, 0, 0.17)';
      fxCtx.fillRect(0, 0, width, height);

      fxCtx.globalCompositeOperation = 'lighter';

      // Draw sky illumination flashes
      for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i];
        const grad = fxCtx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius);
        grad.addColorStop(0, f.color);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        fxCtx.globalAlpha = f.alpha;
        fxCtx.fillStyle = grad;
        fxCtx.beginPath();
        fxCtx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        fxCtx.fill();

        f.alpha -= 0.018;
        f.radius += 1.6;
        if (f.alpha <= 0) {
          flashes.splice(i, 1);
        }
      }

      // Update & draw rising rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 8) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.125;

        // Rising golden tail
        if (r.trail.length > 1) {
          fxCtx.beginPath();
          fxCtx.moveTo(r.trail[0].x, r.trail[0].y);
          for (let j = 1; j < r.trail.length; j++) {
            fxCtx.lineTo(r.trail[j].x, r.trail[j].y);
          }
          fxCtx.strokeStyle = r.palette[0];
          fxCtx.lineWidth = 2;
          fxCtx.globalAlpha = 0.72;
          fxCtx.stroke();
        }

        // Rocket head spark
        fxCtx.globalAlpha = r.brightness;
        fxCtx.fillStyle = '#fff9eb';
        fxCtx.beginPath();
        fxCtx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
        fxCtx.fill();

        // Slight ember drop from rising rocket
        if (Math.random() < 0.45 && particles.length < MAX_PARTICLES) {
          particles.push({
            x: r.x,
            y: r.y,
            prevX: r.x,
            prevY: r.y,
            vx: randomRange(-0.4, 0.4),
            vy: randomRange(0.2, 1.0),
            gravity: 0.04,
            friction: 0.96,
            alpha: 0.55,
            decay: 0.045,
            color: '#ffd996',
            size: 1.1,
            flicker: false,
            glitter: false,
          });
        }

        if (r.vy >= -0.35 || r.y <= r.targetY) {
          explode(r);
          rockets.splice(i, 1);
        }
      }

      // Update & draw explosion particles
      fxCtx.lineCap = 'round';
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.prevX = p.x;
        p.prevY = p.y;

        p.vx *= p.friction;
        p.vy *= p.friction;
        p.vy += p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;

        if (p.alpha <= 0.01) {
          particles.splice(i, 1);
          continue;
        }

        const flickerAlpha =
          p.flicker && Math.random() < 0.35 ? p.alpha * randomRange(0.35, 1) : p.alpha;

        fxCtx.globalAlpha = Math.max(0, Math.min(1, flickerAlpha));
        fxCtx.strokeStyle = p.color;
        fxCtx.lineWidth = p.size * (0.55 + p.alpha * 0.45);
        fxCtx.beginPath();
        fxCtx.moveTo(p.prevX, p.prevY);
        fxCtx.lineTo(p.x, p.y);
        fxCtx.stroke();

        // Bright glowing head dot on crisp sparks
        if (p.glitter && p.alpha > 0.2) {
          fxCtx.fillStyle = '#fffcf5';
          fxCtx.beginPath();
          fxCtx.arc(p.x, p.y, p.size * 0.55, 0, Math.PI * 2);
          fxCtx.fill();
        }
      }

      fxCtx.globalAlpha = 1;
      fxCtx.globalCompositeOperation = 'source-over';
    };

    const animate = (time: number) => {
      drawStars(time);
      if (
        rocketsRef.current.length > 0 ||
        particlesRef.current.length > 0 ||
        flashesRef.current.length > 0
      ) {
        drawFireworks();
      } else {
        // Ensure residue fully fades to pristine transparent black
        fxCtx.globalCompositeOperation = 'destination-out';
        fxCtx.fillStyle = 'rgba(0, 0, 0, 0.12)';
        fxCtx.fillRect(0, 0, sizeRef.current.width, sizeRef.current.height);
        fxCtx.globalCompositeOperation = 'source-over';
      }
      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(rafId);
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      <canvas ref={starCanvasRef} className="absolute inset-0 h-full w-full" />
      <canvas ref={fxCanvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
});
