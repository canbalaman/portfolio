'use client';

import { useTheme } from '@/context/ThemeContext';
import styles from './ThemeToggle.module.css';

export default function ThemeToggle() {
    const { theme, toggleTheme, mounted } = useTheme();

    // Hydration mismatch önlemek için mounted olana kadar render etme
    if (!mounted) {
        return null;
    }

    return (
        <button
            onClick={toggleTheme}
            className={styles.toggle}
            aria-label="Tema değiştir"
            title={theme === 'dark' ? 'Açık temaya geç' : 'Koyu temaya geç'}
        >
            <span className={styles.icon}>
                {theme === 'dark' ? '☀️' : '🌙'}
            </span>
        </button>
    );
}
