/**
 * Outline icons. The shapes are from Lucide (https://lucide.dev, ISC license),
 * inlined so the app doesn't need an icon package for a dozen icons.
 * Icons are decorative: give the surrounding control its own accessible name.
 */
const shapes = {
    search: (
        <>
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
        </>
    ),
    x: (
        <>
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
        </>
    ),
    plus: (
        <>
            <path d="M5 12h14" />
            <path d="M12 5v14" />
        </>
    ),
    minus: <path d="M5 12h14" />,
    image: (
        <>
            <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
            <circle cx="9" cy="9" r="2" />
            <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
        </>
    ),
    'shopping-cart': (
        <>
            <circle cx="8" cy="21" r="1" />
            <circle cx="19" cy="21" r="1" />
            <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
        </>
    ),
    'chevron-left': <path d="m15 18-6-6 6-6" />,
    'arrow-right': (
        <>
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
        </>
    ),
    sparkles: (
        <>
            <path d="M9.94 14.06 4 20M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" />
            <path d="M20 3v4M22 5h-4" />
        </>
    ),
    package: (
        <>
            <path d="M16.5 9.4 7.55 4.24" />
            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
            <path d="M3.29 7 12 12l8.71-5M12 22V12" />
        </>
    ),
    check: <path d="M20 6 9 17l-5-5" />,
    filter: <path d="M22 3H2l8 9.46V19l4 2v-8.54z" />,
};

export default function Icon({ name, className = 'size-5' }) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
            className={`shrink-0 ${className}`}
        >
            {shapes[name]}
        </svg>
    );
}
