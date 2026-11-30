import { useCallback, useEffect, useRef, useState } from 'react';
import Icon from './Icon';

/**
 * A horizontal carousel of cards (adapted from 21st.dev's "Product
 * Carousel", with slide dots and edge fades from its "Snap Carousel").
 *
 * The track is a native scroll-snap list, so swiping, trackpads and the
 * keyboard work without a carousel library. The arrows page by 80% of the
 * view and hide at either end; the dots show which page is in view.
 * Children should be <li> elements.
 */
export default function Carousel({ label, className = '', children }) {
    const trackRef = useRef(null);
    const frameRef = useRef(0);
    const [state, setState] = useState({ atStart: true, atEnd: false, page: 0, pages: 1 });

    const measure = useCallback(() => {
        const track = trackRef.current;

        if (!track) {
            return;
        }

        const pages = Math.max(1, Math.ceil(track.scrollWidth / track.clientWidth - 0.05));
        const maxScroll = track.scrollWidth - track.clientWidth;

        setState({
            atStart: track.scrollLeft <= 1,
            atEnd: track.scrollLeft >= maxScroll - 1,
            page: maxScroll <= 0 ? 0 : Math.round((track.scrollLeft / maxScroll) * (pages - 1)),
            pages,
        });
    }, []);

    // Measure at most once per frame while scrolling.
    const onScroll = useCallback(() => {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = requestAnimationFrame(measure);
    }, [measure]);

    useEffect(() => {
        measure();
        window.addEventListener('resize', measure);

        return () => {
            window.removeEventListener('resize', measure);
            cancelAnimationFrame(frameRef.current);
        };
    }, [measure]);

    function scrollByPage(direction) {
        const track = trackRef.current;
        track?.scrollBy({ left: direction * track.clientWidth * 0.8, behavior: 'smooth' });
    }

    function goToPage(page) {
        const track = trackRef.current;

        if (track) {
            const maxScroll = track.scrollWidth - track.clientWidth;
            track.scrollTo({ left: (maxScroll * page) / Math.max(state.pages - 1, 1), behavior: 'smooth' });
        }
    }

    function onKeyDown(event) {
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
            event.preventDefault();
            scrollByPage(event.key === 'ArrowRight' ? 1 : -1);
        }
    }

    const scrollable = state.pages > 1;
    const arrowClass =
        'glass-solid absolute top-[38%] z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-full shadow-lg transition duration-300 hover:scale-110 disabled:pointer-events-none disabled:opacity-0 max-sm:hidden';

    return (
        <div role="region" aria-roledescription="carousel" aria-label={label} className={`relative ${className}`}>
            <ul
                ref={trackRef}
                onScroll={onScroll}
                onKeyDown={onKeyDown}
                tabIndex={0}
                aria-label={`${label}, use the arrow keys to scroll`}
                className="carousel-track stagger"
                data-at-start={state.atStart}
                data-at-end={state.atEnd}
            >
                {children}
            </ul>

            {scrollable && (
                <>
                    <button
                        type="button"
                        onClick={() => scrollByPage(-1)}
                        disabled={state.atStart}
                        aria-label="Previous deals"
                        className={`${arrowClass} -left-3`}
                    >
                        <Icon name="chevron-left" />
                    </button>
                    <button
                        type="button"
                        onClick={() => scrollByPage(1)}
                        disabled={state.atEnd}
                        aria-label="Next deals"
                        className={`${arrowClass} -right-3`}
                    >
                        <Icon name="chevron-left" className="size-5 rotate-180" />
                    </button>

                    <div className="mt-3 flex justify-center gap-1.5">
                        {Array.from({ length: state.pages }, (_, page) => (
                            <button
                                key={page}
                                type="button"
                                onClick={() => goToPage(page)}
                                aria-label={`Show page ${page + 1} of ${state.pages}`}
                                aria-current={page === state.page ? 'true' : undefined}
                                className="flex size-6 items-center justify-center"
                            >
                                <span
                                    className={`block h-2 rounded-full transition-all duration-500 ${
                                        page === state.page ? 'w-6 bg-accent' : 'w-2 bg-line hover:bg-ink-muted'
                                    }`}
                                />
                            </button>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}
