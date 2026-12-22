import { state, animationStartTime, setAnimationStartTime } from './state.js';
import { createCanvas, setImageEdit } from './image-edit.js';
import { EditHistory } from './edit-history.js';
import { matchColor } from './erase-utils.js';
import {
    clamp, cropToPixels, getWorkSize, hitTestRect, isFullRect, moveRect,
    pixelsToCrop, ratioRect, rectFromPoints, rectsEqual, resizeRect, resizeRectWithRatio
} from './edit-geometry.js';
import { showConfirmationPopup } from './ui-controls.js';
import { translations } from './translations.js';

const MODES = ['brush', 'restore', 'color', 'crop'];
const MODE_TEXT = {
    brush: { title: 'editTitleBrush', hint: 'editHintBrush' },
    restore: { title: 'editTitleRestore', hint: 'editHintRestore' },
    color: { title: 'editTitleColor', hint: 'editHintColor' },
    crop: { title: 'editTitleCrop', hint: 'editHintCrop' }
};
const CROP_CURSORS = {
    nw: 'nwse-resize', se: 'nwse-resize', ne: 'nesw-resize', sw: 'nesw-resize',
    n: 'ns-resize', s: 'ns-resize', w: 'ew-resize', e: 'ew-resize', move: 'move'
};
const VIEW_MARGIN = 24;
const MAX_ZOOM = 8;
const ZOOM_STEP = 1.5;
// Pointer travel that still counts as a tap, in CSS pixels.
const TAP_SLOP = 8;
const BRUSH_PREVIEW_MS = 800;
const CROP_MIN_SIZE = 16;
const HANDLE_REACH = { mouse: 12, touch: 24 };
const BRUSH_KEY_STEP = 5;

const ui = {};
// Everything belonging to the open editor. Edits live here until they are
// applied, so cancelling only has to drop the session.
let session = null;
let isInitialized = false;

export function isEditModeOpen() {
    return session !== null;
}

export function initEditMode() {
    if (isInitialized) return;
    isInitialized = true;

    const byId = (id) => document.getElementById(id);
    Object.assign(ui, {
        overlay: byId('edit-mode-overlay'),
        panel: byId('edit-mode-panel'),
        canvas: byId('edit-canvas'),
        modeButtons: byId('edit-mode-btns'),
        brushControl: byId('edit-brush-control'),
        toleranceControl: byId('edit-tolerance-control'),
        contiguous: byId('edit-contiguous'),
        cropControl: byId('edit-crop-control'),
        cropRatios: byId('edit-crop-ratios'),
        cropSize: byId('edit-crop-size'),
        cropReset: byId('edit-crop-reset-btn'),
        title: byId('edit-tool-title'),
        hint: byId('edit-mode-hint'),
        brushKeys: byId('edit-brush-keys'),
        zoomIn: byId('edit-zoom-in-btn'),
        zoomOut: byId('edit-zoom-out-btn'),
        zoomFit: byId('edit-zoom-fit-btn'),
        undo: byId('edit-undo-btn'),
        redo: byId('edit-redo-btn'),
        reset: byId('edit-reset-btn')
    });
    if (!ui.overlay || !ui.canvas) return;

    ui.modeButtons.addEventListener('click', (e) => {
        const mode = e.target.closest('button')?.dataset.mode;
        if (mode) setMode(mode);
    });
    ui.brushSize = bindRange('edit-brush-size', 'brushSize', previewBrushSize);
    ui.tolerance = bindRange('edit-tolerance', 'colorTolerance');
    ui.contiguous.addEventListener('change', () => {
        state.object.eraser.contiguous = ui.contiguous.checked;
    });

    ui.undo.addEventListener('click', undo);
    ui.redo.addEventListener('click', redo);
    ui.reset.addEventListener('click', resetAll);
    ui.cropReset.addEventListener('click', resetCrop);
    ui.cropRatios.addEventListener('click', (e) => {
        const value = e.target.closest('button')?.dataset.ratio;
        if (value) setCropRatio(value);
    });
    ui.zoomIn.addEventListener('click', () => zoomBy(ZOOM_STEP));
    ui.zoomOut.addEventListener('click', () => zoomBy(1 / ZOOM_STEP));
    ui.zoomFit.addEventListener('click', resetView);
    byId('edit-save-btn').addEventListener('click', applyAndClose);
    byId('edit-cancel-btn').addEventListener('click', cancelAndClose);

    bindCanvasEvents();
    new ResizeObserver(scheduleRender).observe(ui.canvas);
}

