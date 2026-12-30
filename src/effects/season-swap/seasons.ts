/** What each season adds over the photo, drawn on a canvas. Positions are fractions of the frame. */

export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export type ParticleColor = 'sheen' | 'shape-2' | 'shape-3' | 'shape-6';

interface Particle {
  x: number;
  y: number;
  speedX: number;
  speedY: number;
  size: number;
  spin: number;
  turn: number;
  /** Seconds since it appeared. */
  age: number;
  color: ParticleColor;
}

/**
 * New particles appear for this long after a season starts. The speeds below let the last
 * ones leave the frame within 5 seconds, so the scene stops by itself.
 */
const SPAWN_SECONDS = 2;
const PER_SECOND: Record<Season, number> = { spring: 16, summer: 18, autumn: 14, winter: 50 };
const BLOOM_SECONDS = 0.9;
const SEEDS: Record<Season, number> = { spring: 11, summer: 23, autumn: 37, winter: 51 };
const GLOW_SECONDS = 1.6;

/** A small seeded random, so the still frame is the same on every visit. */
function random(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

function create(season: Season, rand: () => number, age: number): Particle {
  const base = { spin: rand() * Math.PI * 2, turn: 0, age, speedX: 0, speedY: 0 };
  switch (season) {
    case 'winter':
      return { ...base, x: rand(), y: -0.03, speedX: (rand() - 0.5) * 0.05, speedY: 0.4 + rand() * 0.15, size: 1.5 + rand() * 2, color: 'sheen' };
    case 'autumn':
      return { ...base, x: 1.05, y: rand() * 0.7, speedX: -(0.45 + rand() * 0.25), speedY: 0.05 + rand() * 0.1, size: 5 + rand() * 3, turn: (rand() - 0.5) * 8, color: rand() > 0.5 ? 'shape-6' : 'shape-3' };
    case 'spring':
      // Flowers open on the grass in the lower part of the photo.
      return { ...base, x: 0.05 + rand() * 0.9, y: 0.86 + rand() * 0.11, size: 3 + rand() * 2.5, color: 'shape-2' };
    case 'summer':
      return { ...base, x: rand(), y: 0.82 + rand() * 0.15, speedX: (rand() - 0.5) * 0.03, speedY: -(0.04 + rand() * 0.04), size: 1.5 + rand() * 1.5, color: 'shape-3' };
  }
}

function alive(season: Season, p: Particle) {
  if (season === 'spring') return true;
  if (season === 'summer') return p.age < GLOW_SECONDS;
  return p.x > -0.05 && p.y < 1.05;
}

export interface SeasonScene {
  /** Moves the scene on by `seconds`. Returns true while anything still moves. */
  step(seconds: number): boolean;
  draw(context: CanvasRenderingContext2D, width: number, height: number, colors: Record<ParticleColor, string>): void;
}

/** A playing scene. With `still` set, it holds one frame from the middle of the season. */
export function createScene(season: Season, still: boolean): SeasonScene {
  const rand = random(SEEDS[season]);
  const particles: Particle[] = [];
  let time = 0;
  let spawned = 0;

  const move = (p: Particle, seconds: number) => {
    p.age += seconds;
    p.x += p.speedX * seconds;
    p.y += p.speedY * seconds;
    p.spin += p.turn * seconds;
  };

  if (still) {
    // Particles that started at different moments, moved to where they would be now.
    const count = Math.round(PER_SECOND[season] * SPAWN_SECONDS);
    for (let i = 0; i < count; i++) {
      const p = create(season, rand, 0);
      const seconds = season === 'summer' ? rand() * GLOW_SECONDS * 0.8 : rand() * 2;
      move(p, season === 'spring' ? BLOOM_SECONDS : seconds);
      if (alive(season, p)) particles.push(p);
    }
  }

  return {
    step(seconds) {
      time += seconds;
      const due = Math.min(time, SPAWN_SECONDS) * PER_SECOND[season];
      while (spawned < due) {
        particles.push(create(season, rand, 0));
        spawned += 1;
      }
      for (const p of particles) move(p, seconds);
      for (let i = particles.length - 1; i >= 0; i--) {
        if (!alive(season, particles[i]!)) particles.splice(i, 1);
      }
      if (time < SPAWN_SECONDS) return true;
      if (season === 'spring') return particles.some((p) => p.age < BLOOM_SECONDS);
      return particles.length > 0;
    },
    draw(context, width, height, colors) {
      for (const p of particles) {
        const x = p.x * width;
        const y = p.y * height;
        context.fillStyle = colors[p.color];
        if (season === 'autumn') {
          context.beginPath();
          context.ellipse(x, y, p.size, p.size * 0.45, p.spin, 0, Math.PI * 2);
          context.fill();
        } else if (season === 'spring') {
          const grow = Math.min(1, p.age / BLOOM_SECONDS);
          const petal = p.size * grow;
          context.beginPath();
          for (let i = 0; i < 5; i++) {
            const angle = p.spin + (i / 5) * Math.PI * 2;
            context.moveTo(x + Math.cos(angle) * petal, y + Math.sin(angle) * petal);
            context.arc(x + Math.cos(angle) * petal, y + Math.sin(angle) * petal, petal * 0.7, 0, Math.PI * 2);
          }
          context.fill();
          context.fillStyle = colors['shape-3'];
          context.beginPath();
          context.arc(x, y, petal * 0.5, 0, Math.PI * 2);
          context.fill();
        } else {
          // Summer light fades in and out. Snow stays solid.
          context.globalAlpha = season === 'summer' ? Math.sin((p.age / GLOW_SECONDS) * Math.PI) : 1;
          context.beginPath();
          context.arc(x, y, p.size, 0, Math.PI * 2);
          context.fill();
          context.globalAlpha = 1;
        }
      }
    },
  };
}
