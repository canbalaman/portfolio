import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, updateDoc, deleteDoc, doc, getDocs, getDoc, setDoc, query, orderBy, serverTimestamp } from 'firebase/firestore';
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';

// Firebase konfigürasyonu - Environment Variables'dan alınıyor
// Prodüksiyon için Vercel'de Environment Variables tanımlayın
// Development için fallback değerler kullanılıyor
const firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyC9e-050IwHRbWsCTZJ7sjCD0jBXdXlsQg",
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "webproject-5d7db.firebaseapp.com",
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "webproject-5d7db",
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "webproject-5d7db.firebasestorage.app",
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "543399645302",
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:543399645302:web:163eb916a62c632e238f57",
    measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || "G-3NEW2LNQ28"
};

// Firebase'i başlat
const app = initializeApp(firebaseConfig);

// Firestore veritabanı
export const db = getFirestore(app);

// Authentication
export const auth = getAuth(app);

// Auth işlemleri
export const loginWithEmail = (email, password) => {
    return signInWithEmailAndPassword(auth, email, password);
};

export const logout = () => {
    return signOut(auth);
};

export const onAuthChange = (callback) => {
    return onAuthStateChanged(auth, callback);
};

// ==========================================
// SITE SETTINGS
// ==========================================

// Default site settings
export const defaultSettings = {
    // Hero Section
    hero: {
        greeting: 'Merhaba, Ben',
        name: 'Can Balaman',
        title: 'Full Stack Developer & Gamer',
        description: 'Web teknolojileri ile modern uygulamalar geliştiriyorum. Oyun tutkunu, film sever ve sürekli öğrenen bir developer.',
        avatarEmoji: '👨‍💻',
    },
    // About Section
    about: {
        title: 'Hakkımda',
        subtitle: 'Beni daha yakından tanıyın',
        bio: 'Ben bir Full Stack Developer olarak web teknolojileri ile çalışmaktan büyük keyif alıyorum. Modern ve kullanıcı dostu uygulamalar geliştirmek benim tutkum.\n\nKodlama dışında zamanımı oyun oynayarak ve film izleyerek geçiriyorum. Bu sayfada oynadığım oyunların puanlarını ve izlediğim filmleri bulabilirsiniz.\n\nSürekli yeni teknolojiler öğrenmeye ve kendimi geliştirmeye çalışıyorum. Eğer bir proje üzerinde çalışmak istersen, benimle iletişime geçebilirsin!',
        skills: [
            { category: 'Frontend', items: ['React', 'Next.js', 'JavaScript', 'CSS/SASS'] },
            { category: 'Backend', items: ['Node.js', 'Firebase', 'MongoDB', 'REST API'] },
            { category: 'Tools', items: ['Git', 'VS Code', 'Figma', 'Vercel'] },
        ],
    },
    // Contact Section
    contact: {
        title: 'İletişim',
        subtitle: 'Birlikte çalışmak veya sohbet etmek isterseniz bana ulaşın!',
        email: 'hello@example.com',
        location: 'Türkiye',
        socialLinks: {
            github: 'https://github.com',
            linkedin: 'https://linkedin.com',
            twitter: 'https://twitter.com',
        },
    },
    // Footer
    footer: {
        logo: 'CB',
        tagline: 'Full Stack Developer & Gamer',
        copyright: 'Can Balaman',
    },
    // SEO
    seo: {
        siteTitle: 'Can Balaman | Full Stack Developer & Gamer',
        siteDescription: 'Kişisel portfolyo web sitesi. Projelerimi, oynadığım oyunları ve izlediğim filmleri keşfedin.',
        keywords: 'developer, portfolio, web development, games, movies',
        ogImage: '',
        favicon: '',
    },
    // Theme
    theme: {
        accentColor: '#6366f1',
        enableAnimations: true,
        enableParallax: true,
    },
    // Section Visibility
    sections: {
        showAbout: true,
        showProjects: true,
        showGames: true,
        showMovies: true,
        showMusic: true,
        showBooks: true,
        showBlog: true,
        showCertificates: true,
        showGuestbook: true,
        showContact: true,
    },
};

// Get site settings
export const getSettings = async () => {
    try {
        const docRef = doc(db, 'settings', 'site');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
            return { ...defaultSettings, ...docSnap.data() };
        }
        return defaultSettings;
    } catch (error) {
        console.log('Settings yüklenemedi, varsayılan ayarlar kullanılıyor');
        return defaultSettings;
    }
};

// Save site settings
export const saveSettings = async (settings) => {
    const docRef = doc(db, 'settings', 'site');
    await setDoc(docRef, {
        ...settings,
        updatedAt: serverTimestamp()
    });
};

// ==========================================
// CRUD İşlemleri - Games
// ==========================================
export const addGame = async (gameData) => {
    const docRef = await addDoc(collection(db, 'games'), {
        ...gameData,
        createdAt: serverTimestamp()
    });
    return docRef.id;
};

export const updateGame = async (id, gameData) => {
    const docRef = doc(db, 'games', id);
    await updateDoc(docRef, {
        ...gameData,
        updatedAt: serverTimestamp()
    });
};

export const deleteGame = async (id) => {
    await deleteDoc(doc(db, 'games', id));
};

