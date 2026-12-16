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

export type CityItem = {
    name: string;
    note: string;
};

export const cities: CityItem[] = [
    {
        name: 'Paris',
        note: 'Probably the love of my life. A childhood dream since studying French in middle school that came true on my 31st birthday on a solo trip. Love French movies and culture.'
    },
    {
        name: 'Berlin',
        note: 'Felt right at home with the alternative culture. Put on my leather jacket, listened to "Hysteria" by Muse and finally felt like myself after a long while.'
    },
    {
        name: 'Kolkata',
        note: 'Somehow I keep finding myself here frequently. Fell in love with it on a solo trip for Durga Puja in 2024.'
    },
    {
        name: 'Fort Kochi',
        note: 'Love the Biennale. Experienced a taste of my ideal life here on a solo trip just after Covid — film screenings, art galleries, music, performances and people from all over with interesting stories. Also met Arundhati Roy.'
    },
    {
        name: 'Bangalore',
        note: "Despite all its flaws, I'll always be grateful for it. Found and lost friends and lovers, discovered cultural venues and event spaces that adopted me, went to my first gigs and stumbled upon quiet corners, peaceful parks and old bookstores amidst all the hustle."
    }
];

export const interests: string[] = ['Music', 'Guitar', 'Movies', 'Tottenham Hotspur', 'Culture', 'Literature', 'Tech'];
