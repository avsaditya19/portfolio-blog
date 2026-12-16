export type BandItem = {
    name: string;
    genre: string;
    note: string;
    url: string;
};

export type BookItem = {
    title: string;
    author: string;
    status: string;
    url: string;
};

export type ProfileItem = {
    label: string;
    handle: string;
    url: string;
};

export const bands: BandItem[] = [
    {
        name: 'Pink Floyd',
        genre: 'Progressive / Psychedelic Rock',
        note: 'Echoes, Time, Wish You Were Here',
        url: 'https://open.spotify.com/search/Pink%20Floyd'
    },
    {
        name: 'Led Zeppelin',
        genre: 'Hard Rock / Blues Rock',
        note: 'Kashmir, Since I’ve Been Loving You',
        url: 'https://open.spotify.com/search/Led%20Zeppelin'
    },
    {
        name: 'Alice in Chains',
        genre: 'Grunge / Alternative Rock',
        note: 'Nutshell, Would?, Rooster',
        url: 'https://open.spotify.com/search/Alice%20in%20Chains'
    },
    {
        name: 'Oasis',
        genre: 'Britpop / Rock',
        note: 'Live Forever, Champagne Supernova',
        url: 'https://open.spotify.com/search/Oasis'
    }
];

export const books: BookItem[] = [
    {
        title: 'The God of Small Things',
        author: 'Arundhati Roy',
        status: 'Favorite',
        url: 'https://www.goodreads.com/search?q=The+God+of+Small+Things'
    },
    {
        title: 'Norwegian Wood',
        author: 'Haruki Murakami',
        status: 'Reading',
        url: 'https://www.goodreads.com/search?q=Norwegian+Wood+Murakami'
    },
    {
        title: 'The Hobbit',
        author: 'J.R.R. Tolkien',
        status: 'Favorite',
        url: 'https://www.goodreads.com/search?q=The+Hobbit+Tolkien'
    },
    {
        title: 'Sapiens',
        author: 'Yuval Noah Harari',
        status: 'Completed',
        url: 'https://www.goodreads.com/search?q=Sapiens+Harari'
    }
];

export const profiles: ProfileItem[] = [
    {
        label: 'GitHub',
        handle: '@avsaditya19',
        url: 'https://github.com/avsaditya19'
    },
    {
        label: 'LinkedIn',
        handle: '/in/avsaditya',
        url: 'https://linkedin.com/in/avsaditya'
    },
    {
        label: 'X / Twitter',
        handle: '@avsaditya',
        url: 'https://twitter.com/avsaditya'
    },
    {
        label: 'Medium',
        handle: '@avsaditya19',
        url: 'https://medium.com/@avsaditya19'
    },
    {
        label: 'RSVP App',
        handle: 'rsvp.aditya19.dev',
        url: 'https://rsvp.aditya19.dev'
    },
    {
        label: 'Email',
        handle: 'avsaditya19@gmail.com',
        url: 'mailto:avsaditya19@gmail.com'
    }
];

export const interests: string[] = ['Music', 'Movies', 'Football', 'Culture', 'Literature'];
