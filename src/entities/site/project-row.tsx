import {Link} from 'react-router-dom';
import type {Project} from './types';
import {ProjectStatus} from './project-status';
import {primaryProjectLink} from './primary-link';
import {ActionLink} from '../../shared/ui/action-link';
import {ActionIcon} from '../../shared/ui/action-icon';
import styles from './project-row.module.scss';

export function projectRowId(projectId: string) {
    return `catalog-project-${projectId}`;
}

export function ProjectRow({project, parentProject, relatedProjects = []}: {
    project: Project;
    parentProject?: Project;
    relatedProjects?: {label: string; project: Project}[];
}) {
    const primaryAction = primaryProjectLink(project.links);
    const rowId = projectRowId(project.id);
    const titleId = `catalog-title-${project.id}`;

    return (
        <article className={styles.row} id={rowId} tabIndex={-1} aria-labelledby={titleId}>
            <div className={styles.identity}>
                <h3 id={titleId}>
                    <span dir="auto">{project.name}</span>
                    {project.featured && <span className={styles.featured}>Featured project</span>}
                </h3>

                {project.parent && (
                    <p className={styles.parent}>
                        Part of{' '}
                        {parentProject ? (
                            <Link to={`/projects/${parentProject.id}`} dir="auto">{parentProject.name}</Link>
                        ) : (
                            <span dir="auto">{project.parent}</span>
                        )}
                    </p>
                )}

                {relatedProjects.length > 0 && (
                    <ul className={styles.relations}>
                        {relatedProjects.map((relation, index) => (
                            <li key={index}>
                                <span dir="auto">{relation.label}</span>
                                <Link to={`/projects/${relation.project.id}`} dir="auto">
                                    {relation.project.name}
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            <div className={styles.description}>
                {(project.summary || project.tagline) && (
                    <p className={styles.summary} dir="auto">{project.summary ?? project.tagline}</p>
                )}

                {project.audience && (
                    <p className={styles.audience}>
                        <strong>Who it's for</strong>{' '}
                        <bdi>{project.audience}</bdi>
                    </p>
                )}

                <div className={styles.actions}>
                    {primaryAction && (
                        <ActionLink
                            variant="accent"
                            href={primaryAction.href}
                            aria-label={`${primaryAction.label} - ${project.name}`}
                        >
                            <span dir="auto">{primaryAction.label}</span>
                            <ActionIcon direction="external"/>
                        </ActionLink>
                    )}

                    <ActionLink
                        to={`/projects/${project.id}`}
                        aria-label={`View project - ${project.name}`}
                    >
                        <span>View project</span>
                        <ActionIcon/>
                    </ActionLink>
                </div>
            </div>

            <footer className={styles.footer}>
                <div className={styles.metadata}>
                    <div className={styles.availability}>
                        <ProjectStatus status={project.status}/>
                        {project.statusNote && <span className={styles.statusNote} dir="auto">{project.statusNote}</span>}
                    </div>

                    {project.category && <span className={styles.category} dir="auto">{project.category}</span>}
                </div>
            </footer>
        </article>
    );
}
