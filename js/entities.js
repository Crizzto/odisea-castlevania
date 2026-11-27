window.Odyssey = window.Odyssey || {};

window.Odyssey.Entities = (function () {
  const GRAVITY = 1550;

  function rectsOverlap(a, b) {
    return (
      a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y
    );
  }

  function createPlayer(x, y) {
    return {
      x,
      y,
      w: 30,
      h: 54,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: false,
      hp: 16,
      maxHp: 16,
      hearts: 10,
      subWeapon: 'dagger',
      whipTimer: 0,
      whipDuration: 0.28,
      whipHitIds: new Set(),
      subCooldown: 0,
      invulnTimer: 0,
      hurtTimer: 0,
      walkAnim: 0
    };
  }

  function getWhipHitbox(player) {
    if (player.whipTimer <= 0) return null;
    // Active hitbox during the middle-to-end of the whip swing
    const elapsed = player.whipDuration - player.whipTimer;
    if (elapsed < 0.06 || elapsed > 0.24) return null;

    const reach = 94;
    const h = 20;
    const y = player.y + 16;
    const x = player.facing === 1 ? player.x + player.w - 4 : player.x - reach + 4;
    return { x, y, w: reach, h };
  }

  function createEnemy(spawn, idx) {
    const base = {
      id: `enemy_${idx}_${spawn.type}`,
      type: spawn.type,
      x: spawn.x,
      y: spawn.y,
      spawnX: spawn.x,
      spawnY: spawn.y,
      vx: 0,
      vy: 0,
      facing: -1,
      alive: true,
      timer: Math.random() * 2,
      hurtFlash: 0,
      onGround: false
    };

    switch (spawn.type) {
      case 'skeleton':
        return { ...base, w: 32, h: 52, hp: 2, speed: 75, score: 150 };
      case 'bat':
        return { ...base, w: 32, h: 24, hp: 1, speed: 120, score: 100 };
      case 'drowned':
        return { ...base, w: 32, h: 54, hp: 3, speed: 60, score: 200 };
      case 'siren_harpy':
        return { ...base, w: 38, h: 36, hp: 2, speed: 130, score: 220 };
      case 'medusa':
        return { ...base, w: 32, h: 32, hp: 1, speed: 145, score: 180 };
      case 'beast_guard':
        return { ...base, w: 38, h: 54, hp: 4, speed: 110, score: 280 };
      case 'sorcerer_ghost':
        return { ...base, w: 34, h: 48, hp: 3, speed: 70, score: 260 };
      default:
        return { ...base, w: 32, h: 48, hp: 2, speed: 80, score: 150 };
    }
  }

  function createBoss(cfg, arenaLeft, arenaRight) {
    const dims = {
      polyphemus: { w: 76, h: 124 },
      siren_queen: { w: 62, h: 72 },
      scylla: { w: 96, h: 156 },
      circe: { w: 42, h: 72 }
    }[cfg.type] || { w: 64, h: 96 };

    return {
      type: cfg.type,
      name: cfg.name,
      title: cfg.title,
      x: cfg.x,
      y: cfg.y,
      w: dims.w,
      h: dims.h,
      vx: 0,
      vy: 0,
      facing: -1,
      hp: cfg.maxHp,
      maxHp: cfg.maxHp,
      active: false,
      defeated: false,
      state: 'idle',
      stateTimer: 1.0,
      hurtFlash: 0,
      onGround: false,
      arenaLeft,
      arenaRight,
      phaseCounter: 0
    };
  }

  function resolvePlatformCollisions(entity, platforms, dt, applyGravity = true) {
    if (applyGravity) {
      entity.vy += GRAVITY * dt;
      if (entity.vy > 900) entity.vy = 900;
    }

    entity.x += entity.vx * dt;
    entity.y += entity.vy * dt;
    entity.onGround = false;

    for (const p of platforms) {
      if (entity.vy >= 0) {
        const prevBottom = entity.y + entity.h - entity.vy * dt;
        const currBottom = entity.y + entity.h;
        const horizOverlap = entity.x + entity.w > p.x + 4 && entity.x < p.x + p.w - 4;
        if (horizOverlap && prevBottom <= p.y + 8 && currBottom >= p.y) {
          entity.y = p.y - entity.h;
          entity.vy = 0;
          entity.onGround = true;
        }
      }
    }
  }

  function updateEnemy(e, player, platforms, projectiles, dt) {
    if (!e.alive) return;
    if (e.hurtFlash > 0) e.hurtFlash -= dt;
    e.timer += dt;

    const dx = player.x - e.x;
    const dist = Math.abs(dx);
    if (dist > 780) return;

    switch (e.type) {
      case 'skeleton': {
        e.facing = dx >= 0 ? 1 : -1;
        e.vx = Math.sin(e.timer * 1.4) > 0 ? e.facing * e.speed : -e.facing * e.speed * 0.6;
        resolvePlatformCollisions(e, platforms, dt, true);
        if (e.timer > 2.4 && dist < 420) {
          e.timer = 0;
          projectiles.push({
            fromPlayer: false,
            kind: 'bone',
            x: e.x + e.w / 2,
            y: e.y + 14,
            w: 12,
            h: 12,
            vx: e.facing * 230,
            vy: -260,
            gravity: 650,
            damage: 2,
            life: 2.2
          });
        }
        break;
      }
      case 'bat': {
        e.facing = dx >= 0 ? 1 : -1;
        e.x += e.facing * e.speed * dt;
        e.y = e.spawnY + Math.sin(e.timer * 4.5) * 48;
        break;
      }
      case 'drowned': {
        e.facing = dx >= 0 ? 1 : -1;
        e.vx = dist < 340 ? e.facing * e.speed * 1.35 : e.facing * e.speed * 0.5;
        resolvePlatformCollisions(e, platforms, dt, true);
        break;
      }
      case 'siren_harpy': {
        e.facing = dx >= 0 ? 1 : -1;
        e.x += e.facing * e.speed * dt;
        e.y = e.spawnY + Math.sin(e.timer * 3.2) * 55;
        if (e.timer > 2.2 && dist < 440) {
          e.timer = 0;
          projectiles.push({
            fromPlayer: false,
            kind: 'sonic',
            x: e.x + e.w / 2,
            y: e.y + e.h / 2,
            w: 14,
            h: 14,
            vx: e.facing * 210,
            vy: 90,
            gravity: 0,
            damage: 2,
            life: 2.5
          });
        }
        break;
      }
      case 'medusa': {
        e.facing = -1;
        e.x -= e.speed * dt;
        e.y = e.spawnY + Math.sin(e.timer * 5.0) * 68;
        if (e.x < e.spawnX - 650) e.x = e.spawnX + 200;
        break;
      }
      case 'beast_guard': {
        e.facing = dx >= 0 ? 1 : -1;
        e.vx = dist < 280 ? e.facing * e.speed * 1.65 : e.facing * e.speed * 0.7;
        resolvePlatformCollisions(e, platforms, dt, true);
        break;
      }
      case 'sorcerer_ghost': {
        e.facing = dx >= 0 ? 1 : -1;
        e.x += Math.cos(e.timer * 1.8) * 45 * dt;
        e.y = e.spawnY + Math.sin(e.timer * 2.5) * 35;
        if (e.timer > 2.1 && dist < 480) {
          e.timer = 0;
          const angle = Math.atan2(player.y + 20 - e.y, player.x + 15 - e.x);
          projectiles.push({
            fromPlayer: false,
            kind: 'orb',
            x: e.x + e.w / 2,
            y: e.y + 18,
            w: 14,
            h: 14,
            vx: Math.cos(angle) * 240,
            vy: Math.sin(angle) * 240,
            gravity: 0,
            damage: 2,
            life: 2.5
          });
        }
        break;
      }
    }
  }

  function updateBoss(boss, player, platforms, projectiles, audio, dt) {
    if (!boss || !boss.active || boss.defeated) return;
    if (boss.hurtFlash > 0) boss.hurtFlash -= dt;
    boss.stateTimer -= dt;
    boss.facing = player.x + player.w / 2 >= boss.x + boss.w / 2 ? 1 : -1;

    if (boss.type === 'polyphemus') {
      resolvePlatformCollisions(boss, platforms, dt, true);
      if (boss.stateTimer <= 0) {
        boss.phaseCounter = (boss.phaseCounter + 1) % 3;
        if (boss.phaseCounter === 0) {
          // Boulder throw
          boss.vx = 0;
          boss.stateTimer = 1.2;
          audio.bossRoar();
          projectiles.push({
            fromPlayer: false,
            kind: 'boulder',
            x: boss.x + (boss.facing === 1 ? boss.w : -20),
            y: boss.y + 26,
            w: 24,
            h: 24,
            vx: boss.facing * 270,
            vy: -240,
            gravity: 780,
            bounce: true,
            damage: 3,
            life: 3.4
          });
        } else if (boss.phaseCounter === 1) {
          // Seismic leap
          boss.vy = -560;
          boss.vx = boss.facing * 220;
          boss.stateTimer = 1.3;
        } else {
          // Heavy charge
          boss.vx = boss.facing * 250;
          boss.stateTimer = 1.1;
        }
      }
      if (boss.x < boss.arenaLeft + 20) {
        boss.x = boss.arenaLeft + 20;
        boss.vx = Math.abs(boss.vx);
      }
      if (boss.x + boss.w > boss.arenaRight - 20) {
        boss.x = boss.arenaRight - 20 - boss.w;
        boss.vx = -Math.abs(boss.vx);
      }
    } else if (boss.type === 'siren_queen') {
      const t = performance.now() * 0.0025;
      if (boss.state === 'dive') {
        boss.x += boss.vx * dt;
        boss.y += boss.vy * dt;
        if (boss.stateTimer <= 0 || boss.y > 390) {
          boss.state = 'hover';
          boss.stateTimer = 1.6;
        }
      } else {
        const targetX = (boss.arenaLeft + boss.arenaRight) / 2 + Math.cos(t) * 260 - boss.w / 2;
        const targetY = 175 + Math.sin(t * 1.7) * 55;
        boss.x += (targetX - boss.x) * 3 * dt;
        boss.y += (targetY - boss.y) * 3 * dt;

        if (boss.stateTimer <= 0) {
          boss.phaseCounter = (boss.phaseCounter + 1) % 2;
          if (boss.phaseCounter === 0) {
            // 3-way sonic fan
            audio.bossRoar();
            const baseAngle = Math.atan2(player.y - boss.y, player.x - boss.x);
            [-0.28, 0, 0.28].forEach((offset) => {
              projectiles.push({
                fromPlayer: false,
                kind: 'sonic',
                x: boss.x + boss.w / 2,
                y: boss.y + boss.h / 2,
                w: 16,
                h: 16,
                vx: Math.cos(baseAngle + offset) * 260,
                vy: Math.sin(baseAngle + offset) * 260,
                gravity: 0,
                damage: 2,
                life: 3.0
              });
            });
            boss.stateTimer = 1.5;
          } else {
            // Dive attack
            boss.state = 'dive';
            const angle = Math.atan2(player.y - boss.y, player.x - boss.x);
            boss.vx = Math.cos(angle) * 340;
            boss.vy = Math.sin(angle) * 340;
            boss.stateTimer = 0.85;
          }
        }
      }
    } else if (boss.type === 'scylla') {
      const t = performance.now() * 0.0022;
      boss.y = 265 + Math.sin(t) * 55;
      boss.x = boss.arenaRight - 145 + Math.cos(t * 0.7) * 35;

      if (boss.stateTimer <= 0) {
        boss.phaseCounter = (boss.phaseCounter + 1) % 2;
        audio.bossRoar();
        if (boss.phaseCounter === 0) {
          // Multi-height venom barrage
          [0.2, 0.5, 0.8].forEach((frac, i) => {
            projectiles.push({
              fromPlayer: false,
              kind: 'venom',
              x: boss.x,
              y: boss.y + boss.h * frac,
              w: 18,
              h: 18,
              vx: -250 - i * 40,
              vy: (i - 1) * 45,
              gravity: 0,
              damage: 2,
              life: 3.2
            });
          });
          boss.stateTimer = 1.35;
        } else {
          // Lunging wave of orbs
          for (let i = 0; i < 4; i++) {
            projectiles.push({
              fromPlayer: false,
              kind: 'venom',
              x: boss.x + 10,
              y: boss.y + 30 + i * 28,
              w: 16,
              h: 16,
              vx: -290,
              vy: -140 + i * 50,
              gravity: 420,
              damage: 2,
              life: 3.0
            });
          }
          boss.stateTimer = 1.5;
        }
      }
    } else if (boss.type === 'circe') {
      if (boss.stateTimer <= 0) {
        boss.phaseCounter = (boss.phaseCounter + 1) % 3;
        if (boss.phaseCounter === 0) {
          // Teleport around the chamber (Castlevania Dracula style)
          const spots = [
            { x: boss.arenaLeft + 90, y: 388 },
            { x: boss.arenaLeft + 420, y: 213 },
            { x: boss.arenaRight - 140, y: 388 },
            { x: boss.arenaRight - 170, y: 273 }
          ];
          const pick = spots[Math.floor(Math.random() * spots.length)];
          boss.x = pick.x;
          boss.y = pick.y;
          boss.stateTimer = 0.7;
        } else if (boss.phaseCounter === 1) {
          // 3-orb arcane fan
          audio.bossRoar();
          const angle = Math.atan2(player.y + 20 - (boss.y + 24), player.x - boss.x);
          [-0.25, 0, 0.25].forEach((offset) => {
            projectiles.push({
              fromPlayer: false,
              kind: 'orb',
              x: boss.x + boss.w / 2,
              y: boss.y + 24,
              w: 16,
              h: 16,
              vx: Math.cos(angle + offset) * 280,
              vy: Math.sin(angle + offset) * 280,
              gravity: 0,
              damage: 3,
              life: 3.2
            });
          });
          boss.stateTimer = 1.15;
        } else {
          // Descending dark lightning
          for (let i = 0; i < 4; i++) {
            projectiles.push({
              fromPlayer: false,
              kind: 'lightning',
              x: boss.arenaLeft + 120 + i * 190 + (Math.random() * 50 - 25),
              y: 80,
              w: 16,
              h: 28,
              vx: 0,
              vy: 330,
              gravity: 0,
              damage: 3,
              life: 2.0
            });
          }
          boss.stateTimer = 1.25;
        }
      }
    }
  }

  return {
    GRAVITY,
    rectsOverlap,
    createPlayer,
    getWhipHitbox,
    createEnemy,
    createBoss,
    resolvePlatformCollisions,
    updateEnemy,
    updateBoss
  };
})();
