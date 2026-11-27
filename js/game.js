window.Odyssey = window.Odyssey || {};

(function () {
  const { LEVELS } = window.Odyssey;
  const Audio = window.Odyssey.Audio;
  const Entities = window.Odyssey.Entities;
  const Renderer = window.Odyssey.Renderer;

  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  const btnMute = document.getElementById('btn-mute');
  const btnRestart = document.getElementById('btn-restart');

  const keys = {};
  const justPressed = {};

  const state = {
    mode: 'title', // title | intro | playing | paused | stage_clear | game_over | victory
    levelIndex: 0,
    level: LEVELS[0],
    score: 0,
    lives: 3,
    timeLeft: 300,
    camX: 0,
    bossLocked: false,
    player: null,
    enemies: [],
    braziers: [],
    pickups: [],
    projectiles: [],
    particles: [],
    boss: null,
    elapsed: 0
  };

  function spawnParticles(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
      const life = 0.25 + Math.random() * 0.35;
      state.particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 220,
        vy: (Math.random() - 0.7) * 220,
        size: 3 + Math.floor(Math.random() * 4),
        color,
        life,
        maxLife: life
      });
    }
  }

  function loadLevel(idx, keepPlayerStats = false) {
    state.levelIndex = idx;
    const lvl = LEVELS[idx];
    state.level = lvl;
    state.timeLeft = 300;
    state.camX = 0;
    state.bossLocked = false;
    state.pickups = [];
    state.projectiles = [];
    state.particles = [];

    const prevHearts = keepPlayerStats && state.player ? state.player.hearts : 10;
    const prevWeapon = keepPlayerStats && state.player ? state.player.subWeapon : 'dagger';

    state.player = Entities.createPlayer(80, 390);
    state.player.hearts = prevHearts;
    state.player.subWeapon = prevWeapon;

    state.braziers = lvl.braziers.map((b) => ({ ...b, w: 24, h: 36, broken: false }));
    state.enemies = lvl.enemySpawns.map((s, i) => Entities.createEnemy(s, i));
    state.boss = Entities.createBoss(lvl.boss, lvl.bossArenaX, lvl.width);
  }

  function startNewGame(startLevel = 0) {
    state.score = 0;
    state.lives = 3;
    loadLevel(startLevel, false);
    state.mode = 'intro';
  }

  function damagePlayer(amount, sourceX) {
    const p = state.player;
    if (p.invulnTimer > 0 || state.mode !== 'playing') return;
    p.hp -= amount;
    p.invulnTimer = 1.1;
    p.hurtTimer = 0.28;
    p.vy = -310;
    p.vx = p.x + p.w / 2 < sourceX ? -180 : 180;
    Audio.hurt();
    spawnParticles(p.x + p.w / 2, p.y + p.h / 2, '#ff4444', 12);

    if (p.hp <= 0) {
      state.lives -= 1;
      if (state.lives > 0) {
        loadLevel(state.levelIndex, true);
      } else {
        state.mode = 'game_over';
        Audio.gameOver();
      }
    }
  }

  function fireSubWeapon() {
    const p = state.player;
    if (p.hearts <= 0 || p.subCooldown > 0) return;
    p.hearts -= 1;
    p.subCooldown = 0.35;
    Audio.subweapon();

    if (p.subWeapon === 'dagger') {
      state.projectiles.push({
        fromPlayer: true,
        kind: 'dagger',
        x: p.x + (p.facing === 1 ? p.w : -18),
        y: p.y + 18,
        w: 18,
        h: 10,
        vx: p.facing * 520,
        vy: 0,
        gravity: 0,
        damage: 2,
        life: 1.5
      });
    } else if (p.subWeapon === 'axe') {
      state.projectiles.push({
        fromPlayer: true,
        kind: 'axe',
        x: p.x + p.w / 2,
        y: p.y + 8,
        w: 18,
        h: 18,
        vx: p.facing * 240,
        vy: -560,
        gravity: 1200,
        damage: 4,
        life: 2.0
      });
    } else if (p.subWeapon === 'fire') {
      state.projectiles.push({
        fromPlayer: true,
        kind: 'fire',
        x: p.x + p.w / 2,
        y: p.y + 14,
        w: 22,
        h: 22,
        vx: p.facing * 220,
        vy: -220,
        gravity: 950,
        damage: 3,
        life: 1.6,
        burnOnGround: true
      });
    }
  }

  function updatePlaying(dt) {
    const p = state.player;
    const lvl = state.level;

    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      damagePlayer(99, p.x);
      return;
    }

    if (p.invulnTimer > 0) p.invulnTimer -= dt;
    if (p.hurtTimer > 0) p.hurtTimer -= dt;
    if (p.whipTimer > 0) p.whipTimer -= dt;
    if (p.subCooldown > 0) p.subCooldown -= dt;

    // Input
    const moveLeft = keys['ArrowLeft'] || keys['KeyA'];
    const moveRight = keys['ArrowRight'] || keys['KeyD'];
    const jumpPress = justPressed['KeyZ'] || justPressed['KeyW'] || justPressed['ArrowUp'] || justPressed['Space'];
    const whipPress = justPressed['KeyX'] || justPressed['KeyJ'] || justPressed['Enter'];
    const subPress = justPressed['KeyC'] || justPressed['KeyK'];

    if (p.hurtTimer <= 0) {
      if (moveLeft && !moveRight) {
        p.vx = -225;
        p.facing = -1;
        p.walkAnim += dt;
      } else if (moveRight && !moveLeft) {
        p.vx = 225;
        p.facing = 1;
        p.walkAnim += dt;
      } else {
        p.vx = 0;
      }

      if (jumpPress && p.onGround) {
        p.vy = -590;
        p.onGround = false;
        Audio.jump();
      }

      if (whipPress && p.whipTimer <= 0) {
        p.whipTimer = p.whipDuration;
        p.whipHitIds.clear();
        Audio.whip();
      }

      if (subPress) {
        fireSubWeapon();
      }
    }

    Entities.resolvePlatformCollisions(p, lvl.platforms, dt, true);

    // Arena / world bounds
    const minX = state.bossLocked ? lvl.bossArenaX : 0;
    const maxX = lvl.width - p.w;
    if (p.x < minX) p.x = minX;
    if (p.x > maxX) p.x = maxX;

    // Pit fall
    if (p.y > lvl.height + 20) {
      damagePlayer(99, p.x);
      return;
    }

    // Camera & Boss trigger
    if (!state.bossLocked && p.x >= lvl.bossArenaX + 60) {
      state.bossLocked = true;
      state.boss.active = true;
      Audio.bossRoar();
    }

    if (state.bossLocked) {
      const targetCam = lvl.bossArenaX;
      state.camX += (targetCam - state.camX) * Math.min(1, dt * 6);
    } else {
      const targetCam = Math.max(0, Math.min(lvl.width - canvas.width, p.x - canvas.width * 0.36));
      state.camX += (targetCam - state.camX) * Math.min(1, dt * 8);
    }

    // Whip hits
    const whipBox = Entities.getWhipHitbox(p);
    if (whipBox) {
      for (const b of state.braziers) {
        if (!b.broken && Entities.rectsOverlap(whipBox, b)) {
          b.broken = true;
          Audio.pickup();
          spawnParticles(b.x + 12, b.y + 12, '#ffae42', 10);
          state.pickups.push({
            kind: b.drop,
            x: b.x + 2,
            y: b.y + 8,
            w: 20,
            h: 20,
            vy: -120
          });
        }
      }

      for (const e of state.enemies) {
        if (e.alive && !p.whipHitIds.has(e.id) && Entities.rectsOverlap(whipBox, e)) {
          p.whipHitIds.add(e.id);
          e.hp -= 2;
          e.hurtFlash = 0.14;
          Audio.hitEnemy();
          spawnParticles(e.x + e.w / 2, e.y + e.h / 2, '#fff59d', 8);
          if (e.hp <= 0) {
            e.alive = false;
            state.score += e.score;
            Audio.killEnemy();
            spawnParticles(e.x + e.w / 2, e.y + e.h / 2, '#ff7043', 14);
          }
        }
      }

      if (state.boss && state.boss.active && !state.boss.defeated && !p.whipHitIds.has('boss')) {
        if (Entities.rectsOverlap(whipBox, state.boss)) {
          p.whipHitIds.add('boss');
          hitBoss(2);
        }
      }
    }

    // Pickups
    for (let i = state.pickups.length - 1; i >= 0; i--) {
      const pk = state.pickups[i];
      pk.vy += Entities.GRAVITY * 0.7 * dt;
      pk.y += pk.vy * dt;
      for (const plat of lvl.platforms) {
        if (pk.vy >= 0 && pk.x + pk.w > plat.x && pk.x < plat.x + plat.w && pk.y + pk.h >= plat.y && pk.y + pk.h <= plat.y + 24) {
          pk.y = plat.y - pk.h;
          pk.vy = 0;
        }
      }

      if (Entities.rectsOverlap(p, pk)) {
        Audio.pickup();
        if (pk.kind === 'heart') {
          p.hearts = Math.min(99, p.hearts + 3);
          state.score += 50;
        } else if (pk.kind === 'meat') {
          p.hp = Math.min(p.maxHp, p.hp + 6);
          state.score += 100;
        } else {
          p.subWeapon = pk.kind;
          state.score += 150;
        }
        state.pickups.splice(i, 1);
      }
    }

    // Enemies
    for (const e of state.enemies) {
      if (!e.alive) continue;
      Entities.updateEnemy(e, p, lvl.platforms, state.projectiles, dt);
      if (Entities.rectsOverlap(p, e)) {
        damagePlayer(2, e.x + e.w / 2);
      }
    }

    // Boss
    if (state.boss && state.boss.active && !state.boss.defeated) {
      Entities.updateBoss(state.boss, p, lvl.platforms, state.projectiles, Audio, dt);
      if (Entities.rectsOverlap(p, state.boss)) {
        damagePlayer(3, state.boss.x + state.boss.w / 2);
      }
    }

    // Projectiles
    for (let i = state.projectiles.length - 1; i >= 0; i--) {
      const pr = state.projectiles[i];
      pr.life -= dt;
      if (pr.gravity) pr.vy += pr.gravity * dt;
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;

      if (pr.bounce && pr.y + pr.h >= 460) {
        pr.y = 460 - pr.h;
        pr.vy = -340;
      }
      if (pr.burnOnGround && pr.y + pr.h >= 460) {
        pr.y = 460 - pr.h;
        pr.vy = 0;
        pr.vx = 0;
        pr.gravity = 0;
      }

      let removed = pr.life <= 0;
      if (!removed && pr.fromPlayer) {
        for (const e of state.enemies) {
          if (e.alive && Entities.rectsOverlap(pr, e)) {
            e.hp -= pr.damage;
            e.hurtFlash = 0.12;
            Audio.hitEnemy();
            if (e.hp <= 0) {
              e.alive = false;
              state.score += e.score;
              Audio.killEnemy();
              spawnParticles(e.x + e.w / 2, e.y + e.h / 2, '#ff7043', 12);
            }
            if (pr.kind !== 'fire') removed = true;
            break;
          }
        }
        if (!removed && state.boss && state.boss.active && !state.boss.defeated && Entities.rectsOverlap(pr, state.boss)) {
          hitBoss(pr.damage);
          if (pr.kind !== 'fire') removed = true;
        }
      } else if (!removed && !pr.fromPlayer) {
        if (Entities.rectsOverlap(pr, p)) {
          damagePlayer(pr.damage, pr.x + pr.w / 2);
          removed = true;
        }
      }

      if (removed) state.projectiles.splice(i, 1);
    }

    // Particles
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.life -= dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 400 * dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }
  }

  function hitBoss(dmg) {
    const b = state.boss;
    b.hp -= dmg;
    b.hurtFlash = 0.14;
    Audio.hitEnemy();
    spawnParticles(b.x + b.w / 2, b.y + b.h / 2, '#e040fb', 10);

    if (b.hp <= 0) {
      b.defeated = true;
      state.score += 1500 + Math.floor(state.timeLeft * 10);
      Audio.stageClear();
      spawnParticles(b.x + b.w / 2, b.y + b.h / 2, '#ffd54f', 28);
      if (state.levelIndex + 1 < LEVELS.length) {
        state.mode = 'stage_clear';
      } else {
        state.mode = 'victory';
      }
    }
  }

  function handleMenuInputs() {
    const confirm = justPressed['Enter'] || justPressed['Space'] || justPressed['KeyZ'] || justPressed['KeyX'];

    if (state.mode === 'title') {
      if (justPressed['Digit1']) startNewGame(0);
      else if (justPressed['Digit2']) startNewGame(1);
      else if (justPressed['Digit3']) startNewGame(2);
      else if (justPressed['Digit4']) startNewGame(3);
      else if (confirm) startNewGame(0);
    } else if (state.mode === 'intro') {
      if (confirm) state.mode = 'playing';
    } else if (state.mode === 'playing') {
      if (justPressed['KeyP'] || justPressed['Escape']) state.mode = 'paused';
    } else if (state.mode === 'paused') {
      if (justPressed['KeyP'] || justPressed['Escape'] || confirm) state.mode = 'playing';
    } else if (state.mode === 'stage_clear') {
      if (confirm) {
        loadLevel(state.levelIndex + 1, true);
        state.mode = 'intro';
      }
    } else if (state.mode === 'game_over' || state.mode === 'victory') {
      if (confirm) startNewGame(0);
    }
  }

  function render() {
    Renderer.drawBackground(ctx, state.level, state.camX, state.elapsed);
    Renderer.drawPlatforms(ctx, state.level, state.camX);
    Renderer.drawBraziers(ctx, state.braziers, state.camX, state.elapsed);
    Renderer.drawPickups(ctx, state.pickups, state.camX, state.elapsed);
    if (state.player) Renderer.drawPlayer(ctx, state.player, state.camX, state.elapsed);
    Renderer.drawEnemies(ctx, state.enemies, state.camX);
    Renderer.drawBoss(ctx, state.boss, state.camX, state.elapsed);
    Renderer.drawProjectiles(ctx, state.projectiles, state.camX);
    Renderer.drawParticles(ctx, state.particles, state.camX);
    if (state.player) Renderer.drawHud(ctx, state);

    if (state.mode === 'title') {
      Renderer.drawOverlay(
        ctx,
        'ODISEA: SOMBRAS DEL EGEO',
        'EDICIÓN CASTLEVANIA — 4 NIVELES Y JEFES MÍTICOS',
        [
          'Nivel 1: Cueva de Polifemo (Jefe: El Cíclope)',
          'Nivel 2: Acantilados de las Sirenas (Jefe: Parténope)',
          'Nivel 3: Estrecho de Escila (Jefe: Escila 6 Cabezas)',
          'Nivel 4: Palacio de Circe (Jefe: La Hechicera)',
          'Atajo: pulsa 1, 2, 3 o 4 para saltar directo a un nivel'
        ],
        'PULSA ENTER O ESPACIO PARA COMENZAR'
      );
    } else if (state.mode === 'intro') {
      Renderer.drawOverlay(
        ctx,
        state.level.name,
        state.level.subtitle,
        [state.level.introText, `Jefe del nivel: ${state.boss.name} — ${state.boss.title}`],
        'PULSA ENTER O ESPACIO PARA AVANZAR'
      );
    } else if (state.mode === 'paused') {
      Renderer.drawOverlay(ctx, 'PAUSA', '', ['El viaje hacia Ítaca aguarda.'], 'PULSA P O ENTER PARA CONTINUAR');
    } else if (state.mode === 'stage_clear') {
      Renderer.drawOverlay(
        ctx,
        '¡JEFE DERROTADO!',
        `${state.boss.name} HA CAÍDO`,
        [state.level.victoryText, `Puntuación actual: ${state.score}`],
        'PULSA ENTER PARA ZARPAR AL SIGUIENTE NIVEL'
      );
    } else if (state.mode === 'game_over') {
      Renderer.drawOverlay(
        ctx,
        'FIN DEL VIAJE',
        'EL MAR EGEO RECLAMÓ A ODISEO',
        [`Puntuación final: ${state.score}`],
        'PULSA ENTER PARA REINTENTAR'
      );
    } else if (state.mode === 'victory') {
      Renderer.drawOverlay(
        ctx,
        '¡REGRESO A ÍTACA!',
        'HAS SUPERADO TODOS LOS MONSTRUOS DE LA ODISEA',
        [
          'Polifemo, Parténope, Escila y Circe han sido vencidos.',
          `Puntuación final: ${state.score}`
        ],
        'PULSA ENTER PARA JUGAR DE NUEVO'
      );
    }
  }

  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.033, (now - lastTime) / 1000);
    lastTime = now;
    state.elapsed += dt;

    handleMenuInputs();
    if (state.mode === 'playing') {
      updatePlaying(dt);
    }
    render();

    for (const k of Object.keys(justPressed)) {
      justPressed[k] = false;
    }
    requestAnimationFrame(loop);
  }

  window.addEventListener('keydown', (e) => {
    Audio.unlock();
    if (!keys[e.code]) {
      justPressed[e.code] = true;
    }
    keys[e.code] = true;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
  });

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });

  btnMute.addEventListener('click', () => {
    Audio.unlock();
    const muted = Audio.setMuted(!Audio.isMuted());
    btnMute.textContent = muted ? '🔇 Audio: OFF' : '🔊 Audio: ON';
  });

  btnRestart.addEventListener('click', () => {
    Audio.unlock();
    startNewGame(0);
  });

  loadLevel(0, false);
  requestAnimationFrame(loop);
})();
