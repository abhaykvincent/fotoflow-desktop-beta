const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs');

function createWindow() {
  const preloadPath = path.join(app.getAppPath(), 'src', 'preload.js');
  console.log('Main process dir:', __dirname);
  console.log('App path:', app.getAppPath());
  console.log('Attempting to load preload from:', preloadPath);
  
  if (!fs.existsSync(preloadPath)) {
    console.error('CRITICAL: Preload script NOT FOUND at:', preloadPath);
  }

  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      preload: path.join(__dirname, 'preload.js')
    }
  });

  // Load the index.html from a url in development
  if (process.env.NODE_ENV === 'development') {
    win.loadURL('http://localhost:8080');
    win.webContents.openDevTools();
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

// IPC Handlers
ipcMain.handle('select-directory', async () => {
  const result = await dialog.showOpenDialog({
    properties: ['openDirectory']
  });
  if (result.canceled) return null;
  return result.filePaths[0];
});

ipcMain.handle('export-photos', async (event, { folderPath, photoNames }) => {
  try {
    const selectedDir = path.join(folderPath, 'Selected');
    if (!fs.existsSync(selectedDir)) {
      await fs.promises.mkdir(selectedDir, { recursive: true });
    }

    const results = {
      success: [],
      failed: [],
      skipped: []
    };

    const allFilesMap = new Map();
    
    // We use a synchronous walk for simplicity in building the map, 
    // but the actual copying is done with promises.
    function walk(dir) {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          if (entry.name !== 'Selected') {
            walk(fullPath);
          }
        } else {
          allFilesMap.set(entry.name.toLowerCase(), fullPath);
        }
      }
    }

    walk(folderPath);

    // Copy files in parallel or sequence. For local files, sequence or small chunks are better.
    await Promise.all(photoNames.map(async (name) => {
      const destPath = path.join(selectedDir, name);
      
      if (fs.existsSync(destPath)) {
        results.skipped.push(name);
        return;
      }

      const sourcePath = allFilesMap.get(name.toLowerCase());
      if (sourcePath) {
        try {
          await fs.promises.copyFile(sourcePath, destPath);
          results.success.push(name);
        } catch (copyErr) {
          console.error(`Failed to copy ${name}:`, copyErr);
          results.failed.push(name);
        }
      } else {
        results.failed.push(name);
      }
    }));

    // Open the folder in native file explorer
    if (results.success.length > 0 || results.skipped.length > 0) {
      shell.openPath(selectedDir);
    }

    return { status: 'success', results };
  } catch (error) {
    console.error('Export error:', error);
    return { status: 'error', message: error.message };
  }
});

ipcMain.handle('reveal-in-explorer', async (event, { fileName, originalPaths }) => {
  try {
    if (!originalPaths || originalPaths.length === 0) return { status: 'error', message: 'No original paths found' };

    for (const folderPath of originalPaths) {
      // 1. Try exact/recursive search in saved path
      let foundPath = fs.existsSync(folderPath) ? findFileRecursive(folderPath, fileName) : null;
      
      // 2. If not found, search in the parent and siblings (one level up)
      if (!foundPath) {
        const parentPath = path.dirname(folderPath);
        if (fs.existsSync(parentPath) && parentPath !== folderPath) {
          foundPath = findFileRecursive(parentPath, fileName);
        }
      }

      if (foundPath) {
        shell.showItemInFolder(foundPath);
        return { status: 'success' };
      }
    }

    return { status: 'error', message: 'File could not be located in the original or nearby folders.' };
  } catch (error) {
    console.error('Reveal error:', error);
    return { status: 'error', message: error.message };
  }
});

