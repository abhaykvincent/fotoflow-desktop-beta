const { ipcRenderer } = require('electron');

console.log('--- PRELOAD SCRIPT INITIALIZING (COMPAT MODE) ---');

window.electron = {
    selectDirectory: () => ipcRenderer.invoke('select-directory'),
    exportPhotos: (data) => ipcRenderer.invoke('export-photos', data),
    revealInExplorer: (data) => ipcRenderer.invoke('reveal-in-explorer', data),
    openSelectedFolder: (data) => ipcRenderer.invoke('open-selected-folder', data)
};

console.log('--- PRELOAD SCRIPT LOADED ---');