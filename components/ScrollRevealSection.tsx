'use client';

import { forwardRef, type ReactNode } from 'react';
import { useScrollReveal, getRevealClasses, type ScrollRevealVariant } from '@/hooks/useScrollReveal';

interface ScrollRevealSectionProps {
    children: ReactNode;
    className?: string;
    variant?: ScrollRevealVariant;
    delay?: number;
    threshold?: number;
    rootMargin?: string;
    once?: boolean;
}

/**
 * Section component with built-in scroll reveal animations
 * Creates a premium scrolling experience with smooth, organic transitions
 */
const ScrollRevealSection = forwardRef<HTMLDivElement, ScrollRevealSectionProps>(
    (
        {
            children,
            className = '',
            variant = 'fade-up',
            delay = 0,
            threshold = 0.1,
            rootMargin = '0px 0px -100px 0px',
            once = true,
        },
        externalRef
    ) => {
        const { ref: internalRef, isVisible } = useScrollReveal({
            variant,
            delay,
            threshold,
            rootMargin,
            once,
        });

        // Merge refs if external ref is provided
        const setRefs = (element: HTMLDivElement | null) => {
            (internalRef as React.MutableRefObject<HTMLDivElement | null>).current = element;
            if (typeof externalRef === 'function') {
                externalRef(element);
            } else if (externalRef) {
                (externalRef as React.MutableRefObject<HTMLDivElement | null>).current = element;
            }
        };

        return (
            <div
                ref={setRefs}
                className={getRevealClasses(variant, isVisible, className)}
            >
                {children}
            </div>
        );
    }
);

ScrollRevealSection.displayName = 'ScrollRevealSection';

export default ScrollRevealSection;
