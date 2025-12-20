import React from 'react';
import { ArrowLeft, Home, Layers } from 'lucide-react';

const NavBar = () => {
    const handleBack = () => {
        window.netLaunch?.send('nav-back');
    };

    const handleHome = () => {
        window.netLaunch?.send('nav-home');
    };

    const handleRecents = () => {
        window.netLaunch?.send('nav-recents');
    };

    return (
        <nav className="h-[60px] bg-surface/80 backdrop-blur-md border-t border-white/10 flex items-center justify-center px-6 z-50">
            <div className="flex w-full max-w-md justify-between items-center px-4 sm:px-8 md:px-12 lg:px-24">
                <button
                    onClick={handleBack}
                    className="p-2 hover:bg-white/10 rounded-full transition-colors active:scale-90"
                >
                    <ArrowLeft size={24} />
                </button>

                <button
                    onClick={handleHome}
                    className="p-2 hover:bg-white/10 rounded-full transition-colors active:scale-90"
                >
                    <Home size={24} />
                </button>

                <button
                    onClick={handleRecents}
                    className="p-2 hover:bg-white/10 rounded-full transition-colors active:scale-90"
                >
                    <Layers size={24} />
                </button>
            </div>
        </nav>
    );
};

export default NavBar;
