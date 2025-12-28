'use client';

import { useState, useEffect } from 'react';
import { getComments, updateComment, deleteComment } from '@/lib/firebase';
import styles from '../games/crud.module.css';

export default function GuestbookAdmin() {
    const [comments, setComments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchComments();
    }, []);

    const fetchComments = async () => {
        try {
            const data = await getComments(false); // Tümünü getir (onaylanmamışlar dahil)
            setComments(data);
        } catch (error) {
            console.error('Yorumlar yüklenemedi:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (id, approved) => {
        try {
            await updateComment(id, { approved: !approved });
            await fetchComments();
        } catch (error) {
            console.error('Onay hatası:', error);
        }
    };

    const handleDelete = async (id) => {
        if (confirm('Bu yorumu silmek istediğinize emin misiniz?')) {
            try {
                await deleteComment(id);
                await fetchComments();
            } catch (error) {
                console.error('Silme hatası:', error);
            }
        }
    };

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <h1>💬 Ziyaretçi Defteri</h1>
            </div>

            {loading ? (
                <div className={styles.loading}>Yükleniyor...</div>
            ) : comments.length === 0 ? (
                <div className={styles.empty}>
                    <p>Henüz yorum yok.</p>
                    <p style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>
                        Ziyaretçiler ana sayfadan yorum bırakabilir.
                    </p>
                </div>
            ) : (
                <div className={styles.table}>
                    <div className={styles.tableHeader} style={{ gridTemplateColumns: '1fr 2fr 1fr 120px' }}>
                        <span>İsim</span>
                        <span>Mesaj</span>
                        <span>Durum</span>
                        <span>İşlemler</span>
                    </div>
                    {comments.map((comment) => (
                        <div key={comment.id} className={styles.tableRow} style={{ gridTemplateColumns: '1fr 2fr 1fr 120px' }}>
                            <span className={styles.titleCell}>
                                {comment.name}
                            </span>
                            <span style={{ fontSize: '0.9rem' }}>{comment.message}</span>
                            <span className={`${styles.status} ${comment.approved ? styles.completed : styles.dropped}`}>
                                {comment.approved ? 'Onaylı ✅' : 'Bekliyor ⏳'}
                            </span>
                            <span className={styles.actions}>
                                <button
                                    onClick={() => handleApprove(comment.id, comment.approved)}
                                    className={styles.editBtn}
                                    title={comment.approved ? 'Onayı Kaldır' : 'Onayla'}
                                >
                                    {comment.approved ? '❌' : '✅'}
                                </button>
                                <button onClick={() => handleDelete(comment.id)} className={styles.deleteBtn}>🗑️</button>
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
