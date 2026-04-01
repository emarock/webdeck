require('dotenv').config();
const { app, BrowserWindow, BrowserView, ipcMain, protocol, net } = require('electron');
const path = require('path');
const fs = require('fs');
const url = require('url');

app.commandLine.appendSwitch('ignore-certificate-errors');

protocol.registerSchemesAsPrivileged([
  { scheme: 'webdeck-asset', privileges: { secure: true, standard: true, supportFetchAPI: true } }
]);

// Constants
const NAV_BAR_HEIGHT = 60;
const APPS_CONFIG_PATH = path.join(__dirname, '../../apps.json');
const USER_APPS_CONFIG_PATH = path.join(__dirname, '../../apps.user.json');
const DEV_APPS_CONFIG_PATH = path.join(__dirname, '../../apps.dev.json');
const PRELOAD_PATH = path.join(__dirname, 'preload.js');
const RENDERER_INDEX_PATH = path.join(__dirname, '../../dist/renderer/index.html');

function getRendererUrl(mode) {
  const devServerUrl = process.env.VITE_DEV_SERVER_URL;
  if (devServerUrl) {
    return `${devServerUrl}?mode=${mode}`;
  }
  return `${url.pathToFileURL(RENDERER_INDEX_PATH).href}?mode=${mode}`;
}

let mainWindow;
let systemUIView;
let activeAppView;
let appViews = new Map();
let runningApps = []; // Tracks IDs of open apps in order

function getCommandLineArg(flags) {
  for (const flag of flags) {
    const index = process.argv.indexOf(flag);
    if (index > -1 && process.argv.length > index + 1) {
      return process.argv[index + 1];
    }
    const prefix = flag + '=';
    const arg = process.argv.find(a => a.startsWith(prefix));
    if (arg) {
      return arg.substring(prefix.length);
    }
  }
  return null;
}

function getAppsConfig() {
  const cliConfigPath = getCommandLineArg(['--config', '-c']);
  const envConfigPath = process.env.WEBDECK_CONFIG;

  const potentialPaths = [
    cliConfigPath,
    envConfigPath,
    DEV_APPS_CONFIG_PATH,
    USER_APPS_CONFIG_PATH,
    APPS_CONFIG_PATH
  ];

  let config = { apps: [] };

  for (let i = 0; i < potentialPaths.length; i++) {
    const rawPath = potentialPaths[i];
    if (!rawPath) continue;

    const isExplicitlySpecified = i < 2; // CLI or Env Var
    const configPath = path.isAbsolute(rawPath) ? rawPath : path.resolve(process.cwd(), rawPath);

    try {
      if (fs.existsSync(configPath)) {
        console.log(`Loading apps from ${configPath}`);
        const data = fs.readFileSync(configPath, 'utf-8');
        config = JSON.parse(data);
        // If we found a file and it parsed correctly, we use it as the source of truth
        if (config.apps && Array.isArray(config.apps)) {
          return finalizeConfig(config, configPath); // Return immediately once a valid config is found
        } else if (isExplicitlySpecified) {
          console.error(`Error: Configuration file at ${configPath} is invalid (missing "apps" array).`);
          process.exit(1);
        }
      } else if (isExplicitlySpecified) {
        console.error(`Error: Configuration file not found at ${configPath}`);
        process.exit(1);
      }
    } catch (err) {
      console.error(`Failed to read apps config at ${configPath}:`, err);
      if (isExplicitlySpecified) {
        process.exit(1);
      }
    }
  }

  return finalizeConfig(config, null);
}

function finalizeConfig(config, configPath) {
  const configDir = configPath ? path.dirname(configPath) : null;

  config.apps.forEach(appInfo => {
    if (appInfo.icon) {
      let absoluteIconPath;
      if (path.isAbsolute(appInfo.icon)) {
        absoluteIconPath = appInfo.icon;
      } else if (configDir) {
        absoluteIconPath = path.resolve(configDir, appInfo.icon);
      }

      if (absoluteIconPath) {
        // Normalize path for cross-platform (windows uses backslashes)
        let normalizedPath = path.normalize(absoluteIconPath).replace(/\\/g, '/');
        // Ensure it starts with a slash
        if (!normalizedPath.startsWith('/')) normalizedPath = '/' + normalizedPath;
        // Convert to a URL safe for our custom protocol
        appInfo.iconUrl = `webdeck-asset://local${normalizedPath}`;
      }
    }
  });
  // Ensure launcher is always present and at the top
  const hasLauncher = config.apps.some(a => a.id === 'launcher');
  if (!hasLauncher) {
    config.apps.unshift({ id: 'launcher', title: 'Home' });
  } else {
    // If it was in the file, move it to the top
    const launcherIndex = config.apps.findIndex(a => a.id === 'launcher');
    if (launcherIndex > 0) {
      const launcher = config.apps.splice(launcherIndex, 1)[0];
      config.apps.unshift(launcher);
    }
  }

  return config;
}

app.whenReady().then(() => {
  // Register custom protocol for local assets (icons)
  protocol.handle('webdeck-asset', (request) => {
    const assetUrl = new URL(request.url);
    const host = assetUrl.host;
    if (host === 'local') {
      // Decode the path
      let filePath = decodeURIComponent(assetUrl.pathname);

      // On Windows, pathname is /C:/path..., we need C:/path...
      if (process.platform === 'win32' && /^\/[a-zA-Z]:/.test(filePath)) {
        filePath = filePath.substring(1);
      }

      // Normalize to fix any double slashes or platform specific issues
      filePath = path.normalize(filePath);

      return net.fetch(url.pathToFileURL(filePath).href);
    }

    return new Response('Not Found', { status: 404 });
  });

  // Load Apps Manifest first
  const appsData = getAppsConfig();

  createMainWindow(appsData);

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createMainWindow(appsData);
  });
});

