'use strict';

// 9 calm, Kinfolk/Muji-inspired procedural editorial scenes for out-of-the-box preview.
// Rendered locally on offscreen Canvas 2D: zero external images, zero copyright risk, instant load.
(function (root) {
  function seededRandom(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  }

  function addFilmGrain(ctx, w, h, seed, alpha = 0.045) {
    const rand = seededRandom(seed);
    const img = ctx.getImageData(0, 0, w, h);
    const d = img.data;
    const amp = alpha * 255;
    for (let i = 0; i < d.length; i += 4) {
      const n = (rand() - 0.5) * amp;
      d[i] = Math.max(0, Math.min(255, d[i] + n));
      d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n));
      d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n));
    }
    ctx.putImageData(img, 0, 0);
  }

  const SCENES = [
    // 0: Coastal morning horizon
    (ctx, w, h) => {
      const sky = ctx.createLinearGradient(0, 0, 0, h * 0.62);
      sky.addColorStop(0, '#c8d6d8');
      sky.addColorStop(0.55, '#e8e4da');
      sky.addColorStop(1, '#f3e7d5');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);
      // Soft sun glow
      const sun = ctx.createRadialGradient(w * 0.66, h * 0.42, w * 0.02, w * 0.66, h * 0.42, w * 0.34);
      sun.addColorStop(0, 'rgba(255,250,238,0.95)');
      sun.addColorStop(0.3, 'rgba(248,233,206,0.45)');
      sun.addColorStop(1, 'rgba(248,233,206,0)');
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, w, h * 0.68);
      // Sea
      const sea = ctx.createLinearGradient(0, h * 0.58, 0, h);
      sea.addColorStop(0, '#9eb2b4');
      sea.addColorStop(0.45, '#7e969a');
      sea.addColorStop(1, '#5d7479');
      ctx.fillStyle = sea;
      ctx.fillRect(0, h * 0.58, w, h * 0.42);
      // Shimmer lines
      ctx.fillStyle = 'rgba(250,245,235,0.22)';
      for (let i = 0; i < 18; i++) {
        const y = h * (0.60 + i * 0.018);
        const rw = w * (0.28 - i * 0.008);
        ctx.fillRect(w * 0.66 - rw / 2 + Math.sin(i * 1.9) * 14, y, rw, 2 + (i % 3));
      }
      // Subtle foreground sand dune curve
      ctx.fillStyle = '#ddd3c4';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.90);
      ctx.quadraticCurveTo(w * 0.42, h * 0.84, w, h * 0.95);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();
    },
    // 1: Sunlit plaster arch & shadow
    (ctx, w, h) => {
      ctx.fillStyle = '#e9dfd1';
      ctx.fillRect(0, 0, w, h);
      // Inner recessed wall
      ctx.fillStyle = '#c9b49c';
      ctx.beginPath();
      ctx.roundRect(w * 0.22, h * 0.16, w * 0.56, h * 0.84, [w * 0.28, w * 0.28, 0, 0]);
      ctx.fill();
      // Deep shadow interior
      const inner = ctx.createLinearGradient(w * 0.22, h * 0.16, w * 0.78, h * 0.9);
      inner.addColorStop(0, '#a38971');
      inner.addColorStop(0.55, '#c9b39a');
      inner.addColorStop(1, '#dfd1be');
      ctx.fillStyle = inner;
      ctx.beginPath();
      ctx.roundRect(w * 0.28, h * 0.20, w * 0.50, h * 0.80, [w * 0.25, w * 0.25, 0, 0]);
      ctx.fill();
      // Diagonal sunlight slice
      ctx.fillStyle = 'rgba(255,249,238,0.48)';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.52);
      ctx.lineTo(w * 0.72, h * 0.14);
      ctx.lineTo(w, h * 0.26);
      ctx.lineTo(w * 0.36, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();
      // Minimal ceramic vase silhouette
      ctx.fillStyle = '#efe8dd';
      ctx.beginPath();
      ctx.ellipse(w * 0.52, h * 0.79, w * 0.10, h * 0.13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(w * 0.485, h * 0.62, w * 0.07, h * 0.08);
      // Dried stem
      ctx.strokeStyle = '#6c5a48';
      ctx.lineWidth = Math.max(2, w * 0.006);
      ctx.beginPath();
      ctx.moveTo(w * 0.52, h * 0.62);
      ctx.quadraticCurveTo(w * 0.47, h * 0.48, w * 0.60, h * 0.36);
      ctx.stroke();
      // Plinth
      ctx.fillStyle = '#d8cbb8';
      ctx.fillRect(0, h * 0.88, w, h * 0.12);
    },
    // 2: Misty mountain layers
    (ctx, w, h) => {
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#cfd8d4');
      sky.addColorStop(0.5, '#e8ebe6');
      sky.addColorStop(1, '#dfe3dd');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);
      const layers = [
        { y: 0.42, c: '#aebcb5', amp: 0.10, freq: 2.3, ph: 0.5 },
        { y: 0.55, c: '#869c92', amp: 0.11, freq: 1.9, ph: 1.8 },
        { y: 0.68, c: '#5a7368', amp: 0.09, freq: 2.6, ph: 3.1 },
        { y: 0.81, c: '#344c42', amp: 0.07, freq: 1.7, ph: 4.4 }
      ];
      for (const l of layers) {
        ctx.fillStyle = l.c;
        ctx.beginPath();
        ctx.moveTo(0, h);
        for (let x = 0; x <= w; x += w / 48) {
          const t = x / w;
          const yy = h * (l.y + Math.sin(t * Math.PI * l.freq + l.ph) * l.amp + Math.cos(t * Math.PI * 4.2 + l.ph) * l.amp * 0.25);
          ctx.lineTo(x, yy);
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fill();
        // Mist ribbon
        const mist = ctx.createLinearGradient(0, h * (l.y - 0.06), 0, h * (l.y + 0.14));
        mist.addColorStop(0, 'rgba(235,239,235,0)');
        mist.addColorStop(0.5, 'rgba(235,239,235,0.28)');
        mist.addColorStop(1, 'rgba(235,239,235,0)');
        ctx.fillStyle = mist;
        ctx.fillRect(0, h * (l.y - 0.06), w, h * 0.20);
      }
    },
    // 3: Botanical shadow on warm linen
    (ctx, w, h) => {
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#f3efe6');
      bg.addColorStop(1, '#ded7c8');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      // Window frame shadow
      ctx.fillStyle = 'rgba(72,64,52,0.10)';
      ctx.save();
      ctx.translate(w * 0.5, h * 0.5);
      ctx.rotate(-0.18);
      ctx.fillRect(-w * 0.8, -h * 0.06, w * 1.6, h * 0.07);
      ctx.fillRect(-w * 0.12, -h * 0.8, w * 0.06, h * 1.6);
      ctx.restore();
      // Botanical leaf shadows
      ctx.fillStyle = 'rgba(66,76,62,0.32)';
      const leaves = [
        [0.34, 0.36, 0.17, 0.055, -0.6],
        [0.48, 0.28, 0.16, 0.052, -0.25],
        [0.24, 0.52, 0.18, 0.056, -0.95],
        [0.54, 0.44, 0.15, 0.05, 0.25],
        [0.38, 0.62, 0.16, 0.052, -0.4],
        [0.64, 0.58, 0.15, 0.048, 0.48]
      ];
      ctx.strokeStyle = 'rgba(66,76,62,0.28)';
      ctx.lineWidth = Math.max(3, w * 0.008);
      ctx.beginPath();
      ctx.moveTo(w * 0.05, h * 0.92);
      ctx.quadraticCurveTo(w * 0.36, h * 0.56, w * 0.72, h * 0.22);
      ctx.stroke();
      for (const [lx, ly, rx, ry, rot] of leaves) {
        ctx.save();
        ctx.translate(w * lx, h * ly);
        ctx.rotate(rot);
        ctx.beginPath();
        ctx.ellipse(0, 0, w * rx, h * ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    },
    // 4: Terracotta dusk dune
    (ctx, w, h) => {
      const sky = ctx.createLinearGradient(0, 0, 0, h * 0.6);
      sky.addColorStop(0, '#c8b4ab');
      sky.addColorStop(1, '#f0d7c4');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);
      // Pale moon
      ctx.fillStyle = '#faf2e8';
      ctx.beginPath();
      ctx.arc(w * 0.3, h * 0.26, w * 0.075, 0, Math.PI * 2);
      ctx.fill();
      // Back dune
      ctx.fillStyle = '#cfa084';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.62);
      ctx.quadraticCurveTo(w * 0.36, h * 0.44, w * 0.72, h * 0.60);
      ctx.quadraticCurveTo(w * 0.88, h * 0.67, w, h * 0.58);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();
      // Front dune
      ctx.fillStyle = '#b1795e';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.76);
      ctx.quadraticCurveTo(w * 0.54, h * 0.62, w, h * 0.78);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();
    },
    // 5: Concrete gallery skylight
    (ctx, w, h) => {
      const wall = ctx.createLinearGradient(0, 0, w, h);
      wall.addColorStop(0, '#d8dad7');
      wall.addColorStop(1, '#adb2ae');
      ctx.fillStyle = wall;
      ctx.fillRect(0, 0, w, h);
      // Right shadow plane
      ctx.fillStyle = '#8b928f';
      ctx.beginPath();
      ctx.moveTo(w * 0.62, 0);
      ctx.lineTo(w, 0);
      ctx.lineTo(w, h);
      ctx.lineTo(w * 0.62, h * 0.78);
      ctx.closePath();
      ctx.fill();
      // Floor
      ctx.fillStyle = '#bfc4c0';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.78);
      ctx.lineTo(w * 0.62, h * 0.78);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();
      // Light rectangle
      ctx.fillStyle = 'rgba(255,253,246,0.68)';
      ctx.beginPath();
      ctx.moveTo(w * 0.16, h * 0.22);
      ctx.lineTo(w * 0.44, h * 0.22);
      ctx.lineTo(w * 0.44, h * 0.64);
      ctx.lineTo(w * 0.16, h * 0.64);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,253,246,0.28)';
      ctx.beginPath();
      ctx.moveTo(w * 0.16, h * 0.64);
      ctx.lineTo(w * 0.44, h * 0.64);
      ctx.lineTo(w * 0.54, h * 0.96);
      ctx.lineTo(w * 0.12, h * 0.96);
      ctx.closePath();
      ctx.fill();
    },
    // 6: Sage forest canopy fog
    (ctx, w, h) => {
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#dae1da');
      bg.addColorStop(0.55, '#b8c6b8');
      bg.addColorStop(1, '#7a917d');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      const rand = seededRandom(71);
      for (let i = 0; i < 14; i++) {
        const x = rand() * w;
        const tw = w * (0.015 + rand() * 0.025);
        const depth = i / 14;
        ctx.fillStyle = `rgba(${Math.round(92 - depth * 45)}, ${Math.round(108 - depth * 48)}, ${Math.round(92 - depth * 42)}, ${0.22 + depth * 0.5})`;
        ctx.fillRect(x - tw / 2, 0, tw, h);
      }
      // Low fog wash
      const fog = ctx.createLinearGradient(0, h * 0.45, 0, h);
      fog.addColorStop(0, 'rgba(232,238,232,0)');
      fog.addColorStop(0.55, 'rgba(232,238,232,0.52)');
      fog.addColorStop(1, 'rgba(232,238,232,0.12)');
      ctx.fillStyle = fog;
      ctx.fillRect(0, h * 0.45, w, h * 0.55);
    },
    // 7: Calm indigo twilight lake
    (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#506074');
      g.addColorStop(0.45, '#9eaab8');
      g.addColorStop(0.56, '#e0d2c9');
      g.addColorStop(0.57, '#8f9cac');
      g.addColorStop(1, '#394758');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      // Distant headland
      ctx.fillStyle = '#4c5968';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.565);
      ctx.quadraticCurveTo(w * 0.24, h * 0.51, w * 0.52, h * 0.565);
      ctx.closePath();
      ctx.fill();
      // Reflected reflection
      ctx.fillStyle = 'rgba(76,89,104,0.35)';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.57);
      ctx.quadraticCurveTo(w * 0.24, h * 0.625, w * 0.52, h * 0.57);
      ctx.closePath();
      ctx.fill();
    },
    // 8: Minimalist pebble composition
    (ctx, w, h) => {
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#eae6dc');
      bg.addColorStop(1, '#d3cec2');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      const stones = [
        [0.50, 0.72, 0.22, 0.11, '#8f8b81'],
        [0.48, 0.56, 0.16, 0.082, '#aba69b'],
        [0.51, 0.43, 0.105, 0.056, '#c8c3b8'],
        [0.50, 0.34, 0.062, 0.036, '#e2ddd2']
      ];
      // Soft ground shadow
      ctx.fillStyle = 'rgba(60,55,46,0.18)';
      ctx.beginPath();
      ctx.ellipse(w * 0.57, h * 0.80, w * 0.24, h * 0.045, 0.05, 0, Math.PI * 2);
      ctx.fill();
      for (const [cx, cy, rx, ry, col] of stones) {
        const sg = ctx.createRadialGradient(w * (cx - rx * 0.3), h * (cy - ry * 0.3), w * 0.01, w * cx, h * cy, w * rx);
        sg.addColorStop(0, '#f7f5f0');
        sg.addColorStop(0.28, col);
        sg.addColorStop(1, '#58554e');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.ellipse(w * cx, h * cy, w * rx, h * ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  ];

  const cache = new Map();
  function createSampleCanvas(index, size = 720) {
    const idx = ((index % SCENES.length) + SCENES.length) % SCENES.length;
    const key = idx + ':' + size;
    if (cache.has(key)) return cache.get(key);
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    SCENES[idx](ctx, size, size);
    addFilmGrain(ctx, size, size, 100 + idx * 37, 0.04);
    cache.set(key, canvas);
    return canvas;
  }

  root.CollageSamples = {
    count: SCENES.length,
    createSampleCanvas
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
