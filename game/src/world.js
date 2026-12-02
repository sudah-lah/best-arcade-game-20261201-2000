// VOIDBLOOM world: the player ship, the blight, bullets, pickups, particles
// and the wave director. Pure game state — render.js draws it, main.js
// steps it. Everything here is deterministic given its rng and the inputs.
import { CONFIG } from './config.js';
import { makeRng, pickEdgePoint, pickWeighted, range } from './random.js';

export function createWorld(seed = 1) {
  return {
    rng: makeRng(seed),
    time: 0,
    state: 'title', // title | playing | waveBreak | paused | over
    score: 0,
    best: 0,
    lives: CONFIG.player.startLives,
    wave: 0,
    combo: 1,
    comboTimer: 0,
    kills: 0,
    player: freshPlayer(),
    bullets: [],
    enemies: [],
    enemyBullets: [],
    pickups: [],
    particles: [],
    floaters: [], // floating score popups
    spawnQueue: 0,
    spawnTimer: 0,
    breakTimer: 0,
    fireTimer: 0,
    overdriveTimer: 0,
    invulnerableTimer: 0,
    shake: 0,
    deathCause: '',
    banner: '',
    bannerTimer: 0,
    waveClearBonus: 0,
  };
}

export function freshPlayer() {
  return {
    x: CONFIG.width / 2,
    y: CONFIG.height * 0.62,
    vx: 0,
    vy: 0,
    angle: -Math.PI / 2,
    radius: CONFIG.player.radius,
  };
}

function waveMix(wave) {
  const index = Math.min(wave - 1, CONFIG.mix.length - 1);
  return CONFIG.mix[Math.max(0, index)];
}

export function startRun(world) {
  world.score = 0;
  world.lives = CONFIG.player.startLives;
  world.wave = 0;
  world.combo = 1;
  world.comboTimer = 0;
  world.kills = 0;
  world.player = freshPlayer();
  world.bullets = [];
  world.enemies = [];
  world.enemyBullets = [];
  world.pickups = [];
  world.particles = [];
  world.floaters = [];
  world.overdriveTimer = 0;
  world.invulnerableTimer = 0;
  world.shake = 0;
  world.deathCause = '';
  world.state = 'waveBreak';
  world.breakTimer = 1.2;
  world.banner = 'WAVE 1';
  world.bannerTimer = 1.2;
}

export function startWave(world) {
  world.wave += 1;
  const cfg = CONFIG.waves;
  world.spawnQueue = cfg.baseCount + world.wave * cfg.perWave;
  world.spawnTimer = 0.4;
  world.banner = `WAVE ${world.wave}`;
  world.bannerTimer = 1.6;
  world.state = 'playing';
}

function spawnEnemy(world) {
  const cfg = CONFIG.waves;
  const kind = pickWeighted(world.rng, waveMix(world.wave));
  const spec = CONFIG.enemies[kind];
  const speedScale = 1 + (world.wave - 1) * cfg.speedGrowth;
  const point = pickEdgePoint(world.rng, CONFIG.width, CONFIG.height, 28);
  const hp = kind === 'bulwark'
    ? Math.round(spec.hp * (1 + (world.wave - 1) * cfg.hpGrowth))
    : spec.hp;
  const enemy = {
    kind,
    x: point.x,
    y: point.y,
    vx: 0,
    vy: 0,
    radius: spec.radius,
    hp,
    maxHp: hp,
    speed: spec.speed * speedScale * range(world.rng, 0.85, 1.2),
    score: spec.score,
    color: spec.color,
    glow: spec.glow,
    angle: world.rng() * Math.PI * 2,
    spin: range(world.rng, -1.6, 1.6),
    // Darter state machine: drift, then telegraph, then charge.
    mode: 'drift',
    modeTimer: range(world.rng, 0.8, 1.8),
    chargeX: 0,
    chargeY: 0,
    shootTimer: range(world.rng, 1.2, 2.4),
    wobble: world.rng() * Math.PI * 2,
    born: world.time,
  };
  world.enemies.push(enemy);
}

function burst(world, x, y, color, count, speed) {
  for (let i = 0; i < count; i++) {
    const angle = world.rng() * Math.PI * 2;
    const velocity = range(world.rng, speed * 0.3, speed);
    world.particles.push({
      x, y,
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity,
      life: range(world.rng, 0.3, 0.8),
      maxLife: 0.8,
      size: range(world.rng, 2, 5),
      color,
    });
  }
}