export const getGames = async () => {
    const q = query(collection(db, 'games'), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

// ==========================================
// CRUD İşlemleri - Movies
// ==========================================
export const addMovie = async (movieData) => {
    const docRef = await addDoc(collection(db, 'movies'), {
        ...movieData,
        createdAt: serverTimestamp()
    });
    return docRef.id;
};

export const updateMovie = async (id, movieData) => {
    const docRef = doc(db, 'movies', id);
    await updateDoc(docRef, {
        ...movieData,
        updatedAt: serverTimestamp()
    });
};

export const deleteMovie = async (id) => {
    await deleteDoc(doc(db, 'movies', id));
};

export const getMovies = async () => {
    const q = query(collection(db, 'movies'), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

// ==========================================
// CRUD İşlemleri - Projects
// ==========================================
export const addProject = async (projectData) => {
    const docRef = await addDoc(collection(db, 'projects'), {
        ...projectData,
        createdAt: serverTimestamp()
    });
    return docRef.id;
};

export const updateProject = async (id, projectData) => {
    const docRef = doc(db, 'projects', id);
    await updateDoc(docRef, {
        ...projectData,
        updatedAt: serverTimestamp()
    });
};

export const deleteProject = async (id) => {
    await deleteDoc(doc(db, 'projects', id));
};

export const getProjects = async () => {
    const q = query(collection(db, 'projects'), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

// ==========================================
// CRUD İşlemleri - Blogs
// ==========================================
export const addBlog = async (blogData) => {
    const docRef = await addDoc(collection(db, 'blogs'), {
        ...blogData,
        createdAt: serverTimestamp()
    });
    return docRef.id;
};

export const updateBlog = async (id, blogData) => {
    const docRef = doc(db, 'blogs', id);
    await updateDoc(docRef, {
        ...blogData,
        updatedAt: serverTimestamp()
    });
};

export const deleteBlog = async (id) => {
    await deleteDoc(doc(db, 'blogs', id));
};

export const getBlogs = async () => {
    const q = query(collection(db, 'blogs'), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

// ==========================================
// CRUD İşlemleri - Music
// ==========================================
export const addMusic = async (musicData) => {
    const docRef = await addDoc(collection(db, 'music'), {
        ...musicData,
        createdAt: serverTimestamp()
    });
    return docRef.id;
};

export const updateMusic = async (id, musicData) => {
    const docRef = doc(db, 'music', id);
    await updateDoc(docRef, {
        ...musicData,
        updatedAt: serverTimestamp()
    });
};

export const deleteMusic = async (id) => {
    await deleteDoc(doc(db, 'music', id));
};

export const getMusic = async () => {
    const q = query(collection(db, 'music'), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

// ==========================================
// CRUD İşlemleri - Books
// ==========================================
export const addBook = async (bookData) => {
    const docRef = await addDoc(collection(db, 'books'), {
        ...bookData,
        createdAt: serverTimestamp()
    });
    return docRef.id;
};

export const updateBook = async (id, bookData) => {
    const docRef = doc(db, 'books', id);
    await updateDoc(docRef, {
        ...bookData,
        updatedAt: serverTimestamp()
    });
};

export const deleteBook = async (id) => {
    await deleteDoc(doc(db, 'books', id));
};

export const getBooks = async () => {
    const q = query(collection(db, 'books'), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

// ==========================================
// CRUD İşlemleri - Certificates
// ==========================================
export const addCertificate = async (certData) => {
    const docRef = await addDoc(collection(db, 'certificates'), {
        ...certData,
        createdAt: serverTimestamp()
    });
    return docRef.id;
};

export const updateCertificate = async (id, certData) => {
    const docRef = doc(db, 'certificates', id);
    await updateDoc(docRef, {
        ...certData,
        updatedAt: serverTimestamp()
    });
};

export const deleteCertificate = async (id) => {
    await deleteDoc(doc(db, 'certificates', id));
};

export const getCertificates = async () => {
    const q = query(collection(db, 'certificates'), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

// ==========================================
// Guestbook / Comments
// ==========================================
export const addComment = async (commentData) => {
    const docRef = await addDoc(collection(db, 'guestbook'), {
        ...commentData,
        approved: false,
        createdAt: serverTimestamp()
    });
    return docRef.id;
};

export const updateComment = async (id, commentData) => {
    const docRef = doc(db, 'guestbook', id);
    await updateDoc(docRef, commentData);
};

export const deleteComment = async (id) => {
    await deleteDoc(doc(db, 'guestbook', id));
};

export const getComments = async (approvedOnly = true) => {
    const q = query(collection(db, 'guestbook'), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    const comments = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    return approvedOnly ? comments.filter(c => c.approved) : comments;
};

// ==========================================
// Visitor Counter
// ==========================================
export const incrementVisitorCount = async () => {
    const docRef = doc(db, 'stats', 'visitors');
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
        const count = (docSnap.data().count || 0) + 1;
        await setDoc(docRef, { count, lastVisit: serverTimestamp() });
        return count;
    } else {
        await setDoc(docRef, { count: 1, lastVisit: serverTimestamp() });
        return 1;
    }
};

export const getVisitorCount = async () => {
    const docRef = doc(db, 'stats', 'visitors');
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? docSnap.data().count || 0 : 0;
};

export default app;
