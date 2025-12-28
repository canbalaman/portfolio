// Steam API Proxy - CORS sorununu aşmak için
// Steam API'sine sunucu tarafından istek atıyoruz

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');

    if (!query) {
        return Response.json({ items: [], total: 0 });
    }

    try {
        const response = await fetch(
            `https://store.steampowered.com/api/storesearch/?term=${encodeURIComponent(query)}&l=turkish&cc=tr`,
            {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
                }
            }
        );

        if (!response.ok) {
            throw new Error('Steam API error');
        }

        const data = await response.json();
        return Response.json(data);
    } catch (error) {
        console.error('Steam arama hatası:', error);
        return Response.json({ items: [], total: 0 }, { status: 500 });
    }
}
