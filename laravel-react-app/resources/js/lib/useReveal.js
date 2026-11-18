import { useEffect, useRef } from 'react';

/**
 * Fade an element in the first time it scrolls into view.
 *
 * Returns a ref for any element with the `reveal` class. The element gets
 * `data-visible="true"` once a fifth of it is on screen, which the CSS turns
 * into a fade-up. Browsers without IntersectionObserver show it at once.
 */
export function useReveal() {
    const ref = useRef(null);

    useEffect(() => {
        const element = ref.current;

        if (!element) {
            return;
        }

        if (!('IntersectionObserver' in window)) {
            element.dataset.visible = 'true';

            return;
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    element.dataset.visible = 'true';
                    observer.disconnect();
                }
            },
            { threshold: 0.2, rootMargin: '0px 0px -40px 0px' },
        );

        observer.observe(element);

        return () => observer.disconnect();
    }, []);

    return ref;
}