export function openEditMode(mode) {
    const { originalElement, edit } = state.object.image;
    if (session || !ui.canvas || !originalElement?.width || !originalElement?.height) return;
    if (MODES.includes(mode)) state.object.eraser.mode = mode;

    const { w, h } = getWorkSize(originalElement.width, originalElement.height);
    const source = createCanvas(w, h);
    const sourceCtx = source.getContext('2d');
    sourceCtx.imageSmoothingQuality = 'high';
    sourceCtx.drawImage(originalElement, 0, 0, w, h);

    const mask = createCanvas(w, h);
    const maskCtx = mask.getContext('2d');
    if (edit?.mask) maskCtx.drawImage(edit.mask, 0, 0, w, h);

    session = {
        w, h, source, mask, maskCtx,
        sourcePixels: null,
        hasMask: !!edit?.mask,
        crop: cropToPixels(edit?.crop, w, h),
        ratio: 'free',
        originalSize: { w: originalElement.width, h: originalElement.height },
        view: { zoom: 1, panX: 0, panY: 0 },
        touches: new Map(),
        isSpaceDown: false,
        brushPreviewTimer: 0,
        strokeBackup: null,
        history: new EditHistory(swapHistoryEntry),
        gesture: null,
        pointer: null,
        frame: 0,
        isConfirming: false,
        openedAt: performance.now(),
        previousFocus: document.activeElement,
        inertElements: [],
        listeners: new AbortController()
    };

    ui.overlay.classList.remove('hidden');
    ui.overlay.classList.add('flex');
    document.body.classList.add('edit-mode-open');
    // Keep focus and screen readers inside the dialog.
    for (const el of document.body.children) {
        if (el === ui.overlay || el.id === 'confirmation-popup' || el.inert) continue;
        el.inert = true;
        session.inertElements.push(el);
    }
    const { signal } = session.listeners;
    document.addEventListener('keydown', handleKeydown, { signal });
    document.addEventListener('keyup', (e) => { if (e.key === ' ') setSpaceDown(false); }, { signal });
    window.addEventListener('blur', () => setSpaceDown(false), { signal });

    syncToolbar();
    ui.panel.focus({ preventScroll: true });
    scheduleRender();
}

function applyAndClose() {
    if (!session || session.isConfirming) return;
    endGesture();
    const { history, crop, w, h, mask, hasMask } = session;
    if (history.hasChanges) {
        const nextCrop = pixelsToCrop(crop, w, h);
        setImageEdit(nextCrop || hasMask ? { crop: nextCrop, mask: hasMask ? mask : null } : null);
    }
    closeEditMode();
}

async function cancelAndClose() {
    if (!session || session.isConfirming) return;
    endGesture();
    if (session.history.hasChanges) {
        session.isConfirming = true;
        const { confirmed } = await showConfirmationPopup('confirmDiscardEditTitle', 'confirmDiscardEditMessage');
        session.isConfirming = false;
        if (!confirmed) {
            ui.panel.focus({ preventScroll: true });
            return;
        }
    }
    closeEditMode();
}

function closeEditMode() {
    const closing = session;
    session = null;
    cancelAnimationFrame(closing.frame);
    clearTimeout(closing.brushPreviewTimer);
    closing.listeners.abort();
    closing.inertElements.forEach((el) => { el.inert = false; });

    // The preview was frozen meanwhile; continue from the same playhead.
    setAnimationStartTime(animationStartTime + (performance.now() - closing.openedAt));

    ui.overlay.classList.add('hidden');
    ui.overlay.classList.remove('flex');
    document.body.classList.remove('edit-mode-open');
    closing.previousFocus?.focus?.({ preventScroll: true });
    ui.onClose?.();
}

// Called after the editor closes, whether or not edits were applied.
export function onEditModeClose(callback) {
    ui.onClose = callback;
}

// ---------------------------------------------------------------- toolbar

