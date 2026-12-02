// VOIDBLOOM renderer: every pixel the game shows, drawn on one canvas.
// The HUD is drawn in the same canvas so screenshots always show the whole
// arcade frame: score at the top, lives in the top-left corner, wave top-right.
import { CONFIG } from './config.js';

const PALETTE = CONFIG.palette;

function drawBackground(ctx, world) {
  ctx.fillStyle = PALETTE.background;
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);

  // Starfield: fixed stars plus slow drifting motes of light.
  ctx.save();
  for (let i = 0; i < 90; i++) {
    const x = ((i * 137.5) % CONFIG.width);
    const y = ((i * 89.3) % CONFIG.height);
    const twinkle = 0.35 + 0.3 * Math.sin(world.time * 1.4 + i * 1.7);
    ctx.globalAlpha = twinkle;
    ctx.fillStyle = i % 5 === 0 ? '#7dffd4' : '#cfc6ff';
    ctx.fillRect(x, y, i % 7 === 0 ? 2.5 : 1.5, i % 7 === 0 ? 2.5 : 1.5);
  }
  ctx.restore();

  // Faint garden grid.
  ctx.strokeStyle = PALETTE.grid;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x <= CONFIG.width; x += 60) {
    ctx.moveTo(x, CONFIG.hudHeight);
    ctx.lineTo(x, CONFIG.height);
  }
  for (let y = CONFIG.hudHeight; y <= CONFIG.height; y += 60) {
    ctx.moveTo(0, y);
    ctx.lineTo(CONFIG.width, y);
  }
  ctx.stroke();

  // The garden's heart: a soft glow at the centre of the field.
  const glow = ctx.createRadialGradient(
    CONFIG.width / 2, CONFIG.height / 2 + 40, 20,
    CONFIG.width / 2, CONFIG.height / 2 + 40, 260,
  );
  glow.addColorStop(0, 'rgba(42, 255, 196, 0.10)');
  glow.addColorStop(1, 'rgba(42, 255, 196, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, CONFIG.hudHeight, CONFIG.width, CONFIG.height - CONFIG.hudHeight);
}

function drawHud(ctx, world) {
  // Top bar.
  ctx.fillStyle = 'rgba(10, 6, 28, 0.85)';
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.hudHeight);
  ctx.strokeStyle = 'rgba(125, 255, 212, 0.25)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, CONFIG.hudHeight + 0.5);
  ctx.lineTo(CONFIG.width, CONFIG.hudHeight + 0.5);
  ctx.stroke();

  // Lives: hearts in the top-left corner.
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.dim;
  ctx.fillText('LIVES', 16, 16);
  for (let i = 0; i < CONFIG.player.maxLives; i++) {
    const x = 24 + i * 26;
    const y = 36;
    drawHeart(ctx, x, y, 9, i < world.lives ? '#ff5d8f' : 'rgba(255, 93, 143, 0.18)');
  }

  // Score: big, centred at the top.
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.text;
  ctx.font = '800 26px system-ui, sans-serif';
  ctx.fillText(String(world.score).padStart(6, '0'), CONFIG.width / 2, 22);
  ctx.font = '700 11px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.dim;
  ctx.fillText('SCORE', CONFIG.width / 2, 42);

  // Combo meter under the score.
  if (world.combo > 1) {
    const width = 120 * (world.comboTimer / CONFIG.comboWindow);
    ctx.fillStyle = 'rgba(255, 230, 109, 0.25)';
    ctx.fillRect(CONFIG.width / 2 - 60, 48, 120, 4);
    ctx.fillStyle = '#ffe66d';
    ctx.fillRect(CONFIG.width / 2 - 60, 48, Math.max(0, width), 4);
    ctx.font = '800 12px system-ui, sans-serif';
    ctx.fillStyle = '#ffe66d';
    ctx.fillText(`COMBO x${world.combo}`, CONFIG.width / 2, 48 - 14 + 26);
  }

  // Wave number in the top-right corner.
  ctx.textAlign = 'right';
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.dim;
  ctx.fillText('WAVE', CONFIG.width - 16, 16);
  ctx.font = '800 26px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.text;
  ctx.fillText(String(Math.max(1, world.wave)), CONFIG.width - 16, 36);

  // Overdrive indicator.
  if (world.overdriveTimer > 0) {
    ctx.textAlign = 'center';
    ctx.font = '800 13px system-ui, sans-serif';
    ctx.fillStyle = '#7dffd4';
    ctx.fillText(`OVERDRIVE ${world.overdriveTimer.toFixed(1)}s`, CONFIG.width / 2, CONFIG.hudHeight + 18);
  }
}

