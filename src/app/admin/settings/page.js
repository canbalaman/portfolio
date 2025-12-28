'use client';

import { useState, useEffect } from 'react';
import { getSettings, saveSettings, defaultSettings } from '@/lib/firebase';
import styles from './settings.module.css';

export default function SettingsAdmin() {
    const [settings, setSettings] = useState(defaultSettings);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [activeTab, setActiveTab] = useState('hero');
    const [message, setMessage] = useState('');

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const data = await getSettings();
            setSettings(data);
        } catch (error) {
            console.error('Ayarlar yüklenemedi:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            await saveSettings(settings);
            setMessage('✅ Ayarlar başarıyla kaydedildi!');
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            setMessage('❌ Kaydetme hatası: ' + error.message);
        } finally {
            setSaving(false);
        }
    };

    const updateSetting = (section, key, value) => {
        setSettings(prev => ({
            ...prev,
            [section]: {
                ...prev[section],
                [key]: value
            }
        }));
    };

    const updateSkill = (index, field, value) => {
        const newSkills = [...settings.about.skills];
        newSkills[index] = { ...newSkills[index], [field]: value };
        updateSetting('about', 'skills', newSkills);
    };

    const addSkill = () => {
        const newSkills = [...settings.about.skills, { category: 'Yeni Kategori', items: [] }];
        updateSetting('about', 'skills', newSkills);
    };

    const removeSkill = (index) => {
        const newSkills = settings.about.skills.filter((_, i) => i !== index);
        updateSetting('about', 'skills', newSkills);
    };

    const tabs = [
        { id: 'hero', label: '🏠 Hero', icon: '🏠' },
        { id: 'about', label: '👤 Hakkımda', icon: '👤' },
        { id: 'contact', label: '📧 İletişim', icon: '📧' },
        { id: 'footer', label: '📝 Footer', icon: '📝' },
        { id: 'seo', label: '🔍 SEO', icon: '🔍' },
        { id: 'theme', label: '🎨 Tema', icon: '🎨' },
        { id: 'sections', label: '👁️ Görünürlük', icon: '👁️' },
    ];

    if (loading) {
        return <div className={styles.loading}>Ayarlar yükleniyor...</div>;
    }

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <h1>⚙️ Site Ayarları</h1>
                <button onClick={handleSave} className={styles.saveBtn} disabled={saving}>
                    {saving ? 'Kaydediliyor...' : '💾 Kaydet'}
                </button>
            </div>

            {message && <div className={styles.message}>{message}</div>}

            <div className={styles.tabs}>
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`${styles.tab} ${activeTab === tab.id ? styles.active : ''}`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            <div className={styles.content}>
                {/* HERO SECTION */}
                {activeTab === 'hero' && (
                    <div className={styles.section}>
                        <h2>Hero Bölümü Ayarları</h2>
                        <p className={styles.sectionDesc}>Ana sayfanın giriş bölümünü düzenleyin</p>

                        <div className={styles.formGroup}>
                            <label>Karşılama Metni</label>
                            <input
                                type="text"
                                value={settings.hero?.greeting || ''}
                                onChange={(e) => updateSetting('hero', 'greeting', e.target.value)}
                                placeholder="Merhaba, Ben"
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label>İsminiz</label>
                            <input
                                type="text"
                                value={settings.hero?.name || ''}
                                onChange={(e) => updateSetting('hero', 'name', e.target.value)}
                                placeholder="Can Balaman"
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label>Ünvan / Başlık</label>
                            <input
                                type="text"
                                value={settings.hero?.title || ''}
                                onChange={(e) => updateSetting('hero', 'title', e.target.value)}
                                placeholder="Full Stack Developer & Gamer"
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label>Kısa Açıklama</label>
                            <textarea
                                value={settings.hero?.description || ''}
                                onChange={(e) => updateSetting('hero', 'description', e.target.value)}
                                rows={3}
                                placeholder="Kendinizi kısaca tanıtın..."
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label>Avatar Emoji</label>
                            <input
                                type="text"
                                value={settings.hero?.avatarEmoji || ''}
                                onChange={(e) => updateSetting('hero', 'avatarEmoji', e.target.value)}
                                placeholder="👨‍💻"
                                className={styles.emojiInput}
                            />
                        </div>
                    </div>
                )}

                {/* ABOUT SECTION */}
                {activeTab === 'about' && (
                    <div className={styles.section}>
                        <h2>Hakkımda Bölümü</h2>
                        <p className={styles.sectionDesc}>Kendinizi tanıtın ve yeteneklerinizi listeleyin</p>

                        <div className={styles.formGroup}>
                            <label>Bölüm Başlığı</label>
                            <input
                                type="text"
                                value={settings.about?.title || ''}
                                onChange={(e) => updateSetting('about', 'title', e.target.value)}
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label>Alt Başlık</label>
                            <input
                                type="text"
                                value={settings.about?.subtitle || ''}
                                onChange={(e) => updateSetting('about', 'subtitle', e.target.value)}
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label>Biyografi</label>
                            <textarea
                                value={settings.about?.bio || ''}
                                onChange={(e) => updateSetting('about', 'bio', e.target.value)}
                                rows={6}
                                placeholder="Kendiniz hakkında detaylı bilgi..."
                            />
                            <small>Paragraflar için boş satır bırakabilirsiniz.</small>
                        </div>

                        <div className={styles.skillsSection}>
                            <div className={styles.skillsHeader}>
                                <h3>Yetenekler</h3>
                                <button onClick={addSkill} className={styles.addSkillBtn}>+ Kategori Ekle</button>
                            </div>

                            {settings.about?.skills?.map((skill, index) => (
                                <div key={index} className={styles.skillCard}>
                                    <div className={styles.skillHeader}>
                                        <input
                                            type="text"
                                            value={skill.category}
                                            onChange={(e) => updateSkill(index, 'category', e.target.value)}
                                            placeholder="Kategori adı"
                                            className={styles.skillCategory}
                                        />
                                        <button onClick={() => removeSkill(index)} className={styles.removeBtn}>🗑️</button>
                                    </div>
                                    <input
                                        type="text"
                                        value={Array.isArray(skill.items) ? skill.items.join(', ') : ''}
                                        onChange={(e) => updateSkill(index, 'items', e.target.value.split(',').map(s => s.trim()))}
                                        placeholder="React, Next.js, JavaScript (virgülle ayırın)"
                                        className={styles.skillItems}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* CONTACT SECTION */}
                {activeTab === 'contact' && (
                    <div className={styles.section}>
                        <h2>İletişim Bilgileri</h2>
                        <p className={styles.sectionDesc}>İletişim bölümü ve sosyal medya linkleri</p>

                        <div className={styles.formGroup}>
                            <label>Bölüm Başlığı</label>
                            <input
                                type="text"
                                value={settings.contact?.title || ''}
                                onChange={(e) => updateSetting('contact', 'title', e.target.value)}
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label>Alt Başlık</label>
                            <input
                                type="text"
                                value={settings.contact?.subtitle || ''}
                                onChange={(e) => updateSetting('contact', 'subtitle', e.target.value)}
                            />
                        </div>

                        <div className={styles.formRow}>
                            <div className={styles.formGroup}>
                                <label>📧 Email</label>
                                <input
                                    type="email"
                                    value={settings.contact?.email || ''}
                                    onChange={(e) => updateSetting('contact', 'email', e.target.value)}
                                    placeholder="email@example.com"
                                />
                            </div>

                            <div className={styles.formGroup}>
                                <label>📍 Konum</label>
                                <input
                                    type="text"
                                    value={settings.contact?.location || ''}
                                    onChange={(e) => updateSetting('contact', 'location', e.target.value)}
                                    placeholder="Türkiye"
                                />
                            </div>
                        </div>

                        <h3 className={styles.subheading}>Sosyal Medya Linkleri</h3>

                        <div className={styles.formGroup}>
                            <label>GitHub</label>
                            <input
                                type="url"
                                value={settings.contact?.socialLinks?.github || ''}
                                onChange={(e) => setSettings(prev => ({
                                    ...prev,
                                    contact: {
                                        ...prev.contact,
                                        socialLinks: { ...prev.contact.socialLinks, github: e.target.value }
                                    }
                                }))}
                                placeholder="https://github.com/username"
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label>LinkedIn</label>
                            <input
                                type="url"
                                value={settings.contact?.socialLinks?.linkedin || ''}
                                onChange={(e) => setSettings(prev => ({
                                    ...prev,
                                    contact: {
                                        ...prev.contact,
                                        socialLinks: { ...prev.contact.socialLinks, linkedin: e.target.value }
                                    }
                                }))}
                                placeholder="https://linkedin.com/in/username"
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label>Twitter / X</label>
                            <input
                                type="url"
                                value={settings.contact?.socialLinks?.twitter || ''}
                                onChange={(e) => setSettings(prev => ({
                                    ...prev,
                                    contact: {
                                        ...prev.contact,
                                        socialLinks: { ...prev.contact.socialLinks, twitter: e.target.value }
                                    }
                                }))}
                                placeholder="https://twitter.com/username"
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label>Instagram</label>
                            <input
                                type="url"
                                value={settings.contact?.socialLinks?.instagram || ''}
                                onChange={(e) => setSettings(prev => ({
                                    ...prev,
                                    contact: {
                                        ...prev.contact,
                                        socialLinks: { ...prev.contact.socialLinks, instagram: e.target.value }
                                    }
                                }))}
                                placeholder="https://instagram.com/username"
                            />
                        </div>
                    </div>
                )}

                {/* FOOTER SECTION */}
                {activeTab === 'footer' && (
                    <div className={styles.section}>
                        <h2>Footer Ayarları</h2>
                        <p className={styles.sectionDesc}>Sayfa altındaki bilgiler</p>

                        <div className={styles.formGroup}>
                            <label>Logo Kısaltması</label>
                            <input
                                type="text"
                                value={settings.footer?.logo || ''}
                                onChange={(e) => updateSetting('footer', 'logo', e.target.value)}
                                placeholder="CB"
                                maxLength={3}
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label>Slogan</label>
                            <input
                                type="text"
                                value={settings.footer?.tagline || ''}
                                onChange={(e) => updateSetting('footer', 'tagline', e.target.value)}
                                placeholder="Full Stack Developer & Gamer"
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label>Telif Hakkı İsmi</label>
                            <input
                                type="text"
                                value={settings.footer?.copyright || ''}
                                onChange={(e) => updateSetting('footer', 'copyright', e.target.value)}
                                placeholder="Can Balaman"
                            />
                        </div>
                    </div>
                )}

                {/* SEO SECTION */}
                {activeTab === 'seo' && (
                    <div className={styles.section}>
                        <h2>SEO Ayarları</h2>
                        <p className={styles.sectionDesc}>Arama motoru optimizasyonu</p>

                        <div className={styles.formGroup}>
                            <label>Site Başlığı</label>
                            <input
                                type="text"
                                value={settings.seo?.siteTitle || ''}
                                onChange={(e) => updateSetting('seo', 'siteTitle', e.target.value)}
                                placeholder="Can Balaman | Full Stack Developer"
                            />
                            <small>Tarayıcı sekmesinde görünecek başlık</small>
                        </div>

                        <div className={styles.formGroup}>
                            <label>Site Açıklaması</label>
                            <textarea
                                value={settings.seo?.siteDescription || ''}
                                onChange={(e) => updateSetting('seo', 'siteDescription', e.target.value)}
                                rows={3}
                                placeholder="Kişisel portfolyo web sitesi..."
                            />
                            <small>Google arama sonuçlarında görünecek açıklama</small>
                        </div>

                        <div className={styles.formGroup}>
                            <label>Anahtar Kelimeler</label>
                            <input
                                type="text"
                                value={settings.seo?.keywords || ''}
                                onChange={(e) => updateSetting('seo', 'keywords', e.target.value)}
                                placeholder="developer, portfolio, web development"
                            />
                            <small>Virgülle ayırın</small>
                        </div>

                        <h3 className={styles.subheading}>Sosyal Medya Paylaşım</h3>

                        <div className={styles.formGroup}>
                            <label>OG Image (Paylaşım Görseli) URL</label>
                            <input
                                type="url"
                                value={settings.seo?.ogImage || ''}
                                onChange={(e) => updateSetting('seo', 'ogImage', e.target.value)}
                                placeholder="https://example.com/og-image.jpg"
                            />
                            <small>Sosyal medyada paylaşıldığında görünecek görsel (1200x630px önerilir)</small>
                        </div>

                        <div className={styles.formGroup}>
                            <label>Favicon URL</label>
                            <input
                                type="url"
                                value={settings.seo?.favicon || ''}
                                onChange={(e) => updateSetting('seo', 'favicon', e.target.value)}
                                placeholder="https://example.com/favicon.ico"
                            />
                            <small>Tarayıcı sekmesinde görünecek simge</small>
                        </div>
                    </div>
                )}

                {/* THEME SECTION */}
                {activeTab === 'theme' && (
                    <div className={styles.section}>
                        <h2>Tema & Renk Ayarları</h2>
                        <p className={styles.sectionDesc}>Sitenin görünümünü özelleştirin</p>

                        <div className={styles.formGroup}>
                            <label>Ana Renk (Accent Color)</label>
                            <div className={styles.colorPicker}>
                                <input
                                    type="color"
                                    value={settings.theme?.accentColor || '#6366f1'}
                                    onChange={(e) => updateSetting('theme', 'accentColor', e.target.value)}
                                />
                                <input
                                    type="text"
                                    value={settings.theme?.accentColor || '#6366f1'}
                                    onChange={(e) => updateSetting('theme', 'accentColor', e.target.value)}
                                    placeholder="#6366f1"
                                />
                            </div>
                        </div>

                        <h3 className={styles.subheading}>Hazır Renk Paletleri</h3>
                        <div className={styles.colorPresets}>
                            {[
                                { name: 'Mor', color: '#6366f1' },
                                { name: 'Mavi', color: '#3b82f6' },
                                { name: 'Yeşil', color: '#22c55e' },
                                { name: 'Kırmızı', color: '#ef4444' },
                                { name: 'Turuncu', color: '#f59e0b' },
                                { name: 'Pembe', color: '#ec4899' },
                                { name: 'Cyan', color: '#06b6d4' },
                            ].map(preset => (
                                <button
                                    key={preset.name}
                                    className={styles.colorPreset}
                                    style={{ background: preset.color }}
                                    onClick={() => updateSetting('theme', 'accentColor', preset.color)}
                                    title={preset.name}
                                >
                                    {settings.theme?.accentColor === preset.color && '✓'}
                                </button>
                            ))}
                        </div>

                        <div className={styles.formGroup} style={{ marginTop: '1.5rem' }}>
                            <label>Animasyonlar</label>
                            <div className={styles.toggleList}>
                                <label className={styles.toggle}>
                                    <input
                                        type="checkbox"
                                        checked={settings.theme?.enableAnimations !== false}
                                        onChange={(e) => updateSetting('theme', 'enableAnimations', e.target.checked)}
                                    />
                                    <span className={styles.toggleSlider}></span>
                                    <span className={styles.toggleLabel}>Scroll Animasyonları</span>
                                </label>
                                <label className={styles.toggle}>
                                    <input
                                        type="checkbox"
                                        checked={settings.theme?.enableParallax !== false}
                                        onChange={(e) => updateSetting('theme', 'enableParallax', e.target.checked)}
                                    />
                                    <span className={styles.toggleSlider}></span>
                                    <span className={styles.toggleLabel}>Parallax Efektleri</span>
                                </label>
                            </div>
                        </div>
                    </div>
                )}

                {/* SECTIONS VISIBILITY */}
                {activeTab === 'sections' && (
                    <div className={styles.section}>
                        <h2>Bölüm Görünürlüğü</h2>
                        <p className={styles.sectionDesc}>Hangi bölümlerin görüneceğini seçin</p>

                        <div className={styles.toggleList}>
                            <label className={styles.toggle}>
                                <input
                                    type="checkbox"
                                    checked={settings.sections?.showAbout !== false}
                                    onChange={(e) => updateSetting('sections', 'showAbout', e.target.checked)}
                                />
                                <span className={styles.toggleSlider}></span>
                                <span className={styles.toggleLabel}>👤 Hakkımda Bölümü</span>
                            </label>

                            <label className={styles.toggle}>
                                <input
                                    type="checkbox"
                                    checked={settings.sections?.showProjects !== false}
                                    onChange={(e) => updateSetting('sections', 'showProjects', e.target.checked)}
                                />
                                <span className={styles.toggleSlider}></span>
                                <span className={styles.toggleLabel}>💻 Projeler Bölümü</span>
                            </label>

                            <label className={styles.toggle}>
                                <input
                                    type="checkbox"
                                    checked={settings.sections?.showGames !== false}
                                    onChange={(e) => updateSetting('sections', 'showGames', e.target.checked)}
                                />
                                <span className={styles.toggleSlider}></span>
                                <span className={styles.toggleLabel}>🎮 Oyunlar Bölümü</span>
                            </label>

                            <label className={styles.toggle}>
                                <input
                                    type="checkbox"
                                    checked={settings.sections?.showMovies !== false}
                                    onChange={(e) => updateSetting('sections', 'showMovies', e.target.checked)}
                                />
                                <span className={styles.toggleSlider}></span>
                                <span className={styles.toggleLabel}>🎬 Filmler Bölümü</span>
                            </label>

                            <label className={styles.toggle}>
                                <input
                                    type="checkbox"
                                    checked={settings.sections?.showMusic !== false}
                                    onChange={(e) => updateSetting('sections', 'showMusic', e.target.checked)}
                                />
                                <span className={styles.toggleSlider}></span>
                                <span className={styles.toggleLabel}>🎵 Müzik Bölümü</span>
                            </label>

                            <label className={styles.toggle}>
                                <input
                                    type="checkbox"
                                    checked={settings.sections?.showBooks !== false}
                                    onChange={(e) => updateSetting('sections', 'showBooks', e.target.checked)}
                                />
                                <span className={styles.toggleSlider}></span>
                                <span className={styles.toggleLabel}>📚 Kitaplar Bölümü</span>
                            </label>

                            <label className={styles.toggle}>
                                <input
                                    type="checkbox"
                                    checked={settings.sections?.showBlog !== false}
                                    onChange={(e) => updateSetting('sections', 'showBlog', e.target.checked)}
                                />
                                <span className={styles.toggleSlider}></span>
                                <span className={styles.toggleLabel}>📝 Blog Bölümü</span>
                            </label>

                            <label className={styles.toggle}>
                                <input
                                    type="checkbox"
                                    checked={settings.sections?.showCertificates !== false}
                                    onChange={(e) => updateSetting('sections', 'showCertificates', e.target.checked)}
                                />
                                <span className={styles.toggleSlider}></span>
                                <span className={styles.toggleLabel}>🏆 Sertifikalar Bölümü</span>
                            </label>

                            <label className={styles.toggle}>
                                <input
                                    type="checkbox"
                                    checked={settings.sections?.showGuestbook !== false}
                                    onChange={(e) => updateSetting('sections', 'showGuestbook', e.target.checked)}
                                />
                                <span className={styles.toggleSlider}></span>
                                <span className={styles.toggleLabel}>💬 Ziyaretçi Defteri</span>
                            </label>

                            <label className={styles.toggle}>
                                <input
                                    type="checkbox"
                                    checked={settings.sections?.showContact !== false}
                                    onChange={(e) => updateSetting('sections', 'showContact', e.target.checked)}
                                />
                                <span className={styles.toggleSlider}></span>
                                <span className={styles.toggleLabel}>📧 İletişim Bölümü</span>
                            </label>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
