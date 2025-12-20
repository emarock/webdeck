import React from 'react';

const Recents = ({ apps, onSwitch }) => {
    return (
        <div className="h-full w-full p-8 flex flex-col">
            <div className="mb-10">
                <h1 className="text-4xl font-bold text-white/90">Running Apps</h1>
            </div>

            {apps.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-white/40">
                    <p className="text-xl">No apps running</p>
                </div>
            ) : (
                <div className="flex-1 overflow-x-auto flex items-center gap-12 pt-8 px-12 pb-12">
                    {apps.slice().reverse().map((app) => (
                        <div key={app.id} className="relative group flex-shrink-0">
                            <button
                                onClick={() => onSwitch(app)}
                                className="w-80 aspect-[3/4] rounded-[2.5rem] bg-surface border border-white/5 hover:border-primary/50 transition-all hover:scale-105 active:scale-95 overflow-hidden shadow-2xl"
                            >
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-8 text-left">
                                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center text-2xl font-bold mb-4 shadow-lg">
                                        {app.title ? app.title[0] : '?'}
                                    </div>
                                    <h3 className="text-2xl font-bold text-white mb-1 truncate">{app.title || "Untitled App"}</h3>
                                    <p className="text-white/60 truncate font-medium">{app.url}</p>
                                </div>
                                <div className="absolute inset-x-0 bottom-0 h-1.5 bg-primary transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
                            </button>

                            {/* Kill Button */}
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    window.netLaunch?.send('kill-app', app.id);
                                }}
                                className="absolute -top-4 -right-4 w-12 h-12 rounded-full bg-red-500 text-white flex items-center justify-center shadow-xl opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 active:scale-90 z-10"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Recents;
