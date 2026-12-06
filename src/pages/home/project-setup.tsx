import {setupGuideLink} from '../../entities/site/primary-link';
import type {Project} from '../../entities/site/types';
import {InstallCommand} from '../../features/copy-install/install-command';
import styles from './project-setup.module.scss';

export function ProjectSetup({project}: {project: Project}) {
    const guide = setupGuideLink(project.links);
    const macSetup = project.features.find(({title, text}) => /\b(?:Apple Silicon|MLX)\b/i.test(`${title} ${text}`));

    if (!project.install && !guide && !macSetup)
        return null;

    return (
        <section className={`container ${styles.section}`} aria-labelledby="project-setup-title">
            <h2 id="project-setup-title">Before you start</h2>

            <div className={styles.content}>
                {(project.install || guide) && (
                    <div className={styles.installation}>
                        <h3>
                            Setup for{' '}
                            <bdi>{project.name}</bdi>
                        </h3>

                        {project.install && <InstallCommand key={project.id} command={project.install} animated/>}

                        {guide && <a href={guide.href} dir="auto">{guide.label}</a>}
                    </div>
                )}

                {macSetup && (
                    <div className={styles.hardware}>
                        <h3 dir="auto">{macSetup.title || 'Hardware'}</h3>
                        {macSetup.text && <p dir="auto">{macSetup.text}</p>}
                    </div>
                )}
            </div>
        </section>
    );
}
