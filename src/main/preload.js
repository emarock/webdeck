const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('netLaunch', {
    send: (channel, data) => {
        const validChannels = ['nav-back', 'nav-home', 'nav-recents', 'load-app', 'kill-app'];
        if (validChannels.includes(channel)) {
            ipcRenderer.send(channel, data);
        }
    },
    invoke: (channel, data) => {
        const validChannels = ['get-apps', 'get-running-apps', 'resize-system-ui'];
        if (validChannels.includes(channel)) {
            return ipcRenderer.invoke(channel, data);
        }
    },
    on: (channel, func) => {
        const validChannels = ['show-recents', 'refresh-recents'];
        if (validChannels.includes(channel)) {
            ipcRenderer.on(channel, (event, ...args) => func(...args));
        }
    }
});
