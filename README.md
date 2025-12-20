# netLaunch 🚀

A fullscreen, touch-first "Web OS" shell for dedicated touchscreens, kiosks, and internal showcases. Built with **Electron**, **React**, and **Tailwind CSS**.

![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg)
![Version: 1.0.0](https://img.shields.io/badge/Version-1.0.0-green.svg)

## 🎯 Project Goal

netLaunch turns any computer into a dedicated web application launcher. It hosts independent web apps in an Android-like environment, hiding the underlying OS distractions and providing a unified system navigation experience.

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
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [npm](https://www.npmjs.com/)

### Installation
```bash
# Clone the repository
git clone https://github.com/placeholder/netLaunch.git

# Navigate to the project directory
cd netLaunch

# Install dependencies
npm install
```

### Development
```bash
# Start Vite development server (for hot-reloading renderer)
npm run dev

# In a separate terminal, start Electron
npm start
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

Available apps are managed in `apps.json`:
```json
{
    "apps": [
        {
            "id": "launcher",
            "title": "Home"
        },
        {
            "id": "app1",
            "title": "Dashboard",
            "url": "https://your-app-url.com"
        }
    ]
}
```
*Note: The first app in the list (usually `id: "launcher"`) is what the shell loads as the Home screen.*

## 📜 License
This project is licensed under the ISC License.