function drawHeart(ctx, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 10, size / 10);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 3);
  ctx.bezierCurveTo(-7, -4, -11, 2, 0, 9);
  ctx.bezierCurveTo(11, 2, 7, -4, 0, 3);
  ctx.fill();
  ctx.restore();
}

function drawPlayer(ctx, world) {
  const p = world.player;
  if (world.state === 'over') return;
  const blink = world.invulnerableTimer > 0 && Math.floor(world.time * 14) % 2 === 0;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.angle);
  ctx.globalAlpha = blink ? 0.35 : 1;
  ctx.shadowColor = PALETTE.playerGlow;
  ctx.shadowBlur = 18;
  // Bloom-ship: a dart hull with three petals.
  ctx.fillStyle = PALETTE.player;
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.lineTo(-12, -11);
  ctx.lineTo(-6, 0);
  ctx.lineTo(-12, 11);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#0b5f4a';
  ctx.beginPath();
  ctx.moveTo(12, 0);
  ctx.lineTo(-6, -6);
  ctx.lineTo(-6, 6);
  ctx.closePath();
  ctx.fill();
  // Petals.
  ctx.fillStyle = 'rgba(125, 255, 212, 0.75)';
  for (const offset of [-0.9, 0.9]) {
    ctx.beginPath();
    ctx.ellipse(-4, Math.sin(offset) * 12, 9, 4, offset, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Engine flame.
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.angle);
  const flame = 8 + Math.sin(world.time * 40) * 3 + Math.hypot(p.vx, p.vy) * 0.02;
  ctx.fillStyle = 'rgba(255, 180, 80, 0.9)';
  ctx.beginPath();
  ctx.moveTo(-12, -4);
  ctx.lineTo(-12 - flame, 0);
  ctx.lineTo(-12, 4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawEnemy(ctx, enemy, world) {
  ctx.save();
  ctx.translate(enemy.x, enemy.y);
  ctx.shadowColor = enemy.glow;
  ctx.shadowBlur = 14;
  if (enemy.kind === 'mote') {
    // Spiky drifting spore.
    ctx.rotate(enemy.angle);
    ctx.fillStyle = enemy.color;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const r = i % 2 === 0 ? enemy.radius : enemy.radius * 0.55;
      ctx[i === 0 ? 'moveTo' : 'lineTo'](Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#2b0a18';
    ctx.beginPath();
    ctx.arc(0, 0, enemy.radius * 0.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (enemy.kind === 'darter') {
    // Arrow that telegraphs its charge with a flash.
    const telegraph = enemy.mode === 'telegraph';
    ctx.rotate(Math.atan2(enemy.vy, enemy.vx));
    ctx.fillStyle = telegraph && Math.floor(world.time * 16) % 2 === 0 ? '#ffffff' : enemy.color;
    ctx.beginPath();
    ctx.moveTo(enemy.radius + 6, 0);
    ctx.lineTo(-enemy.radius, -enemy.radius * 0.8);
    ctx.lineTo(-enemy.radius * 0.4, 0);
    ctx.lineTo(-enemy.radius, enemy.radius * 0.8);
    ctx.closePath();
    ctx.fill();
  } else if (enemy.kind === 'weaver') {
    // Ringed orb with orbiting spores.
    ctx.fillStyle = enemy.color;
    ctx.beginPath();
    ctx.arc(0, 0, enemy.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#efe6ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, enemy.radius * 0.55, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 3; i++) {
      const a = enemy.wobble + (i / 3) * Math.PI * 2;
      ctx.fillStyle = '#efe6ff';
      ctx.beginPath();
      ctx.arc(Math.cos(a) * (enemy.radius + 7), Math.sin(a) * (enemy.radius + 7), 3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Bulwark: a hexagonal shell with a health ring.
    ctx.rotate(enemy.angle * 0.4);
    ctx.fillStyle = enemy.color;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx[i === 0 ? 'moveTo' : 'lineTo'](Math.cos(a) * enemy.radius, Math.sin(a) * enemy.radius);
    }
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#062a3d';
    ctx.beginPath();
    ctx.arc(0, 0, enemy.radius * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, enemy.radius + 5, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * enemy.hp) / enemy.maxHp);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPickups(ctx, world) {
  for (const pickup of world.pickups) {
    const blink = pickup.life < 2 && Math.floor(world.time * 8) % 2 === 0;
    if (blink) continue;
    ctx.save();
    ctx.translate(pickup.x, pickup.y);
    if (pickup.kind === 'pollen') {
      ctx.shadowColor = '#ffd94d';
      ctx.shadowBlur = 10;
      ctx.fillStyle = '#ffd94d';
      ctx.beginPath();
      ctx.arc(0, 0, pickup.radius * 0.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff6c9';
      ctx.beginPath();
      ctx.arc(0, 0, pickup.radius * 0.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (pickup.kind === 'heart') {
      ctx.shadowColor = '#ff5d8f';
      ctx.shadowBlur = 14;
      drawHeart(ctx, 0, 0, 12, '#ff5d8f');
    } else {
      ctx.shadowColor = '#7dffd4';
      ctx.shadowBlur = 14;
      ctx.strokeStyle = '#7dffd4';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#7dffd4';
      ctx.font = '800 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('×2', 0, 0);
    }
    ctx.restore();
  }
}

function drawParticles(ctx, world) {
  for (const particle of world.particles) {
    ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife);
    ctx.fillStyle = particle.color;
    ctx.fillRect(particle.x - particle.size / 2, particle.y - particle.size / 2, particle.size, particle.size);
  }
  ctx.globalAlpha = 1;
}

function drawFloaters(ctx, world) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 14px system-ui, sans-serif';
  for (const floater of world.floaters) {
    ctx.globalAlpha = Math.max(0, Math.min(1, floater.life));
    ctx.fillStyle = floater.color;
    ctx.fillText(floater.text, floater.x, floater.y);
  }
  ctx.globalAlpha = 1;
}

function drawBanner(ctx, world) {
  if (world.bannerTimer <= 0 || !world.banner) return;
  const alpha = Math.min(1, world.bannerTimer * 2);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 44px system-ui, sans-serif';
  ctx.shadowColor = '#2affc4';
  ctx.shadowBlur = 24;
  ctx.fillStyle = '#f4f1ff';
  ctx.fillText(world.banner, CONFIG.width / 2, CONFIG.height / 2 - 30);
  ctx.restore();
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(7, 3, 18, 0.55)';
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = '#2affc4';
  ctx.shadowBlur = 30;
  ctx.fillStyle = '#7dffd4';
  ctx.font = '800 72px system-ui, sans-serif';
  ctx.fillText('VOIDBLOOM', CONFIG.width / 2, 168);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#f4f1ff';
  ctx.font = '600 19px system-ui, sans-serif';
  ctx.fillText('The last bloom-ship defends the Void Garden.', CONFIG.width / 2, 232);
  ctx.fillStyle = '#9d94c9';
  ctx.font = '500 16px system-ui, sans-serif';
  ctx.fillText('WASD / arrows to fly  ·  mouse to aim  ·  hold click or Space to fire', CONFIG.width / 2, 292);
  ctx.fillText('Blast the blight. Gather pollen. Chain kills for combos —', CONFIG.width / 2, 320);
  ctx.fillText('close-range kills pay a Risk Bonus. Survive the waves.', CONFIG.width / 2, 344);
  ctx.fillStyle = '#ffe66d';
  ctx.font = '800 20px system-ui, sans-serif';
  const pulse = 0.65 + 0.35 * Math.sin(world.time * 3);
  ctx.globalAlpha = pulse;
  ctx.fillText('CLICK OR PRESS ENTER TO BLOOM', CONFIG.width / 2, 420);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#9d94c9';
  ctx.font = '500 14px system-ui, sans-serif';
  ctx.fillText('P pause  ·  M mute  ·  R restart', CONFIG.width / 2, 462);
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(7, 3, 18, 0.6)';
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f4f1ff';
  ctx.font = '800 44px system-ui, sans-serif';
  ctx.fillText('PAUSED', CONFIG.width / 2, CONFIG.height / 2 - 12);
  ctx.fillStyle = '#9d94c9';
  ctx.font = '500 16px system-ui, sans-serif';
  ctx.fillText('Press P to keep flying', CONFIG.width / 2, CONFIG.height / 2 + 30);
}

function drawGameOver(ctx, world) {
  ctx.fillStyle = 'rgba(7, 3, 18, 0.72)';
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = '#ff3b5c';
  ctx.shadowBlur = 28;
  ctx.fillStyle = '#ff5d8f';
  ctx.font = '800 58px system-ui, sans-serif';
  ctx.fillText('GAME OVER', CONFIG.width / 2, 168);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#f4f1ff';
  ctx.font = '600 18px system-ui, sans-serif';
  ctx.fillText(world.deathCause || 'The garden went dark.', CONFIG.width / 2, 222);
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillStyle = '#9d94c9';
  ctx.fillText('FINAL SCORE', CONFIG.width / 2, 282);
  ctx.fillStyle = '#ffe66d';
  ctx.font = '800 52px system-ui, sans-serif';
  ctx.fillText(String(world.score).padStart(6, '0'), CONFIG.width / 2, 326);
  ctx.fillStyle = '#f4f1ff';
  ctx.font = '600 17px system-ui, sans-serif';
  ctx.fillText(`Wave reached: ${Math.max(1, world.wave)}   ·   Blight destroyed: ${world.kills}`, CONFIG.width / 2, 384);
  ctx.fillStyle = '#9d94c9';
  ctx.font = '500 15px system-ui, sans-serif';
  ctx.fillText(`Best this session: ${String(world.best).padStart(6, '0')}`, CONFIG.width / 2, 414);
  const pulse = 0.65 + 0.35 * Math.sin(world.time * 3);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#7dffd4';
  ctx.font = '800 20px system-ui, sans-serif';
  ctx.fillText('PRESS R OR CLICK TO BLOOM AGAIN', CONFIG.width / 2, 472);
  ctx.globalAlpha = 1;
}

export function render(ctx, world) {
  ctx.save();
  if (world.shake > 0) {
    ctx.translate((Math.random() - 0.5) * world.shake, (Math.random() - 0.5) * world.shake);
  }
  drawBackground(ctx, world);

  if (world.state !== 'title') {
    drawPickups(ctx, world);
    for (const enemy of world.enemies) drawEnemy(ctx, enemy, world);
    drawPlayer(ctx, world);
    ctx.save();
    ctx.shadowColor = '#ffe66d';
    ctx.shadowBlur = 12;
    ctx.fillStyle = '#ffe66d';
    for (const bullet of world.bullets) {
      ctx.beginPath();
      ctx.arc(bullet.x, bullet.y, bullet.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    ctx.save();
    ctx.shadowColor = '#b06bff';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#d9b8ff';
    for (const bullet of world.enemyBullets) {
      ctx.beginPath();
      ctx.arc(bullet.x, bullet.y, bullet.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    drawParticles(ctx, world);
    drawFloaters(ctx, world);
  }

  drawHud(ctx, world);
  drawBanner(ctx, world);
  if (world.state === 'title') drawTitle(ctx, world);
  if (world.state === 'paused') drawPaused(ctx);
  if (world.state === 'over') drawGameOver(ctx, world);
  ctx.restore();
}
