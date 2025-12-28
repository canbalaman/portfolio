'use client';

import { useState, useEffect } from 'react';
import { getSettings, defaultSettings } from '@/lib/firebase';
import styles from './About.module.css';

const About = () => {
    const [settings, setSettings] = useState(defaultSettings.about);
    const [sectionVisible, setSectionVisible] = useState(true);

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const data = await getSettings();
                if (data.about) {
                    setSettings(data.about);
                }
                if (data.sections) {
                    setSectionVisible(data.sections.showAbout !== false);
                }
            } catch (error) {
                console.log('Ayarlar yüklenemedi');
            }
        };

        fetchSettings();
    }, []);

    if (!sectionVisible) return null;

    return (
        <section id="about" className={styles.about}>
            <div className={styles.container}>
                <div className={styles.header}>
                    <h2>{settings.title || 'Hakkımda'}</h2>
                    <p>{settings.subtitle || 'Beni daha yakından tanıyın'}</p>
                </div>

                <div className={styles.content}>
                    <div className={styles.bio}>
                        <div className={styles.bioCard}>
                            <h3>👋 Merhaba!</h3>
                            {(settings.bio || '').split('\n\n').map((paragraph, index) => (
                                <p key={index}>{paragraph}</p>
                            ))}
                            <a href="#contact" className="btn btn-primary">
                                İletişime Geç
                            </a>
                        </div>
                    </div>

                    <div className={styles.skills}>
                        <h3>Yetenekler & Teknolojiler</h3>
                        <div className={styles.skillsGrid}>
                            {(settings.skills || []).map((skill) => (
                                <div key={skill.category} className={styles.skillCategory}>
                                    <h4>{skill.category}</h4>
                                    <div className={styles.skillItems}>
                                        {(skill.items || []).map((item) => (
                                            <span key={item} className={styles.skillTag}>
                                                {item}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default About;
