// Undo/redo stacks of reversible entries. `swap(entry)` must apply an entry and
// return the entry that reverts it, so each step stores only one copy of the
// pixels it touched. Oldest steps are dropped once the pixel budget is used.
export class EditHistory {
    constructor(swap, { maxEntries = 50, maxCost = 24_000_000 } = {}) {
        this.swap = swap;
        this.maxEntries = maxEntries;
        this.maxCost = maxCost;
        this.undoStack = [];
        this.redoStack = [];
        this.trimmed = false;
    }

    get canUndo() { return this.undoStack.length > 0; }
    get canRedo() { return this.redoStack.length > 0; }
    // Trimmed steps cannot be undone, so the result still differs from the start.
    get hasChanges() { return this.canUndo || this.trimmed; }

    push(entry) {
        this.undoStack.push(entry);
        this.redoStack = [];
        let total = this.undoStack.reduce((sum, e) => sum + (e.cost || 0), 0);
        while (this.undoStack.length > 1 &&
            (this.undoStack.length > this.maxEntries || total > this.maxCost)) {
            total -= this.undoStack.shift().cost || 0;
            this.trimmed = true;
        }
    }

    undo() {
        if (!this.canUndo) return false;
        this.redoStack.push(this.swap(this.undoStack.pop()));
        return true;
    }

    redo() {
        if (!this.canRedo) return false;
        this.undoStack.push(this.swap(this.redoStack.pop()));
        return true;
    }
}