function addFloater(world, x, y, text, color) {
  world.floaters.push({ x, y, text, color: color ?? '#f4f1ff', life: 1.0 });
}

function dropPickup(world, x, y) {
  const roll = world.rng();
  if (roll < CONFIG.heart.dropChance) {
    world.pickups.push({ kind: 'heart', x, y, vx: 0, vy: 24, radius: 12, life: 12 });
  } else if (roll < CONFIG.heart.dropChance + CONFIG.overdrive.dropChance) {
    world.pickups.push({ kind: 'overdrive', x, y, vx: 0, vy: 24, radius: 12, life: 12 });
  } else {
    // Pollen always: the blight's light, scattered for the player to gather.
    for (let i = 0; i < 3; i++) {
      const angle = world.rng() * Math.PI * 2;
      world.pickups.push({
        kind: 'pollen', x, y,
        vx: Math.cos(angle) * range(world.rng, 20, 70),
        vy: Math.sin(angle) * range(world.rng, 20, 70),
        radius: 7, life: CONFIG.pollen.lifetime,
      });
    }
  }
}

function killEnemy(world, enemy, sounds) {
  const player = world.player;
  const dx = enemy.x - player.x;
  const dy = enemy.y - player.y;
  const distance = Math.hypot(dx, dy);
  const risk = distance < CONFIG.riskDistance;

  // Combo chains while kills keep coming inside the window.
  if (world.comboTimer > 0) world.combo = Math.min(world.combo + 1, CONFIG.comboMax);
  else world.combo = 1;
  world.comboTimer = CONFIG.comboWindow;

  let points = enemy.score * world.combo;
  if (risk) points = Math.round(points * (1 + CONFIG.riskBonus));
  world.score += points;
  world.kills += 1;
  addFloater(world, enemy.x, enemy.y - enemy.radius - 6,
    `+${points}${risk ? ' RISK!' : ''}${world.combo > 1 ? ` x${world.combo}` : ''}`,
    risk ? '#ffe66d' : '#f4f1ff');

  burst(world, enemy.x, enemy.y, enemy.color, enemy.kind === 'bulwark' ? 26 : 14, 220);
  burst(world, enemy.x, enemy.y, '#ffffff', 6, 120);
  world.shake = Math.max(world.shake, enemy.kind === 'bulwark' ? 9 : 4);
  dropPickup(world, enemy.x, enemy.y);
  sounds.explode();

  if (enemy.kind === 'bulwark') {
    // A bulwark splits into three motes when it bursts.
    for (let i = 0; i < 3; i++) {
      const spec = CONFIG.enemies.mote;
      world.enemies.push({
        kind: 'mote', x: enemy.x + range(world.rng, -24, 24), y: enemy.y + range(world.rng, -24, 24),
        vx: 0, vy: 0, radius: spec.radius, hp: 1, maxHp: 1,
        speed: spec.speed * 1.4, score: spec.score, color: spec.color, glow: spec.glow,
        angle: world.rng() * Math.PI * 2, spin: range(world.rng, -2, 2),
        mode: 'drift', modeTimer: 0.5, chargeX: 0, chargeY: 0,
        shootTimer: 2, wobble: world.rng() * Math.PI * 2, born: world.time,
      });
    }
  }
}

function hurtPlayer(world, cause, sounds) {
  if (world.invulnerableTimer > 0 || world.state !== 'playing') return;
  world.lives -= 1;
  world.combo = 1;
  world.comboTimer = 0;
  world.invulnerableTimer = CONFIG.player.invulnerableSeconds;
  world.shake = 12;
  burst(world, world.player.x, world.player.y, '#7dffd4', 22, 260);
  sounds.hurt();
  if (world.lives <= 0) {
    world.deathCause = cause;
    world.state = 'over';
    world.best = Math.max(world.best, world.score);
    sounds.gameOver();
    burst(world, world.player.x, world.player.y, '#7dffd4', 46, 340);
    burst(world, world.player.x, world.player.y, '#ff5d8f', 26, 220);
  }
}

