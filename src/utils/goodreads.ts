export type BookCardItem = {
    title: string;
    author: string;
    status: string;
    url: string;
    cover: string;
};

// Optional: set GOODREADS_RSS_URL in environment (e.g. from Goodreads -> My Books -> RSS link with ?key=...)
// to automatically sync live Goodreads shelves & covers at build time.
const GOODREADS_RSS_URL = import.meta.env.GOODREADS_RSS_URL || '';

const CURATED_BOOKS: {
    title: string;
    author: string;
    status: string;
    url: string;
    fallbackCoverId: number;
}[] = [
    {
        title: 'The God of Small Things',
        author: 'Arundhati Roy',
        status: 'Favorite',
        url: 'https://www.goodreads.com/search?q=The+God+of+Small+Things',
        fallbackCoverId: 10513792
    },
    {
        title: 'Norwegian Wood',
        author: 'Haruki Murakami',
        status: 'Reading',
        url: 'https://www.goodreads.com/search?q=Norwegian+Wood+Murakami',
        fallbackCoverId: 2237620
    },
    {
        title: 'The Hobbit',
        author: 'J.R.R. Tolkien',
        status: 'Favorite',
        url: 'https://www.goodreads.com/search?q=The+Hobbit+Tolkien',
        fallbackCoverId: 14627509
    },
    {
        title: 'Sapiens',
        author: 'Yuval Noah Harari',
        status: 'Completed',
        url: 'https://www.goodreads.com/search?q=Sapiens+Harari',
        fallbackCoverId: 8634250
    }
];

function stripCdata(value: string): string {
    return value.replace(/^<!\[CDATA\[/, '').replace(/\]\]>$/, '').trim();
}

function extractTag(block: string, tagName: string): string {
    const regex = new RegExp(`<${tagName}[^>]*>([\\s\\S]*?)</${tagName}>`, 'i');
    const match = block.match(regex);
    return match ? stripCdata(match[1]) : '';
}

async function fetchOpenLibraryCover(title: string, author: string, fallbackId: number): Promise<string> {
    try {
        const q = encodeURIComponent(`${title} ${author}`);
        const res = await fetch(`https://openlibrary.org/search.json?q=${q}&limit=1`, {
            signal: AbortSignal.timeout(3500)
        });
        if (res.ok) {
            const data = (await res.json()) as { docs?: { cover_i?: number }[] };
            const coverId = data.docs?.[0]?.cover_i;
            if (coverId) {
                return `https://covers.openlibrary.org/b/id/${coverId}-M.jpg`;
            }
        }
    } catch {
        // Use fallback cover ID
    }
    return `https://covers.openlibrary.org/b/id/${fallbackId}-M.jpg`;
}

export async function getBooksWithCovers(): Promise<BookCardItem[]> {
    if (GOODREADS_RSS_URL) {
        try {
            const res = await fetch(GOODREADS_RSS_URL, { signal: AbortSignal.timeout(4500) });
            if (res.ok) {
                const xml = await res.text();
                const items = xml.match(/<item>[\s\S]*?<\/item>/gi) ?? [];
                const parsed: BookCardItem[] = [];

                for (const item of items) {
                    const title = extractTag(item, 'title');
                    const author = extractTag(item, 'author_name');
                    const link = extractTag(item, 'link');
                    const cover =
                        extractTag(item, 'book_medium_image_url') || extractTag(item, 'book_image_url');
                    const shelves = extractTag(item, 'user_shelves') || 'read';
                    if (!title || !cover) continue;

                    parsed.push({
                        title,
                        author,
                        status: shelves.includes('currently-reading') ? 'Reading' : 'Read',
                        url: link || 'https://www.goodreads.com/user/show/9145100-aditya',
                        cover
                    });
                    if (parsed.length >= 4) break;
                }

                if (parsed.length > 0) return parsed;
            }
        } catch {
            // Fall through to Open Library cover resolution
        }
    }

    return Promise.all(
        CURATED_BOOKS.map(async (book) => ({
            title: book.title,
            author: book.author,
            status: book.status,
            url: book.url,
            cover: await fetchOpenLibraryCover(book.title, book.author, book.fallbackCoverId)
        }))
    );
}
