import React, { useMemo } from 'react';

/**
 * A simple hash function to generate a deterministic number from a string.
 */
const getHashCode = (str) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = (hash << 5) - hash + char;
        hash |= 0; // Convert to 32bit integer
    }
    return Math.abs(hash);
};

const COLORS = [
    '#6366f1', // Indigo
    '#8b5cf6', // Violet
    '#d946ef', // Fuchsia
    '#ec4899', // Pink
    '#f43f5e', // Rose
    '#ef4444', // Red
    '#f97316', // Orange
    '#f59e0b', // Amber
    '#eab308', // Yellow
    '#84cc16', // Lime
    '#22c55e', // Green
    '#10b981', // Emerald
    '#14b8a6', // Teal
    '#06b6d4', // Cyan
    '#0ea5e9', // Sky
    '#3b82f6', // Blue
];

const PATTERNS = [
    '⚡', '🌐', '📡', '🔌', '💻', '📱', '🔒', '🔑', '📊', '🚀', '🛠️', '⚙️', '📦', '🔗', '🛡️', '🛰️'
];

/**
 * A simple deterministic PRNG (mulberry32).
 */
const mulberry32 = (a) => {
    return () => {
        let t = (a += 0x6d2b79f5);
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
};

const DynamicIcon = ({ seed, symbol, iconUrl, size = '20', className = '' }) => {
    const { color1, color2, pattern, angle } = useMemo(() => {
        const hash = getHashCode(seed || 'default');
        const rand = mulberry32(hash);

        const color1 = COLORS[Math.floor(rand() * COLORS.length)];
        const color2 = COLORS[Math.floor(rand() * COLORS.length)];
        const angle = Math.floor(rand() * 8) * 45;
        const pattern = symbol || PATTERNS[Math.floor(rand() * PATTERNS.length)];

        return { color1, color2, pattern, angle };
    }, [seed, symbol]);

    const style = {
        background: iconUrl ? 'transparent' : `linear-gradient(${angle}deg, ${color1}, ${color2})`,
    };

    const containerClasses = `relative w-32 h-32 rounded-3xl flex items-center justify-center shadow-2xl shadow-black/40 overflow-hidden select-none ${className}`;

    return (
        <div className={containerClasses} style={style}>
            {iconUrl ? (
                <img
                    src={iconUrl}
                    alt=""
                    className="absolute inset-0 w-full h-full object-cover z-0"
                    onError={(e) => {
                        console.error('Failed to load icon:', iconUrl);
                        e.target.style.display = 'none';
                    }}
                />
            ) : (
                /* Primary Pattern */
                <div className="relative z-10 text-7xl pointer-events-none drop-shadow-2xl">
                    {pattern}
                </div>
            )}

            {/* Subtle Texture/Grain - Only for generated icons */}
            {!iconUrl && (
                <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]" />
            )}

            {/* Glint effect */}
            <div className="absolute inset-0 bg-gradient-to-tr from-white/20 via-transparent to-transparent pointer-events-none z-20" />

            {/* Top highlight */}
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent pointer-events-none z-20" />
        </div>
    );
};

export default DynamicIcon;
