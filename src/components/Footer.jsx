'use client';

import { useState, useEffect } from 'react';
import { getSettings, defaultSettings } from '@/lib/firebase';
import styles from './Footer.module.css';

const Footer = () => {
    const [settings, setSettings] = useState(defaultSettings.footer);

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const data = await getSettings();
                if (data.footer) {
                    setSettings(data.footer);
                }
            } catch (error) {
                console.log('Footer ayarları yüklenemedi');
            }
        };

        fetchSettings();
    }, []);

    const currentYear = new Date().getFullYear();

    const quickLinks = [
        { href: '#about', label: 'Hakkımda' },
        { href: '#projects', label: 'Projeler' },
        { href: '#games', label: 'Oyunlar' },
        { href: '#movies', label: 'Filmler' },
    ];

    return (
        <footer className={styles.footer}>
            <div className={styles.container}>
                <div className={styles.content}>
                    <div className={styles.brand}>
                        <span className={styles.logo}>{settings.logo || 'CB'}</span>
                        <p>{settings.tagline || 'Full Stack Developer & Gamer'}</p>
                    </div>

                    <div className={styles.links}>
                        <h4>Hızlı Linkler</h4>
                        <ul>
                            {quickLinks.map((link) => (
                                <li key={link.href}>
                                    <a href={link.href}>{link.label}</a>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                <div className={styles.bottom}>
                    <p>© {currentYear} {settings.copyright || 'Can Balaman'}. Tüm hakları saklıdır.</p>
                    <p className={styles.madeWith}>
                        Next.js & Firebase ile ❤️ yapıldı
                    </p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
