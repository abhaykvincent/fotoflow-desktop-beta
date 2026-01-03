const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const { autoUpdater } = require('electron-updater');
const path = require('path');
const fs = require('fs');

// Configure logging for autoUpdater
autoUpdater.logger = require('electron-log');
autoUpdater.logger.transports.file.level = 'info';

// Set a unique name for the app
app.name = 'FotoFlow-Desktop-Beta';

// setAppUserModelId is primarily for Windows taskbar grouping
if (process.platform === 'win32') {
  app.setAppUserModelId('com.fotoflow.desktop.beta');
}

console.log('--- Electron App Identity ---');
console.log('App Name:', app.name);
console.log('Executable Path:', process.execPath);
console.log('-----------------------------');

let mainWindow;

const PROTOCOL = 'ff-beta-auth';

if (process.defaultApp) {
  if (process.argv.length >= 2) {
    const success = app.setAsDefaultProtocolClient(PROTOCOL, process.execPath, [path.resolve(process.argv[1])]);
    console.log(`Protocol [${PROTOCOL}] registration: ${success ? 'SUCCESS' : 'FAILED'}`);
  }
} else {
  const success = app.setAsDefaultProtocolClient(PROTOCOL);
  console.log(`Protocol [${PROTOCOL}] registration: ${success ? 'SUCCESS' : 'FAILED'}`);
}

const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', (event, commandLine, workingDirectory) => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
      
      const url = commandLine.find(arg => arg.startsWith(`${PROTOCOL}://`));
      if (url) {
        handleAuthRedirect(url);
      }
    }
  });
}

function handleAuthRedirect(url) {
  console.log('Auth redirect received:', url);
  if (mainWindow) {
    // Bring to front and focus
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.show();
    mainWindow.focus();
    
    // On macOS, explicitly bring the app to the foreground
    if (process.platform === 'darwin') {
      app.focus({ steal: true });
    }

    mainWindow.webContents.send('auth-callback', url);
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    title: "FotoFlow Desktop Beta",
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    }
  });

  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:8080');
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  // Check if app was launched with a deep link
  const url = process.argv.find(arg => arg.startsWith(`${PROTOCOL}://`));
  if (url) {
    mainWindow.webContents.on('did-finish-load', () => {
      handleAuthRedirect(url);
    });
  }

  // Initialize auto-updater after window is created
  if (process.env.NODE_ENV !== 'development') {
    initAutoUpdater();
  }
}

function initAutoUpdater() {
  autoUpdater.checkForUpdatesAndNotify();

  autoUpdater.on('checking-for-update', () => {
    console.log('Checking for update...');
  });

  autoUpdater.on('update-available', (info) => {
    console.log('Update available.');
  });

  autoUpdater.on('update-not-available', (info) => {
    console.log('Update not available.');
  });

  autoUpdater.on('error', (err) => {
    console.log('Error in auto-updater: ' + err);
  });

  autoUpdater.on('download-progress', (progressObj) => {
    let log_message = "Download speed: " + progressObj.bytesPerSecond;
    log_message = log_message + ' - Downloaded ' + progressObj.percent + '%';
    log_message = log_message + ' (' + progressObj.transferred + "/" + progressObj.total + ")";
    console.log(log_message);
  });

  autoUpdater.on('update-downloaded', (info) => {
    console.log('Update downloaded');
    dialog.showMessageBox({
      type: 'info',
      title: 'Update Ready',
      message: 'A new version has been downloaded. Restart the application to apply the updates.',
      buttons: ['Restart', 'Later']
    }).then((result) => {
      if (result.response === 0) {
        autoUpdater.quitAndInstall();
      }
    });
  });
}

// macOS deep link handler
app.on('open-url', (event, url) => {
  event.preventDefault();
  if (url.startsWith(`${PROTOCOL}://`)) {
    handleAuthRedirect(url);
  }
});

// IPC Handlers
ipcMain.handle('open-external', async (event, url) => {
  shell.openExternal(url);
});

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
      failed: []
    };

    const allFilesMap = new Map();
    
    // We use a synchronous walk for simplicity in building the map, 
    // but the actual copying is done with promises.
    function walk(dir, skipDir = null) {
      if (!fs.existsSync(dir)) return;
      try {
        const entries = fs.readdirSync(dir, { withFileTypes: true });
        for (const entry of entries) {
          const fullPath = path.join(dir, entry.name);
          if (entry.isDirectory()) {
            if (entry.name !== 'Selected' && fullPath !== skipDir) {
              walk(fullPath, skipDir);
            }
          } else {
            // Only add if not already present to respect the priority of the original folder
            if (!allFilesMap.has(entry.name.toLowerCase())) {
              allFilesMap.set(entry.name.toLowerCase(), fullPath);
            }
          }
        }
      } catch (err) {
        console.error(`Error walking directory ${dir}:`, err);
      }
    }

    // 1. Walk the primary directory
    walk(folderPath);

    // 2. If some photos are missing, search in the parent directory (nearby)
    const missingCount = photoNames.filter(name => !allFilesMap.has(name.toLowerCase())).length;
    if (missingCount > 0) {
      const parentPath = path.dirname(folderPath);
      if (fs.existsSync(parentPath) && parentPath !== folderPath) {
        walk(parentPath, folderPath); // skip folderPath as it was already scanned
      }
    }

    // Copy files in parallel or sequence. For local files, sequence or small chunks are better.
    await Promise.all(photoNames.map(async (name) => {
      const sourcePath = allFilesMap.get(name.toLowerCase());
      if (sourcePath) {
        const destPath = path.join(selectedDir, name);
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
    if (results.success.length > 0) {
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
        // If we have photoNames, verify they all exist in the Selected folder
        if (photoNames && Array.isArray(photoNames)) {
          const missingCount = photoNames.filter(name => !fs.existsSync(path.join(selectedPath, name))).length;
          if (missingCount > 0) {
            return {
              status: 'error',
              code: 'FILES_MISSING',
              message: `${missingCount} photos are missing from the Selected folder.`,
              foundParentPath: folderPath,
              missingCount
            };
          }
        }
        shell.openPath(selectedPath);
        return { status: 'success' };
      }

      // 2. Check saved folderPath itself
      if (fs.existsSync(folderPath)) {
        return { 
          status: 'error', 
          code: 'SELECTED_FOLDER_MISSING', 
          message: 'Selected folder missing.',
          foundParentPath: folderPath
        };
      }

      // 3. Search in the parent directory (case where master folder was moved/renamed)
      const parentPath = path.dirname(folderPath);
      if (fs.existsSync(parentPath)) {
        const entries = fs.readdirSync(parentPath, { withFileTypes: true });
        
        // Look for any "Selected" folder nearby
        for (const entry of entries) {
          if (entry.isDirectory()) {
            const possibleSelected = path.join(parentPath, entry.name, 'Selected');
            if (fs.existsSync(possibleSelected)) {
              // Verify photo existence if names provided
              if (photoNames && Array.isArray(photoNames)) {
                const missingCount = photoNames.filter(name => !fs.existsSync(path.join(possibleSelected, name))).length;
                if (missingCount > 0) {
                  return {
                    status: 'error',
                    code: 'FILES_MISSING',
                    message: `Found nearby folder but ${missingCount} photos are missing.`,
                    foundParentPath: path.join(parentPath, entry.name),
                    missingCount
                  };
                }
              }
              shell.openPath(possibleSelected);
              return { status: 'success' };
            }
          }
        }
      }
    }
    return { 
      status: 'error', 
      code: 'PATH_NOT_FOUND', 
      message: 'None of the saved or nearby paths could be found.' 
    };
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