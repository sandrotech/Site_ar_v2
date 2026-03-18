import { useEffect, useRef, useState } from 'react';

export type ScrollRevealVariant =
    | 'fade-up'
    | 'fade-down'
    | 'fade-left'
    | 'fade-right'
    | 'scale-up'
    | 'scale-down'
    | 'slide-up'
    | 'slide-down';

interface UseScrollRevealOptions {
    threshold?: number;
    rootMargin?: string;
    delay?: number;
    variant?: ScrollRevealVariant;
    once?: boolean;
}

/**
 * Hook for premium scroll-triggered reveal animations
 * @param options - Configuration for the scroll reveal behavior
 * @returns Object with ref and isVisible state
 */
export function useScrollReveal({
    threshold = 0.1,
    rootMargin = '0px 0px -100px 0px',
    delay = 0,
    variant = 'fade-up',
    once = true,
}: UseScrollRevealOptions = {}) {
    const ref = useRef<HTMLDivElement>(null);
    const [isVisible, setIsVisible] = useState(false);
    const [hasAnimated, setHasAnimated] = useState(false);

    useEffect(() => {
        const currentRef = ref.current;
        if (!currentRef) return;

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setTimeout(() => {
                            setIsVisible(true);
                            if (once) {
                                setHasAnimated(true);
                            }
                        }, delay);
                    } else if (!once && !hasAnimated) {
                        setIsVisible(false);
                    }
                });
            },
            {
                threshold,
                rootMargin,
            }
        );

        observer.observe(currentRef);

        return () => {
            if (currentRef) {
                observer.unobserve(currentRef);
            }
        };
    }, [threshold, rootMargin, delay, once, hasAnimated]);

    return { ref, isVisible, variant };
}

/**
 * Get animation classes based on variant and visibility
 */
export function getRevealClasses(
    variant: ScrollRevealVariant,
    isVisible: boolean,
    customClasses?: string
): string {
    const baseClasses = 'transition-all duration-700 ease-out';

    const variantClasses = {
        'fade-up': isVisible
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 translate-y-12',
        'fade-down': isVisible
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 -translate-y-12',
        'fade-left': isVisible
            ? 'opacity-100 translate-x-0'
            : 'opacity-0 translate-x-12',
        'fade-right': isVisible
            ? 'opacity-100 translate-x-0'
            : 'opacity-0 -translate-x-12',
        'scale-up': isVisible
            ? 'opacity-100 scale-100'
            : 'opacity-0 scale-95',
        'scale-down': isVisible
            ? 'opacity-100 scale-100'
            : 'opacity-0 scale-105',
        'slide-up': isVisible
            ? 'translate-y-0'
            : 'translate-y-24',
        'slide-down': isVisible
            ? 'translate-y-0'
            : '-translate-y-24',
    };

    return `${baseClasses} ${variantClasses[variant]} ${customClasses || ''}`.trim();
}
