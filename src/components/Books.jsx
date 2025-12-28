'use client';

import { useState, useEffect } from 'react';
import { getBooks } from '@/lib/firebase';
import styles from './Books.module.css';

const Books = () => {
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        const fetchBooks = async () => {
            try {
                const data = await getBooks();
                setBooks(data);
            } catch (error) {
                console.log('Kitaplar yüklenemedi');
            } finally {
                setLoading(false);
            }
        };

        fetchBooks();
    }, []);

    if (!loading && books.length === 0) return null;

    const filteredBooks = books.filter(book =>
        filter === 'all' || book.status === filter
    );

    return (
        <section id="books" className={styles.books}>
            <div className={styles.container}>
                <div className={styles.header}>
                    <h2>📚 Kitaplığım</h2>
                    <p>Okuduğum ve okumak istediğim kitaplar</p>
                </div>

                {books.length > 0 && (
                    <div className={styles.filters}>
                        {['all', 'read', 'reading', 'planned'].map((f) => (
                            <button
                                key={f}
                                className={`${styles.filterBtn} ${filter === f ? styles.active : ''}`}
                                onClick={() => setFilter(f)}
                            >
                                {f === 'all' ? 'Tümü' : f === 'read' ? 'Okundu ✅' : f === 'reading' ? 'Okunuyor 📖' : 'Okunacak 📋'}
                            </button>
                        ))}
                    </div>
                )}

                {loading ? (
                    <div className={styles.loading}>Yükleniyor...</div>
                ) : (
                    <div className={styles.grid}>
                        {filteredBooks.map((book, index) => (
                            <article
                                key={book.id}
                                className={styles.card}
                                style={{ animationDelay: `${index * 0.1}s` }}
                            >
                                <div className={styles.cardImage}>
                                    {book.coverImage ? (
                                        <img src={book.coverImage} alt={book.title} />
                                    ) : (
                                        <div className={styles.placeholder}>📚</div>
                                    )}
                                    <span className={`${styles.status} ${styles[book.status]}`}>
                                        {book.status === 'read' ? '✅' : book.status === 'reading' ? '📖' : '📋'}
                                    </span>
                                </div>
                                <div className={styles.cardContent}>
                                    <h3>{book.title}</h3>
                                    <p className={styles.author}>{book.author}</p>
                                    {book.status === 'read' && book.rating && (
                                        <span className={styles.rating}>⭐ {book.rating}/10</span>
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

export default Books;
