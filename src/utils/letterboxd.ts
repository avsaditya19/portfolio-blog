export type LetterboxdFilm = {
    title: string;
    year: string;
    rating: string;
    link: string;
    poster: string | null;
    watchedDate: string;
};

const LETTERBOXD_RSS_URL = 'https://letterboxd.com/adityashesha/rss/';

const FALLBACK_FILMS: LetterboxdFilm[] = [
    {
        title: 'Amélie',
        year: '2001',
        rating: '★★★★★',
        link: 'https://letterboxd.com/adityashesha/film/amelie/1/',
        poster: null,
        watchedDate: '2026-11-28'
    },
    {
        title: "One Flew Over the Cuckoo's Nest",
        year: '1975',
        rating: '★★★★★',
        link: 'https://letterboxd.com/adityashesha/film/one-flew-over-the-cuckoos-nest/1/',
        poster: null,
        watchedDate: '2026-11-20'
    },
    {
        title: "Ocean's Eleven",
        year: '2001',
        rating: '★★★★★',
        link: 'https://letterboxd.com/adityashesha/film/oceans-eleven-2001/1/',
        poster: null,
        watchedDate: '2026-11-15'
    },
    {
        title: 'Forrest Gump',
        year: '1994',
        rating: '★★★★½',
        link: 'https://letterboxd.com/adityashesha/film/forrest-gump/1/',
        poster: null,
        watchedDate: '2026-11-10'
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

function formatStars(numericRating: string): string {
    const val = parseFloat(numericRating);
    if (Number.isNaN(val) || val <= 0) return '';
    const full = Math.floor(val);
    const half = val - full >= 0.5 ? '½' : '';
    return '★'.repeat(full) + half;
}

export async function getLetterboxdFilms(limit = 4): Promise<LetterboxdFilm[]> {
    try {
        const res = await fetch(LETTERBOXD_RSS_URL, {
            signal: AbortSignal.timeout(4000),
            headers: { Accept: 'application/rss+xml, application/xml, text/xml' }
        });
        if (!res.ok) return FALLBACK_FILMS.slice(0, limit);

        const xml = await res.text();
        const items = xml.match(/<item>[\s\S]*?<\/item>/gi) ?? [];
        const films: LetterboxdFilm[] = [];

        for (const item of items) {
            const link = extractTag(item, 'link');
            const filmTitle = extractTag(item, 'letterboxd:filmTitle');
            const filmYear = extractTag(item, 'letterboxd:filmYear');
            const memberRating = extractTag(item, 'letterboxd:memberRating');
            const watchedDate = extractTag(item, 'letterboxd:watchedDate');
            const description = extractTag(item, 'description');

            if (!filmTitle || !link) continue;

            const posterMatch = description.match(/<img[^>]+src="([^"]+)"/i);
            films.push({
                title: decodeHtmlEntities(filmTitle),
                year: filmYear,
                rating: formatStars(memberRating),
                link,
                poster: posterMatch ? posterMatch[1] : null,
                watchedDate
            });

            if (films.length >= limit) break;
        }

        return films.length > 0 ? films : FALLBACK_FILMS.slice(0, limit);
    } catch {
        return FALLBACK_FILMS.slice(0, limit);
    }
}
