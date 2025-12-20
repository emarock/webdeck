# netLaunch – Architecture & Plan

## 🎯 Goal
Build a fullscreen, touch-first “web OS” that:
- Feels like an Android launcher.
- Hosts independent web apps (plain URLs).
- Hides the browser entirely.
- Provides system navigation (Back / Home / Recents).
- Runs on dedicated touchscreen devices.

Target use: demos, kiosks, internal showcases.

## ✅ Key Requirements

1. **Unaware apps**  
   Apps are standard web pages, no framework or SDK required.

2. **System UI overlay**  
   Persistent navigation bar with:
   - Back
   - Home (Launcher)
   - Recents (task switcher)

3. **Multi-app model**  
   - Each app runs in its own container.
   - `target="_blank"` or `window.open()` opens a new “app”.

4. **Fullscreen kiosk UX**  
   No browser chrome, no OS distractions.

5. **Touch-first**  
   On-screen keyboard handled by the OS.

6. **Future: transparent auth**  
   Centralized handling of app-specific authentication and sessions.

## 🧱 Chosen Stack

**Electron + JavaScript**

Rationale:
- Full control over Chromium runtime.
- Multiple webviews/windows.
- Intercept navigation and new windows.
- Session & cookie management.
- One JS/JS codebase (no Rust).
- Works on macOS (dev), Windows 11 / IoT (primary), Linux (optional).

## 🏗️ High-Level Architecture

- **Single fullscreen BrowserWindow** → main shell.
- **System UI layer** → HTML overlay (nav bar, launcher, recents).
- **Apps as BrowserViews**:
  - Each app = one BrowserView.
  - Loaded from its URL.
  - Optional isolated session per app.

```
+--------------------------------------------------+
| System UI: [ ◀ Back ] [ ○ Home ] [ ▢ Recents ]   |
+--------------------------------------------------+
| Active App (BrowserView)                         |
|  https://some-app.example.com                    |
+--------------------------------------------------+
```

Launcher itself is just another view.

## 🧭 Core Behaviors

- **Back** → `webContents.goBack()`
- **Home** → switch to Launcher view
- **Recents** → show stack of open views
- **New window** (`_blank`) → intercepted and opened as new app view
- **Keyboard** → OS virtual keyboard on input focus

## 🗂️ App Model (concept)

Each running app tracked as:

    {
      id: string,
      title: string,
      url: string,
      view: BrowserView,
      session: Session,
      lastActive: number
    }

Launcher loads available apps from a simple JSON manifest.

## 🪜 MVP Milestones

1. **Shell skeleton**
   - Fullscreen Electron window.
   - Static system UI overlay.

2. **Single app hosting**
   - Load one URL in a BrowserView.

3. **Launcher**
   - Grid of apps from JSON.
   - Tap to open.

4. **Navigation buttons**
   - Back / Home wired.

5. **Recents stack**
   - Maintain list of open apps.
   - Simple switcher UI.

6. **`_blank` handling**
   - Intercept and open as new app.

➡️ At this point: functional “Android-like” web launcher.

## 🔐 Future: Authentication Layer

(Not in MVP)

Possible capabilities:
- Per-app isolated sessions (`session.fromPartition`).
- Central login screen at startup.
- Cookie/token injection.
- Request/response interception.
- Support for OAuth/SSO flows.

Goal: user logs in once, shell handles app-specific auth transparently.

## 🖥️ Platforms

- **Dev**: macOS (M4 MacBook Air).
- **Primary runtime**: Windows 11 / Windows IoT.
- **Optional**: Linux kiosk setups.

## ⚖️ Trade-offs

**Pros**
- Full control of UX.
- Fast JS-based development.
- Strong window & session management.
- Perfect for kiosk/dedicated systems.

**Cons**
- Electron footprint.
- You own lifecycle/crash handling.
- Packaging per OS.

Acceptable for dedicated hardware.

## 🏁 Summary

We will build a **fullscreen Electron-based touch shell** that:
- Hosts multiple independent web apps.
- Provides system navigation and task switching.
- Feels like a lightweight “WebOS”.
- Leaves room for advanced features (auth, policies, logging).
