// Non-destructive image edits. The imported image is never modified; an edit is
//   { crop: fractional rect | null, mask: canvas | null }
// where the mask covers the whole uncropped image and its alpha is the amount
// erased. Preview and export both go through renderEditedImage(), so what is
// edited is exactly what gets exported.
import { state } from './state.js';
import { requestRedraw, setIsCacheGenerationNeeded } from './renderer.js';
import { cropToPixels, fitWithin } from './edit-geometry.js';

const PREVIEW_MAX_SIZE = 800;
// Transparent margin around the content, leaving room for torn edges.
const PADDING_RATIO = 0.25;

export function createCanvas(width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas;
}

export function getCroppedPixels(source, edit) {
    return cropToPixels(edit?.crop, source.width, source.height);
}

// Draw the source with its edit applied at `size`, surrounded by the padding.
export function renderEditedImage(source, edit, size) {
    const crop = getCroppedPixels(source, edit);
    const padX = Math.round(size.w * PADDING_RATIO);
    const padY = Math.round(size.h * PADDING_RATIO);
    const canvas = createCanvas(size.w + padX * 2, size.h + padY * 2);
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(source, crop.x, crop.y, crop.w, crop.h, padX, padY, size.w, size.h);

    const mask = edit?.mask;
    if (mask) {
        const scaleX = mask.width / source.width;
        const scaleY = mask.height / source.height;
        ctx.globalCompositeOperation = 'destination-out';
        ctx.drawImage(
            mask,
            crop.x * scaleX, crop.y * scaleY, crop.w * scaleX, crop.h * scaleY,
            padX, padY, size.w, size.h
        );
    }
    return canvas;
}

// Store an edit (null removes every edit) and rebuild the preview image.
export function setImageEdit(edit) {
    const image = state.object.image;
    if (!image.originalElement) return;
    const crop = getCroppedPixels(image.originalElement, edit);
    const size = fitWithin(crop.w, crop.h, PREVIEW_MAX_SIZE, PREVIEW_MAX_SIZE, image.isSVG);
    image.edit = edit;
    image.element = renderEditedImage(image.originalElement, edit, size);
    // Set even while torn edges are off, so turning them on never shows old edges.
    setIsCacheGenerationNeeded(true);
    requestRedraw();
}
