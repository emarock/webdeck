import React, { useState, useEffect } from 'react';
import Launcher from './components/Launcher';
import NavBar from './components/NavBar';
import Recents from './components/Recents';

function App() {
    console.log('App mounting, URL:', window.location.href);
    const [apps, setApps] = useState([]);
    const [runningApps, setRunningApps] = useState([]);
    const [showRecents, setShowRecents] = useState(false);
    const params = new URLSearchParams(window.location.search);
    const mode = params.get('mode') || 'launcher';
    console.log('Mode detected:', mode);

    useEffect(() => {
        console.log('Running initialization useEffect for mode:', mode);
        if (mode === 'launcher' || mode === 'recents') {
            window.netLaunch?.invoke('get-apps')
                .then(appsList => {
                    setApps(appsList.filter(app => app.id !== 'launcher'));
                })
                .catch(err => console.error("Failed to load apps", err));
        }

        if (mode === 'recents') {
            window.netLaunch?.invoke('get-running-apps').then(running => {
                setRunningApps(running);
            });

            window.netLaunch?.on('refresh-recents', () => {
                window.netLaunch?.invoke('get-running-apps').then(running => {
                    setRunningApps(running);
                });
            });
        }
    }, [mode]);

    const handleSwitchApp = (app) => {
        window.netLaunch?.send('load-app', app);
    };

    if (mode === 'overlay') {
        return (
            <div className={`h-screen w-screen text-white select-none overflow-hidden flex flex-col justify-end bg-transparent`}>
                <NavBar />
            </div>
        );
    }

    if (mode === 'recents') {
        return (
            <div className="h-screen w-screen bg-background text-white select-none overflow-hidden pb-8">
                <main className="flex-1 overflow-auto">
                    <Recents
                        apps={runningApps}
                        onSwitch={handleSwitchApp}
                    />
                </main>
            </div>
        );
    }

    return (
        <div className="h-screen w-screen bg-background text-white select-none overflow-hidden pb-8">
            <main className="flex-1 overflow-auto">
                <Launcher apps={apps} />
            </main>
        </div>
    );
}

export default App;
