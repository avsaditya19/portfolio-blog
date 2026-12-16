export type MediumPost = {
    title: string;
    link: string;
    publishDate: Date;
    excerpt: string;
    tags: string[];
};

const MEDIUM_RSS_URL = 'https://medium.com/feed/@avsaditya19';

const FALLBACK_POSTS: MediumPost[] = [
    {
        title: 'To Wayanad with The God of Small Things',
        link: 'https://medium.com/@avsaditya19/to-wayanad-with-the-god-of-small-things-109128a644d7',
        publishDate: new Date('2025-01-28T12:07:19Z'),
        excerpt:
            "In the last week of December 2024, I attended the Wayanad Litfest — India's first and largest rurally-held litfest, held in a Wayanadan village in Mananthavadi. Arundhati Roy was going to be there...",
        tags: ['Literature', 'Travel', 'Medium']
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
        .replace(/&rsquo;/g, '’')
        .replace(/&lsquo;/g, '‘')
        .replace(/&rdquo;/g, '”')
        .replace(/&ldquo;/g, '“')
        .replace(/&mdash;/g, '—')
        .replace(/&ndash;/g, '–')
        .replace(/&nbsp;/g, ' ');
}

function extractTag(block: string, tagName: string): string {
    const regex = new RegExp(`<${tagName}[^>]*>([\\s\\S]*?)</${tagName}>`, 'i');
    const match = block.match(regex);
    return match ? stripCdata(match[1]) : '';
}

function cleanExcerpt(html: string): string {
    const plain = decodeHtmlEntities(html.replace(/<[^>]+>/g, ' '))
        .replace(/\s+/g, ' ')
        .trim();
    if (plain.length <= 190) return plain;
    return `${plain.slice(0, 187).trimEnd()}...`;
}

export async function getMediumPosts(): Promise<MediumPost[]> {
    try {
        const res = await fetch(MEDIUM_RSS_URL, {
            signal: AbortSignal.timeout(4000),
            headers: { Accept: 'application/rss+xml, application/xml, text/xml' }
        });
        if (!res.ok) {
            return FALLBACK_POSTS;
        }
        const xml = await res.text();
        const items = xml.match(/<item>[\s\S]*?<\/item>/gi) ?? [];
        const parsed: MediumPost[] = [];

        for (const item of items) {
            const rawTitle = extractTag(item, 'title');
            const rawLink = extractTag(item, 'link');
            const rawPubDate = extractTag(item, 'pubDate');
            const rawContent = extractTag(item, 'content:encoded') || extractTag(item, 'description');

            if (!rawTitle || !rawLink) continue;

            const cleanLink = rawLink.split('?')[0];
            const categories = Array.from(item.matchAll(/<category[^>]*>([\s\S]*?)<\/category>/gi)).map((m) =>
                decodeHtmlEntities(stripCdata(m[1]))
            );

            parsed.push({
                title: decodeHtmlEntities(rawTitle),
                link: cleanLink,
                publishDate: rawPubDate ? new Date(rawPubDate) : new Date(),
                excerpt: cleanExcerpt(rawContent),
                tags: categories.length > 0 ? categories.slice(0, 3) : ['Medium']
            });
        }

        return parsed.length > 0 ? parsed : FALLBACK_POSTS;
    } catch {
        return FALLBACK_POSTS;
    }
}
