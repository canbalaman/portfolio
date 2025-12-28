// OMDB API (IMDB alternatifi) - Film arama
// Ücretsiz API key için: https://www.omdbapi.com/apikey.aspx

const OMDB_API_KEY = process.env.NEXT_PUBLIC_OMDB_API_KEY || 'trilogy'; // Demo key

export const searchMovies = async (query) => {
    try {
        const response = await fetch(
            `https://www.omdbapi.com/?apikey=${OMDB_API_KEY}&s=${encodeURIComponent(query)}&type=movie`
        );
        const data = await response.json();

        if (data.Response === 'True') {
            return data.Search.map(movie => ({
                imdbId: movie.imdbID,
                title: movie.Title,
                year: parseInt(movie.Year) || new Date().getFullYear(),
                poster: movie.Poster !== 'N/A' ? movie.Poster : null,
                type: movie.Type,
            }));
        }
        return [];
    } catch (error) {
        console.error('OMDB arama hatası:', error);
        return [];
    }
};

export const getMovieDetails = async (imdbId) => {
    try {
        const response = await fetch(
            `https://www.omdbapi.com/?apikey=${OMDB_API_KEY}&i=${imdbId}&plot=short`
        );
        const data = await response.json();

        if (data.Response === 'True') {
            return {
                imdbId: data.imdbID,
                title: data.Title,
                year: parseInt(data.Year) || new Date().getFullYear(),
                genre: data.Genre?.split(',')[0]?.trim() || 'Drama',
                director: data.Director,
                actors: data.Actors,
                plot: data.Plot,
                poster: data.Poster !== 'N/A' ? data.Poster : null,
                imdbRating: parseFloat(data.imdbRating) || null,
                runtime: data.Runtime,
            };
        }
        return null;
    } catch (error) {
        console.error('OMDB detay hatası:', error);
        return null;
    }
};

// Steam Store API - Oyun arama (Next.js API route üzerinden)
export const searchGames = async (query) => {
    try {
        // Kendi API route'umuz üzerinden Steam'e istek atıyoruz (CORS için)
        const response = await fetch(`/api/steam/search?q=${encodeURIComponent(query)}`);
        const data = await response.json();

        if (data.total > 0 && data.items) {
            return data.items.map(game => ({
                steamId: game.id.toString(),
                title: game.name,
                price: game.price?.final_formatted || 'Free',
                thumbnail: game.tiny_image,
                type: game.type,
            }));
        }
        return [];
    } catch (error) {
        console.error('Steam arama hatası:', error);
        return [];
    }
};

export const getGameDetails = async (steamId) => {
    try {
        // Kendi API route'umuz üzerinden Steam'e istek atıyoruz (CORS için)
        const response = await fetch(`/api/steam/details?appId=${steamId}`);
        const data = await response.json();

        if (data[steamId]?.success) {
            const game = data[steamId].data;
            return {
                steamId: steamId,
                title: game.name,
                description: game.short_description,
                developers: game.developers?.join(', '),
                publishers: game.publishers?.join(', '),
                genres: game.genres?.map(g => g.description) || [],
                releaseDate: game.release_date?.date,
                headerImage: game.header_image,
                screenshots: game.screenshots?.slice(0, 3).map(s => s.path_thumbnail) || [],
                metacritic: game.metacritic?.score,
                price: game.price_overview?.final_formatted || 'Free',
                platforms: {
                    windows: game.platforms?.windows,
                    mac: game.platforms?.mac,
                    linux: game.platforms?.linux,
                },
            };
        }
        return null;
    } catch (error) {
        console.error('Steam detay hatası:', error);
        return null;
    }
};

// Google Books API - Kitap arama
export const searchBooks = async (query) => {
    try {
        const response = await fetch(
            `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=10`
        );
        const data = await response.json();

        if (data.items) {
            return data.items.map(book => ({
                id: book.id,
                title: book.volumeInfo.title,
                author: book.volumeInfo.authors?.join(', ') || 'Bilinmiyor',
                coverImage: book.volumeInfo.imageLinks?.thumbnail?.replace('http:', 'https:'),
                publishedDate: book.volumeInfo.publishedDate,
            }));
        }
        return [];
    } catch (error) {
        console.error('Google Books arama hatası:', error);
        return [];
    }
};

export const getBookDetails = async (bookId) => {
    try {
        const response = await fetch(
            `https://www.googleapis.com/books/v1/volumes/${bookId}`
        );
        const book = await response.json();

        return {
            id: book.id,
            title: book.volumeInfo.title,
            author: book.volumeInfo.authors?.join(', ') || 'Bilinmiyor',
            coverImage: book.volumeInfo.imageLinks?.thumbnail?.replace('http:', 'https:'),
            publishedDate: book.volumeInfo.publishedDate,
            pageCount: book.volumeInfo.pageCount,
        };
    } catch (error) {
        console.error('Google Books detay hatası:', error);
        return null;
    }
};
