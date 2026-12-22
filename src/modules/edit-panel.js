// Side panel entry points of the image editor.
import { state } from './state.js';
import { setImageEdit } from './image-edit.js';
import { initEditMode, openEditMode, onEditModeClose } from './edit-mode.js';
import { showConfirmationPopup } from './ui-controls.js';

export function initEditPanel() {
    initEditMode();
    onEditModeClose(syncEditPanelUI);

    const openBtn = document.getElementById('open-editor-btn');
    if (openBtn) openBtn.addEventListener('click', () => openEditMode());

    // This shortcut sits inside the file input's label.
    const shortcutBtn = document.getElementById('edit-image-btn');
    if (shortcutBtn) {
        shortcutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            openEditMode();
        });
    }

    const resetBtn = document.getElementById('reset-image-edit-btn');
    if (resetBtn) {
        resetBtn.addEventListener('click', async (e) => {
            e.stopPropagation();
            const { confirmed } = await showConfirmationPopup('confirmResetEditTitle', 'confirmResetEditMessage');
            if (!confirmed) return;
            setImageEdit(null);
            syncEditPanelUI();
        });
    }
}

export function syncEditPanelUI() {
    const { element, edit } = state.object.image;
    const hasImage = !!element;
    document.getElementById('edit-image-btn')?.classList.toggle('hidden', !hasImage);
    document.getElementById('image-edit-accordion')?.classList.toggle('hidden', !hasImage);
    const resetBtn = document.getElementById('reset-image-edit-btn');
    if (resetBtn) resetBtn.disabled = !edit;
}
