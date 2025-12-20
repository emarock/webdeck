import React from 'react';

const Launcher = ({ apps }) => {
    const openApp = (app) => {
        console.log('Opening app:', app.id);
        window.netLaunch?.send('load-app', app);
    };

    return (
        <div className="p-8 max-w-6xl mx-auto">
            <h1 className="text-4xl font-bold mb-10 text-white/90">Launcher</h1>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                {apps.map((app) => (
                    <button
                        key={app.id}
                        onClick={() => openApp(app)}
                        className="group flex flex-col items-center gap-4 p-6 rounded-3xl bg-surface hover:bg-white/5 border border-white/5 hover:border-white/10 transition-all active:scale-95 text-center"
                    >
                        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center text-3xl font-bold shadow-lg shadow-primary/20 group-hover:shadow-primary/40 transition-shadow">
                            {app.title[0]}
                        </div>
                        <span className="text-lg font-medium text-white/80 group-hover:text-white">
                            {app.title}
                        </span>
                    </button>
                ))}
            </div>
        </div>
    );
};

export default Launcher;
