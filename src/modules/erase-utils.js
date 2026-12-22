// Fraction of the tolerance that is erased completely. The remaining band
// fades out so erased areas get soft edges instead of jagged ones.
const SOLID_TOLERANCE = 0.85;

// Find the pixels whose RGB distance to the pixel at (x, y) is within
// `tolerance`. With `contiguous`, only pixels connected to that point count.
// Returns the erase strength of every pixel plus the bounds of the match, or
// null when the point is outside the image or fully transparent.
export function matchColor({ data, width, height }, x, y, tolerance, contiguous = false) {
    const px = Math.floor(x);
    const py = Math.floor(y);
    if (!(px >= 0 && py >= 0 && px < width && py < height)) return null;

    const start = py * width + px;
    if (data[start * 4 + 3] === 0) return null;
    const r = data[start * 4];
    const g = data[start * 4 + 1];
    const b = data[start * 4 + 2];

    const solid = tolerance * SOLID_TOLERANCE;
    const solidSq = solid * solid;
    const toleranceSq = tolerance * tolerance;
    const strengthAt = (i) => {
        const o = i * 4;
        if (data[o + 3] === 0) return 0;
        const dr = data[o] - r;
        const dg = data[o + 1] - g;
        const db = data[o + 2] - b;
        const distSq = dr * dr + dg * dg + db * db;
        if (distSq <= solidSq) return 255;
        if (distSq >= toleranceSq) return 0;
        return Math.round(255 * (tolerance - Math.sqrt(distSq)) / (tolerance - solid));
    };

    const strength = new Uint8ClampedArray(width * height);
    let minX = px, maxX = px, minY = py, maxY = py;
    const mark = (i, value, cx, cy) => {
        strength[i] = value;
        if (cx < minX) minX = cx;
        if (cx > maxX) maxX = cx;
        if (cy < minY) minY = cy;
        if (cy > maxY) maxY = cy;
    };

    if (contiguous) {
        const stack = [start];
        mark(start, 255, px, py);
        const visit = (i, cx, cy) => {
            if (strength[i] !== 0) return;
            const value = strengthAt(i);
            if (value === 0) return;
            mark(i, value, cx, cy);
            stack.push(i);
        };
        while (stack.length > 0) {
            const i = stack.pop();
            const cx = i % width;
            const cy = (i - cx) / width;
            if (cx > 0) visit(i - 1, cx - 1, cy);
            if (cx < width - 1) visit(i + 1, cx + 1, cy);
            if (cy > 0) visit(i - width, cx, cy - 1);
            if (cy < height - 1) visit(i + width, cx, cy + 1);
        }
    } else {
        for (let cy = 0, i = 0; cy < height; cy++) {
            for (let cx = 0; cx < width; cx++, i++) {
                const value = strengthAt(i);
                if (value !== 0) mark(i, value, cx, cy);
            }
        }
    }

    return { strength, bounds: { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 } };
}
