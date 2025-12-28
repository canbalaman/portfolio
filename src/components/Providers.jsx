'use client';

import { ThemeProvider } from '@/context/ThemeContext';
import ThemeToggle from '@/components/ThemeToggle';

export default function Providers({ children }) {
    return (
        <ThemeProvider>
            {children}
            <ThemeToggle />
        </ThemeProvider>
    );
}
