import fs from 'node:fs';
import path from 'node:path';

export type LetterboxdFilm = {
    title: string;
    year: string;
    rating: string;
    numericRating: number;
    link: string;
    poster: string | null;
    watchedDate: string;
    sortTimestamp: number;
    rowOrder: number;
};

const LETTERBOXD_RSS_URL = 'https://letterboxd.com/adityashesha/rss/';

const FAVORITE_MOVIES: {
    title: string;
    year: string;
    link: string;
    poster: string;
}[] = [
    {
        title: 'The Dreamers',
        year: '2003',
        link: 'https://letterboxd.com/film/the-dreamers/',
        poster: '/posters/the-dreamers.jpg'
    },
    {
        title: 'Paris, Texas',
        year: '1984',
        link: 'https://letterboxd.com/film/paris-texas/',
        poster: '/posters/paris-texas.png'
    },
    {
        title: 'Grave of the Fireflies',
        year: '1988',
        link: 'https://letterboxd.com/film/grave-of-the-fireflies/',
        poster: '/posters/grave-of-the-fireflies.jpg'
    },
    {
        title: 'Before Sunrise',
        year: '1995',
        link: 'https://letterboxd.com/film/before-sunrise/',
        poster: '/posters/before-sunrise.jpg'
    },
    {
        title: 'Into the Wild',
        year: '2007',
        link: 'https://letterboxd.com/film/into-the-wild/',
        poster: '/posters/into-the-wild.png'
    },
    {
        title: 'Trainspotting',
        year: '1996',
        link: 'https://letterboxd.com/film/trainspotting/',
        poster: '/posters/trainspotting.jpg'
    }
];

const LOCAL_RECENT_POSTERS: Record<string, string> = {
    'amélie': '/posters/amelie.jpg',
    'obsession': '/posters/obsession.jpg',
    'longlegs': '/posters/longlegs.jpg',
    'sinners': '/posters/sinners.jpg',
    'frankenstein': '/posters/frankenstein.jpg',
    'winter in sokcho': '/posters/winter-in-sokcho.jpg'
};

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

function parseCsvLine(line: string): string[] {
    const fields: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') {
            if (inQuotes && line[i + 1] === '"') {
                current += '"';
                i++;
            } else {
                inQuotes = !inQuotes;
            }
        } else if (ch === ',' && !inQuotes) {
            fields.push(current);
            current = '';
        } else {
            current += ch;
        }
    }
    fields.push(current);
    return fields;
}

function readDiaryCsv(): LetterboxdFilm[] {
    try {
        const csvPath = path.resolve(process.cwd(), 'src/data/letterboxd-diary.csv');
        if (!fs.existsSync(csvPath)) return [];
        const raw = fs.readFileSync(csvPath, 'utf-8');
        const lines = raw.split(/\r?\n/).filter((l) => l.trim().length > 0);
        if (lines.length < 2) return [];

        const films: LetterboxdFilm[] = [];
        // Columns: Date,Name,Year,Letterboxd URI,Rating,Rewatch,Tags,Watched Date
        for (let i = 1; i < lines.length; i++) {
            const cols = parseCsvLine(lines[i]);
            if (cols.length < 8) continue;

            const logDate = cols[0].trim();
            const title = cols[1].trim();
            const year = cols[2].trim();
            const link = cols[3].trim();
            const numericRating = parseFloat(cols[4].trim()) || 0;
            const watchedDate = cols[7].trim() || logDate;

            if (!title || !link) continue;

            films.push({
                title,
                year,
                rating: formatStars(numericRating),
                numericRating,
                link,
                poster: LOCAL_RECENT_POSTERS[title.toLowerCase()] ?? null,
                watchedDate,
                sortTimestamp: Date.parse(watchedDate || logDate) || 0,
                rowOrder: i
            });
        }
        return films;
    } catch {
        return [];
    }
}

async function fetchRssFilms(): Promise<LetterboxdFilm[]> {
    try {
        const res = await fetch(LETTERBOXD_RSS_URL, {
            signal: AbortSignal.timeout(4500),
            headers: { Accept: 'application/rss+xml, application/xml, text/xml' }
        });
        if (!res.ok) return [];

        const xml = await res.text();
        const items = xml.match(/<item>[\s\S]*?<\/item>/gi) ?? [];
        const rssFilms: LetterboxdFilm[] = [];

        items.forEach((item, idx) => {
            const link = extractTag(item, 'link');
            const filmTitle = extractTag(item, 'letterboxd:filmTitle');
            const filmYear = extractTag(item, 'letterboxd:filmYear');
            const memberRatingStr = extractTag(item, 'letterboxd:memberRating');
            const watchedDate = extractTag(item, 'letterboxd:watchedDate');
            const pubDate = extractTag(item, 'pubDate');
            const description = extractTag(item, 'description');

            if (!filmTitle || !link) return;

            const decodedTitle = decodeHtmlEntities(filmTitle);
            const numericRating = parseFloat(memberRatingStr) || 0;
            const posterMatch = description.match(/<img[^>]+src="([^"]+)"/i);

            rssFilms.push({
                title: decodedTitle,
                year: filmYear,
                rating: formatStars(numericRating),
                numericRating,
                link,
                poster: LOCAL_RECENT_POSTERS[decodedTitle.toLowerCase()] ?? (posterMatch ? posterMatch[1] : null),
                watchedDate,
                sortTimestamp: Date.parse(watchedDate || pubDate) || 0,
                // Give live RSS entries priority when newer than CSV baseline
                rowOrder: 10000 + (items.length - idx)
            });
        });

        return rssFilms;
    } catch {
        return [];
    }
}

export async function getLetterboxdSections(): Promise<{
    favorites: LetterboxdFilm[];
    favRecents: LetterboxdFilm[];
}> {
    const [csvFilms, rssFilms] = await Promise.all([Promise.resolve(readDiaryCsv()), fetchRssFilms()]);

    // Merge RSS + CSV, prioritizing newest watchedDate descending (and latest logged entry on ties)
    const combined = [...rssFilms, ...csvFilms];

    const favorites: LetterboxdFilm[] = FAVORITE_MOVIES.map((fav) => ({
        title: fav.title,
        year: fav.year,
        rating: '★★★★★',
        numericRating: 5.0,
        link: fav.link,
        poster: fav.poster,
        watchedDate: '',
        sortTimestamp: 0,
        rowOrder: 0
    }));

    const favTitleSet = new Set(FAVORITE_MOVIES.map((f) => f.title.toLowerCase()));
    const seenTitles = new Set<string>();

    const favRecents = combined
        .sort((a, b) => {
            if (b.sortTimestamp !== a.sortTimestamp) {
                return b.sortTimestamp - a.sortTimestamp;
            }
            return b.rowOrder - a.rowOrder;
        })
        .filter((film) => {
            const key = `${film.title.toLowerCase()}::${film.year}`;
            if (film.numericRating < 4.5) return false;
            if (favTitleSet.has(film.title.toLowerCase())) return false;
            if (seenTitles.has(key)) return false;
            seenTitles.add(key);
            return true;
        })
        .slice(0, 6);

    return {
        favorites,
        favRecents
    };
}
