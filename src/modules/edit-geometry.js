// Pure geometry helpers for the image editor. No DOM access, so they can be
// unit tested with `npm test`.

export const FULL_CROP = Object.freeze({ x: 0, y: 0, w: 1, h: 1 });

export function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
}

// Scale a size to fit inside a box while keeping its aspect ratio.
export function fitWithin(width, height, maxWidth, maxHeight = maxWidth, allowUpscale = true) {
    let scale = Math.min(maxWidth / width, maxHeight / height);
    if (!allowUpscale) scale = Math.min(1, scale);
    return {
        w: Math.max(1, Math.round(width * scale)),
        h: Math.max(1, Math.round(height * scale))
    };
}

// Size of the editor's working copy. The floor keeps brush edges smooth on
// tiny images, the ceiling keeps memory bounded on huge ones.
export function getWorkSize(width, height, min = 1024, max = 2048) {
    const longSide = Math.max(width, height);
    const target = clamp(longSide, min, max);
    return fitWithin(width, height, target);
}

// Convert a fractional crop (0..1 of the image) to whole pixels.
export function cropToPixels(crop, width, height) {
    const c = crop || FULL_CROP;
    const x = clamp(Math.round(c.x * width), 0, width - 1);
    const y = clamp(Math.round(c.y * height), 0, height - 1);
    return {
        x,
        y,
        w: clamp(Math.round((c.x + c.w) * width) - x, 1, width - x),
        h: clamp(Math.round((c.y + c.h) * height) - y, 1, height - y)
    };
}

// Convert a pixel rect to a fractional crop, or null when nothing is cropped.
export function pixelsToCrop(rect, width, height) {
    if (isFullRect(rect, width, height)) return null;
    return { x: rect.x / width, y: rect.y / height, w: rect.w / width, h: rect.h / height };
}

export function isFullRect(rect, width, height) {
    return rect.x < 0.5 && rect.y < 0.5 && rect.w > width - 0.5 && rect.h > height - 0.5;
}

export function rectsEqual(a, b) {
    return a.x === b.x && a.y === b.y && a.w === b.w && a.h === b.h;
}

// Rect spanned by dragging from `a` to `b`, optionally locked to an aspect ratio.
export function rectFromPoints(a, b, width, height, ratio = null) {
    const ax = clamp(a.x, 0, width);
    const ay = clamp(a.y, 0, height);
    const bx = clamp(b.x, 0, width);
    const by = clamp(b.y, 0, height);
    let w = Math.abs(bx - ax);
    let h = Math.abs(by - ay);
    const toLeft = bx < ax;
    const toTop = by < ay;
    if (ratio) {
        const maxW = Math.min(toLeft ? ax : width - ax, (toTop ? ay : height - ay) * ratio);
        w = Math.min(Math.max(w, h * ratio), maxW);
        h = w / ratio;
    }
    return { x: toLeft ? ax - w : ax, y: toTop ? ay - h : ay, w, h };
}

// Largest rect with the given aspect ratio, centered on `rect` where possible.
export function ratioRect(rect, ratio, width, height) {
    const w = Math.min(width, height * ratio);
    const h = w / ratio;
    return {
        x: clamp(rect.x + rect.w / 2 - w / 2, 0, width - w),
        y: clamp(rect.y + rect.h / 2 - h / 2, 0, height - h),
        w,
        h
    };
}

export function moveRect(rect, dx, dy, width, height) {
    return {
        x: clamp(rect.x + dx, 0, width - rect.w),
        y: clamp(rect.y + dy, 0, height - rect.h),
        w: rect.w,
        h: rect.h
    };
}

// Drag the edges named in `handle` ('n', 'se', ...). Edges stop at the image
// border and at the minimum size instead of flipping past each other.
export function resizeRect(rect, handle, dx, dy, width, height, minSize) {
    const minW = Math.min(minSize, width);
    const minH = Math.min(minSize, height);
    let left = rect.x;
    let top = rect.y;
    let right = rect.x + rect.w;
    let bottom = rect.y + rect.h;
    if (handle.includes('w')) left = clamp(left + dx, 0, right - minW);
    if (handle.includes('e')) right = clamp(right + dx, left + minW, width);
    if (handle.includes('n')) top = clamp(top + dy, 0, bottom - minH);
    if (handle.includes('s')) bottom = clamp(bottom + dy, top + minH, height);
    return { x: left, y: top, w: right - left, h: bottom - top };
}

// Like resizeRect, but keeps the aspect ratio. The opposite corner or edge stays
// in place; dragging a single edge grows the other axis from its center.
export function resizeRectWithRatio(rect, handle, dx, dy, width, height, minSize, ratio) {
    const west = handle.includes('w');
    const east = handle.includes('e');
    const north = handle.includes('n');
    const south = handle.includes('s');
    const centerX = rect.x + rect.w / 2;
    const centerY = rect.y + rect.h / 2;

    const fromX = west || east ? rect.w + (west ? -dx : dx) : -Infinity;
    const fromY = north || south ? (rect.h + (north ? -dy : dy)) * ratio : -Infinity;
    const roomX = east ? width - rect.x : west ? rect.x + rect.w : 2 * Math.min(centerX, width - centerX);
    const roomY = south ? height - rect.y : north ? rect.y + rect.h : 2 * Math.min(centerY, height - centerY);

    const maxW = Math.min(roomX, roomY * ratio);
    const minW = Math.min(Math.max(minSize, minSize * ratio), maxW);
    const w = clamp(Math.max(fromX, fromY), minW, maxW);
    const h = w / ratio;
    return {
        x: east ? rect.x : west ? rect.x + rect.w - w : centerX - w / 2,
        y: south ? rect.y : north ? rect.y + rect.h - h : centerY - h / 2,
        w,
        h
    };
}

// Returns a resize handle ('nw', 'e', ...), 'move', or null when outside.
// The inner reach shrinks with the rect so small crops can still be moved.
export function hitTestRect(rect, px, py, reach) {
    const innerX = Math.min(reach, rect.w / 3);
    const innerY = Math.min(reach, rect.h / 3);
    const fromLeft = px - rect.x;
    const fromTop = py - rect.y;
    const fromRight = rect.x + rect.w - px;
    const fromBottom = rect.y + rect.h - py;
    if (Math.min(fromLeft, fromTop, fromRight, fromBottom) < -reach) return null;

    let handle = '';
    if (fromTop <= innerY) handle += 'n';
    else if (fromBottom <= innerY) handle += 's';
    if (fromLeft <= innerX) handle += 'w';
    else if (fromRight <= innerX) handle += 'e';
    return handle || 'move';
}

// Size of the image content (without padding) used for the final export.
// SVGs are rasterised for the target, raster images keep their own detail and
// are only scaled up when the target needs more pixels.
export function getExportContentSize(cropped, exportWidth, exportHeight, { isSVG, allowUpscale }) {
    const target = fitWithin(cropped.w, cropped.h, exportWidth * 0.8, exportHeight * 0.8);
    if (isSVG) return target;
    return allowUpscale && target.w > cropped.w ? target : { w: cropped.w, h: cropped.h };
}