function bindRange(id, key, onInput) {
    const slider = document.getElementById(id);
    const input = document.getElementById(`${id}-input`);
    const min = Number(slider.min);
    const max = Number(slider.max);
    const set = (raw) => {
        const parsed = Math.round(Number(raw));
        const isValid = raw !== '' && Number.isFinite(parsed);
        const value = isValid ? clamp(parsed, min, max) : state.object.eraser[key];
        state.object.eraser[key] = value;
        slider.value = String(value);
        input.value = String(value);
        scheduleRender();
    };
    slider.addEventListener('input', () => { set(slider.value); onInput?.(); });
    input.addEventListener('change', () => { set(input.value); onInput?.(); });
    return set;
}

// Show the brush in the middle of the canvas while its size is being changed.
function previewBrushSize() {
    if (!session) return;
    clearTimeout(session.brushPreviewTimer);
    session.brushPreviewTimer = setTimeout(() => {
        session.brushPreviewTimer = 0;
        scheduleRender();
    }, BRUSH_PREVIEW_MS);
    scheduleRender();
}

function setMode(mode) {
    if (!session || !MODES.includes(mode)) return;
    endGesture();
    const previous = state.object.eraser.mode;
    state.object.eraser.mode = mode;
    // Crop shows the whole image, so an old zoom position would be meaningless.
    if (previous !== mode && (previous === 'crop' || mode === 'crop')) resetView();
    syncToolbar();
    scheduleRender();
}

function syncToolbar() {
    const { mode, brushSize, colorTolerance, contiguous } = state.object.eraser;
    ui.modeButtons.querySelectorAll('button').forEach((btn) => {
        const isActive = btn.dataset.mode === mode;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-pressed', String(isActive));
    });
    ui.brushSize(brushSize);
    ui.tolerance(colorTolerance);
    ui.contiguous.checked = contiguous;
    ui.brushControl.classList.toggle('hidden', !isBrushMode());
    ui.toleranceControl.classList.toggle('hidden', mode !== 'color');
    ui.cropControl.classList.toggle('hidden', mode !== 'crop');
    ui.brushKeys.classList.toggle('hidden', !isBrushMode());
    syncCropRatios();

    const text = translations[state.language] || translations.en;
    for (const [el, key] of [[ui.title, MODE_TEXT[mode].title], [ui.hint, MODE_TEXT[mode].hint]]) {
        el.dataset.translateKey = key;
        el.textContent = text[key];
    }
    syncCursor();
    syncActions();
}

function syncActions() {
    const isCropped = !isFullRect(session.crop, session.w, session.h);
    ui.undo.disabled = !session.history.canUndo;
    ui.redo.disabled = !session.history.canRedo;
    ui.reset.disabled = !session.hasMask && !isCropped;
    ui.cropReset.disabled = !isCropped;
}

function syncCropRatios() {
    ui.cropRatios.querySelectorAll('button').forEach((btn) => {
        const isActive = btn.dataset.ratio === session.ratio;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-pressed', String(isActive));
    });
}

function syncCursor(cropHit = null) {
    let cursor = isBrushMode() ? 'none' : 'crosshair';
    if (session.gesture?.type === 'pan') cursor = 'grabbing';
    else if (session.isSpaceDown) cursor = 'grab';
    else if (cropHit) cursor = CROP_CURSORS[cropHit];
    ui.canvas.style.cursor = cursor;
}

function setSpaceDown(isDown) {
    if (!session || session.isSpaceDown === isDown) return;
    session.isSpaceDown = isDown;
    syncCursor();
    scheduleRender();
}

function isBrushMode() {
    return state.object.eraser.mode === 'brush' || state.object.eraser.mode === 'restore';
}

function handleKeydown(e) {
    if (!session || session.isConfirming) return;
    if (e.key === 'Escape') {
        e.preventDefault();
        cancelAndClose();
        return;
    }
    if (e.target instanceof HTMLInputElement && e.target.type === 'number') return;

    const key = e.key.toLowerCase();
    if (e.ctrlKey || e.metaKey) {
        if (key === 'z' || key === 'y') {
            e.preventDefault();
            if (key === 'y' || e.shiftKey) redo();
            else undo();
        }
    } else if (isBrushMode() && (key === '[' || key === ']')) {
        ui.brushSize(state.object.eraser.brushSize + (key === ']' ? BRUSH_KEY_STEP : -BRUSH_KEY_STEP));
        previewBrushSize();
    } else if (key === '+' || key === '=') {
        zoomBy(ZOOM_STEP);
    } else if (key === '-') {
        zoomBy(1 / ZOOM_STEP);
    } else if (key === '0') {
        resetView();
    } else if (key === ' ' && !e.target.closest?.('button, input')) {
        e.preventDefault();
        setSpaceDown(true);
    }
}

