import {useEffect} from 'react';
import {HashRouter, Link, Route, Routes, useLocation} from 'react-router-dom';
import {HomePage} from '../pages/home/home-page';
import {ProjectPage} from '../pages/project/project-page';
import {NotFoundPage} from '../pages/not-found/not-found-page';
import {SiteProvider, useSite} from '../entities/site/site-provider';
import {safeExternalUrl} from '../shared/urls';
import {Footer} from './footer';
import {ThemeSwitcher} from '../features/theme/theme-switcher';
import {ActionLink} from '../shared/ui/action-link';
import {ActionIcon} from '../shared/ui/action-icon';
import {BrandMark} from '../shared/ui/brand-mark';
import {projectRowId} from '../entities/site/project-row';
import styles from './app.module.scss';

function Layout() {
    const {company, projects} = useSite();
    const location = useLocation();
    const companyLink = company.links.find((link) => safeExternalUrl(link.url));
    const isHome = location.pathname === '/';

    useEffect(() => {
        const project = projects.find((item) => location.pathname === `/projects/${item.id}`);
        const returnProject = isHome ? new URLSearchParams(location.search).get('project') : null;
        const returnRow = returnProject ? document.getElementById(projectRowId(returnProject)) : null;

        document.title = project ? `${project.name} - ${company.name}`
            : isHome ? company.name : `Project not found - ${company.name}`;

        if (returnRow) {
            returnRow.focus({preventScroll: true});
            returnRow.scrollIntoView({block: 'start', behavior: 'instant'});
            return;
        }

        document.querySelector<HTMLElement>('h1')?.focus({preventScroll: true});
        window.scrollTo({top: 0, behavior: 'instant'});
    }, [location.pathname, location.search, isHome, company.name, projects]);

    return (
        <>
            <a
                className="skip-link"
                href="#main"
                onClick={(event) => {
                    event.preventDefault();
                    document.getElementById('main')?.focus();
                }}
            >
                Skip to content
            </a>

            <div className="container">
                <header className={styles.header}>
                    <Link className={styles.wordmark} to="/">
                        <BrandMark/>
                        <span dir="auto">{company.name}</span>
                    </Link>

                    <div className={styles.actions}>
                        <nav className={styles.navigation} aria-label="Main navigation">
                            <ActionLink to="/" onClick={(event) => {
                                if (location.pathname === '/') {
                                    event.preventDefault();
                                    const heading = document.getElementById('projects-title');

                                    heading?.scrollIntoView({block: 'start'});
                                    heading?.focus({preventScroll: true});
                                }
                            }}>
                                Projects
                            </ActionLink>

                            {
                                companyLink && <ActionLink
                                    className={styles.externalLink}
                                    href={safeExternalUrl(companyLink.url)!}
                                    dir="auto"
                                >
                                    {companyLink.label}
                                    <ActionIcon direction="external"/>
                                </ActionLink>
                            }
                        </nav>

                        <ThemeSwitcher/>
                    </div>
                </header>
            </div>

            <main id="main" className={isHome ? styles.home : 'container'} tabIndex={-1}>
                <Routes>
                    <Route path="/" element={<HomePage/>}/>
                    <Route path="/projects/:id" element={<ProjectPage/>}/>
                    <Route path="*" element={<NotFoundPage/>}/>
                </Routes>
            </main>

            <Footer/>
        </>
    );
}

export function App() {
    return (
        <HashRouter>
            <SiteProvider>
                <Layout/>
            </SiteProvider>
        </HashRouter>
    );
}

