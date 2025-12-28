'use client';

import { useEffect, useRef, useState } from 'react';

export default function ScrollAnimation({ children, animation = 'fadeInUp', delay = 0 }) {
    const ref = useRef(null);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                    observer.unobserve(entry.target);
                }
            },
            {
                threshold: 0.1,
                rootMargin: '0px 0px -50px 0px',
            }
        );

        if (ref.current) {
            observer.observe(ref.current);
        }

        return () => {
            if (ref.current) {
                observer.unobserve(ref.current);
            }
        };
    }, []);

    const animations = {
        fadeInUp: {
            initial: { opacity: 0, transform: 'translateY(30px)' },
            animate: { opacity: 1, transform: 'translateY(0)' },
        },
        fadeInLeft: {
            initial: { opacity: 0, transform: 'translateX(-30px)' },
            animate: { opacity: 1, transform: 'translateX(0)' },
        },
        fadeInRight: {
            initial: { opacity: 0, transform: 'translateX(30px)' },
            animate: { opacity: 1, transform: 'translateX(0)' },
        },
        fadeIn: {
            initial: { opacity: 0 },
            animate: { opacity: 1 },
        },
        scaleIn: {
            initial: { opacity: 0, transform: 'scale(0.9)' },
            animate: { opacity: 1, transform: 'scale(1)' },
        },
        slideUp: {
            initial: { opacity: 0, transform: 'translateY(50px)' },
            animate: { opacity: 1, transform: 'translateY(0)' },
        },
    };

    const anim = animations[animation] || animations.fadeInUp;

    return (
        <div
            ref={ref}
            style={{
                ...anim.initial,
                ...(isVisible ? anim.animate : {}),
                transition: `all 0.6s cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms`,
            }}
        >
            {children}
        </div>
    );
}