// ---------------------------------------------------------------- history

// History entries hold the values to put back: { crop } and/or
// { x, y, pixels, hasMask, cost } for a region of the mask.
function swapHistoryEntry(entry) {
    const inverse = {};
    if (entry.crop) {
        inverse.crop = session.crop;
        session.crop = entry.crop;
    }
    if (entry.pixels) {
        const { x, y, pixels, hasMask } = entry;
        Object.assign(inverse, copyMaskRegion(session.mask, { x, y, w: pixels.width, h: pixels.height }));
        session.maskCtx.clearRect(x, y, pixels.width, pixels.height);
        session.maskCtx.drawImage(pixels, x, y);
        session.hasMask = hasMask;
    }
    return inverse;
}

function copyMaskRegion(from, { x, y, w, h }) {
    const pixels = createCanvas(w, h);
    pixels.getContext('2d').drawImage(from, x, y, w, h, 0, 0, w, h);
    return { x, y, pixels, hasMask: session.hasMask, cost: w * h };
}

function undo() {
    if (!session || session.gesture) return;
    if (session.history.undo()) afterEdit();
}

function redo() {
    if (!session || session.gesture) return;
    if (session.history.redo()) afterEdit();
}

function afterEdit() {
    syncActions();
    scheduleRender();
}

function resetAll() {
    if (!session) return;
    endGesture();
    const { w, h, mask, maskCtx, history } = session;
    history.push({ crop: session.crop, ...copyMaskRegion(mask, { x: 0, y: 0, w, h }) });
    maskCtx.clearRect(0, 0, w, h);
    session.hasMask = false;
    session.crop = { x: 0, y: 0, w, h };
    afterEdit();
}

function resetCrop() {
    if (!session) return;
    endGesture();
    session.ratio = 'free';
    session.history.push({ crop: session.crop });
    session.crop = { x: 0, y: 0, w: session.w, h: session.h };
    syncCropRatios();
    afterEdit();
}

function getRatio() {
    if (session.ratio === 'free') return null;
    const [w, h] = session.ratio.split('/').map(Number);
    return w / h;
}

function setCropRatio(value) {
    if (!session) return;
    endGesture();
    session.ratio = value;
    const ratio = getRatio();
    if (ratio) {
        const { w, h, crop } = session;
        session.crop = toWholePixels(ratioRect(crop, ratio, w, h));
        if (!rectsEqual(session.crop, crop)) session.history.push({ crop });
    }
    syncCropRatios();
    afterEdit();
}

// ---------------------------------------------------------------- viewport

// Crop mode shows the whole image, the other modes only the part that is kept.
// Returns the visible image rect and its placement on the canvas in CSS pixels.
function getView() {
    const rect = state.object.eraser.mode === 'crop'
        ? { x: 0, y: 0, w: session.w, h: session.h }
        : session.crop;
    const cssW = ui.canvas.clientWidth;
    const cssH = ui.canvas.clientHeight;
    const fit = Math.min((cssW - VIEW_MARGIN * 2) / rect.w, (cssH - VIEW_MARGIN * 2) / rect.h);
    if (!(fit > 0)) return null;

    const { view } = session;
    const scale = fit * view.zoom;
    // The image can be panned up to its edges, never out of sight.
    const limitX = Math.max(0, (rect.w * scale - cssW) / 2 + VIEW_MARGIN);
    const limitY = Math.max(0, (rect.h * scale - cssH) / 2 + VIEW_MARGIN);
    view.panX = clamp(view.panX, -limitX, limitX);
    view.panY = clamp(view.panY, -limitY, limitY);
    return {
        rect, scale, cssW, cssH,
        x: (cssW - rect.w * scale) / 2 + view.panX,
        y: (cssH - rect.h * scale) / 2 + view.panY
    };
}

