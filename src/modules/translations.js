const APP_VERSION = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'dev';

export const translations = {
    'en': {
        settings: 'Settings', export: 'Export', canvas: 'Canvas', previewAspectRatio: 'Aspect Ratio',
        canvasResolution: 'Resolution', solidBackgroundColor: 'Solid Background Color', backgroundImage: 'Background Image',
        dropImagePrompt: '<span class="desktop-only">Drop Image Here<br>- or -<br></span>Click to Import Image', backgroundTransform: 'Background Transform',
        resetBackgroundTransformTitle: 'Reset Background Transform', backgroundMode: 'Background Mode', fill: 'Fill',
        stretch: 'Stretch', backgroundSize: 'Background Size (%)', offsetX: 'Offset X (%)', offsetY: 'Offset Y (%)',
        backgroundColorCorrection: 'Background Color Correction', resetBackgroundColorCorrectionTitle: 'Reset Background Color Correction',
        hue: 'Hue', saturation: 'Saturation', brightness: 'Brightness', colorize: 'Monochrome', backgroundBlur: 'Background Blur',
        resetBackgroundBlurTitle: 'Reset Background Blur', intensity: 'Intensity', backgroundVignette: 'Background Vignette',
        resetBackgroundVignetteTitle: 'Reset Background Vignette', opacity: 'Opacity', radius: 'Radius', feather: 'Feather',
        vignetteColor: 'Vignette Color', objectImage: 'Object Image', transform: 'Transform', resetTransformTitle: 'Reset Transform',
        imageSize: 'Image Size (%)', tornEdges: 'Torn Edges', resetTornEdgesTitle: 'Reset Torn Edges', thickness: 'Thickness',
        roughness: 'Roughness', detail: 'Detail', paperTexture: 'Paper Texture',
        resetPaperTextureTitle: 'Reset Paper Texture', speedFps: 'Speed', dropShadow: 'Drop Shadow',
        resetDropShadowTitle: 'Reset Drop Shadow', offset: 'Offset', blur: 'Blur', color: 'Color', movement: 'Movement',
        resetMovementTitle: 'Reset Movement', controlMode: 'Control Mode', simple: 'Simple', advanced: 'Advanced', speed: 'Speed',
        strength: 'Strength', rotationSpeed: 'Rotation Speed', rotationStrength: 'Rotation Strength',
        positionSpeedX: 'Position Speed X', positionSpeedY: 'Position Speed Y', positionStrengthX: 'Position Strength X',
        positionStrengthY: 'Position Strength Y', colorCorrection: 'Color Correction', resetColorCorrectionTitle: 'Reset Color Correction',
        language: 'Language', displayMode: 'Display Mode', auto: 'Auto', mobile: 'Mobile (Force)', desktop: 'Desktop (Force)',
        uiSize: 'UI Size', compact: 'Compact', normal: 'Normal', spacious: 'Spacious', appInfo: `Paperima v${APP_VERSION}`,
        resetAll: 'Reset All', exportSettings: 'Export Settings', exportFormat: 'Export Format',
        videoWebm: 'Video (.webm)', imagePng: 'Image (.png)', imageJpg: 'Image (.jpg)',
        fps: 'FPS', duration: 'Duration (seconds)', transparentBackground: 'Transparent Background',
        imageQuality: 'Image Quality', fileName: 'File Name', cancel: 'Cancel', startExport: 'Start Export',
        exportingVideo: 'Exporting Video...', exportingImage: 'Exporting Image...',
        exportingVideoWait: 'Please wait and do not close this window.', confirmResetTitle: 'Confirm Reset',
        confirmResetMessage: 'Are you sure you want to reset all settings to their default values?',
        deleteImportedImages: 'Delete imported images', continue: 'Continue', notificationWarnUpload: 'Please upload an image first!',
        notificationWarnObject: 'Please upload an object image first!',
        tabTitleBackground: 'Background Settings', tabTitleObject: 'Object Settings', tabTitleAnimasi: 'Animation Settings', tabTitleInfo: 'Preferences',
        activeObject: 'Active Object', animationObject: 'Object Animation', easing: 'Easing', linear: 'Linear', easeIn: 'Ease In',
        easeOut: 'Ease Out', backIn: 'Back In', backOut: 'Back Out', instant: 'Instant', easeInOut: 'Ease In Out', backInOut: 'Back In Out',
        keyframeProperties: 'Keyframe Properties', rotation: 'Rotation', easingToNext: 'Easing to Next', keyframeAnim: 'Paper Animation', animNone: 'None', animOpen: 'Open', animClose: 'Close',
        addKeyframe: 'Add Keyframe', keyframePropertiesTitle: 'Keyframe Properties #',
        openAnim: 'Paper Unfolding Animation', closeAnim: 'Paper Folding Animation', timeline: 'Timeline',
        Info: 'Guides', sourceCode: 'Source Code', license: 'License', supportCreator: 'Support Creator', installApp: 'Install App', appInstalled: 'Installed',
        licenseTitle: 'GNU Affero General Public License v3.0',
        licenseContent: `
<div class="text-sm text-slate-300 space-y-4">
    <div>
        <h4 class="font-semibold text-slate-200 mb-2">You May:</h4>
        <p class="text-slate-400">You may use, modify, and distribute this software for both personal and commercial purposes.</p>
    </div>
    <div>
        <h4 class="font-semibold text-slate-200 mb-2">You Must:</h4>
        <p class="text-slate-400">You must include a copy of the license and copyright notices, and state any changes you have made. Any distribution must remain under the AGPLv3 license. If you provide the program as a network service, you are required to provide its source code to users.</p>
    </div>
    <div>
        <h4 class="font-semibold text-slate-200 mb-2">You May Not:</h4>
        <p class="text-slate-400">You may not add sublicenses or additional restrictions. You also cannot hold the original author liable for any issues arising from the use of this software.</p>
    </div>
    <div>
        <h4 class="font-semibold text-slate-200 mb-2">User Content:</h4>
        <p class="text-slate-400">This license does not apply to content you generate using the software, such as images or videos. The full rights to such content belong to you. Therefore, any risks or liabilities arising from the content you create are your sole responsibility as the user.</p>
    </div>
</div>
                `,
        licenseViewFull: 'View Full License',
        resetPreferences: 'Reset Preferences', preparingExportCanvas: 'Preparing export canvas...',
        confirmResetPrefsTitle: 'Confirm Preferences Reset', completing: 'Completing',
        accentColor: 'Accent Color', previewResolution: 'Preview Resolution', debugScreen: 'Debug Screen',
        appDescription: 'Paperima is a web-based application that allows users to add paper effects to images. Users can access and use this application offline because all processing is done directly on their device, ensuring user data remains secure.',
        appDescription2: 'This application was created by Nurhidayat (a.k.a. nurimator). Paperima is completely free and open source. Donations are very helpful to keep the app available for everyone.',
        displayModeWarning: 'Warning: Forcing a display mode may break layout or functionality if it doesn\'t match your screen size.',
        previewResolutionWarning: 'Preview resolution does not affect the final export resolution.',
        dropShadowTooltip: 'We recommend turning off drop shadow when exporting for a greenscreen. <a href="#" target="_blank" class="text-blue-400 hover:underline">Learn more</a>',
        confirmResetPrefsMessage: 'Are you sure you want to reset language, display mode, and UI size to their defaults?',
        infoLink: 'https://dayverse.id/en/docs/?q=paperima',
        supportLink: 'https://dayverse.id/en/donate/',
        openEditor: 'Edit Image', editImageTitle: 'Edit Image', editApply: 'Apply', editCancel: 'Cancel',
        editPanelDescription: 'Erase, restore, or crop the image. The original image is kept, so edits can be changed at any time.',
        brushMode: 'Erase', restoreMode: 'Restore', colorMode: 'Color',
        cropMode: 'Crop', editTitleBrush: 'Erase with brush', editTitleRestore: 'Restore',
        editTitleColor: 'Erase by color', editTitleCrop: 'Crop image', editHintBrush: 'Drag over the parts you want to remove.',
        editHintRestore: 'Drag over erased parts to bring them back.', editHintColor: 'Click the color you want to remove, such as the background.', editHintCrop: 'Drag the corners or edges of the frame. Drag inside to move it.',
        brushSize: 'Brush size', colorTolerance: 'Color tolerance', colorToleranceHelp: 'Higher values also remove similar colors.',
        contiguousOnly: 'Connected area only', contiguousHelp: 'Keeps the same color elsewhere in the image.', cropRatio: 'Aspect ratio',
        cropFree: 'Free', cropSize: 'Result size', cropReset: 'Reset crop',
        editReset: 'Reset', editUndoTitle: 'Undo (Ctrl+Z)',
        editRedoTitle: 'Redo (Ctrl+Shift+Z)', resetEditTitle: 'Remove all edits', editZoomIn: 'Zoom in (+)',
        editZoomOut: 'Zoom out (-)', editZoomFit: 'Fit to view (0)', keyZoom: 'Zoom',
        keyPan: 'Pan', keyScroll: 'Scroll', keySpaceDrag: 'Space + drag',
        confirmDiscardEditTitle: 'Discard edits?', confirmDiscardEditMessage: 'Changes you have not applied will be lost.',
        confirmResetEditTitle: 'Remove all edits?', confirmResetEditMessage: 'The image will return to how it was when imported.'
    },
    'id': {
        settings: 'Pengaturan', export: 'Ekspor', canvas: 'Kanvas', previewAspectRatio: 'Aspek Rasio',
        canvasResolution: 'Resolusi', solidBackgroundColor: 'Warna Latar Belakang Solid', backgroundImage: 'Gambar Latar Belakang',
        dropImagePrompt: '<span class="desktop-only">Jatuhkan Gambar Disini<br>- atau -<br></span>Tekan untuk Impor Gambar', backgroundTransform: 'Transformasi Latar',
        resetBackgroundTransformTitle: 'Reset Transformasi Latar', backgroundMode: 'Mode Latar', fill: 'Isi',
        stretch: 'Regangkan', backgroundSize: 'Ukuran Latar (%)', offsetX: 'Offset X (%)', offsetY: 'Offset Y (%)',
        backgroundColorCorrection: 'Koreksi Warna Latar', resetBackgroundColorCorrectionTitle: 'Reset Koreksi Warna Latar',
        hue: 'Hue', saturation: 'Saturasi', brightness: 'Kecerahan', colorize: 'Monokrom', backgroundBlur: 'Blur Latar',
        resetBackgroundBlurTitle: 'Reset Blur Latar', intensity: 'Intensitas', backgroundVignette: 'Vinyet Latar',
        resetBackgroundVignetteTitle: 'Reset Vinyet Latar', opacity: 'Opasitas', radius: 'Radius', feather: 'Feather',
        vignetteColor: 'Warna Vinyet', objectImage: 'Gambar Objek', transform: 'Transformasi', resetTransformTitle: 'Reset Transformasi',
        imageSize: 'Ukuran Gambar (%)', tornEdges: 'Pinggiran Sobek', resetTornEdgesTitle: 'Reset Pinggiran Sobek', thickness: 'Ketebalan',
        roughness: 'Kekasaran', detail: 'Detail', paperTexture: 'Tekstur Kertas',
        resetPaperTextureTitle: 'Reset Tekstur Kertas', speedFps: 'Kecepatan', dropShadow: 'Bayangan',
        resetDropShadowTitle: 'Reset Bayangan', offset: 'Offset', blur: 'Blur', color: 'Warna', movement: 'Gerakan',
        resetMovementTitle: 'Reset Gerakan', controlMode: 'Mode Kontrol', simple: 'Simpel', advanced: 'Lengkap', speed: 'Kecepatan',
        strength: 'Kekuatan', rotationSpeed: 'Kecepatan Rotasi', rotationStrength: 'Kekuatan Rotasi',
        positionSpeedX: 'Kecepatan Posisi X', positionSpeedY: 'Kecepatan Posisi Y', positionStrengthX: 'Kekuatan Posisi X',
        positionStrengthY: 'Kekuatan Posisi Y', colorCorrection: 'Koreksi Warna', resetColorCorrectionTitle: 'Reset Koreksi Warna',
        language: 'Bahasa', displayMode: 'Mode Tampilan', auto: 'Otomatis', mobile: 'Seluler (Paksa)', desktop: 'Desktop (Paksa)',
        uiSize: 'Ukuran UI', compact: 'Sempit', normal: 'Normal', spacious: 'Lebar', appInfo: `Paperima v${APP_VERSION}`,
        resetAll: 'Reset Semua', exportSettings: 'Pengaturan Ekspor', exportFormat: 'Format Ekspor',
        videoWebm: 'Video (.webm)', imagePng: 'Gambar (.png)', imageJpg: 'Gambar (.jpg)',
        fps: 'FPS', duration: 'Durasi (detik)', transparentBackground: 'Latar Belakang Transparan',
        imageQuality: 'Kualitas Gambar', fileName: 'Nama File', cancel: 'Batal', startExport: 'Mulai Ekspor',
        exportingVideo: 'Mengekspor Video...', exportingImage: 'Mengekspor Gambar...',
        exportingVideoWait: 'Harap tunggu dan jangan tutup jendela ini.', confirmResetTitle: 'Konfirmasi Reset',
        confirmResetMessage: 'Apakah Anda yakin ingin mereset semua pengaturan ke nilai default?',
        deleteImportedImages: 'Hapus gambar yang telah diimpor', continue: 'Lanjutkan', notificationWarnUpload: 'Silakan masukan gambar terlebih dahulu!',
        notificationWarnObject: 'Masukan gambar objek terlebih dahulu!',
        tabTitleBackground: 'Pengaturan Latar', tabTitleObject: 'Pengaturan Objek', tabTitleAnimasi: 'Pengaturan Animasi', tabTitleInfo: 'Preferensi',
        activeObject: 'Objek Aktif', animationObject: 'Animasi Objek', easing: 'Easing', linear: 'Linear', easeIn: 'Ease In',
        easeOut: 'Ease Out', backIn: 'Back In', backOut: 'Back Out', instant: 'Instan', easeInOut: 'Ease In Out', backInOut: 'Back In Out',
        keyframeProperties: 'Properti Keyframe', rotation: 'Rotasi', easingToNext: 'Easing Berikutnya', keyframeAnim: 'Animasi Kertas', animNone: 'Tidak Ada', animOpen: 'Buka', animClose: 'Tutup',
        addKeyframe: 'Tambah Keyframe', keyframePropertiesTitle: 'Properti Keyframe ke-',
        openAnim: 'Animasi Kertas Terbuka', closeAnim: 'Animasi Kertas Tertutup', timeline: 'Timeline',
        Info: 'Panduan', sourceCode: 'Kode Sumber', license: 'Lisensi', supportCreator: 'Dukung Kreator', installApp: 'Instal Aplikasi', appInstalled: 'Terinstal',
        licenseTitle: 'GNU Affero General Public License v3.0',
        licenseContent: `
<div class="text-sm text-slate-300 space-y-4">
    <div>
        <h4 class="font-semibold text-slate-200 mb-2">Anda Diizinkan:</h4>
        <p class="text-slate-400">Anda diizinkan untuk menggunakan, memodifikasi, dan mendistribusikan perangkat lunak ini untuk tujuan pribadi maupun komersial.</p>
    </div>
    <div>
        <h4 class="font-semibold text-slate-200 mb-2">Anda Diwajibkan:</h4>
        <p class="text-slate-400">Anda wajib menyertakan salinan lisensi dan hak cipta, serta menyatakan perubahan yang dibuat. Setiap distribusi harus tetap menggunakan lisensi AGPLv3. Jika Anda menyediakan program sebagai layanan jaringan, Anda wajib menyediakan kode sumbernya.</p>
    </div>
    <div>
        <h4 class="font-semibold text-slate-200 mb-2">Anda Tidak Boleh:</h4>
        <p class="text-slate-400">Anda tidak boleh menambahkan sublisensi atau pembatasan tambahan. Anda juga tidak bisa meminta pertanggungjawaban penulis asli atas masalah yang timbul dari penggunaan perangkat lunak ini.</p>
    </div>
    <div>
        <h4 class="font-semibold text-slate-200 mb-2">Konten Pengguna:</h4>
        <p class="text-slate-400">Lisensi ini tidak berlaku untuk konten yang Anda hasilkan menggunakan perangkat lunak ini, seperti gambar atau video. Hak penuh atas konten tersebut adalah milik Anda. Dengan demikian, segala risiko atau tanggung jawab yang timbul dari konten yang Anda buat sepenuhnya menjadi tanggung jawab Anda sebagai pengguna.</p>
    </div>
</div>
                `,
        licenseViewFull: 'Lihat Lisensi Lengkap',
        resetPreferences: 'Reset Preferensi', preparingExportCanvas: 'Menyiapkan kanvas ekspor...',
        confirmResetPrefsTitle: 'Konfirmasi Reset Preferensi', completing: 'Menyelesaikan',
        accentColor: 'Warna Aksen', previewResolution: 'Resolusi Pratinjau', debugScreen: 'Debug Screen',
        appDescription: 'Aplikasi ini dibuat oleh Nurhidayat (nurimator). Paperima sepenuhnya gratis dan bersifat open source. Donasi sangat membantu untuk menjaga agar aplikasi ini tetap tersedia bagi semua orang.',
        appDescription2: 'Setelah menginstal aplikasi, pengguna dapat menggunakan aplikasi ini secara offline karena seluruh proses dilakukan langsung di perangkat pengguna sehingga data pengguna tetap aman.',
        displayModeWarning: 'Peringatan: Memaksa mode tampilan dapat merusak tata letak atau fungsionalitas jika tidak sesuai dengan ukuran layar Anda.',
        previewResolutionWarning: 'Resolusi pratinjau tidak memengaruhi resolusi ekspor.',
        dropShadowTooltip: 'Kami menyarankan dropshadow dimatikan jika ekspor sebagai greenscreen. <a href="#" target="_blank" class="text-blue-400 hover:underline">Pelajari selengkapnya</a>',
        confirmResetPrefsMessage: 'Apakah Anda yakin ingin mereset bahasa, mode tampilan, dan ukuran UI ke nilai default?',
        infoLink: 'https://dayverse.id/id/docs/?q=paperima',
        supportLink: 'https://dayverse.id/id/donate/',
        openEditor: 'Edit Gambar', editImageTitle: 'Edit Gambar', editApply: 'Terapkan', editCancel: 'Batal',
        editPanelDescription: 'Hapus, pulihkan, atau pangkas gambar. Gambar asli tetap disimpan sehingga hasil edit bisa diubah kapan saja.',
        brushMode: 'Hapus', restoreMode: 'Pulihkan', colorMode: 'Warna',
        cropMode: 'Pangkas', editTitleBrush: 'Hapus dengan kuas', editTitleRestore: 'Pulihkan',
        editTitleColor: 'Hapus berdasarkan warna', editTitleCrop: 'Pangkas gambar', editHintBrush: 'Seret pada bagian yang ingin dihapus.',
        editHintRestore: 'Seret pada bagian yang terhapus untuk memunculkannya kembali.', editHintColor: 'Klik warna yang ingin dihapus, misalnya latar belakang.', editHintCrop: 'Seret sudut atau sisi bingkai. Seret di dalam untuk memindahkannya.',
        brushSize: 'Ukuran kuas', colorTolerance: 'Toleransi warna', colorToleranceHelp: 'Nilai tinggi ikut menghapus warna yang mirip.',
        contiguousOnly: 'Hanya area terhubung', contiguousHelp: 'Warna yang sama di tempat lain tetap ada.', cropRatio: 'Rasio aspek',
        cropFree: 'Bebas', cropSize: 'Ukuran hasil', cropReset: 'Reset pangkasan',
        editReset: 'Reset', editUndoTitle: 'Urungkan (Ctrl+Z)',
        editRedoTitle: 'Ulangi (Ctrl+Shift+Z)', resetEditTitle: 'Hapus semua editan', editZoomIn: 'Perbesar (+)',
        editZoomOut: 'Perkecil (-)', editZoomFit: 'Paskan ke layar (0)', keyZoom: 'Zoom',
        keyPan: 'Geser', keyScroll: 'Scroll', keySpaceDrag: 'Spasi + seret',
        confirmDiscardEditTitle: 'Buang hasil edit?', confirmDiscardEditMessage: 'Perubahan yang belum diterapkan akan hilang.',
        confirmResetEditTitle: 'Hapus semua editan?', confirmResetEditMessage: 'Gambar akan kembali seperti saat pertama diimpor.'
    }
};

export function updateUIText(lang) {
    const translationMap = translations[lang] || translations['en'];
    document.querySelectorAll('[data-translate-key]').forEach(el => {
        const key = el.dataset.translateKey;
        if (translationMap[key]) {
            if (key === 'dropImagePrompt' || key === 'appDescription2' || key === 'dropShadowTooltip' || key === 'licenseContent') {
                el.innerHTML = translationMap[key];
            } else {
                el.textContent = translationMap[key];
            }
        }
    });
    document.querySelectorAll('[data-translate-key-title]').forEach(el => {
        const key = el.dataset.translateKeyTitle;
        if (translationMap[key]) {
            el.title = translationMap[key];
        }
    });

    document.querySelectorAll('option[data-translate-key]').forEach(option => {
        const key = option.dataset.translateKey;
        if (translationMap[key]) {
            option.textContent = translationMap[key];
        }
    });
}
