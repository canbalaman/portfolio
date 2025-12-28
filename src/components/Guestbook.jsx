'use client';

import { useState, useEffect } from 'react';
import { addComment, getComments } from '@/lib/firebase';
import styles from './Guestbook.module.css';

// XSS koruması için HTML karakterlerini escape et
const sanitizeInput = (str) => {
    if (!str) return '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;')
        .trim()
        .slice(0, 500); // Max 500 karakter
};

// Rate limiting için localStorage kontrolü
const canSubmitComment = () => {
    const lastSubmit = localStorage.getItem('lastCommentSubmit');
    if (!lastSubmit) return true;

    const timePassed = Date.now() - parseInt(lastSubmit);
    const cooldownMs = 60000; // 1 dakika cooldown
    return timePassed > cooldownMs;
};

const Guestbook = () => {
    const [comments, setComments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [formData, setFormData] = useState({ name: '', message: '' });
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchComments();
    }, []);

    const fetchComments = async () => {
        try {
            const data = await getComments(true); // Sadece onaylıları getir
            setComments(data);
        } catch (error) {
            console.log('Yorumlar yüklenemedi');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // Boş kontrol
        if (!formData.name.trim() || !formData.message.trim()) {
            setError('İsim ve mesaj alanları zorunludur.');
            return;
        }

        // Rate limiting kontrolü
        if (!canSubmitComment()) {
            setError('Çok sık yorum gönderiyorsunuz. Lütfen 1 dakika bekleyin.');
            return;
        }

        // Uzunluk kontrolü
        if (formData.name.length > 50) {
            setError('İsim çok uzun (max 50 karakter).');
            return;
        }

        if (formData.message.length > 500) {
            setError('Mesaj çok uzun (max 500 karakter).');
            return;
        }

        setSubmitting(true);
        try {
            // XSS koruması ile sanitize et
            const sanitizedData = {
                name: sanitizeInput(formData.name),
                message: sanitizeInput(formData.message),
            };

            await addComment(sanitizedData);

            // Rate limiting için timestamp kaydet
            localStorage.setItem('lastCommentSubmit', Date.now().toString());

            setFormData({ name: '', message: '' });
            setSuccess(true);
            setTimeout(() => setSuccess(false), 3000);
        } catch (error) {
            console.error('Yorum eklenemedi:', error);
            setError('Bir hata oluştu. Lütfen tekrar deneyin.');
        } finally {
            setSubmitting(false);
        }
    };

    const formatDate = (timestamp) => {
        if (!timestamp) return '';
        const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
        return date.toLocaleDateString('tr-TR');
    };

    return (
        <section id="guestbook" className={styles.guestbook}>
            <div className={styles.container}>
                <div className={styles.header}>
                    <h2>💬 Ziyaretçi Defteri</h2>
                    <p>Bir mesaj bırakın!</p>
                </div>

                <div className={styles.content}>
                    <form onSubmit={handleSubmit} className={styles.form}>
                        <div className={styles.formGroup}>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                placeholder="İsminiz"
                                maxLength={50}
                                required
                            />
                        </div>
                        <div className={styles.formGroup}>
                            <textarea
                                value={formData.message}
                                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                placeholder="Mesajınız..."
                                rows={3}
                                maxLength={500}
                                required
                            />
                            <small className={styles.charCount}>
                                {formData.message.length}/500
                            </small>
                        </div>
                        {error && <p className={styles.error}>{error}</p>}
                        <button type="submit" disabled={submitting} className={styles.submitBtn}>
                            {submitting ? 'Gönderiliyor...' : '📤 Gönder'}
                        </button>
                        {success && (
                            <p className={styles.success}>
                                ✅ Mesajınız alındı! Onaylandıktan sonra görünecek.
                            </p>
                        )}
                    </form>

                    <div className={styles.comments}>
                        {loading ? (
                            <div className={styles.loading}>Yükleniyor...</div>
                        ) : comments.length === 0 ? (
                            <p className={styles.empty}>Henüz yorum yok. İlk yorumu siz yapın!</p>
                        ) : (
                            comments.map((comment) => (
                                <div key={comment.id} className={styles.comment}>
                                    <div className={styles.commentHeader}>
                                        <span className={styles.name}>{comment.name}</span>
                                        <span className={styles.date}>{formatDate(comment.createdAt)}</span>
                                    </div>
                                    <p className={styles.message}>{comment.message}</p>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Guestbook;
