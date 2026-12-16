export type SpotifyCardItem = {
    title: string;
    subtitle: string;
    url: string;
    image: string | null;
};

const SPOTIFY_PROFILE_URL = 'https://open.spotify.com/user/31b23tw2qrj3ch4qjkewxuutfhty';

const FAVORITE_ARTISTS: { name: string; genre: string; url: string; fallbackImage: string }[] = [
    {
        name: 'Pink Floyd',
        genre: 'Prog / Psychedelic',
        url: 'https://open.spotify.com/artist/0k17h0D3J5VfsdmQ1iZtE9',
        fallbackImage: 'https://image-cdn-ak.spotifycdn.com/image/ab67616100005174c424aa2c2ffe2c2a1b1f4837'
    },
    {
        name: 'Led Zeppelin',
        genre: 'Hard / Blues Rock',
        url: 'https://open.spotify.com/artist/36QJpDe2go2KgaRleHCDTp',
        fallbackImage: 'https://i.scdn.co/image/16eb3cdae0d824b520ac17710e943a99d3ef6602'
    },
    {
        name: 'Alice in Chains',
        genre: 'Grunge / Alt Rock',
        url: 'https://open.spotify.com/artist/64tNsm6TnZe2zpcMVMOoHL',
        fallbackImage: 'https://image-cdn-ak.spotifycdn.com/image/ab676161000051746114a63659d0d5c0a801f733'
    },
    {
        name: 'Oasis',
        genre: 'Britpop / Rock',
        url: 'https://open.spotify.com/artist/2DaxqgrOhkeH0fpeiQq2f4',
        fallbackImage: 'https://image-cdn-ak.spotifycdn.com/image/ab6761610000517423a08396d484aa0e81d73527'
    }
];

const FALLBACK_PLAYLISTS: SpotifyCardItem[] = [
    {
        title: 'Kolkata Durga Puja',
        subtitle: 'Playlist',
        url: 'https://open.spotify.com/playlist/5vuXWrzShILFKvNMDSpXp8',
        image: null
    },
    {
        title: 'Paris',
        subtitle: 'Playlist',
        url: 'https://open.spotify.com/playlist/3VBxxdUXsYhIPr3LQ14Blg',
        image: null
    },
    {
        title: 'Soft Road',
        subtitle: 'Playlist',
        url: 'https://open.spotify.com/playlist/4wY78EHni5mJqI4NFlfr7d',
        image: null
    },
    {
        title: 'Breeze Drive Hills',
        subtitle: 'Playlist',
        url: 'https://open.spotify.com/playlist/6kzXpRXyyT0Rrm7Upnn13g',
        image: null
    }
];

async function fetchOembed(spotifyUrl: string): Promise<{ title?: string; thumbnail_url?: string } | null> {
    try {
        const res = await fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(spotifyUrl)}`, {
            signal: AbortSignal.timeout(3500)
        });
        if (!res.ok) return null;
        return (await res.json()) as { title?: string; thumbnail_url?: string };
    } catch {
        return null;
    }
}

export async function getSpotifyData(): Promise<{
    bands: SpotifyCardItem[];
    playlists: SpotifyCardItem[];
}> {
    const bandPromises = FAVORITE_ARTISTS.map(async (artist) => {
        const oembed = await fetchOembed(artist.url);
        return {
            title: artist.name,
            subtitle: artist.genre,
            url: artist.url,
            image: oembed?.thumbnail_url ?? artist.fallbackImage
        };
    });

    let playlistUrls: string[] = [];
    try {
        const res = await fetch(SPOTIFY_PROFILE_URL, {
            signal: AbortSignal.timeout(4500),
            headers: {
                'User-Agent': 'Mozilla/5.0'
            }
        });
        if (res.ok) {
            const html = await res.text();
            const matches = Array.from(html.matchAll(/playlist\/([a-zA-Z0-9]{22})/g)).map(
                (m) => `https://open.spotify.com/playlist/${m[1]}`
            );
            playlistUrls = Array.from(new Set(matches)).slice(0, 6);
        }
    } catch {
        // Fallback below
    }

    const playlistPromises =
        playlistUrls.length > 0
            ? playlistUrls.map(async (url) => {
                  const oembed = await fetchOembed(url);
                  if (!oembed?.title) return null;
                  return {
                      title: oembed.title,
                      subtitle: 'Spotify Playlist',
                      url,
                      image: oembed.thumbnail_url ?? null
                  } as SpotifyCardItem;
              })
            : [];

    const [bands, fetchedPlaylists] = await Promise.all([
        Promise.all(bandPromises),
        Promise.all(playlistPromises)
    ]);

    const cleanPlaylists = fetchedPlaylists
        .filter((p): p is SpotifyCardItem => p !== null)
        .slice(0, 4);

    return {
        bands,
        playlists: cleanPlaylists.length > 0 ? cleanPlaylists : FALLBACK_PLAYLISTS
    };
}
