// Steam Oyun Detayları Proxy

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const appId = searchParams.get('appId');

    if (!appId) {
        return Response.json({ error: 'appId required' }, { status: 400 });
    }

    try {
        const response = await fetch(
            `https://store.steampowered.com/api/appdetails?appids=${appId}&l=turkish`,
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
        console.error('Steam detay hatası:', error);
        return Response.json({ error: 'Failed to fetch' }, { status: 500 });
    }
}
