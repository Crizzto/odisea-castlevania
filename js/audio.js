window.Odyssey = window.Odyssey || {};

window.Odyssey.Audio = (function () {
  let ctx = null;
  let muted = false;
  let bgmTimer = null;
  let bgmStep = 0;

  const GOTHIC_ARP = [
    220.0, 261.63, 329.63, 392.0,
    329.63, 261.63, 220.0, 196.0,
    174.61, 220.0, 261.63, 349.23,
    329.63, 293.66, 246.94, 196.0
  ];

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration, type = 'square', gainVal = 0.08, slideTo = null) {
    if (muted) return;
    const c = ensureContext();
    if (!c) return;

    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }

    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  function playNoise(duration, gainVal = 0.09) {
    if (muted) return;
    const c = ensureContext();
    if (!c) return;

    const bufferSize = Math.floor(c.sampleRate * duration);
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const src = c.createBufferSource();
    src.buffer = buffer;

    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1400;

    const gain = c.createGain();
    gain.gain.setValueAtTime(gainVal, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start();
  }

  function startBgm() {
    if (bgmTimer) return;
    bgmTimer = setInterval(() => {
      if (muted || !ctx || ctx.state !== 'running') return;
      const freq = GOTHIC_ARP[bgmStep % GOTHIC_ARP.length];
      playTone(freq * 0.5, 0.16, 'triangle', 0.025);
      bgmStep++;
    }, 210);
  }

  function stopBgm() {
    if (bgmTimer) {
      clearInterval(bgmTimer);
      bgmTimer = null;
    }
  }

  return {
    unlock() {
      ensureContext();
      startBgm();
    },
    setMuted(val) {
      muted = Boolean(val);
      return muted;
    },
    isMuted() {
      return muted;
    },
    whip() {
      playNoise(0.11, 0.12);
      playTone(540, 0.08, 'sawtooth', 0.05, 190);
    },
    jump() {
      playTone(210, 0.13, 'square', 0.06, 460);
    },
    hitEnemy() {
      playTone(170, 0.1, 'sawtooth', 0.09, 65);
    },
    killEnemy() {
      playNoise(0.14, 0.09);
      playTone(320, 0.14, 'square', 0.07, 90);
    },
    hurt() {
      playTone(150, 0.24, 'sawtooth', 0.11, 55);
    },
    pickup() {
      playTone(587.33, 0.07, 'square', 0.06);
      setTimeout(() => playTone(880, 0.11, 'square', 0.06), 60);
    },
    subweapon() {
      playTone(680, 0.09, 'triangle', 0.08, 300);
    },
    bossRoar() {
      playTone(110, 0.45, 'sawtooth', 0.11, 48);
    },
    stageClear() {
      const notes = [392, 493.88, 587.33, 783.99];
      notes.forEach((n, idx) => {
        setTimeout(() => playTone(n, 0.22, 'square', 0.08), idx * 120);
      });
    },
    gameOver() {
      const notes = [329.63, 293.66, 261.63, 196.0];
      notes.forEach((n, idx) => {
        setTimeout(() => playTone(n, 0.28, 'sawtooth', 0.08), idx * 180);
      });
    },
    stopBgm
  };
})();
