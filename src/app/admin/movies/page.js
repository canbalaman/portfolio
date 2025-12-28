'use client';

import { useState, useEffect } from 'react';
import { getMovies, addMovie, updateMovie, deleteMovie } from '@/lib/firebase';
import { searchMovies, getMovieDetails } from '@/lib/api';
import styles from '../games/crud.module.css';

export default function MoviesAdmin() {
    const [movies, setMovies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingMovie, setEditingMovie] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        year: new Date().getFullYear(),
        rating: 8,
        note: '',
        status: 'watched',
        genre: 'Drama',
        posterImage: '',
        imdbId: '',
        imdbRating: null,
        director: '',
        actors: '',
    });

    // IMDB arama state
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [searching, setSearching] = useState(false);
    const [showSearch, setShowSearch] = useState(false);

    const genres = ['Drama', 'Sci-Fi', 'Action', 'Comedy', 'Horror', 'Romance', 'Thriller', 'Biography', 'Animation', 'Crime', 'Adventure', 'Fantasy'];
    const statuses = [
        { value: 'watched', label: 'İzlendi ✅' },
        { value: 'planned', label: 'İzlenecek 📋' },
    ];

    useEffect(() => {
        fetchMovies();
    }, []);

    const fetchMovies = async () => {
        try {
            const data = await getMovies();
            setMovies(data);
        } catch (error) {
            console.error('Filmler yüklenemedi:', error);
        } finally {
            setLoading(false);
        }
    };

    // IMDB'den film ara
    const handleSearch = async () => {
        if (!searchQuery.trim()) return;
        setSearching(true);
        try {
            const results = await searchMovies(searchQuery);
            setSearchResults(results);
        } catch (error) {
            console.error('Arama hatası:', error);
        } finally {
            setSearching(false);
        }
    };

    // IMDB'den film seç ve detayları getir
    const selectFromIMDB = async (imdbMovie) => {
        try {
            const details = await getMovieDetails(imdbMovie.imdbId);
            if (details) {
                setFormData({
                    ...formData,
                    title: details.title,
                    year: details.year,
                    genre: details.genre || 'Drama',
                    posterImage: details.poster || '',
                    imdbId: details.imdbId,
                    imdbRating: details.imdbRating,
                    director: details.director || '',
                    actors: details.actors || '',
                    note: details.plot || '',
                });
            } else {
                setFormData({
                    ...formData,
                    title: imdbMovie.title,
                    year: imdbMovie.year,
                    posterImage: imdbMovie.poster || '',
                    imdbId: imdbMovie.imdbId,
                });
            }
            setShowSearch(false);
            setSearchResults([]);
            setSearchQuery('');
        } catch (error) {
            console.error('Detay alma hatası:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingMovie) {
                await updateMovie(editingMovie.id, formData);
            } else {
                await addMovie(formData);
            }
            await fetchMovies();
            resetForm();
        } catch (error) {
            console.error('Kaydetme hatası:', error);
        }
    };

    const handleEdit = (movie) => {
        setEditingMovie(movie);
        setFormData({
            title: movie.title || '',
            year: movie.year || new Date().getFullYear(),
            rating: movie.rating || 8,
            note: movie.note || '',
            status: movie.status || 'watched',
            genre: movie.genre || 'Drama',
            posterImage: movie.posterImage || '',
            imdbId: movie.imdbId || '',
            imdbRating: movie.imdbRating || null,
            director: movie.director || '',
            actors: movie.actors || '',
        });
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (confirm('Bu filmi silmek istediğinize emin misiniz?')) {
            try {
                await deleteMovie(id);
                await fetchMovies();
            } catch (error) {
                console.error('Silme hatası:', error);
            }
        }
    };

    const resetForm = () => {
        setShowForm(false);
        setEditingMovie(null);
        setShowSearch(false);
        setSearchResults([]);
        setSearchQuery('');
        setFormData({
            title: '',
            year: new Date().getFullYear(),
            rating: 8,
            note: '',
            status: 'watched',
            genre: 'Drama',
            posterImage: '',
            imdbId: '',
            imdbRating: null,
            director: '',
            actors: '',
        });
    };

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <h1>🎬 Film Yönetimi</h1>
                <button onClick={() => setShowForm(true)} className={styles.addBtn}>
                    + Yeni Film Ekle
                </button>
            </div>

            {showForm && (
                <div className={styles.modal}>
                    <div className={styles.modalContent}>
                        <div className={styles.modalHeader}>
                            <h2>{editingMovie ? 'Film Düzenle' : 'Yeni Film Ekle'}</h2>
                            <button onClick={resetForm} className={styles.closeBtn}>×</button>
                        </div>

                        {/* IMDB Arama */}
                        {!editingMovie && (
                            <div className={styles.apiSearch}>
                                <div className={styles.apiSearchHeader}>
                                    <button
                                        type="button"
                                        onClick={() => setShowSearch(!showSearch)}
                                        className={styles.apiToggle}
                                    >
                                        🎬 {showSearch ? 'Manuel Giriş' : 'IMDB\'den Ara'}
                                    </button>
                                </div>

                                {showSearch && (
                                    <div className={styles.searchBox}>
                                        <div className={styles.searchInput}>
                                            <input
                                                type="text"
                                                value={searchQuery}
                                                onChange={(e) => setSearchQuery(e.target.value)}
                                                placeholder="Film adı yazın..."
                                                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                                            />
                                            <button type="button" onClick={handleSearch} disabled={searching}>
                                                {searching ? '...' : '🔍'}
                                            </button>
                                        </div>

                                        {searchResults.length > 0 && (
                                            <div className={styles.searchResults}>
                                                {searchResults.map((movie) => (
                                                    <div
                                                        key={movie.imdbId}
                                                        className={styles.searchItem}
                                                        onClick={() => selectFromIMDB(movie)}
                                                    >
                                                        {movie.poster && (
                                                            <img src={movie.poster} alt={movie.title} />
                                                        )}
                                                        <div className={styles.searchItemInfo}>
                                                            <span className={styles.searchItemTitle}>{movie.title}</span>
                                                            <span className={styles.searchItemMeta}>{movie.year}</span>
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
                                <label>Film Adı *</label>
                                <input
                                    type="text"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    required
                                    placeholder="Inception"
                                />
                            </div>

                            <div className={styles.formRow}>
                                <div className={styles.formGroup}>
                                    <label>Yıl</label>
                                    <input
                                        type="number"
                                        value={formData.year}
                                        onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })}
                                        min="1900"
                                        max="2030"
                                    />
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Tür</label>
                                    <select
                                        value={formData.genre}
                                        onChange={(e) => setFormData({ ...formData, genre: e.target.value })}
                                    >
                                        {genres.map(g => (
                                            <option key={g} value={g}>{g}</option>
                                        ))}
                                    </select>
                                </div>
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

                            {formData.status === 'watched' && (
                                <div className={styles.formGroup}>
                                    <label>
                                        Puanın (1-10): {formData.rating}
                                        {formData.imdbRating && (
                                            <span style={{ marginLeft: '1rem', color: 'var(--star-filled)' }}>
                                                IMDB: {formData.imdbRating}/10
                                            </span>
                                        )}
                                    </label>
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

                            {formData.director && (
                                <div className={styles.formGroup}>
                                    <label>Yönetmen</label>
                                    <input
                                        type="text"
                                        value={formData.director}
                                        onChange={(e) => setFormData({ ...formData, director: e.target.value })}
                                        readOnly
                                    />
                                </div>
                            )}

                            <div className={styles.formGroup}>
                                <label>Not / Yorum</label>
                                <textarea
                                    value={formData.note}
                                    onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                                    rows={3}
                                    placeholder="Film hakkında notlarınız..."
                                />
                            </div>

                            <div className={styles.formGroup}>
                                <label>Poster URL</label>
                                <input
                                    type="url"
                                    value={formData.posterImage}
                                    onChange={(e) => setFormData({ ...formData, posterImage: e.target.value })}
                                    placeholder="https://example.com/poster.jpg"
                                />
                                {formData.posterImage && (
                                    <img src={formData.posterImage} alt="Preview" className={styles.preview} />
                                )}
                            </div>

                            <div className={styles.formActions}>
                                <button type="button" onClick={resetForm} className={styles.cancelBtn}>
                                    İptal
                                </button>
                                <button type="submit" className={styles.submitBtn}>
                                    {editingMovie ? 'Güncelle' : 'Kaydet'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {loading ? (
                <div className={styles.loading}>Yükleniyor...</div>
            ) : movies.length === 0 ? (
                <div className={styles.empty}>
                    <p>Henüz film eklenmemiş.</p>
                    <button onClick={() => setShowForm(true)}>İlk filmi ekle</button>
                </div>
            ) : (
                <div className={styles.table}>
                    <div className={styles.tableHeader}>
                        <span>Film</span>
                        <span>Yıl</span>
                        <span>Tür</span>
                        <span>Puan</span>
                        <span>Durum</span>
                        <span>İşlemler</span>
                    </div>
                    {movies.map((movie) => (
                        <div key={movie.id} className={styles.tableRow}>
                            <span className={styles.titleCell}>
                                {movie.posterImage && <img src={movie.posterImage} alt="" className={styles.thumbnail} />}
                                {movie.title}
                            </span>
                            <span>{movie.year}</span>
                            <span>{movie.genre}</span>
                            <span className={styles.rating}>
                                {movie.status === 'watched' ? `⭐ ${movie.rating}/10` : '-'}
                            </span>
                            <span className={`${styles.status} ${movie.status === 'watched' ? styles.completed : styles.playing}`}>
                                {movie.status === 'watched' ? 'İzlendi ✅' : 'İzlenecek 📋'}
                            </span>
                            <span className={styles.actions}>
                                <button onClick={() => handleEdit(movie)} className={styles.editBtn}>✏️</button>
                                <button onClick={() => handleDelete(movie.id)} className={styles.deleteBtn}>🗑️</button>
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