function fireBullet(world, sounds) {
  const player = world.player;
  const interval = world.overdriveTimer > 0 ? CONFIG.player.fireInterval * 0.45 : CONFIG.player.fireInterval;
  if (world.fireTimer > 0) return;
  world.fireTimer = interval;
  const noseX = player.x + Math.cos(player.angle) * (player.radius + 6);
  const noseY = player.y + Math.sin(player.angle) * (player.radius + 6);
  world.bullets.push({
    x: noseX, y: noseY,
    vx: Math.cos(player.angle) * CONFIG.player.bulletSpeed + player.vx * 0.4,
    vy: Math.sin(player.angle) * CONFIG.player.bulletSpeed + player.vy * 0.4,
    radius: CONFIG.player.bulletRadius,
  });
  sounds.shoot();
}

function stepEnemy(world, enemy, dt, sounds) {
  const player = world.player;
  const dx = player.x - enemy.x;
  const dy = player.y - enemy.y;
  const dist = Math.hypot(dx, dy) || 1;
  enemy.angle += enemy.spin * dt;

  if (enemy.kind === 'mote') {
    // Drift toward the player, slow and readable.
    enemy.vx += (dx / dist) * enemy.speed * dt * 2.2;
    enemy.vy += (dy / dist) * enemy.speed * dt * 2.2;
  } else if (enemy.kind === 'darter') {
    enemy.modeTimer -= dt;
    if (enemy.mode === 'drift') {
      enemy.vx += (dx / dist) * enemy.speed * 0.7 * dt;
      enemy.vy += (dy / dist) * enemy.speed * 0.7 * dt;
      if (enemy.modeTimer <= 0) {
        enemy.mode = 'telegraph';
        enemy.modeTimer = 0.45;
        enemy.chargeX = dx / dist;
        enemy.chargeY = dy / dist;
      }
    } else if (enemy.mode === 'telegraph') {
      enemy.vx *= 0.9;
      enemy.vy *= 0.9;
      if (enemy.modeTimer <= 0) {
        enemy.mode = 'charge';
        enemy.modeTimer = 0.55;
        enemy.vx = enemy.chargeX * enemy.speed * 3.1;
        enemy.vy = enemy.chargeY * enemy.speed * 3.1;
        sounds.tone({ frequency: 1200, endFrequency: 300, duration: 0.12, type: 'square', volume: 0.2 });
      }
    } else if (enemy.mode === 'charge') {
      if (enemy.modeTimer <= 0) {
        enemy.mode = 'drift';
        enemy.modeTimer = range(world.rng, 0.9, 1.7);
      }
    }
  } else if (enemy.kind === 'weaver') {
    // Sine-weave toward the player while spitting slow spores.
    enemy.wobble += dt * 3.2;
    const px = -dy / dist;
    const py = dx / dist;
    enemy.vx += ((dx / dist) * enemy.speed + px * Math.sin(enemy.wobble) * 90) * dt * 1.6;
    enemy.vy += ((dy / dist) * enemy.speed + py * Math.sin(enemy.wobble) * 90) * dt * 1.6;
    enemy.shootTimer -= dt;
    if (enemy.shootTimer <= 0 && dist < 520) {
      enemy.shootTimer = range(world.rng, 1.8, 2.8);
      world.enemyBullets.push({
        x: enemy.x, y: enemy.y,
        vx: (dx / dist) * 150, vy: (dy / dist) * 150,
        radius: 6,
      });
      sounds.tone({ frequency: 520, endFrequency: 240, duration: 0.15, type: 'sine', volume: 0.25 });
    }
  } else if (enemy.kind === 'bulwark') {
    enemy.vx += (dx / dist) * enemy.speed * dt * 1.4;
    enemy.vy += (dy / dist) * enemy.speed * dt * 1.4;
  }

  // Gentle drag so velocities stay bounded and readable.
  const drag = Math.max(0, 1 - 1.6 * dt);
  enemy.vx *= drag;
  enemy.vy *= drag;
  const speed = Math.hypot(enemy.vx, enemy.vy);
  const cap = enemy.kind === 'darter' && enemy.mode === 'charge' ? enemy.speed * 3.4 : enemy.speed * 1.9;
  if (speed > cap) {
    enemy.vx = (enemy.vx / speed) * cap;
    enemy.vy = (enemy.vy / speed) * cap;
  }
  enemy.x += enemy.vx * dt;
  enemy.y += enemy.vy * dt;
  // Blight never leaves the garden: it bounces off the walls.
  if (enemy.x < enemy.radius + 4) { enemy.x = enemy.radius + 4; enemy.vx = Math.abs(enemy.vx); }
  if (enemy.x > CONFIG.width - enemy.radius - 4) { enemy.x = CONFIG.width - enemy.radius - 4; enemy.vx = -Math.abs(enemy.vx); }
  if (enemy.y < CONFIG.hudHeight + enemy.radius) { enemy.y = CONFIG.hudHeight + enemy.radius; enemy.vy = Math.abs(enemy.vy); }
  if (enemy.y > CONFIG.height - enemy.radius - 4) { enemy.y = CONFIG.height - enemy.radius - 4; enemy.vy = -Math.abs(enemy.vy); }
}

