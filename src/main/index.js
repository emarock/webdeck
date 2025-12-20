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
    }
  });

  // Create System UI View
  systemUIView = new BrowserView({
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    }
  });

  const { width, height } = mainWindow.getContentBounds();
  mainWindow.setBrowserView(systemUIView);
  systemUIView.setBounds({ x: 0, y: height - 60, width: width, height: 60 });
  systemUIView.setAutoResize({ width: true, height: false, horizontal: true });
  systemUIView.setBackgroundColor('#00000000'); // Correct method on BrowserView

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

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function loadApp(appInfo) {
  if (activeAppView) {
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
    } else {
      console.log('Loading App URL:', appInfo.url);
      view.webContents.loadURL(appInfo.url);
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

  const { width, height } = mainWindow.getContentBounds();
  activeAppView.setBounds({ x: 0, y: 0, width: width, height: height - 60 });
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

ipcMain.on('nav-home', () => {
  loadApp({ id: 'launcher' });
});

ipcMain.on('load-app', (event, appInfo) => {
  loadApp(appInfo);
});

ipcMain.handle('get-apps', async () => {
  const appsData = JSON.parse(fs.readFileSync(path.join(__dirname, '../../apps.json'), 'utf-8'));
  return appsData.apps;
});

ipcMain.on('nav-recents', () => {
  loadApp({ id: 'recents' });
  const recentsView = appViews.get('recents');
  if (recentsView) {
    recentsView.webContents.send('refresh-recents');
  }
});

ipcMain.handle('get-running-apps', async () => {
  return runningApps;
});

