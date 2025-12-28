'use client';

import { useState, useEffect } from 'react';
import { getGames, addGame, updateGame, deleteGame } from '@/lib/firebase';
import { searchGames, getGameDetails } from '@/lib/api';
import styles from './crud.module.css';

export default function GamesAdmin() {
    const [games, setGames] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingGame, setEditingGame] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        platform: 'PC',
        rating: 8,
        review: '',
        status: 'completed',
        coverImage: '',
        steamId: '',
    });

    // Steam arama state
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [searching, setSearching] = useState(false);
    const [showSearch, setShowSearch] = useState(false);

    const platforms = ['PC', 'PlayStation', 'Xbox', 'Nintendo', 'Mobile'];
    const statuses = [
        { value: 'completed', label: 'Tamamlandı' },
        { value: 'playing', label: 'Oynuyor' },
        { value: 'dropped', label: 'Bırakıldı' },
    ];

    useEffect(() => {
        fetchGames();
    }, []);

    const fetchGames = async () => {
        try {
            const data = await getGames();
            setGames(data);
        } catch (error) {
            console.error('Oyunlar yüklenemedi:', error);
        } finally {
            setLoading(false);
        }
    };

    // Steam'den oyun ara
    const handleSearch = async () => {
        if (!searchQuery.trim()) return;
        setSearching(true);
        try {
            const results = await searchGames(searchQuery);
            setSearchResults(results);
        } catch (error) {
            console.error('Arama hatası:', error);
        } finally {
            setSearching(false);
        }
    };

    // Steam'den oyun seç ve detayları getir
    const selectFromSteam = async (steamGame) => {
        try {
            const details = await getGameDetails(steamGame.steamId);
            if (details) {
                setFormData({
                    ...formData,
                    title: details.title,
                    coverImage: details.headerImage || '',
                    steamId: details.steamId,
                    platform: 'PC',
                });
            } else {
                setFormData({
                    ...formData,
                    title: steamGame.title,
                    coverImage: steamGame.thumbnail || '',
                    steamId: steamGame.steamId,
                    platform: 'PC',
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
            if (editingGame) {
                await updateGame(editingGame.id, formData);
            } else {
                await addGame(formData);
            }
            await fetchGames();
            resetForm();
        } catch (error) {
            console.error('Kaydetme hatası:', error);
        }
    };

    const handleEdit = (game) => {
        setEditingGame(game);
        setFormData({
            title: game.title || '',
            platform: game.platform || 'PC',
            rating: game.rating || 8,
            review: game.review || '',
            status: game.status || 'completed',
            coverImage: game.coverImage || '',
            steamId: game.steamId || '',
        });
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (confirm('Bu oyunu silmek istediğinize emin misiniz?')) {
            try {
                await deleteGame(id);
                await fetchGames();
            } catch (error) {
                console.error('Silme hatası:', error);
            }
        }
    };

    const resetForm = () => {
        setShowForm(false);
        setEditingGame(null);
        setShowSearch(false);
        setSearchResults([]);
        setSearchQuery('');
        setFormData({
            title: '',
            platform: 'PC',
            rating: 8,
            review: '',
            status: 'completed',
            coverImage: '',
            steamId: '',
        });
    };

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <h1>🎮 Oyun Yönetimi</h1>
                <button onClick={() => setShowForm(true)} className={styles.addBtn}>
                    + Yeni Oyun Ekle
                </button>
            </div>

            {showForm && (
                <div className={styles.modal}>
                    <div className={styles.modalContent}>
                        <div className={styles.modalHeader}>
                            <h2>{editingGame ? 'Oyun Düzenle' : 'Yeni Oyun Ekle'}</h2>
                            <button onClick={resetForm} className={styles.closeBtn}>×</button>
                        </div>

                        {/* Steam Arama */}
                        {!editingGame && (
                            <div className={styles.apiSearch}>
                                <div className={styles.apiSearchHeader}>
                                    <button
                                        type="button"
                                        onClick={() => setShowSearch(!showSearch)}
                                        className={styles.apiToggle}
                                    >
                                        🎮 {showSearch ? 'Manuel Giriş' : 'Steam\'den Ara'}
                                    </button>
                                </div>

                                {showSearch && (
                                    <div className={styles.searchBox}>
                                        <div className={styles.searchInput}>
                                            <input
                                                type="text"
                                                value={searchQuery}
                                                onChange={(e) => setSearchQuery(e.target.value)}
                                                placeholder="Oyun adı yazın..."
                                                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                                            />
                                            <button type="button" onClick={handleSearch} disabled={searching}>
                                                {searching ? '...' : '🔍'}
                                            </button>
                                        </div>

                                        {searchResults.length > 0 && (
                                            <div className={styles.searchResults}>
                                                {searchResults.map((game) => (
                                                    <div
                                                        key={game.steamId}
                                                        className={styles.searchItem}
                                                        onClick={() => selectFromSteam(game)}
                                                    >
                                                        {game.thumbnail && (
                                                            <img src={game.thumbnail} alt={game.title} />
                                                        )}
                                                        <div className={styles.searchItemInfo}>
                                                            <span className={styles.searchItemTitle}>{game.title}</span>
                                                            <span className={styles.searchItemMeta}>{game.price}</span>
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
                                <label>Oyun Adı *</label>
                                <input
                                    type="text"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    required
                                    placeholder="The Last of Us Part II"
                                />
                            </div>

                            <div className={styles.formRow}>
                                <div className={styles.formGroup}>
                                    <label>Platform</label>
                                    <select
                                        value={formData.platform}
                                        onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
                                    >
                                        {platforms.map(p => (
                                            <option key={p} value={p}>{p}</option>
                                        ))}
                                    </select>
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
                            </div>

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

                            <div className={styles.formGroup}>
                                <label>Yorum</label>
                                <textarea
                                    value={formData.review}
                                    onChange={(e) => setFormData({ ...formData, review: e.target.value })}
                                    rows={3}
                                    placeholder="Oyun hakkında düşünceleriniz..."
                                />
                            </div>

                            <div className={styles.formGroup}>
                                <label>Kapak Resmi URL</label>
                                <input
                                    type="url"
                                    value={formData.coverImage}
                                    onChange={(e) => setFormData({ ...formData, coverImage: e.target.value })}
                                    placeholder="https://example.com/image.jpg"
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
                                    {editingGame ? 'Güncelle' : 'Kaydet'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {loading ? (
                <div className={styles.loading}>Yükleniyor...</div>
            ) : games.length === 0 ? (
                <div className={styles.empty}>
                    <p>Henüz oyun eklenmemiş.</p>
                    <button onClick={() => setShowForm(true)}>İlk oyunu ekle</button>
                </div>
            ) : (
                <div className={styles.table}>
                    <div className={styles.tableHeader}>
                        <span>Oyun</span>
                        <span>Platform</span>
                        <span>Puan</span>
                        <span>Durum</span>
                        <span>İşlemler</span>
                    </div>
                    {games.map((game) => (
                        <div key={game.id} className={styles.tableRow}>
                            <span className={styles.titleCell}>
                                {game.coverImage && <img src={game.coverImage} alt="" className={styles.thumbnail} />}
                                {game.title}
                            </span>
                            <span>{game.platform}</span>
                            <span className={styles.rating}>⭐ {game.rating}/10</span>
                            <span className={`${styles.status} ${styles[game.status]}`}>
                                {statuses.find(s => s.value === game.status)?.label}
                            </span>
                            <span className={styles.actions}>
                                <button onClick={() => handleEdit(game)} className={styles.editBtn}>✏️</button>
                                <button onClick={() => handleDelete(game.id)} className={styles.deleteBtn}>🗑️</button>
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