ipcMain.handle('open-selected-folder', async (event, { originalPaths, photoNames }) => {
  try {
    if (!originalPaths || originalPaths.length === 0) return { status: 'error', message: 'No paths saved' };

    for (const folderPath of originalPaths) {
      // 1. Check saved folderPath/Selected
      const selectedPath = path.join(folderPath, 'Selected');
      if (fs.existsSync(selectedPath)) {
        // Repair Logic: Check if any selected photos are missing in the folder
        const existingFiles = new Set(fs.readdirSync(selectedPath).map(n => n.toLowerCase()));
        const missingFiles = photoNames.filter(name => !existingFiles.has(name.toLowerCase()));

        if (missingFiles.length > 0) {
          console.log(`Repairing folder: ${missingFiles.length} files missing.`);
          const allFilesMap = new Map();
          function walk(dir) {
            if (!fs.existsSync(dir)) return;
            const entries = fs.readdirSync(dir, { withFileTypes: true });
            for (const entry of entries) {
              const fullPath = path.join(dir, entry.name);
              if (entry.isDirectory()) {
                if (entry.name !== 'Selected') walk(fullPath);
              } else {
                allFilesMap.set(entry.name.toLowerCase(), fullPath);
              }
            }
          }
          walk(folderPath);

          // If some still missing, try parent master (vicinity search)
          if (missingFiles.some(m => !allFilesMap.has(m.toLowerCase()))) {
            walk(path.dirname(folderPath));
          }

          for (const name of missingFiles) {
            const sourcePath = allFilesMap.get(name.toLowerCase());
            if (sourcePath) {
              try {
                await fs.promises.copyFile(sourcePath, path.join(selectedPath, name));
              } catch (e) {}
            }
          }
        }

        shell.openPath(selectedPath);
        return { status: 'success' };
      }

      // 2. Check saved folderPath itself
      if (fs.existsSync(folderPath)) {
        // Automatically re-export/create if Selected is missing but parent exists
        const selectedPath = path.join(folderPath, 'Selected');
        if (!fs.existsSync(selectedPath)) {
          fs.mkdirSync(selectedPath, { recursive: true });
        }
        
        // Use a simple repair logic here too
        const allFilesMap = new Map();
        function walk(dir) {
          const entries = fs.readdirSync(dir, { withFileTypes: true });
          for (const entry of entries) {
            const fullPath = path.join(dir, entry.name);
            if (entry.isDirectory()) {
              if (entry.name !== 'Selected') walk(fullPath);
            } else {
              allFilesMap.set(entry.name.toLowerCase(), fullPath);
            }
          }
        }
        walk(folderPath);

        for (const name of photoNames) {
          const sourcePath = allFilesMap.get(name.toLowerCase());
          if (sourcePath) {
            try {
              await fs.promises.copyFile(sourcePath, path.join(selectedPath, name));
            } catch (e) {}
          }
        }

        shell.openPath(selectedPath);
        return { status: 'success' };
      }

      // 3. Search in the parent directory (case where master folder was moved/renamed)
      const parentPath = path.dirname(folderPath);
      if (fs.existsSync(parentPath)) {
        const targetFolderName = path.basename(folderPath);
        const entries = fs.readdirSync(parentPath, { withFileTypes: true });
        
        // Look for any "Selected" folder nearby or a folder that might be our master folder
        for (const entry of entries) {
          if (entry.isDirectory()) {
            const possibleSelected = path.join(parentPath, entry.name, 'Selected');
            if (fs.existsSync(possibleSelected)) {
              shell.openPath(possibleSelected);
              return { status: 'success' };
            }
          }
        }

        // Fallback: Just open the parent if we're lost
        shell.openPath(parentPath);
        return { status: 'success' };
      }
    }
    return { status: 'error', message: 'None of the saved or nearby paths could be found.' };
  } catch (error) {
    console.error('Open folder error:', error);
    return { status: 'error', message: error.message };
  }
});

// Helper function to find a file recursively
function findFileRecursive(dir, fileName) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const found = findFileRecursive(fullPath, fileName);
      if (found) return found;
    } else if (entry.name.toLowerCase() === fileName.toLowerCase()) {
      return fullPath;
    }
  }
  return null;
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});