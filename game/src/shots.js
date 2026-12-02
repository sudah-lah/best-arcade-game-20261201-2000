// Deterministic staged scenes for the entry's screenshots.
// ?shot=start shows the title screen, ?shot=play a busy mid-wave fight and
// ?shot=end the game-over screen with a final score. Each scene is built by
// the game's own world code with a seeded rng, then rendered once — so the
// screenshots are real renders of the game, staged, never composited.
import { CONFIG } from './config.js';
import { makeRng, range } from './random.js';
import { createWorld, startRun, startWave } from './world.js';

function scatterBlight(world, rng, count) {
  const kinds = ['mote', 'mote', 'darter', 'weaver', 'bulwark', 'mote', 'darter'];
  for (let i = 0; i < count; i++) {
    const kind = kinds[Math.floor(rng() * kinds.length)];
    const spec = CONFIG.enemies[kind];
    world.enemies.push({
      kind,
      x: range(rng, 90, CONFIG.width - 90),
      y: range(rng, 130, CONFIG.height - 90),
      vx: range(rng, -40, 40),
      vy: range(rng, -30, 30),
      radius: spec.radius,
      hp: kind === 'bulwark' ? 5 : spec.hp,
      maxHp: kind === 'bulwark' ? 8 : spec.hp,
      speed: spec.speed,
      score: spec.score,
      color: spec.color,
      glow: spec.glow,
      angle: rng() * Math.PI * 2,
      spin: range(rng, -1.2, 1.2),
      mode: 'drift',
      modeTimer: 1,
      chargeX: 0,
      chargeY: 0,
      shootTimer: 2,
      wobble: rng() * Math.PI * 2,
      born: 0,
    });
  }
}

function scatterPollen(world, rng, count) {
  for (let i = 0; i < count; i++) {
    world.pickups.push({
      kind: 'pollen',
      x: range(rng, 80, CONFIG.width - 80),
      y: range(rng, 130, CONFIG.height - 80),
      vx: 0, vy: 0, radius: 7, life: 9,
    });
  }
}

export function stageShot(world, shot, seed) {
  const rng = makeRng(seed * 7919 + 13);
  world.time = 4.2; // a settled moment: starfield twinkle mid-cycle
  if (shot === 'start') {
    world.state = 'title';
    world.score = 0;
    world.lives = CONFIG.player.startLives;
    world.wave = 1;
    return;
  }
  if (shot === 'play') {
    // A wave-4 fight in full swing: combo running, bullets flying, pollen out.
    const staged = createWorld(seed);
    staged.rng = makeRng(seed * 104729 + 5);
    startRun(staged);
    startWave(staged);
    staged.wave = 4;
    staged.score = 12850;
    staged.combo = 4;
    staged.comboTimer = 1.8;
    staged.lives = 3;
    staged.player.x = CONFIG.width * 0.42;
    staged.player.y = CONFIG.height * 0.66;
    staged.player.angle = -0.5;
    staged.player.vx = 120;
    staged.player.vy = -40;
    scatterBlight(staged, rng, 11);
    scatterPollen(staged, rng, 8);
    staged.bullets = [
      { x: 480, y: 360, vx: 640, vy: -120, radius: 4 },
      { x: 520, y: 330, vx: 640, vy: -60, radius: 4 },
      { x: 445, y: 395, vx: 600, vy: 40, radius: 4 },
      { x: 560, y: 300, vx: 620, vy: -140, radius: 4 },
    ];
    staged.enemyBullets = [
      { x: 620, y: 260, vx: -90, vy: 120, radius: 6 },
      { x: 300, y: 210, vx: 110, vy: 100, radius: 6 },
    ];
    staged.floaters = [
      { x: 640, y: 200, text: '+600 x4', color: '#ffe66d', life: 0.9 },
      { x: 260, y: 420, text: '+100', color: '#f4f1ff', life: 0.7 },
    ];
    staged.particles = [];
    for (let i = 0; i < 26; i++) {
      staged.particles.push({
        x: range(rng, 500, 760), y: range(rng, 160, 320),
        vx: range(rng, -160, 160), vy: range(rng, -160, 160),
        life: range(rng, 0.3, 0.8), maxLife: 0.8,
        size: range(rng, 2, 5), color: i % 2 ? '#ff5d8f' : '#ffd94d',
      });
    }
    staged.banner = '';
    staged.bannerTimer = 0;
    staged.overdriveTimer = 0;
    Object.assign(world, staged);
    world.time = 4.2;
    return;
  }
  if (shot === 'end') {
    const staged = createWorld(seed);
    startRun(staged);
    staged.wave = 6;
    staged.score = 24750;
    staged.kills = 143;
    staged.lives = 0;
    staged.best = 24750;
    staged.deathCause = 'Caught by a Darter on wave 6';
    staged.state = 'over';
    staged.banner = '';
    staged.bannerTimer = 0;
    staged.player.x = CONFIG.width * 0.5;
    staged.player.y = CONFIG.height * 0.55;
    staged.particles = [];
    for (let i = 0; i < 40; i++) {
      staged.particles.push({
        x: CONFIG.width * 0.5 + range(rng, -90, 90),
        y: CONFIG.height * 0.55 + range(rng, -70, 70),
        vx: range(rng, -120, 120), vy: range(rng, -120, 120),
        life: range(rng, 0.4, 0.9), maxLife: 0.9,
        size: range(rng, 2, 5), color: i % 2 ? '#7dffd4' : '#ff5d8f',
      });
    }
    scatterBlight(staged, rng, 4);
    Object.assign(world, staged);
    world.time = 4.2;
    return;
  }
  throw new Error(`unknown shot: ${shot}`);
}
