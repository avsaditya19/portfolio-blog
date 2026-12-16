export type BandCardItem = {
    name: string;
    genre: string;
    url: string;
    image: string;
};

const FAVORITE_BANDS: { name: string; genre: string; url: string; fallbackImage: string }[] = [
    {
        name: 'Pink Floyd',
        genre: 'Prog / Psychedelic',
        url: 'https://open.spotify.com/artist/0k17h0D3J5VfsdmQ1iZtE9',
        fallbackImage: 'https://image-cdn-ak.spotifycdn.com/image/ab67616100005174c424aa2c2ffe2c2a1b1f4837'
    },
    {
        name: 'Alice in Chains',
        genre: 'Grunge / Alt Rock',
        url: 'https://open.spotify.com/artist/64tNsm6TnZe2zpcMVMOoHL',
        fallbackImage: 'https://image-cdn-ak.spotifycdn.com/image/ab676161000051746114a63659d0d5c0a801f733'
    },
    {
        name: 'Linkin Park',
        genre: 'Alt Rock / Nu Metal',
        url: 'https://open.spotify.com/artist/6XyY86QOPPrYVGvF9ch6wz',
        fallbackImage: 'https://image-cdn-ak.spotifycdn.com/image/ab67616100005174527d95dabbe8b8b527e8136f'
    },
    {
        name: "Guns N' Roses",
        genre: 'Hard Rock',
        url: 'https://open.spotify.com/artist/3qm84nBOXUEQ2vnTfUTTFC',
        fallbackImage: 'https://image-cdn-fa.spotifycdn.com/image/ab6761610000517450defaf9fc059a1efc541f4c'
    },
    {
        name: 'Oasis',
        genre: 'Britpop / Rock',
        url: 'https://open.spotify.com/artist/2DaxqgrOhkeH0fpeiQq2f4',
        fallbackImage: 'https://image-cdn-ak.spotifycdn.com/image/ab6761610000517423a08396d484aa0e81d73527'
    },
    {
        name: 'Mazzy Star',
        genre: 'Dream Pop / Alt Rock',
        url: 'https://open.spotify.com/artist/37w38cCSGgKLdayTRjna4W',
        fallbackImage: 'https://image-cdn-ak.spotifycdn.com/image/ab676161000051740d2c80ce808454e642e849e6'
    }
];

async function fetchOembedImage(spotifyUrl: string): Promise<string | null> {
    try {
        const res = await fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(spotifyUrl)}`, {
            signal: AbortSignal.timeout(3500)
        });
        if (!res.ok) return null;
        const data = (await res.json()) as { thumbnail_url?: string };
        return data.thumbnail_url ?? null;
    } catch {
        return null;
    }
}

export async function getFavoriteBands(): Promise<BandCardItem[]> {
    return Promise.all(
        FAVORITE_BANDS.map(async (band) => ({
            name: band.name,
            genre: band.genre,
            url: band.url,
            image: (await fetchOembedImage(band.url)) ?? band.fallbackImage
        }))
    );
}
