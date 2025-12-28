'use client';

import { useState, useEffect } from 'react';
import { getSettings, defaultSettings } from '@/lib/firebase';
import styles from './Hero.module.css';

const Hero = () => {
    const [settings, setSettings] = useState(defaultSettings.hero);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const data = await getSettings();
                if (data.hero) {
                    setSettings(data.hero);
                }
            } catch (error) {
                console.log('Ayarlar yüklenemedi, varsayılan kullanılıyor');
            } finally {
                setLoading(false);
            }
        };

        fetchSettings();
    }, []);

    return (
        <section id="home" className={styles.hero}>
            <div className={styles.container}>
                <div className={styles.content}>
                    <p className={styles.greeting}>{settings.greeting || 'Merhaba, Ben'}</p>
                    <h1 className={styles.name}>{settings.name || 'Can Balaman'}</h1>
                    <p className={styles.title}>{settings.title || 'Full Stack Developer & Gamer'}</p>
                    <p className={styles.description}>{settings.description}</p>
                    <div className={styles.cta}>
                        <a href="#projects" className="btn btn-primary">
                            Projelerimi İncele
                        </a>
                        <a href="#contact" className="btn btn-secondary">
                            İletişime Geç
                        </a>
                    </div>
                </div>

                <div className={styles.visual}>
                    <div className={styles.avatarGlow}></div>
                    <div className={styles.avatar}>
                        <span className={styles.avatarEmoji}>{settings.avatarEmoji || '👨‍💻'}</span>
                    </div>
                    <div className={styles.floatingIcons}>
                        <span className={styles.icon} style={{ '--delay': '0s', '--x': '-60px', '--y': '-40px' }}>🎮</span>
                        <span className={styles.icon} style={{ '--delay': '0.5s', '--x': '60px', '--y': '-20px' }}>🎬</span>
                        <span className={styles.icon} style={{ '--delay': '1s', '--x': '-40px', '--y': '60px' }}>💻</span>
                        <span className={styles.icon} style={{ '--delay': '1.5s', '--x': '50px', '--y': '40px' }}>⚛️</span>
                    </div>
                </div>
            </div>

            <div className={styles.scrollIndicator}>
                <span>Keşfet</span>
                <div className={styles.scrollArrow}></div>
            </div>
        </section>
    );
};

export default Hero;