function createMainWindow(appsData) {
  mainWindow = new BrowserWindow({
    width: 1024,
    height: 768,
    fullscreen: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: PRELOAD_PATH
    },
    backgroundColor: '#000000'
  });

  // Create System UI View
  systemUIView = new BrowserView({
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: PRELOAD_PATH
    }
  });

  mainWindow.addBrowserView(systemUIView);
  systemUIView.setBackgroundColor('#00000000'); // Transparent navigation bar

  updateViewBounds();

  const overlayUrl = getRendererUrl('overlay');
  console.log('Loading Overlay:', overlayUrl);
  systemUIView.webContents.loadURL(overlayUrl);

  // Initially load the Launcher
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
    systemUIView.setBounds({ x: 0, y: height - NAV_BAR_HEIGHT, width: width, height: NAV_BAR_HEIGHT });
  }

  if (activeAppView) {
    activeAppView.setBounds({ x: 0, y: 0, width: width, height: height - NAV_BAR_HEIGHT });
  }
}

async function captureSnapshot(appId) {
  if (!activeAppView) return;

  try {
    const image = await activeAppView.webContents.capturePage();
    const screenshot = image.toDataURL();
    const appRecord = runningApps.find(a => a.id === appId);
    if (appRecord) {
      appRecord.screenshot = screenshot;
    }
  } catch (err) {
    console.error('Failed to capture screenshot:', err);
  }
}

function backgroundView(view) {
  if (!view) return;
  view.webContents.setAudioMuted(true);
  // Pause any playing media and tag it for resumption
  view.webContents.executeJavaScript(`
    (function() {
      if (!window.__webdeckMediaStates) window.__webdeckMediaStates = new WeakMap();
      const mediaElements = document.querySelectorAll('video, audio');
      mediaElements.forEach(m => {
        if (!m.paused) {
          m.pause();
          window.__webdeckMediaStates.set(m, true);
        }
      });
    })()
  `).catch(() => { }); // Ignore errors for non-existent DOMs
}

function foregroundView(view) {
  if (!view) return;
  view.webContents.setAudioMuted(false);
  // Resume media that was playing before we backgrounded it
  view.webContents.executeJavaScript(`
    (function() {
      if (!window.__webdeckMediaStates) return;
      const mediaElements = document.querySelectorAll('video, audio');
      mediaElements.forEach(m => {
        if (window.__webdeckMediaStates.get(m)) {
          m.play().catch(() => {});
          window.__webdeckMediaStates.delete(m);
        }
      });
    })()
  `).catch(() => { });
}

async function loadApp(appInfo) {
  const existingView = appViews.get(appInfo.id);
  if (activeAppView && existingView === activeAppView) {
    return;
  }

  if (activeAppView) {
    // Capture snapshot of the CURRENT app before switching
    const currentAppId = [...appViews.entries()].find(([, view]) => view === activeAppView)?.[0];
    if (currentAppId && currentAppId !== 'launcher' && currentAppId !== 'recents') {
      await captureSnapshot(currentAppId);
    }
    backgroundView(activeAppView);
    mainWindow.removeBrowserView(activeAppView);
  }

  let view = appViews.get(appInfo.id);
  if (!view) {
    view = new BrowserView({
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        preload: PRELOAD_PATH,
        backgroundThrottling: true
      }
    });

    const isSystemView = ['launcher', 'recents'].includes(appInfo.id);
    if (isSystemView) {
      const appUrl = getRendererUrl(appInfo.id);
      console.log(`Loading system view ${appInfo.id}:`, appUrl);
      view.webContents.loadURL(appUrl);
      view.setBackgroundColor('#000000');
    } else {
      console.log('Loading App URL:', appInfo.url);
      view.webContents.loadURL(appInfo.url);
      view.setBackgroundColor('#ffffff');
    }

    // Intercept new window requests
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

    appViews.set(appInfo.id, view);
  }

  // Track in Recents
  if (appInfo.id !== 'launcher' && appInfo.id !== 'recents') {
    runningApps = runningApps.filter(a => a.id !== appInfo.id);
    runningApps.push(appInfo);
  }

  activeAppView = view;
  foregroundView(activeAppView);
  mainWindow.addBrowserView(activeAppView);

  updateViewBounds();

  activeAppView.setAutoResize({ width: true, height: true });

  // Ensure System UI is always on top
  mainWindow.setTopBrowserView(systemUIView);
}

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
  return getAppsConfig().apps;
});

ipcMain.on('nav-recents', async () => {
  await loadApp({ id: 'recents' });
  const recentsView = appViews.get('recents');
  if (recentsView) {
    recentsView.webContents.send('refresh-recents');
    recentsView.webContents.send('show-recents');
  }
});

ipcMain.handle('get-running-apps', async () => {
  return runningApps;
});

ipcMain.on('kill-app', async (event, appId) => {
  console.log('Killing app:', appId);

  if (activeAppView && appViews.get(appId) === activeAppView) {
    mainWindow.removeBrowserView(activeAppView);
    activeAppView = null;
    await loadApp({ id: 'launcher' });
  }

  const view = appViews.get(appId);
  if (view) {
    view.webContents.destroy();
    appViews.delete(appId);
  }

  runningApps = runningApps.filter(a => a.id !== appId);

  const recentsView = appViews.get('recents');
  if (recentsView) {
    recentsView.webContents.send('refresh-recents');
  }
});