// Zoom while keeping the image point below (x, y) in place.
function zoomBy(factor, x = ui.canvas.clientWidth / 2, y = ui.canvas.clientHeight / 2) {
    if (!session) return;
    const { view } = session;
    const zoom = clamp(view.zoom * factor, 1, MAX_ZOOM);
    const ratio = zoom / view.zoom;
    const fromCenterX = x - ui.canvas.clientWidth / 2;
    const fromCenterY = y - ui.canvas.clientHeight / 2;
    view.panX = fromCenterX - (fromCenterX - view.panX) * ratio;
    view.panY = fromCenterY - (fromCenterY - view.panY) * ratio;
    view.zoom = zoom;
    scheduleRender();
}

function panBy(dx, dy) {
    session.view.panX += dx;
    session.view.panY += dy;
    scheduleRender();
}

function resetView() {
    if (!session) return;
    session.view = { zoom: 1, panX: 0, panY: 0 };
    scheduleRender();
}

function toImagePoint(view, e) {
    const bounds = ui.canvas.getBoundingClientRect();
    return {
        x: view.rect.x + (e.clientX - bounds.left - view.x) / view.scale,
        y: view.rect.y + (e.clientY - bounds.top - view.y) / view.scale
    };
}

function scheduleRender() {
    if (!session || session.frame) return;
    session.frame = requestAnimationFrame(() => {
        session.frame = 0;
        render();
    });
}

function render() {
    const view = getView();
    if (!view) return;
    const dpr = window.devicePixelRatio || 1;
    const width = Math.round(view.cssW * dpr);
    const height = Math.round(view.cssH * dpr);
    const { canvas } = ui;
    if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
    }

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, view.cssW, view.cssH);
    ctx.imageSmoothingQuality = 'high';

    const { rect } = view;
    const target = [view.x, view.y, rect.w * view.scale, rect.h * view.scale];
    ctx.drawImage(session.source, rect.x, rect.y, rect.w, rect.h, ...target);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.drawImage(session.mask, rect.x, rect.y, rect.w, rect.h, ...target);
    drawCheckerboard(ctx, target);
    ctx.globalCompositeOperation = 'source-over';

    if (state.object.eraser.mode === 'crop') {
        drawCropFrame(ctx, view);
        const { crop, w, h, originalSize } = session;
        ui.cropSize.textContent =
            `${Math.round((crop.w / w) * originalSize.w)} × ${Math.round((crop.h / h) * originalSize.h)} px`;
    } else if (isBrushMode() && !session.isSpaceDown) {
        const at = session.pointer || (session.brushPreviewTimer && { x: view.cssW / 2, y: view.cssH / 2 });
        if (at) drawBrushCursor(ctx, at);
    }

    const { zoom } = session.view;
    ui.zoomFit.textContent = `${Math.round(zoom * 100)}%`;
    ui.zoomOut.disabled = zoom <= 1;
    ui.zoomIn.disabled = zoom >= MAX_ZOOM;
}

// Transparency pattern behind the image only, so its bounds stay readable.
function drawCheckerboard(ctx, [x, y, w, h]) {
    if (!ui.checkerboard) {
        const cell = 8;
        const tile = createCanvas(cell * 2, cell * 2);
        const tileCtx = tile.getContext('2d');
        tileCtx.fillStyle = '#334155';
        tileCtx.fillRect(0, 0, cell * 2, cell * 2);
        tileCtx.fillStyle = '#475569';
        tileCtx.fillRect(0, 0, cell, cell);
        tileCtx.fillRect(cell, cell, cell, cell);
        ui.checkerboard = ctx.createPattern(tile, 'repeat');
    }
    ctx.save();
    ctx.globalCompositeOperation = 'destination-over';
    ctx.translate(x, y);
    ctx.fillStyle = ui.checkerboard;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
}

