// Server-side Firebase ayarları çekme (REST API ile)
// Bu dosya sadece server component'larda kullanılabilir

const defaultSettings = {
    seo: {
        siteTitle: 'Can Balaman | Full Stack Developer & Gamer',
        siteDescription: 'Kişisel portfolyo web sitesi. Projelerimi, oynadığım oyunları ve izlediğim filmleri keşfedin.',
        keywords: 'developer, portfolio, web development, games, movies',
        ogImage: '',
        favicon: '',
    },
};

// Firestore REST API formatından normal objeye çevir
function parseFirestoreValue(value) {
    if (!value) return null;
    if (value.stringValue !== undefined) return value.stringValue;
    if (value.integerValue !== undefined) return parseInt(value.integerValue);
    if (value.booleanValue !== undefined) return value.booleanValue;
    if (value.mapValue?.fields) {
        const result = {};
        for (const [key, val] of Object.entries(value.mapValue.fields)) {
            result[key] = parseFirestoreValue(val);
        }
        return result;
    }
    if (value.arrayValue?.values) {
        return value.arrayValue.values.map(parseFirestoreValue);
    }
    return null;
}

export async function getSettingsServer() {
    try {
        const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

        if (!projectId) {
            console.log('Firebase project ID bulunamadı, varsayılan ayarlar kullanılıyor');
            return defaultSettings;
        }

        const response = await fetch(
            `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/settings/site`,
            {
                next: { revalidate: 60 }, // 60 saniyede bir yenile
            }
        );

        if (!response.ok) {
            return defaultSettings;
        }

        const data = await response.json();

        if (data.fields) {
            const seo = parseFirestoreValue({ mapValue: { fields: data.fields.seo?.mapValue?.fields } });

            return {
                seo: {
                    siteTitle: seo?.siteTitle || defaultSettings.seo.siteTitle,
                    siteDescription: seo?.siteDescription || defaultSettings.seo.siteDescription,
                    keywords: seo?.keywords || defaultSettings.seo.keywords,
                    ogImage: seo?.ogImage || '',
                    favicon: seo?.favicon || '',
                }
            };
        }

        return defaultSettings;
    } catch (error) {
        console.log('Server settings yüklenemedi:', error.message);
        return defaultSettings;
    }
}
