'use client';

import { useState, useEffect } from 'react';
import { getCertificates, addCertificate, updateCertificate, deleteCertificate } from '@/lib/firebase';
import styles from '../games/crud.module.css';

export default function CertificatesAdmin() {
    const [certificates, setCertificates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingCert, setEditingCert] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        issuer: '',
        date: '',
        credentialUrl: '',
        imageUrl: '',
        description: '',
    });

    useEffect(() => {
        fetchCertificates();
    }, []);

    const fetchCertificates = async () => {
        try {
            const data = await getCertificates();
            setCertificates(data);
        } catch (error) {
            console.error('Sertifikalar yüklenemedi:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingCert) {
                await updateCertificate(editingCert.id, formData);
            } else {
                await addCertificate(formData);
            }
            await fetchCertificates();
            resetForm();
        } catch (error) {
            console.error('Kaydetme hatası:', error);
        }
    };

    const handleEdit = (cert) => {
        setEditingCert(cert);
        setFormData({
            title: cert.title || '',
            issuer: cert.issuer || '',
            date: cert.date || '',
            credentialUrl: cert.credentialUrl || '',
            imageUrl: cert.imageUrl || '',
            description: cert.description || '',
        });
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (confirm('Bu sertifikayı silmek istediğinize emin misiniz?')) {
            try {
                await deleteCertificate(id);
                await fetchCertificates();
            } catch (error) {
                console.error('Silme hatası:', error);
            }
        }
    };

    const resetForm = () => {
        setShowForm(false);
        setEditingCert(null);
        setFormData({
            title: '',
            issuer: '',
            date: '',
            credentialUrl: '',
            imageUrl: '',
            description: '',
        });
    };

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <h1>🏆 Sertifika Yönetimi</h1>
                <button onClick={() => setShowForm(true)} className={styles.addBtn}>
                    + Sertifika Ekle
                </button>
            </div>

            {showForm && (
                <div className={styles.modal}>
                    <div className={styles.modalContent}>
                        <div className={styles.modalHeader}>
                            <h2>{editingCert ? 'Sertifika Düzenle' : 'Yeni Sertifika'}</h2>
                            <button onClick={resetForm} className={styles.closeBtn}>×</button>
                        </div>

                        <form onSubmit={handleSubmit} className={styles.form}>
                            <div className={styles.formGroup}>
                                <label>Sertifika Adı *</label>
                                <input
                                    type="text"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    required
                                    placeholder="AWS Solutions Architect"
                                />
                            </div>

                            <div className={styles.formRow}>
                                <div className={styles.formGroup}>
                                    <label>Veren Kurum *</label>
                                    <input
                                        type="text"
                                        value={formData.issuer}
                                        onChange={(e) => setFormData({ ...formData, issuer: e.target.value })}
                                        required
                                        placeholder="Amazon Web Services"
                                    />
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Tarih</label>
                                    <input
                                        type="month"
                                        value={formData.date}
                                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className={styles.formGroup}>
                                <label>Açıklama</label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    rows={2}
                                    placeholder="Sertifika hakkında kısa açıklama..."
                                />
                            </div>

                            <div className={styles.formGroup}>
                                <label>Doğrulama Linki</label>
                                <input
                                    type="url"
                                    value={formData.credentialUrl}
                                    onChange={(e) => setFormData({ ...formData, credentialUrl: e.target.value })}
                                    placeholder="https://credential.net/..."
                                />
                            </div>

                            <div className={styles.formGroup}>
                                <label>Sertifika Resmi URL</label>
                                <input
                                    type="url"
                                    value={formData.imageUrl}
                                    onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                                    placeholder="https://example.com/certificate.jpg"
                                />
                                {formData.imageUrl && (
                                    <img src={formData.imageUrl} alt="Preview" className={styles.preview} />
                                )}
                            </div>

                            <div className={styles.formActions}>
                                <button type="button" onClick={resetForm} className={styles.cancelBtn}>
                                    İptal
                                </button>
                                <button type="submit" className={styles.submitBtn}>
                                    {editingCert ? 'Güncelle' : 'Kaydet'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {loading ? (
                <div className={styles.loading}>Yükleniyor...</div>
            ) : certificates.length === 0 ? (
                <div className={styles.empty}>
                    <p>Henüz sertifika eklenmemiş.</p>
                    <button onClick={() => setShowForm(true)}>İlk sertifikayı ekle</button>
                </div>
            ) : (
                <div className={styles.table}>
                    <div className={styles.tableHeader} style={{ gridTemplateColumns: '2fr 1fr 1fr 100px' }}>
                        <span>Sertifika</span>
                        <span>Veren</span>
                        <span>Tarih</span>
                        <span>İşlemler</span>
                    </div>
                    {certificates.map((cert) => (
                        <div key={cert.id} className={styles.tableRow} style={{ gridTemplateColumns: '2fr 1fr 1fr 100px' }}>
                            <span className={styles.titleCell}>
                                {cert.imageUrl && <img src={cert.imageUrl} alt="" className={styles.thumbnail} />}
                                🏆 {cert.title}
                            </span>
                            <span>{cert.issuer}</span>
                            <span>{cert.date}</span>
                            <span className={styles.actions}>
                                <button onClick={() => handleEdit(cert)} className={styles.editBtn}>✏️</button>
                                <button onClick={() => handleDelete(cert.id)} className={styles.deleteBtn}>🗑️</button>
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
