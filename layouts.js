'use strict';

// Pure geometric layout definitions for 2-9 photos.
// Every layout tiles [0, 1] x [0, 1] seamlessly with no overlaps or gaps,
// so solveLayoutRects() produces exact pixel-uniform inner gaps and outer margins.
(function (root) {
  const c = (x, y, w, h) => ({ x, y, w, h });
  const row = (y, h, cols) => {
    let x = 0;
    const sum = cols.reduce((a, b) => a + b, 0);
    return cols.map((weight, i) => {
      const w = i === cols.length - 1 ? 1 - x : weight / sum;
      const cell = c(x, y, w, h);
      x += w;
      return cell;
    });
  };
  const col = (x, w, rows) => {
    let y = 0;
    const sum = rows.reduce((a, b) => a + b, 0);
    return rows.map((weight, i) => {
      const h = i === rows.length - 1 ? 1 - y : weight / sum;
      const cell = c(x, y, w, h);
      y += h;
      return cell;
    });
  };
  const rows = (weights, perRow) => {
    const out = [];
    let y = 0;
    const sum = weights.reduce((a, b) => a + b, 0);
    weights.forEach((weight, i) => {
      const h = i === weights.length - 1 ? 1 - y : weight / sum;
      const cols = Array.isArray(perRow[i]) ? perRow[i] : Array(perRow[i]).fill(1);
      out.push(...row(y, h, cols));
      y += h;
    });
    return out;
  };
  const cols = (weights, perCol) => {
    const out = [];
    let x = 0;
    const sum = weights.reduce((a, b) => a + b, 0);
    weights.forEach((weight, i) => {
      const w = i === weights.length - 1 ? 1 - x : weight / sum;
      const rs = Array.isArray(perCol[i]) ? perCol[i] : Array(perCol[i]).fill(1);
      out.push(...col(x, w, rs));
      x += w;
    });
    return out;
  };

  const LAYOUTS = {
    2: [
      { id: 'l2-split-v', cells: cols([1, 1], [1, 1]) },
      { id: 'l2-split-h', cells: rows([1, 1], [1, 1]) },
      { id: 'l2-hero-l', cells: cols([0.62, 0.38], [1, 1]) },
      { id: 'l2-hero-r', cells: cols([0.38, 0.62], [1, 1]) },
      { id: 'l2-hero-t', cells: rows([0.62, 0.38], [1, 1]) },
      { id: 'l2-hero-b', cells: rows([0.38, 0.62], [1, 1]) }
    ],
    3: [
      { id: 'l3-hero-l', cells: cols([0.58, 0.42], [1, 2]) },
      { id: 'l3-hero-r', cells: cols([0.42, 0.58], [2, 1]) },
      { id: 'l3-hero-t', cells: rows([0.58, 0.42], [1, 2]) },
      { id: 'l3-hero-b', cells: rows([0.42, 0.58], [2, 1]) },
      { id: 'l3-cols', cells: cols([1, 1, 1], [1, 1, 1]) },
      { id: 'l3-rows', cells: rows([1, 1, 1], [1, 1, 1]) },
      { id: 'l3-center', cells: cols([0.25, 0.5, 0.25], [1, 1, 1]) }
    ],
    4: [
      { id: 'l4-grid', cells: rows([1, 1], [2, 2]) },
      { id: 'l4-hero-l', cells: cols([0.62, 0.38], [1, 3]) },
      { id: 'l4-hero-t', cells: rows([0.6, 0.4], [1, 3]) },
      { id: 'l4-hero-b', cells: rows([0.4, 0.6], [3, 1]) },
      { id: 'l4-bento-a', cells: cols([1, 1], [[0.62, 0.38], [0.38, 0.62]]) },
      { id: 'l4-bento-b', cells: rows([1, 1], [[0.64, 0.36], [0.36, 0.64]]) },
      { id: 'l4-cols', cells: cols([1, 1, 1, 1], [1, 1, 1, 1]) },
      { id: 'l4-rows', cells: rows([1, 1, 1, 1], [1, 1, 1, 1]) }
    ],
    5: [
      { id: 'l5-2-3', cells: rows([0.56, 0.44], [2, 3]) },
      { id: 'l5-3-2', cells: rows([0.44, 0.56], [3, 2]) },
      { id: 'l5-hero-l', cells: [c(0, 0, 0.5, 1), c(0.5, 0, 0.25, 0.5), c(0.75, 0, 0.25, 0.5), c(0.5, 0.5, 0.25, 0.5), c(0.75, 0.5, 0.25, 0.5)] },
      { id: 'l5-hero-t', cells: rows([0.58, 0.42], [1, 4]) },
      { id: 'l5-strip-r', cells: cols([0.68, 0.32], [1, 4]) },
      { id: 'l5-mag', cells: rows([0.38, 0.28, 0.34], [[0.6, 0.4], 1, [0.4, 0.6]]) }
    ],
    6: [
      { id: 'l6-3x2', cells: rows([1, 1], [3, 3]) },
      { id: 'l6-2x3', cells: rows([1, 1, 1], [2, 2, 2]) },
      { id: 'l6-hero-tl', cells: [c(0, 0, 2 / 3, 2 / 3), c(2 / 3, 0, 1 / 3, 1 / 3), c(2 / 3, 1 / 3, 1 / 3, 1 / 3), c(0, 2 / 3, 1 / 3, 1 / 3), c(1 / 3, 2 / 3, 1 / 3, 1 / 3), c(2 / 3, 2 / 3, 1 / 3, 1 / 3)] },
      { id: 'l6-2-4', cells: rows([0.55, 0.45], [2, 4]) },
      { id: 'l6-bento', cells: rows([1, 1, 1], [[0.62, 0.38], [0.38, 0.62], [0.55, 0.45]]) },
      { id: 'l6-sides', cells: cols([0.3, 0.4, 0.3], [2, 2, 2]) }
    ],
    7: [
      { id: 'l7-3-4', cells: rows([0.52, 0.48], [3, 4]) },
      { id: 'l7-4-3', cells: rows([0.48, 0.52], [4, 3]) },
      { id: 'l7-2-3-2', cells: rows([1, 1, 1], [2, 3, 2]) },
      { id: 'l7-hero-t', cells: rows([0.44, 0.28, 0.28], [1, 3, 3]) },
      { id: 'l7-center', cells: cols([0.28, 0.44, 0.28], [3, 1, 3]) },
      { id: 'l7-mag', cells: [c(0, 0, 0.5, 0.5), c(0.5, 0, 0.25, 0.5), c(0.75, 0, 0.25, 0.5), c(0, 0.5, 0.25, 0.5), c(0.25, 0.5, 0.25, 0.5), c(0.5, 0.5, 0.25, 0.5), c(0.75, 0.5, 0.25, 0.5)] }
    ],
    8: [
      { id: 'l8-4x2', cells: rows([1, 1], [4, 4]) },
      { id: 'l8-2x4', cells: rows([1, 1, 1, 1], [2, 2, 2, 2]) },
      { id: 'l8-3-2-3', cells: rows([0.3, 0.4, 0.3], [3, 2, 3]) },
      { id: 'l8-2-3-3', cells: rows([0.4, 0.3, 0.3], [2, 3, 3]) },
      { id: 'l8-3-3-2', cells: rows([0.3, 0.3, 0.4], [3, 3, 2]) },
      { id: 'l8-hero-tl', cells: [c(0, 0, 0.5, 0.5), c(0.5, 0, 0.25, 0.25), c(0.75, 0, 0.25, 0.25), c(0.5, 0.25, 0.25, 0.25), c(0.75, 0.25, 0.25, 0.25), c(0, 0.5, 1 / 3, 0.5), c(1 / 3, 0.5, 1 / 3, 0.5), c(2 / 3, 0.5, 1 / 3, 0.5)] }
    ],
    9: [
      { id: 'l9-3x3', cells: rows([1, 1, 1], [3, 3, 3]) },
      { id: 'l9-2-3-4', cells: rows([0.38, 0.33, 0.29], [2, 3, 4]) },
      { id: 'l9-4-3-2', cells: rows([0.29, 0.33, 0.38], [4, 3, 2]) },
      { id: 'l9-stagger', cells: rows([1, 1, 1], [[0.45, 0.3, 0.25], [0.25, 0.5, 0.25], [0.3, 0.25, 0.45]]) },
      { id: 'l9-hero-l', cells: [c(0, 0, 0.5, 0.5), c(0.5, 0, 0.25, 0.25), c(0.75, 0, 0.25, 0.25), c(0.5, 0.25, 0.25, 0.25), c(0.75, 0.25, 0.25, 0.25), c(0, 0.5, 0.25, 0.5), c(0.25, 0.5, 0.25, 0.5), c(0.5, 0.5, 0.25, 0.5), c(0.75, 0.5, 0.25, 0.5)] },
      { id: 'l9-focus', cells: [c(0, 0, 0.25, 0.25), c(0.25, 0, 0.5, 0.25), c(0.75, 0, 0.25, 0.25), c(0, 0.25, 0.25, 0.5), c(0.25, 0.25, 0.5, 0.5), c(0.75, 0.25, 0.25, 0.5), c(0, 0.75, 0.25, 0.25), c(0.25, 0.75, 0.5, 0.25), c(0.75, 0.75, 0.25, 0.25)] }
    ]
  };

  const RATIOS = [
    { id: '1:1', w: 1, h: 1 },
    { id: '4:5', w: 4, h: 5 },
    { id: '9:16', w: 9, h: 16 },
    { id: '3:4', w: 3, h: 4 },
    { id: '4:3', w: 4, h: 3 },
    { id: '3:2', w: 3, h: 2 },
    { id: '2:3', w: 2, h: 3 },
    { id: '16:9', w: 16, h: 9 }
  ];

  const SWATCHES = [
    { id: 'white', hex: '#ffffff', key: 'bgWhite' },
    { id: 'paper', hex: '#f5f3ec', key: 'bgPaper' },
    { id: 'stone', hex: '#e8e4db', key: 'bgStone' },
    { id: 'sage', hex: '#dce3dc', key: 'bgSage' },
    { id: 'slate', hex: '#d6d9dd', key: 'bgSlate' },
    { id: 'clay', hex: '#eedfd7', key: 'bgClay' },
    { id: 'charcoal', hex: '#232624', key: 'bgCharcoal' },
    { id: 'black', hex: '#111111', key: 'bgBlack' }
  ];

  const EPS = 1e-6;

  function getLayoutsForCount(count) {
    const clamped = Math.max(2, Math.min(9, Math.floor(count)));
    return LAYOUTS[clamped] || LAYOUTS[4];
  }

  function findLayout(count, layoutId) {
    const list = getLayoutsForCount(count);
    return list.find(l => l.id === layoutId) || list[0];
  }

  function getRatioSize(ratioId, longSide) {
    const ratio = RATIOS.find(r => r.id === ratioId) || RATIOS[0];
    let width, height;
    if (ratio.w >= ratio.h) {
      width = longSide;
      height = Math.round((longSide * ratio.h) / ratio.w);
    } else {
      height = longSide;
      width = Math.round((longSide * ratio.w) / ratio.h);
    }
    // Safety cap for iOS Safari canvas limits (~16.7 MP max, keep comfortably <= 13 MP)
    const maxArea = 13_000_000;
    if (width * height > maxArea) {
      const s = Math.sqrt(maxArea / (width * height));
      width = Math.floor(width * s);
      height = Math.floor(height * s);
    }
    return { width: Math.max(1, width), height: Math.max(1, height), ratio };
  }

  // Exact pixel-uniform gap/margin solver.
  // Outer edges get exactly `marginPx`. Any shared interior edge splits `gapPx` symmetrically (+/- gapPx/2).
  function solveLayoutRects(layout, width, height, marginPx, gapPx) {
    const safeMargin = Math.max(0, Math.min(marginPx, Math.min(width, height) * 0.25));
    const innerW = Math.max(1, width - safeMargin * 2);
    const innerH = Math.max(1, height - safeMargin * 2);
    const maxGap = Math.min(gapPx, Math.min(innerW, innerH) * 0.14);
    const halfGap = Math.max(0, maxGap / 2);

    return layout.cells.map(cell => {
      const leftInset = cell.x > EPS ? halfGap : 0;
      const rightInset = cell.x + cell.w < 1 - EPS ? halfGap : 0;
      const topInset = cell.y > EPS ? halfGap : 0;
      const bottomInset = cell.y + cell.h < 1 - EPS ? halfGap : 0;
      const x = safeMargin + cell.x * innerW + leftInset;
      const y = safeMargin + cell.y * innerH + topInset;
      const w = Math.max(1, cell.w * innerW - leftInset - rightInset);
      const h = Math.max(1, cell.h * innerH - topInset - bottomInset);
      return { x, y, w, h };
    });
  }

  // Deterministic cover-crop placement with pan (-1..1), zoom (>=1), and 90-deg rotation.
  function computeImageDraw(imgW, imgH, cellW, cellH, zoom = 1, panX = 0, panY = 0, rotate = 0, fit = 'cover') {
    const rot = ((rotate % 360) + 360) % 360;
    const swapped = rot === 90 || rot === 270;
    const effW = swapped ? imgH : imgW;
    const effH = swapped ? imgW : imgH;
    const safeZoom = Math.max(1, Math.min(3, Number(zoom) || 1));
    const scaleBase = fit === 'contain'
      ? Math.min(cellW / effW, cellH / effH)
      : Math.max(cellW / effW, cellH / effH);
    const scale = scaleBase * safeZoom;
    const drawEffW = effW * scale;
    const drawEffH = effH * scale;
    const maxShiftX = Math.max(0, (drawEffW - cellW) / 2);
    const maxShiftY = Math.max(0, (drawEffH - cellH) / 2);
    const clampedPanX = Math.max(-1, Math.min(1, Number(panX) || 0));
    const clampedPanY = Math.max(-1, Math.min(1, Number(panY) || 0));
    const offsetX = clampedPanX * maxShiftX;
    const offsetY = clampedPanY * maxShiftY;
    return {
      rotRad: (rot * Math.PI) / 180,
      drawW: imgW * scale,
      drawH: imgH * scale,
      offsetX,
      offsetY,
      maxShiftX,
      maxShiftY
    };
  }

  const api = { LAYOUTS, RATIOS, SWATCHES, getLayoutsForCount, findLayout, getRatioSize, solveLayoutRects, computeImageDraw };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CollageLayouts = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);
