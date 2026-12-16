export type LetterboxdFilm = {
    title: string;
    year: string;
    rating: string;
    numericRating: number;
    liked: boolean;
    link: string;
    poster: string | null;
    watchedDate: string;
};

const LETTERBOXD_RSS_URL = 'https://letterboxd.com/adityashesha/rss/';

// Note: Letterboxd profile HTML (for the 4 pinned profile favorites) is behind Cloudflare challenge,
// so we can pin explicit titles here OR pick top 5-star favorites from the RSS feed.
const PINNED_FAVORITE_SLUGS: string[] = [];

const FALLBACK_FILMS: LetterboxdFilm[] = [
    {
        title: 'Amélie',
        year: '2001',
        rating: '★★★★★',
        numericRating: 5.0,
        liked: true,
        link: 'https://letterboxd.com/adityashesha/film/amelie/1/',
        poster: null,
        watchedDate: '2026-11-28'
    },
    {
        title: "One Flew Over the Cuckoo's Nest",
        year: '1975',
        rating: '★★★★★',
        numericRating: 5.0,
        liked: false,
        link: 'https://letterboxd.com/adityashesha/film/one-flew-over-the-cuckoos-nest/1/',
        poster: null,
        watchedDate: '2012-02-17'
    },
    {
        title: "Ocean's Eleven",
        year: '2001',
        rating: '★★★★★',
        numericRating: 5.0,
        liked: false,
        link: 'https://letterboxd.com/adityashesha/film/oceans-eleven-2001/1/',
        poster: null,
        watchedDate: '2012-02-19'
    },
    {
        title: 'Se7en',
        year: '1995',
        rating: '★★★★★',
        numericRating: 5.0,
        liked: false,
        link: 'https://letterboxd.com/adityashesha/film/se7en/',
        poster: null,
        watchedDate: '2012-04-18'
    }
];

function stripCdata(value: string): string {
    return value.replace(/^<!\[CDATA\[/, '').replace(/\]\]>$/, '').trim();
}

function decodeHtmlEntities(input: string): string {
    return input
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&#x27;/g, "'");
}

function extractTag(block: string, tagName: string): string {
    const escaped = tagName.replace(':', '\\:');
    const regex = new RegExp(`<${escaped}[^>]*>([\\s\\S]*?)</${escaped}>`, 'i');
    const match = block.match(regex);
    return match ? stripCdata(match[1]) : '';
}

function formatStars(numericRating: number): string {
    if (Number.isNaN(numericRating) || numericRating <= 0) return '';
    const full = Math.floor(numericRating);
    const half = numericRating - full >= 0.5 ? '½' : '';
    return '★'.repeat(full) + half;
}

export async function getLetterboxdSections(): Promise<{
    favorites: LetterboxdFilm[];
    favRecents: LetterboxdFilm[];
}> {
    let allFilms: LetterboxdFilm[] = [];

    try {
        const res = await fetch(LETTERBOXD_RSS_URL, {
            signal: AbortSignal.timeout(4500),
            headers: { Accept: 'application/rss+xml, application/xml, text/xml' }
        });

        if (res.ok) {
            const xml = await res.text();
            const items = xml.match(/<item>[\s\S]*?<\/item>/gi) ?? [];

            for (const item of items) {
                const link = extractTag(item, 'link');
                const filmTitle = extractTag(item, 'letterboxd:filmTitle');
                const filmYear = extractTag(item, 'letterboxd:filmYear');
                const memberRatingStr = extractTag(item, 'letterboxd:memberRating');
                const memberLikeStr = extractTag(item, 'letterboxd:memberLike');
                const watchedDate = extractTag(item, 'letterboxd:watchedDate');
                const description = extractTag(item, 'description');

                if (!filmTitle || !link) continue;

                const numericRating = parseFloat(memberRatingStr) || 0;
                const posterMatch = description.match(/<img[^>]+src="([^"]+)"/i);

                allFilms.push({
                    title: decodeHtmlEntities(filmTitle),
                    year: filmYear,
                    rating: formatStars(numericRating),
                    numericRating,
                    liked: memberLikeStr.toLowerCase() === 'yes',
                    link,
                    poster: posterMatch ? posterMatch[1] : null,
                    watchedDate
                });
            }
        }
    } catch {
        // Fallback handled below
    }

    if (allFilms.length === 0) {
        return {
            favorites: FALLBACK_FILMS,
            favRecents: FALLBACK_FILMS
        };
    }

    // 1. 4 Favorites: pinned slugs if provided, otherwise liked/5-star top picks
    let favorites: LetterboxdFilm[] = [];
    if (PINNED_FAVORITE_SLUGS.length > 0) {
        favorites = allFilms.filter((f) => PINNED_FAVORITE_SLUGS.some((slug) => f.link.includes(`/film/${slug}`)));
    }
    if (favorites.length < 4) {
        const topRated = allFilms.filter(
            (f) => (f.liked || f.numericRating >= 5.0) && !favorites.some((fav) => fav.title === f.title)
        );
        favorites = [...favorites, ...topRated].slice(0, 4);
    }

    // 2. Fav Recents: sorted by watchedDate descending, keeping high-rated (>= 4.0) recent logs not already in favorites
    const favTitles = new Set(favorites.map((f) => f.title));
    const sortedByWatched = [...allFilms].sort((a, b) => (b.watchedDate || '').localeCompare(a.watchedDate || ''));
    const highRatedRecents = sortedByWatched.filter((f) => f.numericRating >= 4.0 && !favTitles.has(f.title));
    const favRecents =
        highRatedRecents.length >= 4
            ? highRatedRecents.slice(0, 4)
            : sortedByWatched.filter((f) => f.numericRating >= 4.0).slice(0, 4);

    return {
        favorites: favorites.slice(0, 4),
        favRecents: favRecents.slice(0, 4)
    };
}