function drawCropFrame(ctx, view) {
    const { crop } = session;
    const x = view.x + crop.x * view.scale;
    const y = view.y + crop.y * view.scale;
    const w = crop.w * view.scale;
    const h = crop.h * view.scale;

    ctx.beginPath();
    ctx.rect(view.x, view.y, view.rect.w * view.scale, view.rect.h * view.scale);
    ctx.rect(x, y, w, h);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fill('evenodd');

    // Thirds help composing, but only while the frame is being changed.
    if (session.gesture?.type === 'crop') {
        ctx.beginPath();
        for (let i = 1; i < 3; i++) {
            ctx.moveTo(x + (w * i) / 3, y);
            ctx.lineTo(x + (w * i) / 3, y + h);
            ctx.moveTo(x, y + (h * i) / 3);
            ctx.lineTo(x + w, y + (h * i) / 3);
        }
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.lineWidth = 1;
        ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x - 0.5, y - 0.5, w + 1, h + 1);

    // Corner brackets and edge bars sit outside the frame, clear of the image.
    const arm = Math.min(20, w / 3, h / 3);
    const o = 2;
    ctx.beginPath();
    for (const [cx, cy, sx, sy] of [
        [x - o, y - o, 1, 1], [x + w + o, y - o, -1, 1],
        [x - o, y + h + o, 1, -1], [x + w + o, y + h + o, -1, -1]
    ]) {
        ctx.moveTo(cx + arm * sx, cy);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx, cy + arm * sy);
    }
    for (const [cx, cy, bx, by] of [
        [x + w / 2, y - o, arm / 2, 0], [x + w / 2, y + h + o, arm / 2, 0],
        [x - o, y + h / 2, 0, arm / 2], [x + w + o, y + h / 2, 0, arm / 2]
    ]) {
        ctx.moveTo(cx - bx, cy - by);
        ctx.lineTo(cx + bx, cy + by);
    }
    ctx.lineCap = 'square';
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.8)';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 4;
    ctx.stroke();
}

function drawBrushCursor(ctx, { x, y }) {
    ctx.beginPath();
    ctx.arc(x, y, state.object.eraser.brushSize, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
}

// ---------------------------------------------------------------- gestures

function bindCanvasEvents() {
    const { canvas } = ui;

    canvas.addEventListener('pointerdown', (e) => {
        if (!session) return;
        const view = getView();
        if (!view) return;
        if (e.pointerType === 'touch') {
            session.touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
            if (session.touches.size === 2) startPinch();
        }
        const isPan = e.button === 1 || (e.button === 0 && session.isSpaceDown);
        if (session.gesture || !e.isPrimary || (e.button !== 0 && !isPan)) return;
        e.preventDefault();
        ui.panel.focus({ preventScroll: true });
        canvas.setPointerCapture(e.pointerId);
        trackPointer(e);

        const point = toImagePoint(view, e);
        const { mode } = state.object.eraser;
        if (isPan) startPan(e);
        else if (mode === 'crop') startCrop(view, point, e);
        else if (mode === 'color') startPick(e);
        else startStroke(view, point, e);
        scheduleRender();
    });

    canvas.addEventListener('pointermove', (e) => {
        if (!session) return;
        const view = getView();
        if (!view) return;
        if (session.touches.has(e.pointerId)) {
            const previous = getPinch();
            session.touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
            if (session.gesture?.type === 'pinch') updatePinch(previous);
        }

        const { gesture } = session;
        if (gesture?.pointerId === e.pointerId) {
            if (gesture.type === 'stroke') {
                const events = e.getCoalescedEvents?.() ?? [];
                (events.length > 0 ? events : [e]).forEach((ev) => extendStroke(toImagePoint(view, ev)));
            } else if (gesture.type === 'crop') {
                updateCrop(toImagePoint(view, e));
            } else if (gesture.type === 'pan') {
                panBy(e.clientX - gesture.x, e.clientY - gesture.y);
                gesture.x = e.clientX;
                gesture.y = e.clientY;
            }
        } else if (!gesture && state.object.eraser.mode === 'crop') {
            syncCursor(getCropHit(view, toImagePoint(view, e), e));
        }
        if (gesture?.type !== 'pinch') trackPointer(e);
        scheduleRender();
    });

    const release = (e, isCancelled) => {
        if (!session) return;
        const { gesture } = session;
        session.touches.delete(e.pointerId);
        if (gesture?.type === 'pinch') {
            session.gesture = null;
        } else if (gesture?.pointerId === e.pointerId) {
            if (isCancelled) cancelGesture();
            else endGesture(e);
        }
        // Touch has no hovering pointer, so drop the ring with the finger.
        if (e.pointerType === 'touch') session.pointer = null;
        scheduleRender();
    };
    canvas.addEventListener('pointerup', (e) => release(e, false));
    canvas.addEventListener('pointercancel', (e) => release(e, true));
    canvas.addEventListener('pointerleave', () => {
        if (!session || session.gesture) return;
        session.pointer = null;
        scheduleRender();
    });

    canvas.addEventListener('wheel', (e) => {
        if (!session) return;
        e.preventDefault();
        if (session.gesture) return;
        const bounds = canvas.getBoundingClientRect();
        const delta = e.deltaMode === WheelEvent.DOM_DELTA_LINE ? e.deltaY * 16 : e.deltaY;
        // Trackpad pinches arrive as small ctrl+wheel steps.
        const speed = e.ctrlKey ? 0.01 : 0.0015;
        zoomBy(Math.exp(-delta * speed), e.clientX - bounds.left, e.clientY - bounds.top);
    }, { passive: false });
}

function trackPointer(e) {
    const bounds = ui.canvas.getBoundingClientRect();
    session.pointer = { x: e.clientX - bounds.left, y: e.clientY - bounds.top };
}

function endGesture(event = null) {
    const { gesture } = session;
    if (!gesture) return;
    session.gesture = null;
    if (gesture.type === 'stroke') commitStroke(gesture);
    else if (gesture.type === 'crop') commitCrop(gesture);
    else if (gesture.type === 'pick' && event) commitPick(gesture, event);
    syncCursor();
    afterEdit();
}

// Undo what the running gesture did so far, without adding a history step.
function cancelGesture() {
    const { gesture, maskCtx, strokeBackup } = session;
    session.gesture = null;
    if (gesture?.type === 'stroke') {
        maskCtx.save();
        maskCtx.globalCompositeOperation = 'copy';
        maskCtx.drawImage(strokeBackup, 0, 0);
        maskCtx.restore();
    } else if (gesture?.type === 'crop') {
        session.crop = gesture.initial;
    }
    syncCursor();
    afterEdit();
}

// A second finger turns whatever the first one started into zooming.
function startPinch() {
    cancelGesture();
    session.gesture = { type: 'pinch' };
    session.pointer = null;
}

function getPinch() {
    if (session.touches.size < 2) return null;
    const [a, b] = session.touches.values();
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, distance: Math.hypot(a.x - b.x, a.y - b.y) || 1 };
}

