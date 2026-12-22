import { state, setAnimationStartTime, setPauseStartTime } from './state.js';
import { requestRedraw } from './renderer.js';
import { updateUIFromState, updatePlayPauseButton } from './ui-sync.js';
import { setImageEdit } from './image-edit.js';
import { DEFAULT_OBJECT_STATE } from './constants.js';

export function handleImageFile(file, target) {
    if (!file || !file.type.startsWith('image/')) return;

    const isSVG = file.type === 'image/svg+xml';
    const reader = new FileReader();
    reader.onload = (event) => {
        const highResImg = new Image();
        highResImg.onload = () => {
            if (target === 'background') {
                if (isSVG) {
                    const previewRes = parseInt(state.previewResolution) || 540;
                    const aspectRatio = highResImg.width / highResImg.height;
                    let targetWidth, targetHeight;
                    if (aspectRatio > 1) {
                        targetWidth = previewRes * aspectRatio;
                        targetHeight = previewRes;
                    } else {
                        targetWidth = previewRes;
                        targetHeight = previewRes / aspectRatio;
                    }

                    const svgCanvas = document.createElement('canvas');
                    const svgCtx = svgCanvas.getContext('2d');
                    svgCanvas.width = targetWidth;
                    svgCanvas.height = targetHeight;
                    svgCtx.drawImage(highResImg, 0, 0, targetWidth, targetHeight);

                    const scaledImg = new Image();
                    scaledImg.onload = () => {
                        state.background.element = scaledImg;
                        state.background.file = file;
                        updateUIFromState();
                        requestRedraw();
                    };
                    scaledImg.src = svgCanvas.toDataURL();
                } else {
                    state.background.element = highResImg;
                    state.background.file = file;
                    updateUIFromState();
                    requestRedraw();
                }
                return;
            }

            Object.assign(state.object.image, { originalElement: highResImg, file, isSVG });
            state.object.eraser = { ...DEFAULT_OBJECT_STATE.eraser };
            setImageEdit(null);

            state.object.animation.isPlaying = true;
            setAnimationStartTime(performance.now());
            setPauseStartTime(0);
            state.object.paperFoldOverlay.lastImageSwitchTime = performance.now();
            updatePlayPauseButton();
            updateUIFromState();
        };
        highResImg.onerror = () => {
            console.error(`Gagal memuat gambar ${target}`);
        };
        highResImg.src = event.target.result;
    };
    reader.readAsDataURL(file);
}

export function setupDropZone(zoneId, inputId, target) {
    const dropZone = document.getElementById(zoneId);
    const input = document.getElementById(inputId);
    if (!dropZone || !input) return;
    input.addEventListener('change', (e) => handleImageFile(e.target.files[0], target));
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, (e) => { e.preventDefault(); e.stopPropagation(); });
        document.body.addEventListener(eventName, (e) => { e.preventDefault(); e.stopPropagation(); });
    });
    ['dragenter', 'dragover'].forEach(eventName => dropZone.addEventListener(eventName, () => dropZone.classList.add('drag-over')));
    ['dragleave', 'drop'].forEach(eventName => dropZone.addEventListener(eventName, () => dropZone.classList.remove('drag-over')));
    dropZone.addEventListener('drop', (e) => {
        handleImageFile(e.dataTransfer.files[0], target);
        input.files = e.dataTransfer.files;
    });
}
