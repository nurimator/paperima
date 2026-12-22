import test from 'node:test';
import assert from 'node:assert/strict';
import {
    cropToPixels, fitWithin, getExportContentSize, getWorkSize, hitTestRect,
    isFullRect, moveRect, pixelsToCrop, ratioRect, rectFromPoints, resizeRect, resizeRectWithRatio
} from '../src/modules/edit-geometry.js';

const W = 400;
const H = 300;
const rect = { x: 100, y: 100, w: 100, h: 80 };

test('fitWithin keeps the aspect ratio and only upscales when allowed', () => {
    assert.deepEqual(fitWithin(1600, 800, 800), { w: 800, h: 400 });
    assert.deepEqual(fitWithin(100, 50, 800), { w: 800, h: 400 });
    assert.deepEqual(fitWithin(100, 50, 800, 800, false), { w: 100, h: 50 });
    assert.deepEqual(fitWithin(5000, 1, 800), { w: 800, h: 1 });
});

test('getWorkSize clamps the long side', () => {
    assert.deepEqual(getWorkSize(8000, 4000), { w: 2048, h: 1024 });
    assert.deepEqual(getWorkSize(100, 200), { w: 512, h: 1024 });
    assert.deepEqual(getWorkSize(1500, 1000), { w: 1500, h: 1000 });
});

test('crop converts between pixels and fractions without drifting', () => {
    const px = { x: 37, y: 11, w: 201, h: 97 };
    assert.deepEqual(cropToPixels(pixelsToCrop(px, W, H), W, H), px);
    assert.equal(pixelsToCrop({ x: 0, y: 0, w: W, h: H }, W, H), null);
    assert.deepEqual(cropToPixels(null, W, H), { x: 0, y: 0, w: W, h: H });
});

test('cropToPixels always returns at least one pixel inside the image', () => {
    assert.deepEqual(cropToPixels({ x: 1, y: 1, w: 0, h: 0 }, W, H), { x: W - 1, y: H - 1, w: 1, h: 1 });
});

test('rectFromPoints works in every drag direction and stays inside', () => {
    assert.deepEqual(rectFromPoints({ x: 50, y: 60 }, { x: 10, y: 20 }, W, H), { x: 10, y: 20, w: 40, h: 40 });
    assert.deepEqual(rectFromPoints({ x: -50, y: -5 }, { x: 999, y: 999 }, W, H), { x: 0, y: 0, w: W, h: H });
});

test('moveRect keeps the size at the borders', () => {
    assert.deepEqual(moveRect(rect, -999, 999, W, H), { x: 0, y: 220, w: 100, h: 80 });
});

test('resizeRect stops at the minimum size instead of flipping', () => {
    assert.deepEqual(resizeRect(rect, 'e', -999, 0, W, H, 16), { x: 100, y: 100, w: 16, h: 80 });
    assert.deepEqual(resizeRect(rect, 'nw', 999, 999, W, H, 16), { x: 184, y: 164, w: 16, h: 16 });
});

test('resizeRect stops at the image border and leaves other edges alone', () => {
    assert.deepEqual(resizeRect(rect, 'se', 999, 999, W, H, 16), { x: 100, y: 100, w: 300, h: 200 });
    assert.deepEqual(resizeRect(rect, 'w', -999, 50, W, H, 16), { x: 0, y: 100, w: 200, h: 80 });
});

test('hitTestRect finds corners, edges, inside and outside', () => {
    assert.equal(hitTestRect(rect, 98, 98, 12), 'nw');
    assert.equal(hitTestRect(rect, 205, 183, 12), 'se');
    assert.equal(hitTestRect(rect, 150, 100, 12), 'n');
    assert.equal(hitTestRect(rect, 150, 140, 12), 'move');
    assert.equal(hitTestRect(rect, 80, 140, 12), null);
});

test('hitTestRect still allows moving a crop smaller than the handles', () => {
    assert.equal(hitTestRect({ x: 0, y: 0, w: 18, h: 18 }, 9, 9, 24), 'move');
});

test('isFullRect', () => {
    assert.equal(isFullRect({ x: 0, y: 0, w: W, h: H }, W, H), true);
    assert.equal(isFullRect({ x: 1, y: 0, w: W - 1, h: H }, W, H), false);
});

test('export keeps raster detail and only upscales small images', () => {
    const big = { w: 4000, h: 3000 };
    const small = { w: 100, h: 100 };
    assert.deepEqual(getExportContentSize(big, 1920, 1080, { isSVG: false, allowUpscale: true }), big);
    assert.deepEqual(getExportContentSize(small, 1920, 1080, { isSVG: false, allowUpscale: true }), { w: 864, h: 864 });
    assert.deepEqual(getExportContentSize(small, 1280, 720, { isSVG: false, allowUpscale: false }), small);
    assert.deepEqual(getExportContentSize(small, 1280, 720, { isSVG: true, allowUpscale: false }), { w: 576, h: 576 });
});

const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} != ${expected}`);

test('ratioRect is the largest fitting rect, close to the old center', () => {
    assert.deepEqual(ratioRect({ x: 0, y: 0, w: W, h: H }, 1, W, H), { x: 50, y: 0, w: 300, h: 300 });
    assert.deepEqual(ratioRect({ x: 0, y: 0, w: 20, h: 20 }, 1, W, H), { x: 0, y: 0, w: 300, h: 300 });
    assert.deepEqual(ratioRect({ x: 0, y: 0, w: W, h: H }, 2, W, H), { x: 0, y: 50, w: 400, h: 200 });
});

test('rectFromPoints can lock the ratio in every direction', () => {
    assert.deepEqual(rectFromPoints({ x: 100, y: 100 }, { x: 160, y: 110 }, W, H, 2), { x: 100, y: 100, w: 60, h: 30 });
    assert.deepEqual(rectFromPoints({ x: 100, y: 100 }, { x: 0, y: 90 }, W, H, 1), { x: 0, y: 0, w: 100, h: 100 });
});

test('resizeRectWithRatio keeps ratio, bounds, minimum and the opposite side', () => {
    const start = { x: 100, y: 100, w: 100, h: 50 };
    for (const handle of ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw']) {
        for (const [dx, dy] of [[999, 999], [-999, -999], [13, -7], [-20, 31]]) {
            const r = resizeRectWithRatio(start, handle, dx, dy, W, H, 16, 2);
            close(r.w / r.h, 2);
            assert.ok(r.x >= -1e-9 && r.y >= -1e-9 && r.x + r.w <= W + 1e-9 && r.y + r.h <= H + 1e-9, handle);
            assert.ok(r.w >= 16 && r.h >= 16, handle);
            if (handle.includes('e')) close(r.x, 100);
            if (handle.includes('w')) close(r.x + r.w, 200);
            if (handle.includes('s')) close(r.y, 100);
            if (handle.includes('n')) close(r.y + r.h, 150);
        }
    }
});
