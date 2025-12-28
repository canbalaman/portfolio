'use client';

import { useState, useEffect } from 'react';
import { getMusic } from '@/lib/firebase';
import styles from './Music.module.css';

const Music = () => {
    const [music, setMusic] = useState([]);
    const [loading, setLoading] = useState(true);
    const [playing, setPlaying] = useState(null);

    useEffect(() => {
        const fetchMusic = async () => {
            try {
                const data = await getMusic();
                setMusic(data);
            } catch (error) {
                console.log('Müzikler yüklenemedi');
            } finally {
                setLoading(false);
            }
        };

        fetchMusic();
    }, []);

    if (!loading && music.length === 0) return null;

    return (
        <section id="music" className={styles.music}>
            <div className={styles.container}>
                <div className={styles.header}>
                    <h2>🎵 Müzik</h2>
                    <p>Favori şarkılarım</p>
                </div>

                {loading ? (
                    <div className={styles.loading}>Yükleniyor...</div>
                ) : (
                    <div className={styles.grid}>
                        {music.map((item, index) => (
                            <div
                                key={item.id}
                                className={styles.card}
                                style={{ animationDelay: `${index * 0.1}s` }}
                            >
                                {item.youtubeId && (
                                    <div className={styles.player}>
                                        {playing === item.id ? (
                                            <iframe
                                                src={`https://www.youtube.com/embed/${item.youtubeId}?autoplay=1`}
                                                title={item.title}
                                                frameBorder="0"
                                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                allowFullScreen
                                            />
                                        ) : (
                                            <div
                                                className={styles.thumbnail}
                                                onClick={() => setPlaying(item.id)}
                                            >
                                                <img
                                                    src={`https://img.youtube.com/vi/${item.youtubeId}/mqdefault.jpg`}
                                                    alt={item.title}
                                                />
                                                <div className={styles.playBtn}>▶</div>
                                            </div>
                                        )}
                                    </div>
                                )}
                                <div className={styles.info}>
                                    <h3>{item.title}</h3>
                                    <p className={styles.artist}>{item.artist}</p>
                                    <span className={styles.genre}>{item.genre}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
};

export default Music;
