window.Odyssey = window.Odyssey || {};

window.Odyssey.Renderer = (function () {
  const HUD_HEIGHT = 76;

  function drawBackground(ctx, level, camX, timeSec) {
    const t = level.theme;
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;

    const grad = ctx.createLinearGradient(0, HUD_HEIGHT, 0, h);
    grad.addColorStop(0, t.skyTop);
    grad.addColorStop(1, t.skyBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Moon / Volcanic Glow
    const moonX = 740 - camX * 0.08;
    ctx.save();
    ctx.fillStyle = t.moonColor;
    ctx.shadowColor = t.moonColor;
    ctx.shadowBlur = 28;
    ctx.beginPath();
    ctx.arc(moonX, 155, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Parallax Greek-Gothic Columns & Arches
    ctx.fillStyle = t.pillarColor;
    const spacing = 220;
    const offset = -(camX * 0.35) % spacing;
    for (let x = offset - spacing; x < w + spacing; x += spacing) {
      ctx.fillRect(x, 120, 34, 360);
      ctx.fillRect(x - 6, 114, 46, 12);
      // Gothic pointed arch hint
      ctx.fillRect(x + 34, 130, spacing - 34, 14);
    }

    // Bottom hazard (lava / sea / abyss / void)
    ctx.fillStyle = t.hazardColor;
    ctx.fillRect(0, 496, w, 44);
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    for (let wx = -(camX % 40) - 40; wx < w + 40; wx += 40) {
      const waveY = 496 + Math.sin(timeSec * 4 + wx * 0.1) * 3;
      ctx.fillRect(wx, waveY, 24, 4);
    }
  }

  function drawPlatforms(ctx, level, camX) {
    const t = level.theme;
    for (const p of level.platforms) {
      const sx = Math.round(p.x - camX);
      if (sx + p.w < -20 || sx > ctx.canvas.width + 20) continue;

      ctx.fillStyle = t.brickColor;
      ctx.fillRect(sx, p.y, p.w, p.h);

      // Top stone trim
      ctx.fillStyle = t.brickTrim;
      ctx.fillRect(sx, p.y, p.w, 6);

      // Brick lines
      ctx.strokeStyle = 'rgba(0,0,0,0.35)';
      ctx.lineWidth = 2;
      for (let by = p.y + 18; by < p.y + p.h; by += 18) {
        ctx.beginPath();
        ctx.moveTo(sx, by);
        ctx.lineTo(sx + p.w, by);
        ctx.stroke();
      }
      for (let bx = sx + 24; bx < sx + p.w; bx += 32) {
        ctx.beginPath();
        ctx.moveTo(bx, p.y + 6);
        ctx.lineTo(bx, p.y + Math.min(p.h, 36));
        ctx.stroke();
      }
    }
  }

  function drawBraziers(ctx, braziers, camX, timeSec) {
    for (const b of braziers) {
      if (b.broken) continue;
      const sx = Math.round(b.x - camX);
      if (sx < -40 || sx > ctx.canvas.width + 40) continue;

      // Stand
      ctx.fillStyle = '#5c4938';
      ctx.fillRect(sx + 8, b.y + 16, 8, 20);
      ctx.fillRect(sx + 2, b.y + 12, 20, 6);

      // Flickering flame
      const flicker = Math.sin(timeSec * 18 + b.x) * 3;
      ctx.fillStyle = '#ff6a1a';
      ctx.beginPath();
      ctx.arc(sx + 12, b.y + 7, 8 + flicker * 0.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffe066';
      ctx.beginPath();
      ctx.arc(sx + 12, b.y + 8, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawPickups(ctx, pickups, camX, timeSec) {
    for (const p of pickups) {
      const sx = Math.round(p.x - camX);
      const bob = Math.sin(timeSec * 6 + p.x) * 2;
      const sy = Math.round(p.y + bob);

      if (p.kind === 'heart') {
        ctx.fillStyle = '#ff3366';
        ctx.fillRect(sx + 2, sy + 2, 6, 6);
        ctx.fillRect(sx + 10, sy + 2, 6, 6);
        ctx.fillRect(sx + 4, sy + 6, 10, 8);
        ctx.fillRect(sx + 7, sy + 13, 4, 3);
      } else if (p.kind === 'meat') {
        // Ambrosia / Roast
        ctx.fillStyle = '#c96f32';
        ctx.fillRect(sx + 2, sy + 4, 18, 12);
        ctx.fillStyle = '#f2e6d0';
        ctx.fillRect(sx - 2, sy + 8, 5, 4);
      } else {
        // Subweapon icon
        ctx.fillStyle = '#241a2e';
        ctx.fillRect(sx - 2, sy - 2, 24, 24);
        ctx.strokeStyle = '#f3c46b';
        ctx.lineWidth = 2;
        ctx.strokeRect(sx - 2, sy - 2, 24, 24);
        ctx.fillStyle = p.kind === 'dagger' ? '#cfd8dc' : p.kind === 'axe' ? '#ffca28' : '#ff5722';
        ctx.fillRect(sx + 5, sy + 5, 10, 10);
      }
    }
  }

  function drawPlayer(ctx, player, camX, timeSec) {
    if (player.invulnTimer > 0 && Math.floor(timeSec * 18) % 2 === 0) return;

    const sx = Math.round(player.x - camX);
    const sy = Math.round(player.y);

    ctx.save();
    if (player.facing === -1) {
      ctx.translate(sx + player.w / 2, 0);
      ctx.scale(-1, 1);
      ctx.translate(-(sx + player.w / 2), 0);
    }

    // Crimson cloak
    ctx.fillStyle = '#9e1b24';
    ctx.fillRect(sx - 4, sy + 14, 12, 30);

    // Bronze cuirass / body
    ctx.fillStyle = '#c48f3b';
    ctx.fillRect(sx + 5, sy + 14, 20, 22);

    // Tunic & legs
    ctx.fillStyle = '#e8dec8';
    ctx.fillRect(sx + 6, sy + 36, 18, 8);
    const step = player.onGround && Math.abs(player.vx) > 10 ? Math.sin(player.walkAnim * 14) * 4 : 0;
    ctx.fillStyle = '#704926';
    ctx.fillRect(sx + 6, sy + 44, 7, 10 + step * 0.4);
    ctx.fillRect(sx + 17, sy + 44, 7, 10 - step * 0.4);

    // Head & Corinthian helm
    ctx.fillStyle = '#f0c8a0';
    ctx.fillRect(sx + 8, sy + 4, 14, 11);
    ctx.fillStyle = '#d4a246';
    ctx.fillRect(sx + 6, sy, 18, 7);
    // Red helm plume
    ctx.fillStyle = '#c82333';
    ctx.fillRect(sx + 4, sy - 6, 16, 6);

    ctx.restore();

    // Whip rendering
    const whipBox = window.Odyssey.Entities.getWhipHitbox(player);
    if (whipBox) {
      const wx = Math.round(whipBox.x - camX);
      const wy = Math.round(whipBox.y + 8);
      ctx.strokeStyle = '#f3c46b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(player.facing === 1 ? wx : wx + whipBox.w, wy);
      ctx.lineTo(player.facing === 1 ? wx + whipBox.w : wx, wy);
      ctx.stroke();

      // Glowing tip
      ctx.fillStyle = '#fff5c0';
      const tipX = player.facing === 1 ? wx + whipBox.w - 6 : wx;
      ctx.fillRect(tipX, wy - 4, 8, 8);
    }
  }

  function drawEnemies(ctx, enemies, camX) {
    for (const e of enemies) {
      if (!e.alive) continue;
      const sx = Math.round(e.x - camX);
      if (sx + e.w < -40 || sx > ctx.canvas.width + 40) continue;

      ctx.save();
      if (e.hurtFlash > 0) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(sx, e.y, e.w, e.h);
        ctx.restore();
        continue;
      }

      switch (e.type) {
        case 'skeleton':
          ctx.fillStyle = '#e0dcd0';
          ctx.fillRect(sx + 6, e.y, 20, 14);
          ctx.fillRect(sx + 10, e.y + 14, 12, 22);
          ctx.fillRect(sx + 6, e.y + 36, 7, 16);
          ctx.fillRect(sx + 19, e.y + 36, 7, 16);
          ctx.fillStyle = '#ff3333';
          ctx.fillRect(sx + 10, e.y + 4, 4, 4);
          break;
        case 'bat':
          ctx.fillStyle = '#4a2b5e';
          ctx.fillRect(sx + 8, e.y + 6, 16, 12);
          ctx.fillRect(sx, e.y, 10, 8);
          ctx.fillRect(sx + 22, e.y, 10, 8);
          ctx.fillStyle = '#ff4444';
          ctx.fillRect(sx + 12, e.y + 9, 3, 3);
          break;
        case 'drowned':
          ctx.fillStyle = '#3b7a75';
          ctx.fillRect(sx + 4, e.y, 24, 54);
          ctx.fillStyle = '#9ce6d8';
          ctx.fillRect(sx + 8, e.y + 6, 5, 5);
          break;
        case 'siren_harpy':
          ctx.fillStyle = '#7358a8';
          ctx.fillRect(sx + 6, e.y + 6, 26, 24);
          ctx.fillStyle = '#d4b8ff';
          ctx.fillRect(sx, e.y, 12, 14);
          ctx.fillRect(sx + 26, e.y, 12, 14);
          break;
        case 'medusa':
          ctx.fillStyle = '#47a879';
          ctx.beginPath();
          ctx.arc(sx + 16, e.y + 16, 15, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffeb3b';
          ctx.fillRect(sx + 9, e.y + 11, 4, 4);
          ctx.fillRect(sx + 19, e.y + 11, 4, 4);
          break;
        case 'beast_guard':
          ctx.fillStyle = '#6b4228';
          ctx.fillRect(sx + 2, e.y + 8, 34, 46);
          ctx.fillStyle = '#a86f48';
          ctx.fillRect(sx + 8, e.y, 22, 14);
          ctx.fillStyle = '#ff4422';
          ctx.fillRect(sx + 12, e.y + 5, 4, 4);
          break;
        case 'sorcerer_ghost':
          ctx.fillStyle = '#8b3fb8';
          ctx.fillRect(sx + 5, e.y, 24, 48);
          ctx.fillStyle = '#f2c2ff';
          ctx.fillRect(sx + 11, e.y + 10, 4, 4);
          ctx.fillRect(sx + 19, e.y + 10, 4, 4);
          break;
      }
      ctx.restore();
    }
  }

  function drawBoss(ctx, boss, camX, timeSec) {
    if (!boss || boss.defeated) return;
    const sx = Math.round(boss.x - camX);
    const sy = Math.round(boss.y);

    ctx.save();
    if (boss.hurtFlash > 0) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(sx, sy, boss.w, boss.h);
      ctx.restore();
      return;
    }

    if (boss.type === 'polyphemus') {
      // Giant Cyclops
      ctx.fillStyle = '#7c4c3e';
      ctx.fillRect(sx + 6, sy + 24, boss.w - 12, boss.h - 24);
      ctx.fillStyle = '#996252';
      ctx.fillRect(sx + 14, sy, boss.w - 28, 34);
      // Giant glowing single eye
      ctx.fillStyle = '#fff5d6';
      ctx.beginPath();
      ctx.arc(sx + boss.w / 2, sy + 16, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d91e18';
      ctx.beginPath();
      ctx.arc(sx + boss.w / 2 + boss.facing * 2, sy + 16, 5, 0, Math.PI * 2);
      ctx.fill();
      // Loincloth
      ctx.fillStyle = '#402721';
      ctx.fillRect(sx + 10, sy + 78, boss.w - 20, 22);
    } else if (boss.type === 'siren_queen') {
      const flap = Math.sin(timeSec * 14) * 10;
      ctx.fillStyle = '#472d6e';
      ctx.fillRect(sx - 18, sy + 8 + flap, 24, 20);
      ctx.fillRect(sx + boss.w - 6, sy + 8 + flap, 24, 20);
      ctx.fillStyle = '#8b5cd6';
      ctx.fillRect(sx + 8, sy + 12, boss.w - 16, boss.h - 14);
      ctx.fillStyle = '#e5d4ff';
      ctx.fillRect(sx + 16, sy, boss.w - 32, 20);
      ctx.fillStyle = '#00e5ff';
      ctx.fillRect(sx + 22, sy + 7, 5, 5);
      ctx.fillRect(sx + boss.w - 27, sy + 7, 5, 5);
    } else if (boss.type === 'scylla') {
      // Main aquatic torso
      ctx.fillStyle = '#185449';
      ctx.fillRect(sx + 20, sy + 20, boss.w - 24, boss.h - 20);
      // 6 serpentine heads
      for (let i = 0; i < 6; i++) {
        const hy = sy + 12 + i * 24 + Math.sin(timeSec * 6 + i) * 6;
        const hx = sx - 18 + (i % 2) * 14;
        ctx.fillStyle = '#2b8a78';
        ctx.fillRect(hx, hy, 42, 14);
        ctx.fillStyle = '#ffeb3b';
        ctx.fillRect(hx + 4, hy + 4, 5, 5);
      }
    } else if (boss.type === 'circe') {
      // Regal sorceress
      ctx.fillStyle = '#5d1d7a';
      ctx.fillRect(sx + 4, sy + 16, boss.w - 8, boss.h - 16);
      ctx.fillStyle = '#f3d1c9';
      ctx.fillRect(sx + 10, sy + 4, boss.w - 20, 16);
      // Golden crown
      ctx.fillStyle = '#ffd54f';
      ctx.fillRect(sx + 8, sy - 4, boss.w - 16, 8);
      // Arcane staff
      ctx.fillStyle = '#d4af37';
      ctx.fillRect(sx - 4, sy + 10, 5, boss.h - 12);
      ctx.fillStyle = '#e040fb';
      ctx.beginPath();
      ctx.arc(sx - 2, sy + 8, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawProjectiles(ctx, projectiles, camX) {
    for (const pr of projectiles) {
      const sx = Math.round(pr.x - camX);
      const sy = Math.round(pr.y);

      if (pr.kind === 'dagger') {
        ctx.fillStyle = '#eceff1';
        ctx.fillRect(sx, sy + 3, pr.w, 6);
      } else if (pr.kind === 'axe') {
        ctx.fillStyle = '#ffca28';
        ctx.fillRect(sx, sy, pr.w, pr.h);
      } else if (pr.kind === 'fire') {
        ctx.fillStyle = '#ff5722';
        ctx.fillRect(sx, sy, pr.w, pr.h);
        ctx.fillStyle = '#ffeb3b';
        ctx.fillRect(sx + 4, sy + 4, pr.w - 8, pr.h - 8);
      } else if (pr.kind === 'boulder') {
        ctx.fillStyle = '#8d6e63';
        ctx.beginPath();
        ctx.arc(sx + pr.w / 2, sy + pr.h / 2, pr.w / 2, 0, Math.PI * 2);
        ctx.fill();
      } else if (pr.kind === 'sonic') {
        ctx.strokeStyle = '#40e0ff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(sx + pr.w / 2, sy + pr.h / 2, pr.w / 2, 0, Math.PI * 2);
        ctx.stroke();
      } else if (pr.kind === 'venom') {
        ctx.fillStyle = '#76ff03';
        ctx.beginPath();
        ctx.arc(sx + pr.w / 2, sy + pr.h / 2, pr.w / 2, 0, Math.PI * 2);
        ctx.fill();
      } else if (pr.kind === 'lightning') {
        ctx.fillStyle = '#ea80fc';
        ctx.fillRect(sx, sy, pr.w, pr.h);
      } else {
        ctx.fillStyle = '#ff7043';
        ctx.fillRect(sx, sy, pr.w, pr.h);
      }
    }
  }

  function drawParticles(ctx, particles, camX) {
    for (const pt of particles) {
      const sx = Math.round(pt.x - camX);
      ctx.fillStyle = pt.color;
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillRect(sx, pt.y, pt.size, pt.size);
    }
    ctx.globalAlpha = 1;
  }

  function drawHud(ctx, state) {
    const w = ctx.canvas.width;
    ctx.fillStyle = '#09070d';
    ctx.fillRect(0, 0, w, HUD_HEIGHT);
    ctx.fillStyle = '#6b4e2e';
    ctx.fillRect(0, HUD_HEIGHT - 3, w, 3);

    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.fillStyle = '#f3c46b';
    ctx.fillText(`SCORE ${String(state.score).padStart(6, '0')}`, 18, 22);
    ctx.fillText(`TIME ${String(Math.ceil(state.timeLeft)).padStart(3, '0')}`, 220, 22);
    ctx.fillText(`${state.level.name}`, 360, 22);
    ctx.fillText(`VIDAS: ${state.lives}`, 835, 22);

    // Player HP bar
    ctx.fillStyle = '#e9dec8';
    ctx.fillText('ODISEO', 18, 46);
    for (let i = 0; i < state.player.maxHp; i++) {
      ctx.fillStyle = i < state.player.hp ? '#e53935' : '#2d1c22';
      ctx.fillRect(92 + i * 11, 34, 8, 14);
    }

    // Boss HP bar
    ctx.fillStyle = '#e9dec8';
    const bossLabel = state.boss && state.boss.active ? state.boss.name : 'JEFE';
    ctx.fillText(bossLabel, 18, 66);
    const bossMax = state.boss ? state.boss.maxHp : 16;
    const bossHp = state.boss ? Math.max(0, state.boss.hp) : 0;
    const segments = 16;
    const filled = Math.ceil((bossHp / bossMax) * segments);
    for (let i = 0; i < segments; i++) {
      ctx.fillStyle = i < filled ? '#ab47bc' : '#261a2e';
      ctx.fillRect(92 + i * 11, 54, 8, 14);
    }

    // Sub-weapon box & Hearts
    ctx.strokeStyle = '#f3c46b';
    ctx.lineWidth = 2;
    ctx.strokeRect(360, 34, 96, 34);
    ctx.fillStyle = '#f3c46b';
    ctx.font = 'bold 13px "Courier New", monospace';
    const weaponNames = { dagger: 'DAGA', axe: 'HACHA', fire: 'FUEGO' };
    ctx.fillText(weaponNames[state.player.subWeapon] || 'DAGA', 376, 56);

    ctx.fillStyle = '#ff4d6d';
    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.fillText(`♥ ${state.player.hearts}`, 476, 56);
  }

  function drawOverlay(ctx, title, subtitle, lines, promptText) {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    ctx.fillStyle = 'rgba(8, 5, 14, 0.82)';
    ctx.fillRect(0, 0, w, h);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#f3c46b';
    ctx.font = 'bold 34px "Courier New", monospace';
    ctx.fillText(title, w / 2, 160);

    if (subtitle) {
      ctx.fillStyle = '#e57373';
      ctx.font = 'bold 18px "Courier New", monospace';
      ctx.fillText(subtitle, w / 2, 200);
    }

    ctx.fillStyle = '#e9dec8';
    ctx.font = '16px "Courier New", monospace';
    lines.forEach((line, idx) => {
      ctx.fillText(line, w / 2, 255 + idx * 28);
    });

    if (promptText) {
      ctx.fillStyle = '#ffd54f';
      ctx.font = 'bold 18px "Courier New", monospace';
      ctx.fillText(promptText, w / 2, 430);
    }
    ctx.textAlign = 'left';
  }

  return {
    drawBackground,
    drawPlatforms,
    drawBraziers,
    drawPickups,
    drawPlayer,
    drawEnemies,
    drawBoss,
    drawProjectiles,
    drawParticles,
    drawHud,
    drawOverlay
  };
})();
