'use client';

import { useState, useEffect } from 'react';
import { getGames, getSettings } from '@/lib/firebase';
import styles from './Games.module.css';

const StarRating = ({ rating }) => {
    const fullStars = Math.floor(rating / 2);
    const hasHalfStar = rating % 2 >= 1;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

    return (
        <div className={styles.rating}>
            {[...Array(fullStars)].map((_, i) => (
                <span key={`full-${i}`} className={`${styles.star} ${styles.filled}`}>★</span>
            ))}
            {hasHalfStar && <span className={`${styles.star} ${styles.half}`}>★</span>}
            {[...Array(emptyStars)].map((_, i) => (
                <span key={`empty-${i}`} className={styles.star}>★</span>
            ))}
            <span className={styles.ratingValue}>{rating}/10</span>
        </div>
    );
};

const Games = () => {
    const [games, setGames] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [sectionVisible, setSectionVisible] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [gamesData, settingsData] = await Promise.all([
                    getGames(),
                    getSettings()
                ]);
                if (gamesData.length > 0) {
                    setGames(gamesData);
                }
                if (settingsData.sections) {
                    setSectionVisible(settingsData.sections.showGames !== false);
                }
            } catch (error) {
                console.log('Veri yüklenemedi');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const filteredGames = games.filter(game =>
        filter === 'all' || game.status === filter
    );

    const getStatusBadge = (status) => {
        const badges = {
            completed: { label: 'Tamamlandı', class: styles.statusCompleted },
            playing: { label: 'Oynuyor', class: styles.statusPlaying },
            dropped: { label: 'Bırakıldı', class: styles.statusDropped },
        };
        return badges[status] || badges.completed;
    };

    const getPlatformIcon = (platform) => {
        const icons = {
            'PlayStation': '🎮',
            'PC': '🖥️',
            'Xbox': '🎮',
            'Nintendo': '🕹️',
            'Mobile': '📱',
        };
        return icons[platform] || '🎮';
    };

    if (!sectionVisible) return null;
    if (!loading && games.length === 0) return null;

    return (
        <section id="games" className={styles.games}>
            <div className={styles.container}>
                <div className={styles.header}>
                    <h2>🎮 Oyun Koleksiyonum</h2>
                    <p>Oynadığım ve puanladığım oyunlar</p>
                </div>

                {games.length > 0 && (
                    <div className={styles.filters}>
                        {['all', 'completed', 'playing'].map((f) => (
                            <button
                                key={f}
                                className={`${styles.filterBtn} ${filter === f ? styles.active : ''}`}
                                onClick={() => setFilter(f)}
                            >
                                {f === 'all' ? 'Tümü' : f === 'completed' ? 'Tamamlanan' : 'Oynanıyor'}
                            </button>
                        ))}
                    </div>
                )}

                {loading ? (
                    <div className={styles.loading}>Yükleniyor...</div>
                ) : (
                    <div className={styles.grid}>
                        {filteredGames.map((game, index) => {
                            const badge = getStatusBadge(game.status);
                            return (
                                <article
                                    key={game.id}
                                    className={styles.card}
                                    style={{ animationDelay: `${index * 0.1}s` }}
                                >
                                    <div className={styles.cardImage}>
                                        {game.coverImage ? (
                                            <img src={game.coverImage} alt={game.title} />
                                        ) : (
                                            <div className={styles.placeholder}>
                                                <span>{getPlatformIcon(game.platform)}</span>
                                            </div>
                                        )}
                                        <span className={`${styles.status} ${badge.class}`}>
                                            {badge.label}
                                        </span>
                                    </div>

                                    <div className={styles.cardContent}>
                                        <div className={styles.cardHeader}>
                                            <h3 className={styles.cardTitle}>{game.title}</h3>
                                            <span className={styles.platform}>
                                                {getPlatformIcon(game.platform)} {game.platform}
                                            </span>
                                        </div>

                                        <StarRating rating={game.rating} />

                                        {game.review && (
                                            <p className={styles.review}>{game.review}</p>
                                        )}
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </div>
        </section>
    );
};

export default Games;
