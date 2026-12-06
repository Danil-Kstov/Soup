import {useSite} from '../../entities/site/site-provider';
import {paragraphs} from '../../entities/site/normalize';
import {ProjectRow} from '../../entities/site/project-row';
import {primaryProjectLink, setupGuideLink} from '../../entities/site/primary-link';
import {ProjectStatus} from '../../entities/site/project-status';
import {InstallCommand} from '../../features/copy-install/install-command';
import {Button} from '../../shared/ui/button';
import {ActionLink} from '../../shared/ui/action-link';
import {ActionIcon} from '../../shared/ui/action-icon';
import {BrandMark} from '../../shared/ui/brand-mark';
import {ModelTraining} from './model-training';
import {ProjectJourney} from './project-journey';
import {ProjectSetup} from './project-setup';
import {SpotlightAudience} from './spotlight-audience';
import styles from './home.module.scss';

export function HomePage() {
    const {company, projects} = useSite();
    const [introduction] = company.about ? paragraphs(company.about) : [];
    const projectsById = new Map(projects.map((project) => [project.id, project]));
    const trainingProject = projects.find((project) => project.install && project.tags.some((tag) => tag.toLowerCase() === 'fine-tuning'));
    const spotlight = projects.find((project) => project.featured) ?? projects[0];
    const spotlightAction = spotlight ? primaryProjectLink(spotlight.links) : undefined;

    return (
        <>
            <section className={styles.hero} aria-labelledby="hero-title">
                <div className={`container ${styles.heroContent}`}>
                    <svg className={styles.ribbon} viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" fill="none" aria-hidden="true">
                        <defs>
                            <linearGradient id="hero-ribbon-light" x1="0" y1="600" x2="1200" y2="100" gradientUnits="userSpaceOnUse">
                                <stop stopColor="#e07b4f" stopOpacity="0"/>
                                <stop offset=".4" stopColor="#e07b4f" stopOpacity=".5"/>
                                <stop offset=".7" stopColor="#f5c79c"/>
                                <stop offset="1" stopColor="#e07b4f" stopOpacity="0"/>
                            </linearGradient>
                        </defs>
                        <path className={styles.ribbonHalo} d="M-100 650C220 700 350 180 620 180S870 650 1300 40"/>
                        <path className={styles.ribbonLine} d="M-100 650C220 700 350 180 620 180S870 650 1300 40"/>
                        <path className={styles.ribbonEcho} d="M-100 675C240 740 370 200 620 200S890 680 1300 70"/>
                    </svg>
                    <div className={styles.introduction}>
                        <div>
                            <h1 id="hero-title" tabIndex={-1} dir="auto">{company.tagline ?? company.name}</h1>

                            {introduction && <p className={styles.about} dir="auto">{introduction}</p>}
                        </div>

                        <Button
                            variant="accent"
                            onClick={() => {
                                const heading = document.getElementById('projects-title');

                                heading?.scrollIntoView({block: 'start'});
                                heading?.focus({preventScroll: true});
                            }}
                        >
                            Explore projects
                            <ActionIcon direction="down"/>
                        </Button>
                    </div>

                    {spotlight && (
                        <aside className={styles.spotlight} aria-labelledby="spotlight-title">
                            <div className={styles.spotlightHeading}>
                                <h2 id="spotlight-title" dir="auto">{spotlight.name}</h2>
                                <BrandMark className={styles.spotlightMark}/>
                            </div>

                            <div className={styles.spotlightStatus}>
                                <ProjectStatus status={spotlight.status}/>
                                {spotlight.statusNote && <span dir="auto">{spotlight.statusNote}</span>}
                            </div>

                            {(spotlight.summary || spotlight.tagline) && (
                                <p className={styles.spotlightSummary} dir="auto">{spotlight.summary ?? spotlight.tagline}</p>
                            )}

                            {spotlight.audience && (
                                <SpotlightAudience key={spotlight.id} audience={spotlight.audience}/>
                            )}

                            {spotlight.install && spotlight.id !== trainingProject?.id && (
                                <div className={styles.spotlightCommand}>
                                    <InstallCommand key={spotlight.id} command={spotlight.install} guide={setupGuideLink(spotlight.links)} compact/>
                                </div>
                            )}

                            <div className={styles.spotlightActions}>
                                {spotlightAction && (
                                    <ActionLink
                                        variant="primary"
                                        href={spotlightAction.href}
                                        aria-label={`${spotlightAction.label} - ${spotlight.name}`}
                                    >
                                        <span dir="auto">{spotlightAction.label}</span>
                                        <ActionIcon direction="external"/>
                                    </ActionLink>
                                )}

                                <ActionLink
                                    variant={spotlightAction ? 'secondary' : 'primary'}
                                    to={`/projects/${spotlight.id}`}
                                >
                                    View project
                                    <ActionIcon/>
                                </ActionLink>
                            </div>
                        </aside>
                    )}
                </div>
            </section>

            {trainingProject && (
                <>
                    <ModelTraining/>
                    <ProjectSetup project={trainingProject}/>
                </>
            )}

            <ProjectJourney/>

            <section className={`container ${styles.catalog}`} aria-labelledby="projects-title">
                <div className={styles.catalogHeading}>
                    <div>
                        <h2 id="projects-title" tabIndex={-1}>Our projects <span>({projects.length})</span></h2>
                    </div>
                </div>

                <div className={styles.projects}>
                    {projects.length === 0 && <p className={styles.emptyCatalog}>No projects to display.</p>}

                    {projects.map((project) => (
                        <ProjectRow
                            key={project.id}
                            project={project}
                            parentProject={project.parent ? projectsById.get(project.parent) : undefined}
                            relatedProjects={(project.relations ?? []).flatMap((relation) => {
                                const target = projectsById.get(relation.project);

                                return target && target.id !== project.id ? [{label: relation.label, project: target}] : [];
                            })}
                        />
                    ))}
                </div>
            </section>
        </>
    );
}
