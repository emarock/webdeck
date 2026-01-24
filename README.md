# Web Deck 🚀

A fullscreen, touch-first "Web OS" shell for dedicated touchscreens, kiosks, and internal showcases. Built with **Electron**, **React**, and **Tailwind CSS**.

![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg)
![Version: 1.0.0](https://img.shields.io/badge/Version-1.0.0-green.svg)

## 🖼️ Screenshots

<img width="1470" height="923" alt="Screenshot 2025-12-23 at 14 39 05" src="https://github.com/user-attachments/assets/29b5663b-986c-40bb-a836-2336bb0b7439" />

<img width="1470" height="923" alt="Screenshot 2025-12-23 at 14 39 40" src="https://github.com/user-attachments/assets/5b953b35-d050-416f-aad3-5c0d588c5e80" />

<img width="1470" height="923" alt="Screenshot 2025-12-23 at 14 48 07" src="https://github.com/user-attachments/assets/c1be677c-02e1-4400-a8bf-f987bbeef1ee" />

## 🎯 Project Goal

Web Deck turns any computer into a dedicated web application launcher. It hosts independent web apps in an Android-like environment, hiding the underlying OS distractions and providing a unified system navigation experience.

### Key Features
- **Fullscreen Kiosk UX**: Zero browser chrome, zero OS distractions.
- **System Navigation**: Persistent bottom bar with Back, Home, and Recents buttons.
- **Task Manager (Recents)**:
  - **Swipe-up to Close**: Fluid, native-feeling gestures for multitasking.
  - **Visual Snapshots**: Real-time previews of running apps.
- **Dynamic App Spawning**: Handles popups (`window.open`) as independent system apps.
- **Responsive Layout**: System UI that adapts to portrait, landscape, and custom screen ratios.
- **Zero-SDK Requirements**: Hosts any standard web page without requiring a framework or SDK.

## 🧱 Tech Stack
- **Main Process**: Electron 39
- **Renderer**: React 19 + Vite 7
- **Styling**: Tailwind CSS 4
- **Animations/Gestures**: Framer Motion
- **Icons**: Lucide React

---

## 🛠️ Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v20.19.0+ or v22.12.0+)
- [npm](https://www.npmjs.com/)

### Installation
```bash
# Clone the repository
git clone https://github.com/emarock/webdeck.git

# Navigate to the project directory
cd webdeck

# Install dependencies
npm install
```

### Development

To quickly build and run the application:
```bash
npm run dev
```

For advanced development with **Hot Module Replacement (HMR)** (requires two terminals):
```bash
# Terminal 1: Start Vite dev server
npm run dev:renderer

# Terminal 2: Start Electron pointing to the dev server
npm run dev:electron
```

### Build for Production
To build the React application for the renderer:
```bash
npm run build
```

---

## 🖥️ Platform Support

### macOS (Development)
- Full support for development and testing.
- Launching in fullscreen might cover the Dock/MenuBar.

### Windows (Primary Runtime)
- Designed for **Windows 11 / Windows IoT Enterprise**.
- Optimized for kiosk-mode deployment on touchscreens.

### Linux (Kiosk Setup)
- Ideal for lightweight Linux distributions in kiosk mode.
- Requires standard X11/Wayland dependencies for Electron.

---

## 📂 Configuration

### Configuration Sources

The shell looks for the configuration in the following order:

1.  **CLI Option**: `--config <path>` or `-c <path>`
    - *Note: When using `npm run dev`, you need to use a double-double-dash to forward arguments through the chained scripts: `npm run dev -- -- -c apps.test.json`.*
2.  **Environment Variable**: `WEBDECK_CONFIG=<path>` (Supported via `.env` files)
3.  `apps.dev.json`: Local development overrides (Git ignored).
4.  `apps.user.json`: Personal user configuration (Git ignored).
5.  `apps.json`: Default system configuration (Versioned).

#### Environment Variables (.env)
You can use a `.env` file in the project root to manage settings. See `.env.example` for available options.

### Configuration Format

The JSON structure should contain an array of app objects:

```json
{
  "apps": [
    {
      "id": "my-app",
      "title": "My Application",
      "url": "https://example.com",
      "symbol": "🚀",
      "icon": "./assets/my-icon.png"
    }
  ]
}
```

#### App Attributes:
- **`id`**: Unique identifier for the app.
- **`title`**: Name displayed in the launcher and recents.
- **`url`**: The web address to load.
- **`symbol`**: (Optional) An emoji or character used to generate a dynamic icon if no `icon` is provided.
- **`icon`**: (Optional) Path to a local image file. 
  - **Resolution**: Relative paths are resolved relative to the location of the configuration file itself.
  - **Compatibility**: Supports common image formats and works cross-platform (macOS, Windows, Linux).

*Note: The **Home** app (`id: "launcher"`) is automatically added by the system and doesn't need to be defined in your config files. If you explicitly specify a config file via CLI or Env Var that is missing or invalid, the application will exit with an error.*

### 🌟 Example Configuration
For a complete, working example of a configuration including custom icons and various app types, check out the [webdeck-example-config](https://github.com/emarock/webdeck-example-config) repository.

## 📜 License
This project is licensed under the ISC License.
