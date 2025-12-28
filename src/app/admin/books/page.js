'use client';

import { useState, useEffect } from 'react';
import { getBooks, addBook, updateBook, deleteBook } from '@/lib/firebase';
import { searchBooks, getBookDetails } from '@/lib/api';
import styles from '../games/crud.module.css';

export default function BooksAdmin() {
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingBook, setEditingBook] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        author: '',
        rating: 8,
        note: '',
        status: 'read',
        coverImage: '',
        googleBooksId: '',
    });

    // Arama state
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [searching, setSearching] = useState(false);
    const [showSearch, setShowSearch] = useState(false);

    const statuses = [
        { value: 'read', label: 'Okundu ✅' },
        { value: 'reading', label: 'Okunuyor 📖' },
        { value: 'planned', label: 'Okunacak 📋' },
    ];

    useEffect(() => {
        fetchBooks();
    }, []);

    const fetchBooks = async () => {
        try {
            const data = await getBooks();
            setBooks(data);
        } catch (error) {
            console.error('Kitaplar yüklenemedi:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = async () => {
        if (!searchQuery.trim()) return;
        setSearching(true);
        try {
            const results = await searchBooks(searchQuery);
            setSearchResults(results);
        } catch (error) {
            console.error('Arama hatası:', error);
        } finally {
            setSearching(false);
        }
    };

    const selectFromSearch = async (book) => {
        setFormData({
            ...formData,
            title: book.title,
            author: book.author,
            coverImage: book.coverImage || '',
            googleBooksId: book.id,
        });
        setShowSearch(false);
        setSearchResults([]);
        setSearchQuery('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingBook) {
                await updateBook(editingBook.id, formData);
            } else {
                await addBook(formData);
            }
            await fetchBooks();
            resetForm();
        } catch (error) {
            console.error('Kaydetme hatası:', error);
        }
    };

    const handleEdit = (book) => {
        setEditingBook(book);
        setFormData({
            title: book.title || '',
            author: book.author || '',
            rating: book.rating || 8,
            note: book.note || '',
            status: book.status || 'read',
            coverImage: book.coverImage || '',
            googleBooksId: book.googleBooksId || '',
        });
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (confirm('Bu kitabı silmek istediğinize emin misiniz?')) {
            try {
                await deleteBook(id);
                await fetchBooks();
            } catch (error) {
                console.error('Silme hatası:', error);
            }
        }
    };

    const resetForm = () => {
        setShowForm(false);
        setEditingBook(null);
        setShowSearch(false);
        setSearchResults([]);
        setSearchQuery('');
        setFormData({
            title: '',
            author: '',
            rating: 8,
            note: '',
            status: 'read',
            coverImage: '',
            googleBooksId: '',
        });
    };

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <h1>📚 Kitap Yönetimi</h1>
                <button onClick={() => setShowForm(true)} className={styles.addBtn}>
                    + Kitap Ekle
                </button>
            </div>

            {showForm && (
                <div className={styles.modal}>
                    <div className={styles.modalContent}>
                        <div className={styles.modalHeader}>
                            <h2>{editingBook ? 'Kitap Düzenle' : 'Yeni Kitap'}</h2>
                            <button onClick={resetForm} className={styles.closeBtn}>×</button>
                        </div>

                        {!editingBook && (
                            <div className={styles.apiSearch}>
                                <div className={styles.apiSearchHeader}>
                                    <button
                                        type="button"
                                        onClick={() => setShowSearch(!showSearch)}
                                        className={styles.apiToggle}
                                    >
                                        📚 {showSearch ? 'Manuel Giriş' : 'Google Books\'tan Ara'}
                                    </button>
                                </div>

                                {showSearch && (
                                    <div className={styles.searchBox}>
                                        <div className={styles.searchInput}>
                                            <input
                                                type="text"
                                                value={searchQuery}
                                                onChange={(e) => setSearchQuery(e.target.value)}
                                                placeholder="Kitap adı yazın..."
                                                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                                            />
                                            <button type="button" onClick={handleSearch} disabled={searching}>
                                                {searching ? '...' : '🔍'}
                                            </button>
                                        </div>

                                        {searchResults.length > 0 && (
                                            <div className={styles.searchResults}>
                                                {searchResults.map((book) => (
                                                    <div
                                                        key={book.id}
                                                        className={styles.searchItem}
                                                        onClick={() => selectFromSearch(book)}
                                                    >
                                                        {book.coverImage && (
                                                            <img src={book.coverImage} alt={book.title} />
                                                        )}
                                                        <div className={styles.searchItemInfo}>
                                                            <span className={styles.searchItemTitle}>{book.title}</span>
                                                            <span className={styles.searchItemMeta}>{book.author}</span>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className={styles.form}>
                            <div className={styles.formGroup}>
                                <label>Kitap Adı *</label>
                                <input
                                    type="text"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    required
                                    placeholder="1984"
                                />
                            </div>

                            <div className={styles.formGroup}>
                                <label>Yazar *</label>
                                <input
                                    type="text"
                                    value={formData.author}
                                    onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                                    required
                                    placeholder="George Orwell"
                                />
                            </div>

                            <div className={styles.formGroup}>
                                <label>Durum</label>
                                <select
                                    value={formData.status}
                                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                >
                                    {statuses.map(s => (
                                        <option key={s.value} value={s.value}>{s.label}</option>
                                    ))}
                                </select>
                            </div>

                            {formData.status === 'read' && (
                                <div className={styles.formGroup}>
                                    <label>Puan (1-10): {formData.rating}</label>
                                    <input
                                        type="range"
                                        min="1"
                                        max="10"
                                        step="0.5"
                                        value={formData.rating}
                                        onChange={(e) => setFormData({ ...formData, rating: parseFloat(e.target.value) })}
                                        className={styles.rangeInput}
                                    />
                                </div>
                            )}

                            <div className={styles.formGroup}>
                                <label>Not</label>
                                <textarea
                                    value={formData.note}
                                    onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                                    rows={3}
                                    placeholder="Kitap hakkında notlarınız..."
                                />
                            </div>

                            <div className={styles.formGroup}>
                                <label>Kapak Resmi URL</label>
                                <input
                                    type="url"
                                    value={formData.coverImage}
                                    onChange={(e) => setFormData({ ...formData, coverImage: e.target.value })}
                                    placeholder="https://example.com/cover.jpg"
                                />
                                {formData.coverImage && (
                                    <img src={formData.coverImage} alt="Preview" className={styles.preview} />
                                )}
                            </div>

                            <div className={styles.formActions}>
                                <button type="button" onClick={resetForm} className={styles.cancelBtn}>
                                    İptal
                                </button>
                                <button type="submit" className={styles.submitBtn}>
                                    {editingBook ? 'Güncelle' : 'Kaydet'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {loading ? (
                <div className={styles.loading}>Yükleniyor...</div>
            ) : books.length === 0 ? (
                <div className={styles.empty}>
                    <p>Henüz kitap eklenmemiş.</p>
                    <button onClick={() => setShowForm(true)}>İlk kitabı ekle</button>
                </div>
            ) : (
                <div className={styles.table}>
                    <div className={styles.tableHeader} style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr 100px' }}>
                        <span>Kitap</span>
                        <span>Yazar</span>
                        <span>Puan</span>
                        <span>Durum</span>
                        <span>İşlemler</span>
                    </div>
                    {books.map((book) => (
                        <div key={book.id} className={styles.tableRow} style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr 100px' }}>
                            <span className={styles.titleCell}>
                                {book.coverImage && <img src={book.coverImage} alt="" className={styles.thumbnail} />}
                                {book.title}
                            </span>
                            <span>{book.author}</span>
                            <span className={styles.rating}>
                                {book.status === 'read' ? `⭐ ${book.rating}/10` : '-'}
                            </span>
                            <span className={`${styles.status} ${book.status === 'read' ? styles.completed : book.status === 'reading' ? styles.playing : styles.dropped}`}>
                                {statuses.find(s => s.value === book.status)?.label}
                            </span>
                            <span className={styles.actions}>
                                <button onClick={() => handleEdit(book)} className={styles.editBtn}>✏️</button>
                                <button onClick={() => handleDelete(book.id)} className={styles.deleteBtn}>🗑️</button>
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
