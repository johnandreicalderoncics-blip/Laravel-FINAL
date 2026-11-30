import { useId } from 'react';

/**
 * The Kristal brand mark: a faceted gem in the storefront's indigo-to-grape
 * gradient, with lighter facets on the left for a cut-crystal look.
 * Decorative; the wordmark next to it (or the surrounding link) names it.
 */
export function LogoMark({ className = 'size-8' }) {
    // Unique ids so two logos on one page don't share a gradient.
    const id = useId().replace(/:/g, '');

    return (
        <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false" className={`shrink-0 ${className}`}>
            <defs>
                <linearGradient id={`${id}-gem`} x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
                    <stop offset="0" stopColor="#a5b4fc" />
                    <stop offset="0.5" stopColor="#3b5bfd" />
                    <stop offset="1" stopColor="#8b5cf6" />
                </linearGradient>
            </defs>
            {/* Gem outline: flat top table, pointed bottom. */}
            <path d="M9 4h14l6 8-13 16L3 12z" fill={`url(#${id}-gem)`} />
            {/* Facets. */}
            <path d="M9 4l3 8h8l3-8z" fill="#fff" fillOpacity="0.35" />
            <path d="M3 12h9l4 16z" fill="#fff" fillOpacity="0.22" />
            <path d="M20 12h9L16 28z" fill="#000" fillOpacity="0.12" />
            {/* Sparkle on the table. */}
            <path d="M16 6.2l.7 1.6 1.6.7-1.6.7-.7 1.6-.7-1.6-1.6-.7 1.6-.7z" fill="#fff" />
        </svg>
    );
}

/**
 * Mark plus wordmark, used in the navigation bars.
 */
export default function Logo({ markClassName = 'size-8', className = '' }) {
    return (
        <span className={`flex items-center gap-2 ${className}`}>
            <LogoMark className={markClassName} />
            <span className="font-display text-xl font-bold tracking-tight">
                Kristal<span className="text-accent">.</span>
            </span>
        </span>
    );
}
