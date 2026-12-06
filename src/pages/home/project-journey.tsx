import {useId} from 'react';
import {useSite} from '../../entities/site/site-provider';
import {ActionLink} from '../../shared/ui/action-link';
import {ActionIcon} from '../../shared/ui/action-icon';
import styles from './experience.module.scss';

export function ProjectJourney() {
    const {company, projects} = useSite();
    const steps = (company.journey ?? []).filter((step) => projects.some((project) => project.id === step.project));
    const id = useId();

    if (steps.length === 0)
        return null;

    return (
        <section className={`container ${styles.journey}`} aria-labelledby={`${id}-title`}>
            <header className={styles.heading}>
                <h2 id={`${id}-title`}>Make AI yours.</h2>
            </header>

            <ol className={styles.steps}>
                {steps.map((item, index) => (
                    <li key={`${item.project}-${index}`}>
                        <span className={styles.stepNumber} aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                        <h3 dir="auto">{item.title}</h3>
                        <p dir="auto">{item.text}</p>
                        <ActionLink to={`/projects/${item.project}`} className={styles.stepAction}>
                            <span dir="auto">Explore {projects.find((project) => project.id === item.project)?.name}</span>
                            <ActionIcon/>
                        </ActionLink>
                    </li>
                ))}
            </ol>
        </section>
    );
}
