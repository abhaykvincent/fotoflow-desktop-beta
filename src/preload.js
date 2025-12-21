const { ipcRenderer } = require('electron');

console.log('--- PRELOAD SCRIPT INITIALIZING (COMPAT MODE) ---');

window.electron = {
    selectDirectory: () => ipcRenderer.invoke('select-directory'),
    exportPhotos: (data) => ipcRenderer.invoke('export-photos', data)
};

console.log('--- PRELOAD SCRIPT LOADED ---');