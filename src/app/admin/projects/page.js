'use client';

import { useState, useEffect } from 'react';
import { getProjects, addProject, updateProject, deleteProject } from '@/lib/firebase';
import styles from '../games/crud.module.css';

export default function ProjectsAdmin() {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingProject, setEditingProject] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        technologies: '',
        githubUrl: '',
        demoUrl: '',
        imageUrl: '',
    });

    useEffect(() => {
        fetchProjects();
    }, []);

    const fetchProjects = async () => {
        try {
            const data = await getProjects();
            setProjects(data);
        } catch (error) {
            console.error('Projeler yüklenemedi:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const projectData = {
                ...formData,
                technologies: formData.technologies.split(',').map(t => t.trim()).filter(t => t),
            };

            if (editingProject) {
                await updateProject(editingProject.id, projectData);
            } else {
                await addProject(projectData);
            }
            await fetchProjects();
            resetForm();
        } catch (error) {
            console.error('Kaydetme hatası:', error);
        }
    };

    const handleEdit = (project) => {
        setEditingProject(project);
        setFormData({
            title: project.title || '',
            description: project.description || '',
            technologies: Array.isArray(project.technologies) ? project.technologies.join(', ') : '',
            githubUrl: project.githubUrl || '',
            demoUrl: project.demoUrl || '',
            imageUrl: project.imageUrl || '',
        });
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (confirm('Bu projeyi silmek istediğinize emin misiniz?')) {
            try {
                await deleteProject(id);
                await fetchProjects();
            } catch (error) {
                console.error('Silme hatası:', error);
            }
        }
    };

    const resetForm = () => {
        setShowForm(false);
        setEditingProject(null);
        setFormData({
            title: '',
            description: '',
            technologies: '',
            githubUrl: '',
            demoUrl: '',
            imageUrl: '',
        });
    };

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <h1>💻 Proje Yönetimi</h1>
                <button onClick={() => setShowForm(true)} className={styles.addBtn}>
                    + Yeni Proje Ekle
                </button>
            </div>

            {showForm && (
                <div className={styles.modal}>
                    <div className={styles.modalContent}>
                        <div className={styles.modalHeader}>
                            <h2>{editingProject ? 'Proje Düzenle' : 'Yeni Proje Ekle'}</h2>
                            <button onClick={resetForm} className={styles.closeBtn}>×</button>
                        </div>

                        <form onSubmit={handleSubmit} className={styles.form}>
                            <div className={styles.formGroup}>
                                <label>Proje Adı *</label>
                                <input
                                    type="text"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    required
                                    placeholder="Kişisel Portfolyo"
                                />
                            </div>

                            <div className={styles.formGroup}>
                                <label>Açıklama *</label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    required
                                    rows={3}
                                    placeholder="Proje hakkında kısa açıklama..."
                                />
                            </div>

                            <div className={styles.formGroup}>
                                <label>Teknolojiler (virgülle ayırın)</label>
                                <input
                                    type="text"
                                    value={formData.technologies}
                                    onChange={(e) => setFormData({ ...formData, technologies: e.target.value })}
                                    placeholder="React, Next.js, Firebase"
                                />
                            </div>

                            <div className={styles.formRow}>
                                <div className={styles.formGroup}>
                                    <label>GitHub URL</label>
                                    <input
                                        type="url"
                                        value={formData.githubUrl}
                                        onChange={(e) => setFormData({ ...formData, githubUrl: e.target.value })}
                                        placeholder="https://github.com/..."
                                    />
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Demo URL</label>
                                    <input
                                        type="url"
                                        value={formData.demoUrl}
                                        onChange={(e) => setFormData({ ...formData, demoUrl: e.target.value })}
                                        placeholder="https://example.com"
                                    />
                                </div>
                            </div>

                            <div className={styles.formGroup}>
                                <label>Proje Görseli URL (opsiyonel)</label>
                                <input
                                    type="url"
                                    value={formData.imageUrl}
                                    onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                                    placeholder="https://example.com/image.jpg"
                                />
                            </div>

                            <div className={styles.formActions}>
                                <button type="button" onClick={resetForm} className={styles.cancelBtn}>
                                    İptal
                                </button>
                                <button type="submit" className={styles.submitBtn}>
                                    {editingProject ? 'Güncelle' : 'Kaydet'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {loading ? (
                <div className={styles.loading}>Yükleniyor...</div>
            ) : projects.length === 0 ? (
                <div className={styles.empty}>
                    <p>Henüz proje eklenmemiş.</p>
                    <button onClick={() => setShowForm(true)}>İlk projeyi ekle</button>
                </div>
            ) : (
                <div className={styles.table}>
                    <div className={styles.tableHeader}>
                        <span>Proje</span>
                        <span>Teknolojiler</span>
                        <span>Linkler</span>
                        <span>İşlemler</span>
                    </div>
                    {projects.map((project) => (
                        <div key={project.id} className={styles.tableRow}>
                            <span className={styles.titleCell}>
                                {project.imageUrl && <img src={project.imageUrl} alt="" className={styles.thumbnail} />}
                                <div>
                                    <strong>{project.title}</strong>
                                    <br />
                                    <small style={{ color: 'var(--text-muted)' }}>
                                        {project.description?.substring(0, 50)}...
                                    </small>
                                </div>
                            </span>
                            <span>
                                {Array.isArray(project.technologies)
                                    ? project.technologies.slice(0, 3).join(', ')
                                    : '-'}
                            </span>
                            <span>
                                {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">GitHub</a>}
                                {project.githubUrl && project.demoUrl && ' | '}
                                {project.demoUrl && <a href={project.demoUrl} target="_blank" rel="noopener noreferrer">Demo</a>}
                            </span>
                            <span className={styles.actions}>
                                <button onClick={() => handleEdit(project)} className={styles.editBtn}>✏️</button>
                                <button onClick={() => handleDelete(project.id)} className={styles.deleteBtn}>🗑️</button>
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
