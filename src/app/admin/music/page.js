'use client';

import { useState, useEffect } from 'react';
import { getMusic, addMusic, updateMusic, deleteMusic } from '@/lib/firebase';
import styles from '../games/crud.module.css';

export default function MusicAdmin() {
    const [music, setMusic] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingMusic, setEditingMusic] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        artist: '',
        youtubeId: '',
        spotifyUrl: '',
        genre: 'Pop',
        note: '',
    });

    const genres = ['Pop', 'Rock', 'Hip-Hop', 'Electronic', 'Jazz', 'Classical', 'R&B', 'Metal', 'Indie', 'Other'];

    useEffect(() => {
        fetchMusic();
    }, []);

    const fetchMusic = async () => {
        try {
            const data = await getMusic();
            setMusic(data);
        } catch (error) {
            console.error('Müzikler yüklenemedi:', error);
        } finally {
            setLoading(false);
        }
    };

    // YouTube URL'den ID çıkar
    const extractYoutubeId = (url) => {
        const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\s]+)/);
        return match ? match[1] : url;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const data = {
                ...formData,
                youtubeId: extractYoutubeId(formData.youtubeId),
            };

            if (editingMusic) {
                await updateMusic(editingMusic.id, data);
            } else {
                await addMusic(data);
            }
            await fetchMusic();
            resetForm();
        } catch (error) {
            console.error('Kaydetme hatası:', error);
        }
    };

    const handleEdit = (item) => {
        setEditingMusic(item);
        setFormData({
            title: item.title || '',
            artist: item.artist || '',
            youtubeId: item.youtubeId || '',
            spotifyUrl: item.spotifyUrl || '',
            genre: item.genre || 'Pop',
            note: item.note || '',
        });
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (confirm('Bu şarkıyı silmek istediğinize emin misiniz?')) {
            try {
                await deleteMusic(id);
                await fetchMusic();
            } catch (error) {
                console.error('Silme hatası:', error);
            }
        }
    };

    const resetForm = () => {
        setShowForm(false);
        setEditingMusic(null);
        setFormData({
            title: '',
            artist: '',
            youtubeId: '',
            spotifyUrl: '',
            genre: 'Pop',
            note: '',
        });
    };

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <h1>🎵 Müzik Yönetimi</h1>
                <button onClick={() => setShowForm(true)} className={styles.addBtn}>
                    + Şarkı Ekle
                </button>
            </div>

            {showForm && (
                <div className={styles.modal}>
                    <div className={styles.modalContent}>
                        <div className={styles.modalHeader}>
                            <h2>{editingMusic ? 'Şarkı Düzenle' : 'Yeni Şarkı'}</h2>
                            <button onClick={resetForm} className={styles.closeBtn}>×</button>
                        </div>

                        <form onSubmit={handleSubmit} className={styles.form}>
                            <div className={styles.formGroup}>
                                <label>Şarkı Adı *</label>
                                <input
                                    type="text"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    required
                                    placeholder="Bohemian Rhapsody"
                                />
                            </div>

                            <div className={styles.formGroup}>
                                <label>Sanatçı *</label>
                                <input
                                    type="text"
                                    value={formData.artist}
                                    onChange={(e) => setFormData({ ...formData, artist: e.target.value })}
                                    required
                                    placeholder="Queen"
                                />
                            </div>

                            <div className={styles.formGroup}>
                                <label>YouTube Video ID / URL</label>
                                <input
                                    type="text"
                                    value={formData.youtubeId}
                                    onChange={(e) => setFormData({ ...formData, youtubeId: e.target.value })}
                                    placeholder="dQw4w9WgXcQ veya tam URL"
                                />
                                <small>YouTube video ID veya tam URL yapıştırın</small>
                            </div>

                            <div className={styles.formRow}>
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
                                <label>Not</label>
                                <textarea
                                    value={formData.note}
                                    onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                                    rows={2}
                                    placeholder="Bu şarkı hakkında bir not..."
                                />
                            </div>

                            <div className={styles.formActions}>
                                <button type="button" onClick={resetForm} className={styles.cancelBtn}>
                                    İptal
                                </button>
                                <button type="submit" className={styles.submitBtn}>
                                    {editingMusic ? 'Güncelle' : 'Kaydet'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {loading ? (
                <div className={styles.loading}>Yükleniyor...</div>
            ) : music.length === 0 ? (
                <div className={styles.empty}>
                    <p>Henüz şarkı eklenmemiş.</p>
                    <button onClick={() => setShowForm(true)}>İlk şarkıyı ekle</button>
                </div>
            ) : (
                <div className={styles.table}>
                    <div className={styles.tableHeader} style={{ gridTemplateColumns: '2fr 1fr 1fr 100px' }}>
                        <span>Şarkı</span>
                        <span>Sanatçı</span>
                        <span>Tür</span>
                        <span>İşlemler</span>
                    </div>
                    {music.map((item) => (
                        <div key={item.id} className={styles.tableRow} style={{ gridTemplateColumns: '2fr 1fr 1fr 100px' }}>
                            <span className={styles.titleCell}>
                                🎵 {item.title}
                            </span>
                            <span>{item.artist}</span>
                            <span>{item.genre}</span>
                            <span className={styles.actions}>
                                <button onClick={() => handleEdit(item)} className={styles.editBtn}>✏️</button>
                                <button onClick={() => handleDelete(item.id)} className={styles.deleteBtn}>🗑️</button>
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
