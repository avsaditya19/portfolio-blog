export type LetterboxdFilm = {
    title: string;
    year: string;
    rating: string;
    numericRating: number;
    link: string;
    poster: string | null;
    watchedDate: string;
    sortTimestamp: number;
};

const LETTERBOXD_RSS_URL = 'https://letterboxd.com/adityashesha/rss/';

const FAVORITE_MOVIES: {
    title: string;
    year: string;
    link: string;
    wikiPage: string;
    fallbackPoster: string;
}[] = [
    {
        title: 'The Dreamers',
        year: '2003',
        link: 'https://letterboxd.com/film/the-dreamers/',
        wikiPage: 'The_Dreamers_(2003_film)',
        fallbackPoster: 'https://upload.wikimedia.org/wikipedia/en/b/b3/The_Dreamers_movie.jpg'
    },
    {
        title: 'Paris, Texas',
        year: '1984',
        link: 'https://letterboxd.com/film/paris-texas/',
        wikiPage: 'Paris,_Texas_(film)',
        fallbackPoster: 'https://upload.wikimedia.org/wikipedia/en/d/db/Paris%2C_Texas_%281984_film_poster%29.png'
    },
    {
        title: 'Grave of the Fireflies',
        year: '1988',
        link: 'https://letterboxd.com/film/grave-of-the-fireflies/',
        wikiPage: 'Grave_of_the_Fireflies',
        fallbackPoster: 'https://upload.wikimedia.org/wikipedia/en/a/a5/Grave_of_the_Fireflies_Japanese_poster.jpg'
    },
    {
        title: 'Before Sunrise',
        year: '1995',
        link: 'https://letterboxd.com/film/before-sunrise/',
        wikiPage: 'Before_Sunrise',
        fallbackPoster: 'https://upload.wikimedia.org/wikipedia/en/d/da/Before_Sunrise_poster.jpg'
    },
    {
        title: 'Into the Wild',
        year: '2007',
        link: 'https://letterboxd.com/film/into-the-wild/',
        wikiPage: 'Into_the_Wild_(film)',
        fallbackPoster: 'https://upload.wikimedia.org/wikipedia/en/d/dc/Into_the_Wild_%282007_film_poster%29.png'
    }
];

const FALLBACK_RECENTS: LetterboxdFilm[] = [
    {
        title: 'Amélie',
        year: '2001',
        rating: '★★★★★',
        numericRating: 5.0,
        link: 'https://letterboxd.com/adityashesha/film/amelie/1/',
        poster: null,
        watchedDate: '2026-11-28',
        sortTimestamp: Date.parse('2026-11-28')
    },
    {
        title: 'Gravity',
        year: '2013',
        rating: '★★★★',
        numericRating: 4.0,
        link: 'https://letterboxd.com/adityashesha/film/gravity-2013/',
        poster: null,
        watchedDate: '2016-01-02',
        sortTimestamp: Date.parse('2016-01-02')
    },
    {
        title: 'The Spectacular Now',
        year: '2013',
        rating: '★★★★',
        numericRating: 4.0,
        link: 'https://letterboxd.com/adityashesha/film/the-spectacular-now/',
        poster: null,
        watchedDate: '2016-01-02',
        sortTimestamp: Date.parse('2016-01-02')
    },
    {
        title: 'The Dark Knight Rises',
        year: '2012',
        rating: '★★★★',
        numericRating: 4.0,
        link: 'https://letterboxd.com/adityashesha/film/the-dark-knight-rises/',
        poster: null,
        watchedDate: '2015-08-26',
        sortTimestamp: Date.parse('2015-08-26')
    },
    {
        title: 'Birdman',
        year: '2014',
        rating: '★★★★½',
        numericRating: 4.5,
        link: 'https://letterboxd.com/adityashesha/film/birdman-or-the-unexpected-virtue-of-ignorance/',
        poster: null,
        watchedDate: '2015-08-06',
        sortTimestamp: Date.parse('2015-08-06')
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

async function fetchWikiPoster(wikiPage: string, fallback: string): Promise<string> {
    try {
        const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${wikiPage}`, {
            signal: AbortSignal.timeout(3500),
            headers: { 'User-Agent': 'aditya19.dev/1.0' }
        });
        if (res.ok) {
            const data = (await res.json()) as { thumbnail?: { source?: string }; originalimage?: { source?: string } };
            const rawUrl = data.thumbnail?.source || data.originalimage?.source;
            if (rawUrl) {
                return rawUrl.split('?')[0];
            }
        }
    } catch {
        // Use fallback poster
    }
    return fallback;
}

export async function getLetterboxdSections(): Promise<{
    favorites: LetterboxdFilm[];
    favRecents: LetterboxdFilm[];
}> {
    let rssFilms: LetterboxdFilm[] = [];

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
                const watchedDate = extractTag(item, 'letterboxd:watchedDate');
                const pubDate = extractTag(item, 'pubDate');
                const description = extractTag(item, 'description');

                if (!filmTitle || !link) continue;

                const numericRating = parseFloat(memberRatingStr) || 0;
                const posterMatch = description.match(/<img[^>]+src="([^"]+)"/i);
                const sortTimestamp = Date.parse(watchedDate || pubDate) || 0;

                rssFilms.push({
                    title: decodeHtmlEntities(filmTitle),
                    year: filmYear,
                    rating: formatStars(numericRating),
                    numericRating,
                    link,
                    poster: posterMatch ? posterMatch[1] : null,
                    watchedDate,
                    sortTimestamp
                });
            }
        }
    } catch {
        // Fallback handled below
    }

    // 1. Resolve the 5 Favorite Films (use Letterboxd RSS poster if present, else Wikipedia poster)
    const favorites = await Promise.all(
        FAVORITE_MOVIES.map(async (fav) => {
            const rssMatch = rssFilms.find((r) => r.title.toLowerCase() === fav.title.toLowerCase());
            const poster = rssMatch?.poster ?? (await fetchWikiPoster(fav.wikiPage, fav.fallbackPoster));
            return {
                title: fav.title,
                year: fav.year,
                rating: rssMatch?.rating || '★★★★★',
                numericRating: rssMatch?.numericRating || 5.0,
                link: fav.link,
                poster,
                watchedDate: rssMatch?.watchedDate || '',
                sortTimestamp: rssMatch?.sortTimestamp || 0
            };
        })
    );

    // 2. Fav Recents: 5 highest-rated (>= 4.0) recent watches from RSS, sorted by watched/pub date desc
    const favTitleSet = new Set(FAVORITE_MOVIES.map((f) => f.title.toLowerCase()));
    const seenLinks = new Set<string>();
    const favRecents = [...rssFilms]
        .sort((a, b) => b.sortTimestamp - a.sortTimestamp)
        .filter((film) => {
            if (film.numericRating < 4.0) return false;
            if (favTitleSet.has(film.title.toLowerCase())) return false;
            if (seenLinks.has(film.link)) return false;
            seenLinks.add(film.link);
            return true;
        })
        .slice(0, 5);

    return {
        favorites,
        favRecents: favRecents.length > 0 ? favRecents : FALLBACK_RECENTS
    };
}
