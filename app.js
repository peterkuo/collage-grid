'use strict';

(() => {
  const el = id => document.getElementById(id);
  const { RATIOS, SWATCHES, getLayoutsForCount, findLayout, getRatioSize, solveLayoutRects, computeImageDraw } = globalThis.CollageLayouts;
  const { createSampleCanvas } = globalThis.CollageSamples;

  const LANG_KEY = 'collage-grid.language';
  const SETTINGS_KEY = 'collage-grid.settings';
  const SETTINGS_VERSION = 1;
  const PREVIEW_LONG_SIDE = 1200;
  const MAX_IMPORT_EDGE = 1800;
  const MIN_PHOTOS = 2;
  const MAX_PHOTOS = 9;
  const MAX_UNDO = 15;

  const DEFAULT_STYLE = Object.freeze({
    ratio: '1:1',
    gap: 16,
    margin: 24,
    radius: 14,
    bg: '#f5f3ec',
    shadow: false,
    exportFormat: 'image/png',
    exportScale: 2400
  });

  const canvas = el('collageCanvas');
  const ctx = canvas.getContext('2d');
  const languageSelect = el('language');
  const dialog = document.querySelector('dialog');
  const toast = el('toast');
  const toastText = el('toastText');
  const toastUndo = el('toastUndo');

  let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
  try { choice ||= matchLanguage(localStorage.getItem(LANG_KEY)); } catch {}

  let state = {
    ...DEFAULT_STYLE,
    layoutId: 'l4-grid',
    photos: [],
    selectedIndex: -1,
    swapSourceIndex: -1,
    activeTab: 'layout'
  };

  let undoStack = [];
  let nextPhotoId = 1;
  let toastTimer = 0;
  let toastUndoAction = null;
  let currentRects = [];
  let renderQueued = false;
  let dragState = null;

  // Helpers
  function currentLang() {
    return choice || detectLanguage(navigator.languages, navigator.language);
  }
  function t(key, vars) {
    const dict = messages[currentLang()] || messages.en;
    let str = dict[key] ?? messages.en[key] ?? '';
    if (vars) {
      for (const [k, v] of Object.entries(vars)) str = str.replaceAll('{' + k + '}', String(v));
    }
    return str;
  }
  function clamp(val, min, max, fallback) {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, n));
  }
  function validHex(hex) {
    if (typeof hex !== 'string') return null;
    const raw = hex.trim().replace(/^#/, '');
    if (/^[0-9a-f]{6}$/i.test(raw)) return '#' + raw.toLowerCase();
    return null;
  }
  function isExportFormat(fmt) {
    return fmt === 'image/png' || fmt === 'image/jpeg' || fmt === 'image/webp';
  }
  function formatExt(fmt) {
    if (fmt === 'image/jpeg') return 'jpg';
    if (fmt === 'image/webp') return 'webp';
    return 'png';
  }
  function formatLabel(fmt) {
    return formatExt(fmt).toUpperCase();
  }

  // Tell site.js not to force-reload over user-loaded photos.
  globalThis.collageCanUpdate = () => state.photos.every(p => p.isSample);

  // Toast (Top Layer popover="manual", R098)
  function hideToast() {
    clearTimeout(toastTimer);
    toastUndoAction = null;
    toast.classList.remove('show', 'interactive');
    toastUndo.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }
  function showToast(message, options = {}) {
    if (!toast) return;
    const { duration = 2000, onUndo = null } = options;
    clearTimeout(toastTimer);
    toastText.textContent = String(message ?? '');
    toastUndoAction = typeof onUndo === 'function' ? onUndo : null;
    toastUndo.hidden = !toastUndoAction;
    toast.classList.toggle('interactive', Boolean(toastUndoAction));
    if (typeof toast.showPopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      try { toast.showPopover(); } catch {}
    }
    toast.classList.add('show');
    toastTimer = setTimeout(hideToast, toastUndoAction ? Math.max(duration, 4800) : duration);
  }
  toastUndo.onclick = () => {
    const fn = toastUndoAction;
    hideToast();
    if (fn) fn();
  };

  // Safe Persistence
  function loadSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return;
      if (RATIOS.some(r => r.id === parsed.ratio)) state.ratio = parsed.ratio;
      state.gap = Math.round(clamp(parsed.gap, 0, 64, DEFAULT_STYLE.gap));
      state.margin = Math.round(clamp(parsed.margin, 0, 96, DEFAULT_STYLE.margin));
      state.radius = Math.round(clamp(parsed.radius, 0, 64, DEFAULT_STYLE.radius));
      if (parsed.bg === 'transparent') state.bg = 'transparent';
      else if (validHex(parsed.bg)) state.bg = validHex(parsed.bg);
      state.shadow = Boolean(parsed.shadow);
      if (isExportFormat(parsed.exportFormat)) state.exportFormat = parsed.exportFormat;
      if ([1200, 2400, 3600].includes(Number(parsed.exportScale))) state.exportScale = Number(parsed.exportScale);
      if (typeof parsed.layoutId === 'string' && /^l[2-9]-[a-z0-9-]+$/.test(parsed.layoutId)) {
        state.layoutId = parsed.layoutId;
      }
    } catch { /* Ignore corrupt storage */ }
  }
  function saveSettings() {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify({
        schemaVersion: SETTINGS_VERSION,
        ratio: state.ratio,
        gap: state.gap,
        margin: state.margin,
        radius: state.radius,
        bg: state.bg,
        shadow: state.shadow,
        exportFormat: state.exportFormat,
        exportScale: state.exportScale,
        layoutId: state.layoutId
      }));
    } catch { /* Private mode or quota full */ }
  }

  function applyHashPreset() {
    const hash = location.hash ? location.hash.slice(1) : '';
    if (!hash) return;
    const params = new URLSearchParams(hash);
    const ratio = params.get('ratio');
    if (ratio && RATIOS.some(r => r.id === ratio)) state.ratio = ratio;
    if (params.has('gap')) state.gap = Math.round(clamp(params.get('gap'), 0, 64, state.gap));
    if (params.has('margin')) state.margin = Math.round(clamp(params.get('margin'), 0, 96, state.margin));
    if (params.has('radius')) state.radius = Math.round(clamp(params.get('radius'), 0, 64, state.radius));
    const bg = params.get('bg');
    if (bg === 'transparent') state.bg = 'transparent';
    else if (validHex(bg)) state.bg = validHex(bg);
    if (params.has('shadow')) state.shadow = params.get('shadow') === '1';
    const layout = params.get('layout');
    if (layout && /^l[2-9]-[a-z0-9-]+$/.test(layout)) state.layoutId = layout;
  }

  function buildShareURL() {
    const bgVal = state.bg === 'transparent' ? 'transparent' : state.bg.replace('#', '');
    const layout = findLayout(state.photos.length, state.layoutId);
    const params = new URLSearchParams({
      ratio: state.ratio,
      layout: layout.id,
      gap: String(state.gap),
      margin: String(state.margin),
      radius: String(state.radius),
      bg: bgVal,
      shadow: state.shadow ? '1' : '0'
    });
    const base = location.protocol === 'file:'
      ? 'https://peterkuo.github.io/collage-grid/'
      : location.origin + location.pathname;
    return base + '#' + params.toString();
  }

  // Undo snapshots (keep lightweight refs to photo sources)
  function snapshotState() {
    return {
      layoutId: state.layoutId,
      ratio: state.ratio,
      gap: state.gap,
      margin: state.margin,
      radius: state.radius,
      bg: state.bg,
      shadow: state.shadow,
      photos: state.photos.map(p => ({ ...p })),
      selectedIndex: state.selectedIndex
    };
  }
  function pushUndo() {
    undoStack.push(snapshotState());
    if (undoStack.length > MAX_UNDO) undoStack.shift();
    el('undoBtn').disabled = undoStack.length === 0;
  }
  function undo() {
    const prev = undoStack.pop();
    if (!prev) return;
    state.layoutId = prev.layoutId;
    state.ratio = prev.ratio;
    state.gap = prev.gap;
    state.margin = prev.margin;
    state.radius = prev.radius;
    state.bg = prev.bg;
    state.shadow = prev.shadow;
    state.photos = prev.photos;
    state.selectedIndex = Math.min(prev.selectedIndex, state.photos.length - 1);
    state.swapSourceIndex = -1;
    el('undoBtn').disabled = undoStack.length === 0;
    syncAllUI();
    scheduleRender();
    saveSettings();
    showToast(t('toastUndone'));
  }

  // Sample & image loading
  function makeSamplePhoto(index) {
    const sampleCanvas = createSampleCanvas(index, 720);
    return {
      id: nextPhotoId++,
      source: sampleCanvas,
      width: sampleCanvas.width,
      height: sampleCanvas.height,
      isSample: true,
      sampleIndex: index,
      zoom: 1,
      panX: 0,
      panY: 0,
      rotate: 0,
      flipX: false
    };
  }
  function loadSampleSet(count, recordUndo = true) {
    const n = Math.max(MIN_PHOTOS, Math.min(MAX_PHOTOS, Math.floor(count)));
    if (recordUndo && state.photos.length) pushUndo();
    state.photos = Array.from({ length: n }, (_, i) => makeSamplePhoto(i));
    state.selectedIndex = -1;
    state.swapSourceIndex = -1;
    state.layoutId = findLayout(n, state.layoutId).id;
    el('sampleCount').value = String(n);
    syncAllUI();
    scheduleRender();
    saveSettings();
  }

  function decodeFileToCanvas(file) {
    return new Promise((resolve, reject) => {
      const finish = (img, w, h, cleanup) => {
        try {
          const scale = Math.min(1, MAX_IMPORT_EDGE / Math.max(w, h));
          const tw = Math.max(1, Math.round(w * scale));
          const th = Math.max(1, Math.round(h * scale));
          const off = document.createElement('canvas');
          off.width = tw;
          off.height = th;
          const octx = off.getContext('2d');
          if (!octx) throw Error('Canvas unavailable');
          octx.drawImage(img, 0, 0, tw, th);
          cleanup();
          resolve({
            id: nextPhotoId++,
            source: off,
            width: tw,
            height: th,
            isSample: false,
            zoom: 1,
            panX: 0,
            panY: 0,
            rotate: 0,
            flipX: false
          });
        } catch (err) {
          cleanup();
          reject(err);
        }
      };

      if (typeof createImageBitmap === 'function') {
        createImageBitmap(file, { imageOrientation: 'from-image' })
          .then(bmp => finish(bmp, bmp.width, bmp.height, () => { try { bmp.close(); } catch {} }))
          .catch(() => fallbackImg());
      } else {
        fallbackImg();
      }

      function fallbackImg() {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => finish(img, img.naturalWidth || img.width, img.naturalHeight || img.height, () => URL.revokeObjectURL(url));
        img.onerror = () => { URL.revokeObjectURL(url); reject(Error('Decode failed')); };
        img.setAttribute('src', url);
      }
    });
  }

  async function importFiles(fileList, replaceIdx = -1) {
    const files = Array.from(fileList || []).filter(f => f && (f.type.startsWith('image/') || /\.(png|jpe?g|webp|gif|avif|heic|heif|bmp)$/i.test(f.name)));
    if (!files.length) return;

    const decoded = [];
    let failed = 0;
    for (const file of files) {
      if (replaceIdx >= 0 && decoded.length >= 1) break;
      try {
        decoded.push(await decodeFileToCanvas(file));
      } catch {
        failed++;
      }
    }
    if (!decoded.length) {
      showToast(t('toastUnsupported'), { duration: 2800 });
      return;
    }

    pushUndo();
    if (replaceIdx >= 0 && replaceIdx < state.photos.length) {
      state.photos[replaceIdx] = decoded[0];
      state.selectedIndex = replaceIdx;
      state.swapSourceIndex = -1;
      showToast(t('toastReplaced'));
    } else {
      const allSamples = state.photos.every(p => p.isSample);
      if (allSamples && decoded.length >= MIN_PHOTOS) {
        state.photos = decoded.slice(0, MAX_PHOTOS);
        state.selectedIndex = -1;
        showToast(t('toastAdded', { n: state.photos.length }));
      } else if (allSamples && decoded.length === 1) {
        const idx = state.selectedIndex >= 0 ? state.selectedIndex : 0;
        state.photos[idx] = decoded[0];
        state.selectedIndex = idx;
        showToast(t('toastDropOneHint'));
      } else {
        const room = MAX_PHOTOS - state.photos.length;
        if (room <= 0) {
          undoStack.pop();
          el('undoBtn').disabled = undoStack.length === 0;
          showToast(t('toastLimit'), { duration: 2600 });
          return;
        }
        const toAdd = decoded.slice(0, room);
        state.photos = state.photos.concat(toAdd);
        if (decoded.length > room) showToast(t('toastLimit'), { duration: 2600 });
        else showToast(t('toastAdded', { n: toAdd.length }));
      }
      state.layoutId = findLayout(state.photos.length, state.layoutId).id;
    }
    if (failed > 0) showToast(t('toastUnsupported'), { duration: 2800 });
    syncAllUI();
    scheduleRender();
    saveSettings();
  }

  // Drawing
  function traceRoundRect(targetCtx, x, y, w, h, r) {
    const rad = Math.max(0, Math.min(r, w / 2, h / 2));
    if (rad <= 0.1) {
      targetCtx.beginPath();
      targetCtx.rect(x, y, w, h);
      return;
    }
    if (typeof targetCtx.roundRect === 'function') {
      targetCtx.beginPath();
      targetCtx.roundRect(x, y, w, h, rad);
      return;
    }
    targetCtx.beginPath();
    targetCtx.moveTo(x + rad, y);
    targetCtx.arcTo(x + w, y, x + w, y + h, rad);
    targetCtx.arcTo(x + w, y + h, x, y + h, rad);
    targetCtx.arcTo(x, y + h, x, y, rad);
    targetCtx.arcTo(x, y, x + w, y, rad);
    targetCtx.closePath();
  }

  function renderCollage(targetCtx, width, height, includeOverlays) {
    const scale = Math.max(width, height) / PREVIEW_LONG_SIDE;
    targetCtx.clearRect(0, 0, width, height);
    if (state.bg !== 'transparent') {
      targetCtx.fillStyle = state.bg;
      targetCtx.fillRect(0, 0, width, height);
    }

    const layout = findLayout(state.photos.length, state.layoutId);
    const rects = solveLayoutRects(layout, width, height, state.margin * scale, state.gap * scale);
    const radiusPx = state.radius * scale;

    for (let i = 0; i < rects.length; i++) {
      const rect = rects[i];
      const photo = state.photos[i];
      if (!photo) continue;

      if (state.shadow) {
        targetCtx.save();
        targetCtx.shadowColor = state.bg === '#111111' || state.bg === '#232624'
          ? 'rgba(0,0,0,0.48)'
          : 'rgba(28,34,30,0.16)';
        targetCtx.shadowBlur = 18 * scale;
        targetCtx.shadowOffsetY = 6 * scale;
        targetCtx.fillStyle = state.bg === 'transparent' ? '#ffffff' : state.bg;
        traceRoundRect(targetCtx, rect.x, rect.y, rect.w, rect.h, radiusPx);
        targetCtx.fill();
        targetCtx.restore();
      }

      targetCtx.save();
      traceRoundRect(targetCtx, rect.x, rect.y, rect.w, rect.h, radiusPx);
      targetCtx.clip();

      const draw = computeImageDraw(
        photo.width, photo.height, rect.w, rect.h,
        photo.zoom, photo.panX, photo.panY, photo.rotate, 'cover'
      );
      targetCtx.translate(rect.x + rect.w / 2 + draw.offsetX, rect.y + rect.h / 2 + draw.offsetY);
      if (photo.flipX) targetCtx.scale(-1, 1);
      if (draw.rotRad) targetCtx.rotate(draw.rotRad);
      targetCtx.drawImage(photo.source, -draw.drawW / 2, -draw.drawH / 2, draw.drawW, draw.drawH);
      targetCtx.restore();

      if (includeOverlays && (i === state.selectedIndex || i === state.swapSourceIndex)) {
        targetCtx.save();
        const isSwapOrigin = i === state.swapSourceIndex;
        targetCtx.strokeStyle = isSwapOrigin ? '#b46a34' : '#345747';
        targetCtx.lineWidth = Math.max(4, 6 * scale);
        if (isSwapOrigin) targetCtx.setLineDash([12 * scale, 8 * scale]);
        traceRoundRect(targetCtx, rect.x, rect.y, rect.w, rect.h, radiusPx);
        targetCtx.stroke();
        targetCtx.restore();
      }
    }
    return rects;
  }

  function renderNow() {
    renderQueued = false;
    const { width, height } = getRatioSize(state.ratio, PREVIEW_LONG_SIDE);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    canvas.classList.toggle('transparent-bg', state.bg === 'transparent');
    currentRects = renderCollage(ctx, width, height, true);
  }
  function scheduleRender() {
    if (renderQueued) return;
    renderQueued = true;
    requestAnimationFrame(renderNow);
  }

  // Hit testing on preview canvas
  function hitCell(clientX, clientY) {
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return -1;
    const cx = ((clientX - bounds.left) / bounds.width) * canvas.width;
    const cy = ((clientY - bounds.top) / bounds.height) * canvas.height;
    for (let i = 0; i < currentRects.length; i++) {
      const r = currentRects[i];
      if (cx >= r.x && cx <= r.x + r.w && cy >= r.y && cy <= r.y + r.h) return i;
    }
    return -1;
  }

  canvas.addEventListener('pointerdown', ev => {
    if (ev.button !== 0 && ev.pointerType === 'mouse') return;
    const idx = hitCell(ev.clientX, ev.clientY);
    if (idx < 0) {
      state.selectedIndex = -1;
      state.swapSourceIndex = -1;
      syncCellToolbar();
      syncFilmstrip();
      scheduleRender();
      return;
    }
    if (state.swapSourceIndex >= 0) {
      if (idx !== state.swapSourceIndex) {
        pushUndo();
        const a = state.swapSourceIndex;
        const tmp = state.photos[a];
        state.photos[a] = state.photos[idx];
        state.photos[idx] = tmp;
        state.selectedIndex = idx;
        showToast(t('toastSwapped'));
      }
      state.swapSourceIndex = -1;
      syncAllUI();
      scheduleRender();
      return;
    }
    state.selectedIndex = idx;
    const p = state.photos[idx];
    dragState = {
      pointerId: ev.pointerId,
      index: idx,
      startX: ev.clientX,
      startY: ev.clientY,
      origPanX: p.panX,
      origPanY: p.panY,
      moved: false,
      pushedUndo: false
    };
    canvas.classList.add('dragging');
    try { canvas.setPointerCapture(ev.pointerId); } catch {}
    syncCellToolbar();
    syncFilmstrip();
    scheduleRender();
  });

  canvas.addEventListener('pointermove', ev => {
    if (!dragState || ev.pointerId !== dragState.pointerId) return;
    const p = state.photos[dragState.index];
    const r = currentRects[dragState.index];
    if (!p || !r) return;
    const dx = ev.clientX - dragState.startX;
    const dy = ev.clientY - dragState.startY;
    if (!dragState.moved && Math.hypot(dx, dy) < 3) return;
    dragState.moved = true;
    if (!dragState.pushedUndo) {
      pushUndo();
      dragState.pushedUndo = true;
    }
    const bounds = canvas.getBoundingClientRect();
    const scaleX = canvas.width / Math.max(1, bounds.width);
    const scaleY = canvas.height / Math.max(1, bounds.height);
    const draw = computeImageDraw(p.width, p.height, r.w, r.h, p.zoom, 0, 0, p.rotate, 'cover');
    if (draw.maxShiftX > 1) {
      p.panX = clamp(dragState.origPanX + (dx * scaleX) / draw.maxShiftX, -1, 1, p.panX);
    }
    if (draw.maxShiftY > 1) {
      p.panY = clamp(dragState.origPanY + (dy * scaleY) / draw.maxShiftY, -1, 1, p.panY);
    }
    scheduleRender();
  });

  function endDrag(ev) {
    if (!dragState || (ev && ev.pointerId !== dragState.pointerId)) return;
    try { canvas.releasePointerCapture(dragState.pointerId); } catch {}
    dragState = null;
    canvas.classList.remove('dragging');
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  canvas.addEventListener('wheel', ev => {
    const idx = hitCell(ev.clientX, ev.clientY);
    if (idx < 0) return;
    ev.preventDefault();
    state.selectedIndex = idx;
    const p = state.photos[idx];
    const step = ev.deltaY < 0 ? 0.1 : -0.1;
    p.zoom = Math.round(clamp(p.zoom + step, 1, 3, p.zoom) * 10) / 10;
    syncCellToolbar();
    scheduleRender();
  }, { passive: false });

  // Drag-and-drop files onto stage
  const stageFrame = el('stageFrame');
  const dropOverlay = el('dropOverlay');
  let dragDepth = 0;
  stageFrame.addEventListener('dragenter', ev => {
    if (!ev.dataTransfer?.types?.includes('Files')) return;
    ev.preventDefault();
    dragDepth++;
    dropOverlay.hidden = false;
  });
  stageFrame.addEventListener('dragover', ev => {
    if (!ev.dataTransfer?.types?.includes('Files')) return;
    ev.preventDefault();
  });
  stageFrame.addEventListener('dragleave', () => {
    dragDepth = Math.max(0, dragDepth - 1);
    if (dragDepth === 0) dropOverlay.hidden = true;
  });
  stageFrame.addEventListener('drop', ev => {
    ev.preventDefault();
    dragDepth = 0;
    dropOverlay.hidden = true;
    const files = ev.dataTransfer?.files;
    if (files?.length) importFiles(files);
  });

  // Render Controls
  function buildRatioStrip() {
    const strip = el('ratioStrip');
    strip.replaceChildren();
    for (const r of RATIOS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ratio-btn';
      btn.dataset.ratio = r.id;
      btn.textContent = r.id;
      btn.setAttribute('aria-pressed', String(state.ratio === r.id));
      btn.onclick = () => {
        state.ratio = r.id;
        syncRatioStrip();
        syncExportDims();
        scheduleRender();
        saveSettings();
      };
      strip.append(btn);
    }
  }
  function syncRatioStrip() {
    for (const btn of el('ratioStrip').querySelectorAll('button')) {
      btn.setAttribute('aria-pressed', String(btn.dataset.ratio === state.ratio));
    }
  }

  function makeLayoutSVG(layout) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 40 30');
    svg.setAttribute('aria-hidden', 'true');
    const rects = solveLayoutRects(layout, 40, 30, 1.2, 2);
    for (const r of rects) {
      const node = document.createElementNS(ns, 'rect');
      node.setAttribute('x', r.x.toFixed(2));
      node.setAttribute('y', r.y.toFixed(2));
      node.setAttribute('width', r.w.toFixed(2));
      node.setAttribute('height', r.h.toFixed(2));
      node.setAttribute('rx', '1.8');
      svg.append(node);
    }
    return svg;
  }

  function syncLayoutGrid() {
    const grid = el('layoutGrid');
    const list = getLayoutsForCount(state.photos.length);
    const active = findLayout(state.photos.length, state.layoutId);
    state.layoutId = active.id;
    grid.replaceChildren();
    list.forEach((layout, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'layout-btn';
      btn.setAttribute('aria-label', `${state.photos.length} grid ${i + 1}`);
      btn.setAttribute('aria-pressed', String(layout.id === active.id));
      btn.append(makeLayoutSVG(layout));
      btn.onclick = () => {
        state.layoutId = layout.id;
        syncLayoutGrid();
        scheduleRender();
        saveSettings();
      };
      grid.append(btn);
    });
  }

  function buildSwatches() {
    const strip = el('swatchStrip');
    strip.replaceChildren();
    for (const sw of SWATCHES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swatch-btn';
      btn.dataset.hex = sw.hex;
      btn.style.backgroundColor = sw.hex;
      btn.setAttribute('aria-label', sw.hex);
      btn.setAttribute('aria-pressed', String(state.bg === sw.hex));
      btn.onclick = () => {
        state.bg = sw.hex;
        el('bgPicker').value = sw.hex;
        syncStyleControls();
        scheduleRender();
        saveSettings();
      };
      strip.append(btn);
    }
  }

  function syncFilmstrip() {
    const strip = el('filmstrip');
    strip.replaceChildren();
    state.photos.forEach((photo, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'slot-thumb' +
        (idx === state.selectedIndex ? ' selected' : '') +
        (idx === state.swapSourceIndex ? ' swap-source' : '');
      btn.setAttribute('aria-label', `Photo ${idx + 1}`);
      const thumb = document.createElement('canvas');
      thumb.width = 72;
      thumb.height = 72;
      const tctx = thumb.getContext('2d');
      const d = computeImageDraw(photo.width, photo.height, 72, 72, 1, 0, 0, photo.rotate, 'cover');
      tctx.translate(36, 36);
      if (photo.flipX) tctx.scale(-1, 1);
      if (d.rotRad) tctx.rotate(d.rotRad);
      tctx.drawImage(photo.source, -d.drawW / 2, -d.drawH / 2, d.drawW, d.drawH);
      const badge = document.createElement('span');
      badge.className = 'slot-num';
      badge.textContent = String(idx + 1);
      btn.append(thumb, badge);
      btn.onclick = () => {
        if (state.swapSourceIndex >= 0) {
          if (idx !== state.swapSourceIndex) {
            pushUndo();
            const a = state.swapSourceIndex;
            const tmp = state.photos[a];
            state.photos[a] = state.photos[idx];
            state.photos[idx] = tmp;
            state.selectedIndex = idx;
            showToast(t('toastSwapped'));
          }
          state.swapSourceIndex = -1;
          syncAllUI();
          scheduleRender();
          return;
        }
        state.selectedIndex = state.selectedIndex === idx ? -1 : idx;
        syncCellToolbar();
        syncFilmstrip();
        scheduleRender();
      };
      strip.append(btn);
    });
    el('photoCount').textContent = `${state.photos.length} / ${MAX_PHOTOS}`;
    el('addPhotosBtn').disabled = state.photos.length >= MAX_PHOTOS;
  }

  function syncCellToolbar() {
    const hasSel = state.selectedIndex >= 0 && state.selectedIndex < state.photos.length;
    el('stageHint').hidden = hasSel;
    el('cellActions').hidden = !hasSel;
    el('swapBanner').hidden = state.swapSourceIndex < 0;
    if (hasSel) {
      const p = state.photos[state.selectedIndex];
      el('cellBadge').textContent = `${state.selectedIndex + 1} / ${state.photos.length}`;
      el('cellZoomVal').textContent = p.zoom.toFixed(1) + '×';
      el('cellZoomOut').disabled = p.zoom <= 1;
      el('cellZoomIn').disabled = p.zoom >= 3;
      el('cellRemove').disabled = state.photos.length <= MIN_PHOTOS;
    }
  }

  function syncStyleControls() {
    el('gapSlider').value = String(state.gap);
    el('gapVal').textContent = String(state.gap);
    el('marginSlider').value = String(state.margin);
    el('marginVal').textContent = String(state.margin);
    el('radiusSlider').value = String(state.radius);
    el('radiusVal').textContent = String(state.radius);
    for (const btn of el('swatchStrip').querySelectorAll('button')) {
      btn.setAttribute('aria-pressed', String(state.bg === btn.dataset.hex));
    }
    if (state.bg !== 'transparent') el('bgPicker').value = state.bg;
    el('bgTransparent').setAttribute('aria-pressed', String(state.bg === 'transparent'));
    el('shadowToggle').setAttribute('aria-pressed', String(state.shadow));
    el('exportFormat').value = state.exportFormat;
    el('exportScale').value = String(state.exportScale);
  }

  function syncExportDims() {
    const { width, height } = getRatioSize(state.ratio, state.exportScale);
    el('exportDims').textContent = `${width}×${height}`;
  }

  function syncAllUI() {
    syncRatioStrip();
    syncLayoutGrid();
    syncFilmstrip();
    syncCellToolbar();
    syncStyleControls();
    syncExportDims();
    el('undoBtn').disabled = undoStack.length === 0;
  }

  // Tabs (mobile)
  const tabs = [
    ['tabLayout', 'panelLayout', 'layout'],
    ['tabStyle', 'panelStyle', 'style'],
    ['tabPhotos', 'panelPhotos', 'photos']
  ];
  function setActiveTab(name) {
    state.activeTab = name;
    for (const [btnId, panelId, tabName] of tabs) {
      const active = tabName === name;
      el(btnId).classList.toggle('active', active);
      el(btnId).setAttribute('aria-selected', String(active));
      el(panelId).classList.toggle('active', active);
    }
  }
  for (const [btnId, , tabName] of tabs) {
    el(btnId).onclick = () => setActiveTab(tabName);
  }

  // Control event wiring
  el('addPhotosBtn').onclick = () => el('photoInput').click();
  el('photoInput').onchange = ev => {
    importFiles(ev.target.files);
    ev.target.value = '';
  };
  el('replaceInput').onchange = ev => {
    if (state.selectedIndex >= 0) importFiles(ev.target.files, state.selectedIndex);
    ev.target.value = '';
  };
  el('shuffleBtn').onclick = () => {
    if (state.photos.length < 2) return;
    pushUndo();
    const copy = state.photos.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    // Guarantee visible change on 2-photo shuffle
    if (copy.every((p, i) => p.id === state.photos[i].id)) copy.reverse();
    state.photos = copy;
    state.selectedIndex = -1;
    state.swapSourceIndex = -1;
    syncFilmstrip();
    syncCellToolbar();
    scheduleRender();
    showToast(t('toastShuffled'));
  };
  el('loadSamplesBtn').onclick = () => {
    const n = Number(el('sampleCount').value) || 4;
    const prevUndo = snapshotState();
    loadSampleSet(n, false);
    undoStack.push(prevUndo);
    if (undoStack.length > MAX_UNDO) undoStack.shift();
    el('undoBtn').disabled = false;
    showToast(t('toastSampleLoaded', { n }), { duration: 4800, onUndo: undo });
  };
  el('sampleCount').onchange = () => {
    const n = Number(el('sampleCount').value) || 4;
    if (state.photos.every(p => p.isSample)) {
      loadSampleSet(n, true);
      showToast(t('toastSampleLoaded', { n }));
    }
  };
  el('undoBtn').onclick = undo;

  // Cell toolbar actions
  el('cellReplace').onclick = () => {
    if (state.selectedIndex >= 0) el('replaceInput').click();
  };
  el('cellSwap').onclick = () => {
    if (state.selectedIndex < 0) return;
    state.swapSourceIndex = state.swapSourceIndex === state.selectedIndex ? -1 : state.selectedIndex;
    syncCellToolbar();
    syncFilmstrip();
    scheduleRender();
  };
  el('swapCancel').onclick = () => {
    state.swapSourceIndex = -1;
    syncCellToolbar();
    syncFilmstrip();
    scheduleRender();
  };
  el('cellRotate').onclick = () => {
    const p = state.photos[state.selectedIndex];
    if (!p) return;
    pushUndo();
    p.rotate = (p.rotate + 90) % 360;
    syncFilmstrip();
    scheduleRender();
  };
  el('cellFlip').onclick = () => {
    const p = state.photos[state.selectedIndex];
    if (!p) return;
    pushUndo();
    p.flipX = !p.flipX;
    syncFilmstrip();
    scheduleRender();
  };
  el('cellZoomOut').onclick = () => {
    const p = state.photos[state.selectedIndex];
    if (!p) return;
    pushUndo();
    p.zoom = Math.round(clamp(p.zoom - 0.2, 1, 3, 1) * 10) / 10;
    syncCellToolbar();
    scheduleRender();
  };
  el('cellZoomIn').onclick = () => {
    const p = state.photos[state.selectedIndex];
    if (!p) return;
    pushUndo();
    p.zoom = Math.round(clamp(p.zoom + 0.2, 1, 3, 1) * 10) / 10;
    syncCellToolbar();
    scheduleRender();
  };
  el('cellReset').onclick = () => {
    const p = state.photos[state.selectedIndex];
    if (!p) return;
    pushUndo();
    p.zoom = 1;
    p.panX = 0;
    p.panY = 0;
    p.rotate = 0;
    p.flipX = false;
    syncCellToolbar();
    syncFilmstrip();
    scheduleRender();
  };
  el('cellRemove').onclick = () => {
    const idx = state.selectedIndex;
    if (idx < 0 || state.photos.length <= MIN_PHOTOS) {
      showToast(t('toastMinPhotos'));
      return;
    }
    pushUndo();
    state.photos.splice(idx, 1);
    state.selectedIndex = -1;
    state.swapSourceIndex = -1;
    state.layoutId = findLayout(state.photos.length, state.layoutId).id;
    syncAllUI();
    scheduleRender();
    showToast(t('toastRemoved'), { duration: 4800, onUndo: undo });
  };
  el('cellDone').onclick = () => {
    state.selectedIndex = -1;
    state.swapSourceIndex = -1;
    syncCellToolbar();
    syncFilmstrip();
    scheduleRender();
  };

  // Style sliders
  function bindSlider(sliderId, valId, field, min, max) {
    const slider = el(sliderId);
    slider.addEventListener('input', () => {
      state[field] = Math.round(clamp(slider.value, min, max, DEFAULT_STYLE[field]));
      el(valId).textContent = String(state[field]);
      scheduleRender();
    });
    slider.addEventListener('change', saveSettings);
  }
  bindSlider('gapSlider', 'gapVal', 'gap', 0, 64);
  bindSlider('marginSlider', 'marginVal', 'margin', 0, 96);
  bindSlider('radiusSlider', 'radiusVal', 'radius', 0, 64);

  el('bgPicker').addEventListener('input', ev => {
    const hex = validHex(ev.target.value);
    if (!hex) return;
    state.bg = hex;
    syncStyleControls();
    scheduleRender();
  });
  el('bgPicker').addEventListener('change', saveSettings);

  el('bgTransparent').onclick = () => {
    state.bg = state.bg === 'transparent' ? '#f5f3ec' : 'transparent';
    if (state.bg === 'transparent' && state.exportFormat === 'image/jpeg') {
      state.exportFormat = 'image/png';
      showToast(t('toastPngAuto'));
    }
    syncStyleControls();
    scheduleRender();
    saveSettings();
  };
  el('shadowToggle').onclick = () => {
    state.shadow = !state.shadow;
    syncStyleControls();
    scheduleRender();
    saveSettings();
  };
  el('styleResetBtn').onclick = () => {
    pushUndo();
    state.gap = DEFAULT_STYLE.gap;
    state.margin = DEFAULT_STYLE.margin;
    state.radius = DEFAULT_STYLE.radius;
    state.bg = DEFAULT_STYLE.bg;
    state.shadow = DEFAULT_STYLE.shadow;
    syncStyleControls();
    scheduleRender();
    saveSettings();
    showToast(t('toastStyleReset'), { duration: 4000, onUndo: undo });
  };
  el('exportFormat').onchange = ev => {
    const fmt = ev.target.value;
    if (!isExportFormat(fmt)) return;
    if (fmt === 'image/jpeg' && state.bg === 'transparent') {
      state.bg = '#ffffff';
    }
    state.exportFormat = fmt;
    syncStyleControls();
    scheduleRender();
    saveSettings();
  };
  el('exportScale').onchange = ev => {
    const val = Number(ev.target.value);
    if (![1200, 2400, 3600].includes(val)) return;
    state.exportScale = val;
    syncExportDims();
    saveSettings();
  };

  // Export & Share
  async function renderExportBlob() {
    let fmt = state.exportFormat;
    if (fmt === 'image/jpeg' && state.bg === 'transparent') fmt = 'image/png';
    const { width, height } = getRatioSize(state.ratio, state.exportScale);
    const out = document.createElement('canvas');
    out.width = width;
    out.height = height;
    const octx = out.getContext('2d');
    if (!octx) throw Error('Export canvas unavailable');
    renderCollage(octx, width, height, false);
    const quality = fmt === 'image/png' ? undefined : 0.92;
    const blob = await new Promise(resolve => {
      if (typeof out.toBlob === 'function') out.toBlob(b => resolve(b), fmt, quality);
      else resolve(null);
    });
    if (blob) return { blob, width, height, fmt };
    const dataUrl = out.toDataURL(fmt, quality);
    const bin = atob(dataUrl.split(',')[1]);
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return { blob: new Blob([arr], { type: fmt }), width, height, fmt };
  }

  let exporting = false;
  el('exportBtn').onclick = async () => {
    if (exporting) return;
    exporting = true;
    const btn = el('exportBtn');
    btn.disabled = true;
    try {
      const { blob, width, height, fmt } = await renderExportBlob();
      const filename = `collage-grid-${width}x${height}.${formatExt(fmt)}`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.setAttribute('href', url);
      a.download = filename;
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      showToast(t('toastExported', { w: width, h: height, fmt: formatLabel(fmt) }), { duration: 2400 });
    } catch {
      showToast(t('toastExportFailed'), { duration: 3000 });
    } finally {
      btn.disabled = false;
      exporting = false;
    }
  };

  async function copyText(text) {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {}
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.append(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }

  el('shareBtn').onclick = async () => {
    const url = buildShareURL();
    const summary = t('toastShareText', { n: state.photos.length, ratio: state.ratio }) + ' ' + url;
    try {
      if (typeof navigator.share === 'function') {
        const { blob, width, height, fmt } = await renderExportBlob();
        const file = new File([blob], `collage-grid-${width}x${height}.${formatExt(fmt)}`, { type: fmt });
        if (navigator.canShare?.({ files: [file] })) {
          await navigator.share({ title: t('appTitle'), text: summary, files: [file] });
          return;
        }
        await navigator.share({ title: t('appTitle'), text: summary, url });
        return;
      }
    } catch (err) {
      if (err?.name === 'AbortError') return;
    }
    await copyText(summary);
    showToast(t('toastCopiedShare'), { duration: 2600 });
  };

  // Language setup
  el('version').textContent = RELEASE;
  languageSelect.add(new Option('', 'auto'));
  for (const [code, text] of Object.entries(messages)) languageSelect.add(new Option(text.name, code));

  function translate() {
    const code = currentLang();
    const dict = messages[code];
    document.documentElement.lang = code;
    document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
    document.title = dict.appTitle || 'Collage Grid';
    languageSelect.options[0].textContent = dict.auto;
    languageSelect.value = choice || 'auto';
    for (const id of ['language', 'help', 'close']) el(id).setAttribute('aria-label', dict[id]);
    for (const node of document.querySelectorAll('[data-text]')) {
      const key = node.dataset.text;
      if (dict[key] !== undefined) node.textContent = dict[key];
    }
    const fb = el('feedback');
    if (fb) {
      const ver = typeof RELEASE === 'string' ? RELEASE : '';
      const params = new URLSearchParams({ app: 'collage-grid', v: ver, lang: code });
      fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
    }
  }
  languageSelect.onchange = () => {
    choice = matchLanguage(languageSelect.value);
    try {
      if (choice) localStorage.setItem(LANG_KEY, choice);
      else localStorage.removeItem(LANG_KEY);
    } catch {}
    if (location.protocol !== 'file:') {
      const url = new URL(location.href);
      url.searchParams.delete('lang');
      history.replaceState(null, '', url);
    }
    translate();
  };
  window.addEventListener('languagechange', () => { if (!choice) translate(); });
  el('help').onclick = () => dialog.showModal();

  // Keyboard shortcuts
  document.addEventListener('keydown', ev => {
    if (dialog.open) return;
    if (ev.target.tagName === 'INPUT' || ev.target.tagName === 'SELECT') return;
    const mod = ev.ctrlKey || ev.metaKey;
    if (mod && ev.key.toLowerCase() === 'z') {
      ev.preventDefault();
      undo();
    } else if (mod && ev.key.toLowerCase() === 'e') {
      ev.preventDefault();
      el('exportBtn').click();
    } else if (ev.key === 'Escape') {
      if (state.swapSourceIndex >= 0 || state.selectedIndex >= 0) {
        state.swapSourceIndex = -1;
        state.selectedIndex = -1;
        syncCellToolbar();
        syncFilmstrip();
        scheduleRender();
      }
    } else if (ev.key === '?' && !mod) {
      dialog.showModal();
    } else if (state.selectedIndex >= 0 && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(ev.key)) {
      const p = state.photos[state.selectedIndex];
      if (!p) return;
      ev.preventDefault();
      const step = ev.shiftKey ? 0.2 : 0.08;
      if (ev.key === 'ArrowLeft') p.panX = clamp(p.panX - step, -1, 1, p.panX);
      if (ev.key === 'ArrowRight') p.panX = clamp(p.panX + step, -1, 1, p.panX);
      if (ev.key === 'ArrowUp') p.panY = clamp(p.panY - step, -1, 1, p.panY);
      if (ev.key === 'ArrowDown') p.panY = clamp(p.panY + step, -1, 1, p.panY);
      scheduleRender();
    }
  });

  // Error escape hatch
  function showSafeError() {
    const banner = el('errorBanner');
    if (banner) banner.hidden = false;
  }
  window.addEventListener('error', showSafeError);
  window.addEventListener('unhandledrejection', showSafeError);
  el('errorReload').onclick = () => {
    try { localStorage.removeItem(SETTINGS_KEY); } catch {}
    el('errorBanner').hidden = true;
    Object.assign(state, DEFAULT_STYLE);
    loadSampleSet(4, false);
  };

  // Init
  buildRatioStrip();
  buildSwatches();
  loadSettings();
  applyHashPreset();
  translate();
  loadSampleSet(4, false);
  renderNow();
})();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
