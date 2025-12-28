'use client';

import { useState, useEffect } from 'react';
import { getMovies, getSettings } from '@/lib/firebase';
import styles from './Movies.module.css';

const Movies = () => {
    const [movies, setMovies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [sectionVisible, setSectionVisible] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [moviesData, settingsData] = await Promise.all([
                    getMovies(),
                    getSettings()
                ]);
                if (moviesData.length > 0) {
                    setMovies(moviesData);
                }
                if (settingsData.sections) {
                    setSectionVisible(settingsData.sections.showMovies !== false);
                }
            } catch (error) {
                console.log('Veri yüklenemedi');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const filteredMovies = movies.filter(movie =>
        filter === 'all' || movie.status === filter
    );

    const getGenreEmoji = (genre) => {
        const emojis = {
            'Sci-Fi': '🚀',
            'Drama': '🎭',
            'Action': '💥',
            'Comedy': '😂',
            'Horror': '👻',
            'Romance': '💕',
            'Biography': '📖',
            'Thriller': '🔪',
            'Animation': '🎨',
        };
        return emojis[genre] || '🎬';
    };

    if (!sectionVisible) return null;
    if (!loading && movies.length === 0) return null;

    return (
        <section id="movies" className={styles.movies}>
            <div className={styles.container}>
                <div className={styles.header}>
                    <h2>🎬 Film Listem</h2>
                    <p>İzlediğim ve izlemeyi planladığım filmler</p>
                </div>

                {movies.length > 0 && (
                    <div className={styles.filters}>
                        {['all', 'watched', 'planned'].map((f) => (
                            <button
                                key={f}
                                className={`${styles.filterBtn} ${filter === f ? styles.active : ''}`}
                                onClick={() => setFilter(f)}
                            >
                                {f === 'all' ? 'Tümü' : f === 'watched' ? 'İzlendi ✅' : 'İzlenecek 📋'}
                            </button>
                        ))}
                    </div>
                )}

                {loading ? (
                    <div className={styles.loading}>Yükleniyor...</div>
                ) : (
                    <div className={styles.grid}>
                        {filteredMovies.map((movie, index) => (
                            <article
                                key={movie.id}
                                className={styles.card}
                                style={{ animationDelay: `${index * 0.1}s` }}
                            >
                                <div className={styles.cardImage}>
                                    {movie.posterImage ? (
                                        <img src={movie.posterImage} alt={movie.title} />
                                    ) : (
                                        <div className={styles.placeholder}>
                                            <span>{getGenreEmoji(movie.genre)}</span>
                                        </div>
                                    )}
                                    <span className={`${styles.status} ${movie.status === 'watched' ? styles.watched : styles.planned}`}>
                                        {movie.status === 'watched' ? '✅ İzlendi' : '📋 İzlenecek'}
                                    </span>
                                </div>

                                <div className={styles.cardContent}>
                                    <div className={styles.cardHeader}>
                                        <h3 className={styles.cardTitle}>{movie.title}</h3>
                                        <span className={styles.year}>{movie.year}</span>
                                    </div>

                                    <div className={styles.meta}>
                                        <span className={styles.genre}>
                                            {getGenreEmoji(movie.genre)} {movie.genre}
                                        </span>
                                        {movie.rating && (
                                            <span className={styles.rating}>
                                                ⭐ {movie.rating}/10
                                            </span>
                                        )}
                                    </div>

                                    {movie.note && (
                                        <p className={styles.note}>{movie.note}</p>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
};

export default Movies;
