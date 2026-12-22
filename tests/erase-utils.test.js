import test from 'node:test';
import assert from 'node:assert/strict';
import { matchColor } from '../src/modules/erase-utils.js';

const COLORS = { W: [255, 255, 255, 255], B: [0, 0, 0, 255], G: [250, 250, 250, 255], _: [0, 0, 0, 0] };

function image(...rows) {
    return {
        width: rows[0].length,
        height: rows.length,
        data: Uint8ClampedArray.from(rows.flatMap((row) => [...row].flatMap((c) => COLORS[c])))
    };
}

const erased = (match) => [...match.strength].map((v) => (v > 0 ? 1 : 0)).join('');

test('matches the color everywhere by default', () => {
    const match = matchColor(image('WWB', 'BBB', 'BWW'), 0, 0, 10);
    assert.equal(erased(match), '110000011');
    assert.deepEqual(match.bounds, { x: 0, y: 0, w: 3, h: 3 });
});

test('contiguous only follows connected pixels', () => {
    const match = matchColor(image('WWB', 'BBB', 'BWW'), 0, 0, 10, true);
    assert.equal(erased(match), '110000000');
    assert.deepEqual(match.bounds, { x: 0, y: 0, w: 2, h: 1 });
});

test('contiguous does not wrap around row ends', () => {
    assert.equal(erased(matchColor(image('BBW', 'WBB'), 2, 0, 10, true)), '001000');
});

test('clicking a transparent pixel does not erase black pixels', () => {
    assert.equal(matchColor(image('_B', 'BB'), 0, 0, 32), null);
});

test('transparent pixels never match', () => {
    assert.equal(erased(matchColor(image('_B', 'BB'), 1, 0, 32)), '0111');
});

test('tolerance 0 matches only the exact color', () => {
    assert.equal(erased(matchColor(image('WG'), 0, 0, 0)), '10');
});

test('erase strength fades near the edge of the tolerance', () => {
    // The distance between W and G is about 8.66.
    assert.equal(matchColor(image('WG'), 0, 0, 20).strength[1], 255);
    const faded = matchColor(image('WG'), 0, 0, 9).strength[1];
    assert.ok(faded > 0 && faded < 255);
});

test('points outside the image are ignored', () => {
    for (const [x, y] of [[-1, 0], [0, -1], [2, 0], [0, 1], [NaN, 0]]) {
        assert.equal(matchColor(image('WW'), x, y, 10), null);
    }
});
