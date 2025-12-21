const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electron', {
    selectDirectory: () => ipcRenderer.invoke('select-directory'),
    exportPhotos: (data) => ipcRenderer.invoke('export-photos', data)
});
