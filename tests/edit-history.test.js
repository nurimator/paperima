import test from 'node:test';
import assert from 'node:assert/strict';
import { EditHistory } from '../src/modules/edit-history.js';

// A document with a single value; entries hold the value to put back.
function setup(options) {
    const doc = { value: 0 };
    const history = new EditHistory((entry) => {
        const inverse = { value: doc.value, cost: entry.cost };
        doc.value = entry.value;
        return inverse;
    }, options);
    const set = (value, cost = 1) => {
        history.push({ value: doc.value, cost });
        doc.value = value;
    };
    return { doc, history, set };
}

test('undo and redo walk through every step', () => {
    const { doc, history, set } = setup();
    [1, 2, 3].forEach((v) => set(v));
    history.undo();
    history.undo();
    assert.equal(doc.value, 1);
    history.redo();
    assert.equal(doc.value, 2);
    history.undo();
    history.undo();
    assert.equal(doc.value, 0);
    assert.equal(history.undo(), false);
    assert.equal(history.hasChanges, false);
});

test('a new step clears redo', () => {
    const { doc, history, set } = setup();
    set(1);
    history.undo();
    set(5);
    assert.equal(history.redo(), false);
    assert.equal(doc.value, 5);
});

test('old steps are dropped over the entry or cost limit', () => {
    const byCount = setup({ maxEntries: 2 });
    [1, 2, 3].forEach((v) => byCount.set(v));
    while (byCount.history.undo());
    assert.equal(byCount.doc.value, 1);
    assert.equal(byCount.history.hasChanges, true);

    const byCost = setup({ maxCost: 10 });
    byCost.set(1, 6);
    byCost.set(2, 6);
    while (byCost.history.undo());
    assert.equal(byCost.doc.value, 1);
});

test('the newest step is kept even when it exceeds the budget', () => {
    const { doc, history, set } = setup({ maxCost: 10 });
    set(1, 100);
    assert.equal(history.undo(), true);
    assert.equal(doc.value, 0);
});
