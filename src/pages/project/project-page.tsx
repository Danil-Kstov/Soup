import {useState} from 'react';
import {Link, useParams} from 'react-router-dom';
import {useSite} from '../../entities/site/site-provider';
import {paragraphs} from '../../entities/site/normalize';
import {ProjectStatus} from '../../entities/site/project-status';
import {localImage, safeExternalUrl} from '../../shared/urls';
import {NotFoundPage} from '../not-found/not-found-page';
import {InstallCommand} from '../../features/copy-install/install-command';
import {primaryProjectLink, setupGuideLink} from '../../entities/site/primary-link';
import {Button} from '../../shared/ui/button';
import {ActionLink} from '../../shared/ui/action-link';
import {ActionIcon} from '../../shared/ui/action-icon';
import styles from './project.module.scss';

const resourceLabels: Record<string, string> = {
    site: 'Website',
    docs: 'Documentation',
    github: 'Source code',
    download: 'Download',
    paper: 'Research',
    video: 'Video',
    social: 'Community',
};

function ProjectImage({src, name}: {src: string; name: string}) {
    const [failed, setFailed] = useState(false);

    return failed ? <p className={styles.imageFallback}>Illustration unavailable</p> : (
        <img
            className={styles.image}
            src={src} alt={`${name} illustration`}
            onError={() => setFailed(true)}
        />
    );
}

