'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { getGames, getMovies, getProjects, getBlogs, getMusic, getBooks, getCertificates, getComments, getVisitorCount } from '@/lib/firebase';
import styles from './dashboard.module.css';

// Chart'ları dynamic import ile yükle (SSR sorunları önlemek için)
const ContentChart = dynamic(() => import('@/components/charts/ContentChart'), { ssr: false });
const VisitorChart = dynamic(() => import('@/components/charts/VisitorChart'), { ssr: false });

export default function AdminDashboard() {
    const [stats, setStats] = useState({
        games: 0,
        movies: 0,
        projects: 0,
        blogs: 0,
        music: 0,
        books: 0,
        certificates: 0,
        pendingComments: 0,
        visitors: 0,
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const [games, movies, projects, blogs, music, books, certificates, comments, visitors] = await Promise.all([
                    getGames(),
                    getMovies(),
                    getProjects(),
                    getBlogs(),
                    getMusic(),
                    getBooks(),
                    getCertificates(),
                    getComments(false),
                    getVisitorCount(),
                ]);
                setStats({
                    games: games.length,
                    movies: movies.length,
                    projects: projects.length,
                    blogs: blogs.length,
                    music: music.length,
                    books: books.length,
                    certificates: certificates.length,
                    pendingComments: comments.filter(c => !c.approved).length,
                    visitors: visitors,
                });
            } catch (error) {
                console.log('Stats yüklenirken hata:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    const statCards = [
        { label: 'Blog Yazısı', value: stats.blogs, icon: '📝', href: '/admin/blogs', color: '#6366f1' },
        { label: 'Projeler', value: stats.projects, icon: '💻', href: '/admin/projects', color: '#8b5cf6' },
        { label: 'Oyunlar', value: stats.games, icon: '🎮', href: '/admin/games', color: '#a855f7' },
        { label: 'Filmler', value: stats.movies, icon: '🎬', href: '/admin/movies', color: '#ec4899' },
        { label: 'Şarkılar', value: stats.music, icon: '🎵', href: '/admin/music', color: '#f59e0b' },
        { label: 'Kitaplar', value: stats.books, icon: '📚', href: '/admin/books', color: '#14b8a6' },
        { label: 'Sertifikalar', value: stats.certificates, icon: '🏆', href: '/admin/certificates', color: '#22c55e' },
        { label: 'Bekleyen Yorum', value: stats.pendingComments, icon: '💬', href: '/admin/guestbook', color: '#ef4444' },
    ];

    return (
        <div className={styles.dashboard}>
            <div className={styles.welcome}>
                <h1>Hoş Geldiniz! 👋</h1>
                <p>Web sitenizi buradan yönetebilirsiniz.</p>
                <div className={styles.visitorBadge}>
                    👁️ {loading ? '...' : stats.visitors} Toplam Ziyaretçi
                </div>
            </div>

            {/* Grafikler */}
            <div className={styles.chartsGrid}>
                <section className={styles.chartCard}>
                    <h3>📊 İçerik Dağılımı</h3>
                    {!loading && <ContentChart stats={stats} />}
                </section>

                <section className={styles.chartCard}>
                    <h3>📈 Ziyaretçi Trendi (Son 7 Gün)</h3>
                    <VisitorChart />
                </section>
            </div>

            <section className={styles.section}>
                <h2>📊 İstatistikler</h2>
                <div className={styles.statsGrid}>
                    {statCards.map((stat) => (
                        <a key={stat.label} href={stat.href} className={styles.statCard}>
                            <div className={styles.statIcon} style={{ background: `${stat.color}20` }}>
                                {stat.icon}
                            </div>
                            <div className={styles.statInfo}>
                                <span className={styles.statValue}>
                                    {loading ? '...' : stat.value}
                                </span>
                                <span className={styles.statLabel}>{stat.label}</span>
                            </div>
                        </a>
                    ))}
                </div>
            </section>

            <section className={styles.section}>
                <h2>📌 Bilgi</h2>
                <div className={styles.infoCard}>
                    <p>
                        <strong>Firebase Firestore</strong> veritabanına bağlısınız.
                        Eklediğiniz tüm içerikler otomatik olarak ana sayfada görünecek.
                    </p>
                    <ul>
                        <li>📝 Blog yazıları yayınlayabilirsiniz</li>
                        <li>🎮 Oyun ve 🎬 Film koleksiyonları</li>
                        <li>🎵 Favori şarkılarınız (YouTube)</li>
                        <li>📚 Okuduğunuz kitaplar</li>
                        <li>🏆 Sertifikalar ve başarılar</li>
                        <li>💬 Ziyaretçi yorumları</li>
                    </ul>
                </div>
            </section>
        </div>
    );
}