function updatePinch(previous) {
    const current = getPinch();
    if (!previous || !current) return;
    const bounds = ui.canvas.getBoundingClientRect();
    panBy(current.x - previous.x, current.y - previous.y);
    zoomBy(current.distance / previous.distance, current.x - bounds.left, current.y - bounds.top);
}

function startPan(e) {
    session.gesture = { type: 'pan', pointerId: e.pointerId, x: e.clientX, y: e.clientY };
    syncCursor();
}

// Colors are picked on release, so starting a pinch does not erase anything.
function startPick(e) {
    session.gesture = { type: 'pick', pointerId: e.pointerId, x: e.clientX, y: e.clientY };
}

function commitPick({ x, y }, e) {
    const view = getView();
    if (view && Math.hypot(e.clientX - x, e.clientY - y) <= TAP_SLOP) eraseColorAt(toImagePoint(view, e));
}

function startStroke(view, point, e) {
    // Reused between strokes; restoring from it is what undo stores.
    const { w, h, mask } = session;
    session.strokeBackup ??= createCanvas(w, h);
    const backupCtx = session.strokeBackup.getContext('2d');
    backupCtx.globalCompositeOperation = 'copy';
    backupCtx.drawImage(mask, 0, 0);

    session.gesture = {
        type: 'stroke',
        pointerId: e.pointerId,
        radius: state.object.eraser.brushSize / view.scale,
        restore: state.object.eraser.mode === 'restore',
        clip: view.rect,
        last: null,
        minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity
    };
    extendStroke(point);
}

function extendStroke(point) {
    const { gesture, maskCtx } = session;
    const { radius, clip, last } = gesture;
    maskCtx.save();
    maskCtx.beginPath();
    maskCtx.rect(clip.x, clip.y, clip.w, clip.h);
    maskCtx.clip();
    maskCtx.globalCompositeOperation = gesture.restore ? 'destination-out' : 'source-over';
    maskCtx.beginPath();
    if (last) {
        maskCtx.lineWidth = radius * 2;
        maskCtx.lineCap = 'round';
        maskCtx.moveTo(last.x, last.y);
        maskCtx.lineTo(point.x, point.y);
        maskCtx.stroke();
    } else {
        maskCtx.arc(point.x, point.y, radius, 0, Math.PI * 2);
        maskCtx.fill();
    }
    maskCtx.restore();

    gesture.last = point;
    gesture.minX = Math.min(gesture.minX, point.x);
    gesture.minY = Math.min(gesture.minY, point.y);
    gesture.maxX = Math.max(gesture.maxX, point.x);
    gesture.maxY = Math.max(gesture.maxY, point.y);
}

