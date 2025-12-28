'use client';

import { useState, useEffect } from 'react';
import { getBlogs, getSettings } from '@/lib/firebase';
import styles from './Blog.module.css';

const Blog = () => {
    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBlogs = async () => {
            try {
                const data = await getBlogs();
                // Sadece yayınlanmış blogları göster
                setBlogs(data.filter(blog => blog.published));
            } catch (error) {
                console.log('Bloglar yüklenemedi');
            } finally {
                setLoading(false);
            }
        };

        fetchBlogs();
    }, []);

    if (!loading && blogs.length === 0) return null;

    const formatDate = (timestamp) => {
        if (!timestamp) return '';
        const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
        return date.toLocaleDateString('tr-TR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    return (
        <section id="blog" className={styles.blog}>
            <div className={styles.container}>
                <div className={styles.header}>
                    <h2>📝 Blog</h2>
                    <p>Düşüncelerim ve yazılarım</p>
                </div>

                {loading ? (
                    <div className={styles.loading}>Yükleniyor...</div>
                ) : (
                    <div className={styles.grid}>
                        {blogs.map((blog, index) => (
                            <article
                                key={blog.id}
                                className={styles.card}
                                style={{ animationDelay: `${index * 0.1}s` }}
                            >
                                {blog.coverImage && (
                                    <div className={styles.cardImage}>
                                        <img src={blog.coverImage} alt={blog.title} />
                                    </div>
                                )}
                                <div className={styles.cardContent}>
                                    <span className={styles.category}>{blog.category}</span>
                                    <h3 className={styles.cardTitle}>{blog.title}</h3>
                                    {blog.excerpt && (
                                        <p className={styles.excerpt}>{blog.excerpt}</p>
                                    )}
                                    <div className={styles.meta}>
                                        <span className={styles.date}>{formatDate(blog.createdAt)}</span>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
};

export default Blog;
