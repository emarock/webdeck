const { app, BrowserWindow, BrowserView, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const url = require('url');

let mainWindow;
let systemUIView;
let activeAppView;
let appViews = new Map();
let runningApps = []; // Tracks IDs of open apps in order

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1024,
    height: 768,
    fullscreen: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    backgroundColor: '#000000'
  });

  // Create System UI View
  systemUIView = new BrowserView({
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    }
  });

  // systemUIView = new BrowserView(...) initialized above
  mainWindow.addBrowserView(systemUIView);
  systemUIView.setBackgroundColor('#00000000'); // Transparent navigation bar over the apps

  updateViewBounds();

  const rendererUrl = url.pathToFileURL(path.join(__dirname, '../../dist/renderer/index.html')).href;
  const overlayUrl = `${rendererUrl}?mode=overlay`;
  console.log('Loading Overlay:', overlayUrl);
  systemUIView.webContents.loadURL(overlayUrl);

  // systemUIView.webContents.openDevTools({ mode: 'detach' });
  // mainWindow.webContents.openDevTools({ mode: 'detach' });

  // Load Apps Manifest
  const appsData = JSON.parse(fs.readFileSync(path.join(__dirname, '../../apps.json'), 'utf-8'));

  // Initially load the Launcher (which is just an app in our model, or could be part of System UI)
  // For MVP, let's assume the first app in apps.json is the launcher.
  if (appsData.apps && appsData.apps.length > 0) {
    loadApp(appsData.apps[0]);
  }

  mainWindow.on('resize', () => {
    updateViewBounds();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function updateViewBounds() {
  if (!mainWindow) return;
  const { width, height } = mainWindow.getContentBounds();

  if (systemUIView) {
    systemUIView.setBounds({ x: 0, y: height - 60, width: width, height: 60 });
  }

  if (activeAppView) {
    activeAppView.setBounds({ x: 0, y: 0, width: width, height: height - 60 });
  }
}

async function loadApp(appInfo) {
  if (activeAppView) {
    // Capture snapshot of the CURRENT app before switching
    const currentAppId = [...appViews.entries()].find(([_, view]) => view === activeAppView)?.[0];
    if (currentAppId && currentAppId !== 'launcher' && currentAppId !== 'recents') {
      try {
        const image = await activeAppView.webContents.capturePage();
        const screenshot = image.toDataURL();
        const appRecord = runningApps.find(a => a.id === currentAppId);
        if (appRecord) {
          appRecord.screenshot = screenshot;
        }
      } catch (err) {
        console.error('Failed to capture screenshot:', err);
      }
    }
    mainWindow.removeBrowserView(activeAppView);
  }

  let view = appViews.get(appInfo.id);
  if (!view) {
    view = new BrowserView({
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        preload: path.join(__dirname, 'preload.js')
      }
    });

    if (appInfo.id === 'launcher' || appInfo.id === 'recents') {
      const rendererUrl = url.pathToFileURL(path.join(__dirname, '../../dist/renderer/index.html')).href;
      const appUrl = `${rendererUrl}?mode=${appInfo.id}`;
      console.log(`Loading system view ${appInfo.id}:`, appUrl);
      view.webContents.loadURL(appUrl);
      view.setBackgroundColor('#000000'); // Launcher/Recents always dark
    } else {
      console.log('Loading App URL:', appInfo.url);
      view.webContents.loadURL(appInfo.url);
      view.setBackgroundColor('#ffffff'); // Standard apps get solid white to prevent overlap bleeding
    }

    // Intercept new window requests (target="_blank")
    view.webContents.setWindowOpenHandler(({ url: newUrl }) => {
      const dynamicId = `dynamic-${Date.now()}`;
      console.log('Spawning dynamic app for URL:', newUrl);
      loadApp({
        id: dynamicId,
        title: "New Tab",
        url: newUrl
      });
      return { action: 'deny' };
    });

    // Update title dynamically in Recents
    view.webContents.on('page-title-updated', (event, title) => {
      const appRecord = runningApps.find(a => a.id === appInfo.id);
      if (appRecord) {
        appRecord.title = title;
      }
    });

    // view.webContents.openDevTools({ mode: 'detach' });
    appViews.set(appInfo.id, view);
  }

  // Track in Recents (only for actual apps, not launcher/recents)
  if (appInfo.id !== 'launcher' && appInfo.id !== 'recents') {
    runningApps = runningApps.filter(a => a.id !== appInfo.id);
    runningApps.push(appInfo);
  }

  activeAppView = view;
  mainWindow.addBrowserView(activeAppView);

  updateViewBounds();

  activeAppView.setAutoResize({ width: true, height: true });

  // Ensure System UI is always on top
  mainWindow.setTopBrowserView(systemUIView);
}

app.whenReady().then(() => {
  createMainWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createMainWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// IPC Handlers
ipcMain.on('nav-back', () => {
  if (activeAppView && activeAppView.webContents.canGoBack()) {
    activeAppView.webContents.goBack();
  }
});

ipcMain.on('nav-home', async () => {
  await loadApp({ id: 'launcher' });
});

ipcMain.on('load-app', async (event, appInfo) => {
  await loadApp(appInfo);
});

ipcMain.handle('get-apps', async () => {
  const appsData = JSON.parse(fs.readFileSync(path.join(__dirname, '../../apps.json'), 'utf-8'));
  return appsData.apps;
});

ipcMain.on('nav-recents', async () => {
  await loadApp({ id: 'recents' });
  const recentsView = appViews.get('recents');
  if (recentsView) {
    recentsView.webContents.send('refresh-recents');
  }
});

ipcMain.handle('get-running-apps', async () => {
  return runningApps;
});

ipcMain.on('kill-app', async (event, appId) => {
  console.log('Killing app:', appId);

  // 1. Remove from active if it is active
  if (activeAppView && appViews.get(appId) === activeAppView) {
    mainWindow.removeBrowserView(activeAppView);
    activeAppView = null;
    // Load home if we just killed the active app
    await loadApp({ id: 'launcher' });
  }

  // 2. Remove from views map and destroy
  const view = appViews.get(appId);
  if (view) {
    // In some versions of Electron you might need to detach it first
    // but removeBrowserView handles it if it's the active one.
    // We'll just destroy the webContents/view
    view.webContents.destroy();
    appViews.delete(appId);
  }

  // 3. Remove from running list
  runningApps = runningApps.filter(a => a.id !== appId);

  // 4. Force a refresh of the recents view if it's open
  const recentsView = appViews.get('recents');
  if (recentsView) {
    recentsView.webContents.send('refresh-recents');
  }
});

