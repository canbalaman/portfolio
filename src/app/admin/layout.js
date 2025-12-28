'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { onAuthChange, logout } from '@/lib/firebase';
import styles from './admin.module.css';

export default function AdminLayout({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        const unsubscribe = onAuthChange((user) => {
            setUser(user);
            setLoading(false);

            if (!user && pathname !== '/admin/login') {
                router.push('/admin/login');
            }
        });

        return () => unsubscribe();
    }, [router, pathname]);

    const handleLogout = async () => {
        await logout();
        router.push('/admin/login');
    };

    // Login sayfasında layout gösterme
    if (pathname === '/admin/login') {
        return children;
    }

    if (loading) {
        return (
            <div className={styles.loading}>
                <div className={styles.spinner}></div>
                <p>Yükleniyor...</p>
            </div>
        );
    }

    if (!user) {
        return null;
    }

    const navItems = [
        { href: '/admin', label: 'Dashboard', icon: '📊' },
        { href: '/admin/blogs', label: 'Blog', icon: '📝' },
        { href: '/admin/projects', label: 'Projeler', icon: '💻' },
        { href: '/admin/games', label: 'Oyunlar', icon: '🎮' },
        { href: '/admin/movies', label: 'Filmler', icon: '🎬' },
        { href: '/admin/music', label: 'Müzik', icon: '🎵' },
        { href: '/admin/books', label: 'Kitaplar', icon: '📚' },
        { href: '/admin/certificates', label: 'Sertifikalar', icon: '🏆' },
        { href: '/admin/guestbook', label: 'Yorumlar', icon: '💬' },
        { href: '/admin/settings', label: 'Ayarlar', icon: '⚙️' },
    ];

    return (
        <div className={styles.layout}>
            <aside className={styles.sidebar}>
                <div className={styles.logo}>
                    <a href="/">CB</a>
                    <span>Admin</span>
                </div>

                <nav className={styles.nav}>
                    {navItems.map((item) => (
                        <a
                            key={item.href}
                            href={item.href}
                            className={`${styles.navItem} ${pathname === item.href ? styles.active : ''}`}
                        >
                            <span className={styles.navIcon}>{item.icon}</span>
                            {item.label}
                        </a>
                    ))}
                </nav>

                <div className={styles.sidebarFooter}>
                    <a href="/" className={styles.viewSite}>
                        🌐 Siteyi Görüntüle
                    </a>
                    <button onClick={handleLogout} className={styles.logoutBtn}>
                        🚪 Çıkış Yap
                    </button>
                </div>
            </aside>

            <main className={styles.main}>
                <header className={styles.header}>
                    <div className={styles.headerTitle}>
                        {navItems.find(item => item.href === pathname)?.label || 'Admin Panel'}
                    </div>
                    <div className={styles.userInfo}>
                        <span>{user?.email}</span>
                    </div>
                </header>
                <div className={styles.content}>
                    {children}
                </div>
            </main>
        </div>
    );
}
