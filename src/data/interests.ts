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

export const PROFILE_URLS = {
    spotify: 'https://open.spotify.com/user/31b23tw2qrj3ch4qjkewxuutfhty',
    letterboxd: 'https://letterboxd.com/adityashesha/',
    goodreads: 'https://www.goodreads.com/user/show/9145100-aditya',
    github: 'https://github.com/avsaditya19',
    linkedin: 'https://linkedin.com/in/avsaditya',
    twitter: 'https://twitter.com/avsaditya',
    medium: 'https://medium.com/@avsaditya19',
    rsvp: 'https://rsvp.aditya19.dev',
    email: 'mailto:avsaditya19@gmail.com'
} as const;

export const bands: BandItem[] = [
    {
        name: 'Pink Floyd',
        genre: 'Prog / Psychedelic',
        note: 'Echoes, Time',
        url: 'https://open.spotify.com/search/Pink%20Floyd'
    },
    {
        name: 'Led Zeppelin',
        genre: 'Hard / Blues Rock',
        note: 'Kashmir, Stairway',
        url: 'https://open.spotify.com/search/Led%20Zeppelin'
    },
    {
        name: 'Alice in Chains',
        genre: 'Grunge / Alt Rock',
        note: 'Nutshell, Would?',
        url: 'https://open.spotify.com/search/Alice%20in%20Chains'
    },
    {
        name: 'Oasis',
        genre: 'Britpop / Rock',
        note: 'Live Forever',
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
        url: PROFILE_URLS.github
    },
    {
        label: 'LinkedIn',
        handle: '/in/avsaditya',
        url: PROFILE_URLS.linkedin
    },
    {
        label: 'X / Twitter',
        handle: '@avsaditya',
        url: PROFILE_URLS.twitter
    },
    {
        label: 'Medium',
        handle: '@avsaditya19',
        url: PROFILE_URLS.medium
    },
    {
        label: 'Spotify',
        handle: 'Profile',
        url: PROFILE_URLS.spotify
    },
    {
        label: 'Letterboxd',
        handle: '@adityashesha',
        url: PROFILE_URLS.letterboxd
    },
    {
        label: 'Goodreads',
        handle: '9145100-aditya',
        url: PROFILE_URLS.goodreads
    },
    {
        label: 'RSVP App',
        handle: 'rsvp.aditya19.dev',
        url: PROFILE_URLS.rsvp
    },
    {
        label: 'Email',
        handle: 'avsaditya19@gmail.com',
        url: PROFILE_URLS.email
    }
];

export const interests: string[] = ['Music', 'Movies', 'Football', 'Culture', 'Literature'];
