export type BookCardItem = {
    title: string;
    author: string;
    url: string;
    cover: string;
};

// Optional: set GOODREADS_RSS_URL in environment (e.g. from Goodreads -> My Books -> RSS link with ?key=...)
// to automatically sync live Goodreads shelves & covers at build time.
const GOODREADS_RSS_URL = import.meta.env.GOODREADS_RSS_URL || '';

const FAVORITE_BOOKS: BookCardItem[] = [
    {
        title: 'The God of Small Things',
        author: 'Arundhati Roy',
        url: 'https://www.goodreads.com/book/show/9777',
        cover: '/covers/the-god-of-small-things.jpg'
    },
    {
        title: 'The Catcher in the Rye',
        author: 'J.D. Salinger',
        url: 'https://www.goodreads.com/book/show/5107',
        cover: '/covers/the-catcher-in-the-rye.jpg'
    },
    {
        title: 'Mother Mary Comes to Me',
        author: 'Arundhati Roy',
        url: 'https://www.goodreads.com/book/show/224004055',
        cover: '/covers/mother-mary-comes-to-me.jpg'
    },
    {
        title: 'The Great Gatsby',
        author: 'F. Scott Fitzgerald',
        url: 'https://www.goodreads.com/book/show/4671',
        cover: '/covers/the-great-gatsby.jpg'
    },
    {
        title: 'English, August',
        author: 'Upamanyu Chatterjee',
        url: 'https://www.goodreads.com/book/show/1223743',
        cover: '/covers/english-august.jpg'
    },
    {
        title: "If on a winter's night a traveler",
        author: 'Italo Calvino',
        url: 'https://www.goodreads.com/book/show/374233',
        cover: '/covers/if-on-a-winters-night-a-traveler.jpg'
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
                    const bookId = extractTag(item, 'book_id');
                    const link = extractTag(item, 'link');
                    const cover =
                        extractTag(item, 'book_medium_image_url') || extractTag(item, 'book_image_url');
                    if (!title || !cover) continue;

                    parsed.push({
                        title,
                        author,
                        url: bookId ? `https://www.goodreads.com/book/show/${bookId}` : link,
                        cover
                    });
                    if (parsed.length >= 6) break;
                }

                if (parsed.length > 0) return parsed;
            }
        } catch {
            // Fall through to verified local covers
        }
    }

    return FAVORITE_BOOKS;
}