function commitStroke({ radius, restore, clip, minX, minY, maxX, maxY }) {
    const reach = radius + 2;
    const x = Math.floor(Math.max(clip.x, minX - reach));
    const y = Math.floor(Math.max(clip.y, minY - reach));
    const w = Math.ceil(Math.min(clip.x + clip.w, maxX + reach)) - x;
    const h = Math.ceil(Math.min(clip.y + clip.h, maxY + reach)) - y;
    // Nothing was painted: the stroke stayed outside the image, or there was
    // nothing to restore.
    if (w <= 0 || h <= 0 || (restore && !session.hasMask)) return;
    session.history.push(copyMaskRegion(session.strokeBackup, { x, y, w, h }));
    session.hasMask = true;
}

function eraseColorAt(point) {
    const { w, h, source, mask, maskCtx, crop } = session;
    const inCrop = point.x >= crop.x && point.x < crop.x + crop.w &&
        point.y >= crop.y && point.y < crop.y + crop.h;
    if (!inCrop) return;
    const isErased = maskCtx.getImageData(Math.floor(point.x), Math.floor(point.y), 1, 1).data[3] > 127;
    if (isErased) return;

    session.sourcePixels ??= source.getContext('2d').getImageData(0, 0, w, h);
    const { colorTolerance, contiguous } = state.object.eraser;
    const match = matchColor(session.sourcePixels, point.x, point.y, colorTolerance, contiguous);
    if (!match) return;

    const { strength, bounds } = match;
    const erased = new ImageData(bounds.w, bounds.h);
    for (let row = 0, out = 3; row < bounds.h; row++) {
        let i = (bounds.y + row) * w + bounds.x;
        for (let col = 0; col < bounds.w; col++, i++, out += 4) erased.data[out] = strength[i];
    }
    const layer = createCanvas(bounds.w, bounds.h);
    layer.getContext('2d').putImageData(erased, 0, 0);

    session.history.push(copyMaskRegion(mask, bounds));
    maskCtx.drawImage(layer, bounds.x, bounds.y);
    session.hasMask = true;
    afterEdit();
}

function getCropHit(view, point, e) {
    const reach = (e.pointerType === 'touch' ? HANDLE_REACH.touch : HANDLE_REACH.mouse) / view.scale;
    const hit = hitTestRect(session.crop, point.x, point.y, reach);
    // An uncropped image has no room to move, so dragging it draws a new area.
    return hit === 'move' && isFullRect(session.crop, session.w, session.h) ? null : hit;
}

function startCrop(view, point, e) {
    session.gesture = {
        type: 'crop',
        pointerId: e.pointerId,
        hit: getCropHit(view, point, e),
        origin: point,
        initial: session.crop
    };
}

function updateCrop(point) {
    const { w, h, gesture } = session;
    const { hit, origin, initial } = gesture;
    const dx = point.x - origin.x;
    const dy = point.y - origin.y;
    if (hit === 'move') session.crop = moveRect(initial, dx, dy, w, h);
    else if (!hit) session.crop = rectFromPoints(origin, point, w, h, getRatio());
    else if (getRatio()) session.crop = resizeRectWithRatio(initial, hit, dx, dy, w, h, CROP_MIN_SIZE, getRatio());
    else session.crop = resizeRect(initial, hit, dx, dy, w, h, CROP_MIN_SIZE);
}

function commitCrop({ hit, initial }) {
    const { w, h } = session;
    // A click or a sliver is not a meaningful new area.
    const isTooSmall = session.crop.w < Math.min(CROP_MIN_SIZE, w) || session.crop.h < Math.min(CROP_MIN_SIZE, h);
    if (!hit && isTooSmall) session.crop = initial;
    session.crop = toWholePixels(session.crop);
    if (!rectsEqual(session.crop, initial)) session.history.push({ crop: initial });
}

// Whole pixels keep the mask and the image aligned after cropping.
function toWholePixels(rect) {
    const { w, h } = session;
    return cropToPixels({ x: rect.x / w, y: rect.y / h, w: rect.w / w, h: rect.h / h }, w, h);
}
