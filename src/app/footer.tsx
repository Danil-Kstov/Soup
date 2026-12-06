import {Link} from 'react-router-dom';
import {useSite} from '../entities/site/site-provider';
import {paragraphs} from '../entities/site/normalize';
import {safeExternalUrl} from '../shared/urls';
import {BrandMark} from '../shared/ui/brand-mark';
import styles from './footer.module.scss';

const socialIcons: Record<string, string> = {
    'github.com': 'M12 2a10 10 0 0 0-3.2 19.5v-3c-2.8.6-3.4-1.2-3.4-1.2-.5-1.2-1.1-1.5-1.1-1.5 1-.6 1.6 1 1.6 1 .9 1.5 2.4 1.1 3 .8.1-.6.3-1.1.6-1.3-2.2-.3-4.5-1.1-4.5-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.6 0 0 .8-.3 2.8 1a9 9 0 0 1 5 0c1.9-1.3 2.7-1 2.7-1 .6 1.3.2 2.3.1 2.6.7.7 1 1.6 1 2.7 0 3.9-2.3 4.7-4.5 5 .4.3.7.9.7 1.8v3.4A10 10 0 0 0 12 2Z',
    'discord.gg': 'M19.7 5.1a18 18 0 0 0-4.4-1.4l-.6 1.2a16 16 0 0 0-5.4 0l-.6-1.2a18 18 0 0 0-4.4 1.4C1.5 9.3.7 13.4 1.1 17.4a18 18 0 0 0 5.4 2.7l1.1-1.8-1.7-.8.4-.3a13 13 0 0 0 11.4 0l.4.3-1.7.8 1.1 1.8a18 18 0 0 0 5.4-2.7c.5-4.7-.9-8.8-3.2-12.3ZM8.3 14.8c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Zm7.4 0c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Z',
    't.me': 'M21.5 3.5 2.8 10.7c-1.3.5-1.3 1.2-.2 1.5l4.8 1.5 1.8 5.5c.2.6.1.8.8.8.5 0 .8-.2 1.1-.5l2.3-2.2 4.8 3.5c.9.5 1.5.3 1.7-.8l3.1-14.8c.3-1.3-.5-1.9-1.5-1.7ZM8.1 13.4l10.8-6.8c.5-.3.9-.1.5.2l-8.9 8-.4 4-2-5.4Z',
    'youtube.com': 'M21.6 7.2a3 3 0 0 0-2.1-2.1C17.6 4.6 12 4.6 12 4.6s-5.6 0-7.5.5a3 3 0 0 0-2.1 2.1A31 31 0 0 0 2 12a31 31 0 0 0 .4 4.8 3 3 0 0 0 2.1 2.1c1.9.5 7.5.5 7.5.5s5.6 0 7.5-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 22 12a31 31 0 0 0-.4-4.8ZM10 15.2V8.8l5.5 3.2-5.5 3.2Z',
    'linkedin.com': 'M5.2 3a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4ZM3.3 9H7v12H3.3V9Zm6.1 0H13v1.6h.1c.5-1 1.7-2 3.5-2 3.8 0 4.4 2.4 4.4 5.5V21h-3.7v-6.1c0-1.5 0-3.3-2-3.3s-2.3 1.6-2.3 3.2V21H9.4V9Z',
    'x.com': 'M18.9 2H22l-6.8 7.8L23.2 22h-6.3L12 14.6 5.5 22H2.3l8.3-9.5L.8 2h6.4l4.4 6.7L18.9 2ZM17.9 20h1.7L6.2 4H4.4l13.5 16Z',
};

export function Footer() {
    const {company} = useSite();
    const companyDetails = company.about ? paragraphs(company.about).slice(1) : [];
    const links = company.links.flatMap((link) => {
        const href = safeExternalUrl(link.url);

        if (!href)
            return [];

        const hostname = new URL(href).hostname.replace(/^www\./, '');

        return [{...link, href, icon: socialIcons[hostname]}];
    });
    const email = company.email ? safeExternalUrl(`mailto:${company.email}`) : undefined;

    return (
        <footer className={styles.footer}>
            <div className={`container ${styles.row}`}>
                <div className={styles.identity}>
                    <Link className={styles.wordmark} to="/">
                        <BrandMark/>
                        <span dir="auto">
                            {company.name}
                            <span className={styles.dot} aria-hidden="true">.</span>
                        </span>
                    </Link>

                    <small dir="auto">&copy; {new Date().getFullYear()} {company.name}</small>
                </div>

                <div className={styles.contacts}>
                    {links.length > 0 && (
                        <nav aria-label="Social links">
                            <ul className={styles.socials}>
                                {links.map((link, index) => (
                                    <li key={`${link.href}-${index}`}>
                                        <a href={link.href} aria-label={link.label} title={link.label}>
                                            {link.icon ? (
                                                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                                                    <path d={link.icon} fill="currentColor" fillRule="evenodd"/>
                                                </svg>
                                            ) : (
                                                <span dir="auto">{link.label}</span>
                                            )}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </nav>
                    )}

                    {email && (
                        <a className={styles.email} href={email} dir="auto">{company.email}</a>
                    )}
                </div>
            </div>

            {companyDetails.length > 0 && (
                <div className={`container ${styles.companyDetails}`}>
                    {companyDetails.map((paragraph, index) => (
                        <p key={index} dir="auto">{paragraph}</p>
                    ))}
                </div>
            )}
        </footer>
    );
}
