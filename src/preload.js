const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electron', {
    selectDirectory: () => ipcRenderer.invoke('select-directory'),
    exportPhotos: (data) => ipcRenderer.invoke('export-photos', data),
    revealInExplorer: (data) => ipcRenderer.invoke('reveal-in-explorer', data),
    openSelectedFolder: (data) => ipcRenderer.invoke('open-selected-folder', data),
    openExternal: (url) => ipcRenderer.invoke('open-external', url),
    onAuthCallback: (callback) => {
        const subscription = (event, url) => callback(url);
        ipcRenderer.on('auth-callback', subscription);
        return () => ipcRenderer.removeListener('auth-callback', subscription);
    }
});
