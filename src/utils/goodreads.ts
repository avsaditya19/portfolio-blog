export type BookCardItem = {
    title: string;
    author: string;
    url: string;
    cover: string;
};

// Optional: set GOODREADS_RSS_URL in environment (e.g. from Goodreads -> My Books -> RSS link with ?key=...)
// to automatically sync live Goodreads shelves & covers at build time.
const GOODREADS_RSS_URL = import.meta.env.GOODREADS_RSS_URL || '';

const FAVORITE_BOOKS: {
    title: string;
    author: string;
    url: string;
    fallbackCoverId: number;
    pinnedCover?: string;
}[] = [
    {
        title: 'The God of Small Things',
        author: 'Arundhati Roy',
        url: 'https://www.goodreads.com/book/show/9777',
        fallbackCoverId: 10513792
    },
    {
        title: 'The Catcher in the Rye',
        author: 'J.D. Salinger',
        url: 'https://www.goodreads.com/book/show/5107',
        fallbackCoverId: 9273490
    },
    {
        title: 'Mother Mary Comes to Me',
        author: 'Arundhati Roy',
        url: 'https://www.goodreads.com/book/show/224004055',
        fallbackCoverId: 14981460
    },
    {
        title: 'The Great Gatsby',
        author: 'F. Scott Fitzgerald',
        url: 'https://www.goodreads.com/book/show/4671',
        fallbackCoverId: 10590366,
        // Classic 1925 blue Francis Cugat cover
        pinnedCover:
            'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7a/The_Great_Gatsby_Cover_1925_Retouched.jpg/330px-The_Great_Gatsby_Cover_1925_Retouched.jpg'
    },
    {
        title: 'English, August',
        author: 'Upamanyu Chatterjee',
        url: 'https://www.goodreads.com/book/show/1223743',
        fallbackCoverId: 859199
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
        const res = await fetch(`https://openlibrary.org/search.json?q=${q}&limit=3`, {
            signal: AbortSignal.timeout(3500)
        });
        if (res.ok) {
            const data = (await res.json()) as { docs?: { cover_i?: number }[] };
            const hit = data.docs?.find((doc) => typeof doc.cover_i === 'number');
            if (hit?.cover_i) {
                return `https://covers.openlibrary.org/b/id/${hit.cover_i}-M.jpg`;
            }
        }
    } catch {
        // Use verified fallback cover ID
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
                    if (parsed.length >= 5) break;
                }

                if (parsed.length > 0) return parsed;
            }
        } catch {
            // Fall through to curated favorite books with Open Library covers
        }
    }

    return Promise.all(
        FAVORITE_BOOKS.map(async (book) => ({
            title: book.title,
            author: book.author,
            url: book.url,
            cover: book.pinnedCover ?? (await fetchOpenLibraryCover(book.title, book.author, book.fallbackCoverId))
        }))
    );
}