export function ProjectPage() {
    const {id} = useParams();
    const {projects} = useSite();
    const project = projects.find((item) => item.id === id);

    if (!project)
        return <NotFoundPage/>;

    const parent = projects.find((item) => item.id === project.parent);
    const relatedIds = new Set((project.relations ?? []).map((relation) => relation.project));
    const children = projects.filter((item) => (
        item.parent === project.id || relatedIds.has(item.id)
    ) && item.id !== project.id);

    const image = localImage(project.image, __LOCAL_IMAGES__);
    const imageLink = safeExternalUrl(project.image);
    const primary = primaryProjectLink(project.links);
    const highlights = project.highlights.length > 0;
    const details = [
        {label: 'Project ID', value: project.id},
        {label: 'Category', value: project.category},
        {label: 'License', value: project.license},
        {label: 'Updated', value: project.updated},
        {label: 'Featured', value: project.featured ? 'Yes' : undefined},
        {label: 'Tagline', value: project.summary && project.tagline !== project.summary ? project.tagline : undefined},
    ].filter((detail) => detail.value);

    return (
        <article className={styles.page}>
            <Link className={styles.back} to={`/?project=${project.id}`}>
                <ActionIcon direction="left"/>
                All projects
            </Link>

            <header className={styles.header} key={project.id}>
                <div className={styles.artwork} aria-hidden="true">
                    <span className={styles.trace}/>
                    <span className={styles.layers}>
                        <span/>
                        <span/>
                        <span/>
                    </span>
                </div>

                <div className={styles.title}>
                    <h1 tabIndex={-1} dir="auto">{project.name}</h1>
                    {(project.summary || project.tagline) && <p className={styles.summary} dir="auto">{project.summary ?? project.tagline}</p>}

                    {(project.install || primary) && (
                        <div className={styles.actions}>
                            {project.install ? (
                                <Button variant="primary" onClick={() => {
                                    const heading = document.getElementById('project-start-title');

                                    heading?.scrollIntoView({block: 'start'});
                                    heading?.focus({preventScroll: true});
                                }}>
                                    Installation &amp; setup
                                    <ActionIcon direction="down"/>
                                </Button>
                            ) : primary && (
                                <ActionLink href={primary.href} variant="primary" dir="auto">
                                    {primary.label}
                                    <ActionIcon direction="external"/>
                                </ActionLink>
                            )}
                        </div>
                    )}
                </div>

                {image && (
                    <div className={styles.figure}>
                        <ProjectImage key={image} src={image} name={project.name}/>
                    </div>
                )}

                <div className={styles.availability}>
                    <ProjectStatus status={project.status}/>
                    {project.statusNote && <span dir="auto">{project.statusNote}</span>}
                    {project.parent && (
                        <span>
                            Part of{' '}
                            {parent ? (
                                <Link to={`/projects/${parent.id}`} dir="auto">{parent.name}</Link>
                            ) : (
                                <span dir="auto">{project.parent}</span>
                            )}
                        </span>
                    )}
                </div>
            </header>

            {project.audience && (
                <section className={styles.audience}>
                    <h2>Who it's for</h2>
                    <p dir="auto">{project.audience}</p>
                </section>
            )}

            {project.install && (
                <section className={styles.setup}>
                    <h2 id="project-start-title" tabIndex={-1}>How to get started</h2>
                    <InstallCommand key={project.id} command={project.install} guide={setupGuideLink(project.links)} showCopyLabel/>
                </section>
            )}

            {(project.description || highlights) && (
                <div className={styles.overview}>
                    {project.description && (
                        <section>
                            <h2>About this project</h2>
                            <div className={styles.prose}>
                                {paragraphs(project.description).map((paragraph, index) => (
                                    <p key={index} dir="auto">{paragraph}</p>
                                ))}
                            </div>
                        </section>
                    )}

                    {highlights && (
                        <section className={styles.metrics}>
                            <h2>Facts &amp; figures</h2>
                            <dl className={styles.highlights}>
                                {project.highlights.map((highlight, index) => (
                                    <div key={index}>
                                        <dt dir="auto">{highlight.label}</dt>
                                        <dd dir="auto">{highlight.value}</dd>
                                    </div>
                                ))}
                            </dl>
                        </section>
                    )}
                </div>
            )}

            {project.features.length > 0 && (
                <section className={styles.section}>
                    <h2>What you can do</h2>
                    <ul className={styles.features} role="list">
                        {project.features.map((feature, index) => (
                            <li key={index}>
                                {feature.title && <h3 dir="auto">{feature.title}</h3>}
                                {feature.text && <p dir="auto">{feature.text}</p>}
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            {project.links.length > 0 && (
                <section className={styles.section}>
                    <h2>Project resources</h2>

                    <ul className={styles.resources} role="list">
                        {project.links.map((link, index) => {
                            const href = safeExternalUrl(link.url);
                            const kindLabel = link.kind && Object.hasOwn(resourceLabels, link.kind)
                                ? resourceLabels[link.kind]
                                : undefined;
                            const label = (
                                <span className={styles.resourceLabel}>
                                    <span dir="auto">{link.label}</span>
                                    {kindLabel && <span className={styles.resourceKind}>{kindLabel}</span>}
                                </span>
                            );

                            return (
                                <li key={index}>
                                    {href ? (
                                        <ActionLink className={styles.resource} href={href}>
                                            {label}
                                            <ActionIcon direction="external"/>
                                        </ActionLink>
                                    ) : (
                                        <div className={`${styles.resource} ${styles.unavailable}`}>{label}</div>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                </section>
            )}

            {children.length > 0 && (
                <section className={styles.section}>
                    <h2>Related projects</h2>
                    <ul className={styles.related} role="list">
                        {children.map((child) => (
                            <li key={child.id}>
                                <ActionLink className={styles.resource} to={`/projects/${child.id}`}>
                                    <span className={styles.resourceLabel}>
                                        <span dir="auto">{child.name}</span>
                                        {child.summary && <span className={styles.relatedSummary} dir="auto">{child.summary}</span>}
                                    </span>
                                    <ActionIcon/>
                                </ActionLink>
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            <section className={styles.section}>
                <h2>Project details</h2>
                <dl className={styles.details}>
                    {details.map((detail) => (
                        <div key={detail.label}>
                            <dt>{detail.label}</dt>
                            <dd dir="auto">{detail.value}</dd>
                        </div>
                    ))}

                    {project.tags.length > 0 && (
                        <div>
                            <dt>Tags</dt>
                            <dd className={styles.tags}>
                                {project.tags.map((tag) => (
                                    <span key={tag} dir="auto">{tag}</span>
                                ))}
                            </dd>
                        </div>
                    )}

                    {project.image && (
                        <div>
                            <dt>Image</dt>
                            <dd dir="auto">
                                {imageLink ? <a href={imageLink}>{project.image}</a> : project.image}
                            </dd>
                        </div>
                    )}
                </dl>
            </section>
        </article>
    );
}
