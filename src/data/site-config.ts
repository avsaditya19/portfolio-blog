import type { SiteConfig } from '../types';

const siteConfig: SiteConfig = {
    website: 'https://aditya19.dev',
    title: 'Aditya',
    subtitle: 'Software Engineer',
    description:
        'I work as a Software Engineer. I live and travel for music, movies, culture, and literature. Into guitar, music, and tech. Support Tottenham Hotspur in football. Self-expression over anything else.',
    image: {
        src: '/dante-preview.jpg',
        alt: 'Aditya — Software Engineer & Personal Blog'
    },
    headerNavLinks: [
        {
            text: 'Home',
            href: '/'
        },
        {
            text: 'Projects',
            href: '/projects'
        },
        {
            text: 'Writing',
            href: '/blog'
        },
        {
            text: 'About',
            href: '/about'
        }
    ],
    footerNavLinks: [
        {
            text: 'Tags',
            href: '/tags'
        },
        {
            text: 'RSS',
            href: '/rss.xml'
        }
    ],
    socialLinks: [
        {
            text: 'GitHub',
            href: 'https://github.com/avsaditya19'
        },
        {
            text: 'LinkedIn',
            href: 'https://linkedin.com/in/avsaditya'
        },
        {
            text: 'X/Twitter',
            href: 'https://twitter.com/avsaditya'
        },
        {
            text: 'Medium',
            href: 'https://medium.com/@avsaditya19'
        },
        {
            text: 'Spotify',
            href: 'https://open.spotify.com/user/31b23tw2qrj3ch4qjkewxuutfhty'
        },
        {
            text: 'Letterboxd',
            href: 'https://letterboxd.com/adityashesha/'
        },
        {
            text: 'Goodreads',
            href: 'https://www.goodreads.com/user/show/9145100-aditya'
        },
        {
            text: 'RSVP',
            href: 'https://rsvp.aditya19.dev'
        }
    ],
    hero: {
        title: "Hi, I'm Aditya.",
        text: "I work as a **Software Engineer**. I live and travel for music, movies, culture, and literature. Into guitar, music, and tech. Support **Tottenham Hotspur** in football.\n\n*Self-expression over anything else.*",
        actions: [
            {
                text: 'Contact',
                href: '/contact'
            }
        ]
    },
    subscribe: {
        enabled: false,
        title: 'Subscribe to Newsletter',
        text: 'Occasional posts and notes.',
        form: {
            action: '#'
        }
    },
    postsPerPage: 8,
    projectsPerPage: 8
};

export default siteConfig;
