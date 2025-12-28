'use client';

import { useState, useEffect } from 'react';
import { getCertificates } from '@/lib/firebase';
import styles from './Certificates.module.css';

const Certificates = () => {
    const [certificates, setCertificates] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCertificates = async () => {
            try {
                const data = await getCertificates();
                setCertificates(data);
            } catch (error) {
                console.log('Sertifikalar yüklenemedi');
            } finally {
                setLoading(false);
            }
        };

        fetchCertificates();
    }, []);

    if (!loading && certificates.length === 0) return null;

    return (
        <section id="certificates" className={styles.certificates}>
            <div className={styles.container}>
                <div className={styles.header}>
                    <h2>🏆 Sertifikalar</h2>
                    <p>Aldığım sertifikalar ve başarılar</p>
                </div>

                {loading ? (
                    <div className={styles.loading}>Yükleniyor...</div>
                ) : (
                    <div className={styles.grid}>
                        {certificates.map((cert, index) => (
                            <article
                                key={cert.id}
                                className={styles.card}
                                style={{ animationDelay: `${index * 0.1}s` }}
                            >
                                {cert.imageUrl && (
                                    <div className={styles.cardImage}>
                                        <img src={cert.imageUrl} alt={cert.title} />
                                    </div>
                                )}
                                <div className={styles.cardContent}>
                                    <h3>{cert.title}</h3>
                                    <p className={styles.issuer}>{cert.issuer}</p>
                                    {cert.date && <span className={styles.date}>{cert.date}</span>}
                                    {cert.credentialUrl && (
                                        <a
                                            href={cert.credentialUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className={styles.link}
                                        >
                                            Doğrula →
                                        </a>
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

export default Certificates;