export function updateWorld(world, input, sounds, dt, scale) {
  world.time += dt;
  if (world.bannerTimer > 0) world.bannerTimer -= dt;
  if (world.shake > 0) world.shake = Math.max(0, world.shake - dt * 26);
  if (world.comboTimer > 0) {
    world.comboTimer -= dt;
    if (world.comboTimer <= 0) world.combo = 1;
  }
  if (world.overdriveTimer > 0) world.overdriveTimer -= dt;
  if (world.invulnerableTimer > 0) world.invulnerableTimer -= dt;
  if (world.fireTimer > 0) world.fireTimer -= dt;

  for (const particle of world.particles) {
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vx *= 0.96;
    particle.vy *= 0.96;
    particle.life -= dt;
  }
  world.particles = world.particles.filter((p) => p.life > 0);
  for (const floater of world.floaters) {
    floater.y -= 42 * dt;
    floater.life -= dt;
  }
  world.floaters = world.floaters.filter((f) => f.life > 0);

  if (world.state === 'waveBreak') {
    world.breakTimer -= dt;
    if (world.breakTimer <= 0) {
      startWave(world);
      sounds.waveHorn();
    }
    return;
  }
  if (world.state !== 'playing') return;

  const player = world.player;
  // Movement: acceleration + friction, clamped to the garden.
  const move = input.moveVector();
  player.vx += move.x * CONFIG.player.accel * dt;
  player.vy += move.y * CONFIG.player.accel * dt;
  const friction = Math.max(0, 1 - CONFIG.player.friction * dt);
  player.vx *= friction;
  player.vy *= friction;
  const speed = Math.hypot(player.vx, player.vy);
  if (speed > CONFIG.player.speed) {
    player.vx = (player.vx / speed) * CONFIG.player.speed;
    player.vy = (player.vy / speed) * CONFIG.player.speed;
  }
  player.x += player.vx * dt;
  player.y += player.vy * dt;
  player.x = Math.max(player.radius + 4, Math.min(CONFIG.width - player.radius - 4, player.x));
  player.y = Math.max(CONFIG.hudHeight + player.radius, Math.min(CONFIG.height - player.radius - 4, player.y));

  // Aim at the mouse (logical coordinates) and fire.
  const aimX = input.mouseX / scale - player.x;
  const aimY = input.mouseY / scale - player.y;
  if (Math.hypot(aimX, aimY) > 4) player.angle = Math.atan2(aimY, aimX);
  if (input.firing()) fireBullet(world, sounds);

  // Spawning.
  if (world.spawnQueue > 0) {
    world.spawnTimer -= dt;
    if (world.spawnTimer <= 0) {
      spawnEnemy(world);
      world.spawnQueue -= 1;
      const cfg = CONFIG.waves;
      const interval = Math.max(
        cfg.spawnIntervalMin,
        cfg.spawnIntervalStart - (world.wave - 1) * 0.09,
      );
      world.spawnTimer = interval * range(world.rng, 0.7, 1.3);
    }
  }

  // Bullets.
  for (const bullet of world.bullets) {
    bullet.x += bullet.vx * dt;
    bullet.y += bullet.vy * dt;
  }
  world.bullets = world.bullets.filter((b) =>
    b.x > -20 && b.x < CONFIG.width + 20 && b.y > -20 && b.y < CONFIG.height + 20);

  // Enemy bullets.
  for (const bullet of world.enemyBullets) {
    bullet.x += bullet.vx * dt;
    bullet.y += bullet.vy * dt;
  }
  world.enemyBullets = world.enemyBullets.filter((b) =>
    b.x > -20 && b.x < CONFIG.width + 20 && b.y > -20 && b.y < CONFIG.height + 20);

  // Enemies.
  for (const enemy of world.enemies) stepEnemy(world, enemy, dt, sounds);

  // Bullet vs enemy.
  const dead = new Set();
  for (const bullet of world.bullets) {
    for (const enemy of world.enemies) {
      if (dead.has(enemy)) continue;
      const dx = bullet.x - enemy.x;
      const dy = bullet.y - enemy.y;
      const hit = enemy.radius + bullet.radius;
      if (dx * dx + dy * dy < hit * hit) {
        bullet.spent = true;
        enemy.hp -= 1;
        burst(world, bullet.x, bullet.y, enemy.color, 3, 90);
        sounds.hit();
        if (enemy.hp <= 0) {
          dead.add(enemy);
          killEnemy(world, enemy, sounds);
        }
        break;
      }
    }
  }
  world.bullets = world.bullets.filter((b) => !b.spent);
  world.enemies = world.enemies.filter((e) => !dead.has(e));

  // Enemy vs player.
  for (const enemy of world.enemies) {
    const dx = enemy.x - player.x;
    const dy = enemy.y - player.y;
    const hit = enemy.radius + player.radius - 3;
    if (dx * dx + dy * dy < hit * hit) {
      hurtPlayer(world, `Caught by a ${enemy.kind}`, sounds);
      // The blight that hit the player bursts too, so the death has a cause.
      if (world.state === 'playing') {
        dead.add(enemy);
        killEnemy(world, enemy, sounds);
        world.enemies = world.enemies.filter((e) => !dead.has(e));
      }
      break;
    }
  }

  // Enemy bullets vs player.
  for (const bullet of world.enemyBullets) {
    const dx = bullet.x - player.x;
    const dy = bullet.y - player.y;
    const hit = bullet.radius + player.radius - 3;
    if (dx * dx + dy * dy < hit * hit) {
      bullet.spent = true;
      hurtPlayer(world, 'Struck by a spore', sounds);
    }
  }
  world.enemyBullets = world.enemyBullets.filter((b) => !b.spent);

  // Pickups: drift, magnet toward the player, collect.
  for (const pickup of world.pickups) {
    pickup.life -= dt;
    const dx = player.x - pickup.x;
    const dy = player.y - pickup.y;
    const dist = Math.hypot(dx, dy) || 1;
    if (dist < CONFIG.pollen.magnetRadius) {
      const pull = 420 * (1 - dist / CONFIG.pollen.magnetRadius);
      pickup.vx += (dx / dist) * pull * dt;
      pickup.vy += (dy / dist) * pull * dt;
    }
    pickup.vx *= 0.98;
    pickup.vy *= 0.98;
    pickup.x += pickup.vx * dt;
    pickup.y += pickup.vy * dt;
    if (dist < CONFIG.pollen.pickupRadius + pickup.radius) {
      pickup.spent = true;
      if (pickup.kind === 'pollen') {
        const points = CONFIG.pollen.value * world.combo;
        world.score += points;
        addFloater(world, pickup.x, pickup.y - 10, `+${points}`, '#ffd94d');
        sounds.pollen();
      } else if (pickup.kind === 'heart') {
        world.lives = Math.min(CONFIG.player.maxLives, world.lives + 1);
        addFloater(world, pickup.x, pickup.y - 10, '+1 LIFE', '#ff5d8f');
        sounds.heart();
      } else if (pickup.kind === 'overdrive') {
        world.overdriveTimer = CONFIG.player.overdriveSeconds;
        addFloater(world, pickup.x, pickup.y - 10, 'OVERDRIVE!', '#7dffd4');
        sounds.overdrive();
      }
    }
  }
  world.pickups = world.pickups.filter((p) => !p.spent && p.life > 0);

  // Wave cleared: bonus, then a breather before the next wave.
  if (world.spawnQueue === 0 && world.enemies.length === 0 && world.state === 'playing') {
    const bonus = 250 * world.wave;
    world.score += bonus;
    world.waveClearBonus = bonus;
    world.banner = `WAVE ${world.wave} CLEAR  +${bonus}`;
    world.bannerTimer = 2.2;
    world.state = 'waveBreak';
    world.breakTimer = CONFIG.waves.breakSeconds;
    sounds.waveHorn();
  }
}
