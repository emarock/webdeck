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

const DynamicIcon = ({ seed, size = '20', className = '' }) => {
    const { color1, color2, pattern, char, angle } = useMemo(() => {
        const hash = getHashCode(seed || 'default');

        const color1 = COLORS[hash % COLORS.length];
        const color2 = COLORS[(hash * 7 + 3) % COLORS.length];
        const pattern = PATTERNS[(hash * 13 + 7) % PATTERNS.length];
        const char = seed ? seed.charAt(0).toUpperCase() : '?';
        const angle = (hash % 8) * 45; // 0, 45, 90, ...

        return { color1, color2, pattern, char, angle };
    }, [seed]);

    const style = {
        background: `linear-gradient(${angle}deg, ${color1}, ${color2})`,
    };

    const containerClasses = `relative w-32 h-32 rounded-3xl flex items-center justify-center shadow-2xl shadow-black/40 overflow-hidden select-none ${className}`;

    return (
        <div className={containerClasses} style={style}>
            {/* Primary Pattern */}
            <div className="relative z-10 text-7xl pointer-events-none drop-shadow-2xl">
                {pattern}
            </div>

            {/* Subtle Texture/Grain (optional, for premium feel) */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]" />

            {/* Glint effect */}
            <div className="absolute inset-0 bg-gradient-to-tr from-white/20 via-transparent to-transparent pointer-events-none" />

            {/* Top highlight */}
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent pointer-events-none" />
        </div>
    );
};

export default DynamicIcon;
