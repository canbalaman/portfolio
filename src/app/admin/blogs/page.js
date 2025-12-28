'use client';

import { useState, useEffect } from 'react';
import { getBlogs, addBlog, updateBlog, deleteBlog } from '@/lib/firebase';
import styles from '../games/crud.module.css';

export default function BlogsAdmin() {
    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingBlog, setEditingBlog] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        content: '',
        excerpt: '',
        category: 'Genel',
        coverImage: '',
        published: true,
    });

    const categories = ['Genel', 'Teknoloji', 'Oyun', 'Film', 'Kişisel', 'Tutorial'];

    useEffect(() => {
        fetchBlogs();
    }, []);

    const fetchBlogs = async () => {
        try {
            const data = await getBlogs();
            setBlogs(data);
        } catch (error) {
            console.error('Bloglar yüklenemedi:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const slug = formData.title.toLowerCase()
                .replace(/[^a-z0-9\s-ğüşöçı]/g, '')
                .replace(/\s+/g, '-');

            if (editingBlog) {
                await updateBlog(editingBlog.id, { ...formData, slug });
            } else {
                await addBlog({ ...formData, slug });
            }
            await fetchBlogs();
            resetForm();
        } catch (error) {
            console.error('Kaydetme hatası:', error);
        }
    };

    const handleEdit = (blog) => {
        setEditingBlog(blog);
        setFormData({
            title: blog.title || '',
            content: blog.content || '',
            excerpt: blog.excerpt || '',
            category: blog.category || 'Genel',
            coverImage: blog.coverImage || '',
            published: blog.published !== false,
        });
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (confirm('Bu yazıyı silmek istediğinize emin misiniz?')) {
            try {
                await deleteBlog(id);
                await fetchBlogs();
            } catch (error) {
                console.error('Silme hatası:', error);
            }
        }
    };

    const resetForm = () => {
        setShowForm(false);
        setEditingBlog(null);
        setFormData({
            title: '',
            content: '',
            excerpt: '',
            category: 'Genel',
            coverImage: '',
            published: true,
        });
    };

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <h1>📝 Blog Yönetimi</h1>
                <button onClick={() => setShowForm(true)} className={styles.addBtn}>
                    + Yeni Yazı
                </button>
            </div>

            {showForm && (
                <div className={styles.modal}>
                    <div className={styles.modalContent} style={{ maxWidth: '700px' }}>
                        <div className={styles.modalHeader}>
                            <h2>{editingBlog ? 'Yazı Düzenle' : 'Yeni Yazı'}</h2>
                            <button onClick={resetForm} className={styles.closeBtn}>×</button>
                        </div>

                        <form onSubmit={handleSubmit} className={styles.form}>
                            <div className={styles.formGroup}>
                                <label>Başlık *</label>
                                <input
                                    type="text"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    required
                                    placeholder="Blog yazısı başlığı"
                                />
                            </div>

                            <div className={styles.formRow}>
                                <div className={styles.formGroup}>
                                    <label>Kategori</label>
                                    <select
                                        value={formData.category}
                                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                    >
                                        {categories.map(c => (
                                            <option key={c} value={c}>{c}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Durum</label>
                                    <select
                                        value={formData.published ? 'true' : 'false'}
                                        onChange={(e) => setFormData({ ...formData, published: e.target.value === 'true' })}
                                    >
                                        <option value="true">Yayında</option>
                                        <option value="false">Taslak</option>
                                    </select>
                                </div>
                            </div>

                            <div className={styles.formGroup}>
                                <label>Özet</label>
                                <textarea
                                    value={formData.excerpt}
                                    onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                                    rows={2}
                                    placeholder="Kısa açıklama (liste görünümünde gösterilir)"
                                />
                            </div>

                            <div className={styles.formGroup}>
                                <label>İçerik *</label>
                                <textarea
                                    value={formData.content}
                                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                    required
                                    rows={10}
                                    placeholder="Blog yazısı içeriği (Markdown destekler)"
                                    style={{ minHeight: '200px' }}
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
                            </div>

                            <div className={styles.formActions}>
                                <button type="button" onClick={resetForm} className={styles.cancelBtn}>
                                    İptal
                                </button>
                                <button type="submit" className={styles.submitBtn}>
                                    {editingBlog ? 'Güncelle' : 'Yayınla'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {loading ? (
                <div className={styles.loading}>Yükleniyor...</div>
            ) : blogs.length === 0 ? (
                <div className={styles.empty}>
                    <p>Henüz blog yazısı yok.</p>
                    <button onClick={() => setShowForm(true)}>İlk yazıyı ekle</button>
                </div>
            ) : (
                <div className={styles.table}>
                    <div className={styles.tableHeader} style={{ gridTemplateColumns: '2fr 1fr 1fr 100px' }}>
                        <span>Başlık</span>
                        <span>Kategori</span>
                        <span>Durum</span>
                        <span>İşlemler</span>
                    </div>
                    {blogs.map((blog) => (
                        <div key={blog.id} className={styles.tableRow} style={{ gridTemplateColumns: '2fr 1fr 1fr 100px' }}>
                            <span className={styles.titleCell}>
                                {blog.coverImage && <img src={blog.coverImage} alt="" className={styles.thumbnail} />}
                                {blog.title}
                            </span>
                            <span>{blog.category}</span>
                            <span className={`${styles.status} ${blog.published ? styles.completed : styles.dropped}`}>
                                {blog.published ? 'Yayında' : 'Taslak'}
                            </span>
                            <span className={styles.actions}>
                                <button onClick={() => handleEdit(blog)} className={styles.editBtn}>✏️</button>
                                <button onClick={() => handleDelete(blog.id)} className={styles.deleteBtn}>🗑️</button>
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
