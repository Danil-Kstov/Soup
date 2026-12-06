import {useState} from 'react';
import {statusLabel} from '../../entities/site/normalize';
import {ProjectRow} from '../../entities/site/project-row';
import type {Project} from '../../entities/site/types';
import {Button} from '../../shared/ui/button';
import {filterProjects, initialFilters} from './filter-projects';
import styles from './project-catalog.module.scss';

function filterOptions(values: (string | undefined)[]) {
    return [...new Set(values.filter((value) => value !== undefined))]
        .sort((left, right) => left.localeCompare(right));
}

export function ProjectCatalog({projects}: {projects: Project[]}) {
    const [filters, setFilters] = useState(initialFilters);
    const visibleProjects = filterProjects(projects, filters);
    const projectsById = new Map(projects.map((project) => [project.id, project]));
    const facets = [
        {key: 'status', label: 'Status', options: filterOptions(projects.map((project) => project.status))},
        {key: 'category', label: 'Category', options: filterOptions(projects.map((project) => project.category))},
        {key: 'tag', label: 'Tag', options: filterOptions(projects.flatMap((project) => project.tags))},
    ] as const;

    return (
        <section className={`container ${styles.catalog}`} aria-labelledby="projects-title">
            <div className={styles.catalogHeading}>
                <h2 id="projects-title" tabIndex={-1}>Our projects <span>({projects.length})</span></h2>

                {projects.length > 0 && (
                    <div className={styles.filters}>
                        <label className={styles.search}>
                            Search projects
                            <input
                                type="search"
                                dir="auto"
                                value={filters.query}
                                onChange={(event) => setFilters({...filters, query: event.target.value})}
                            />
                        </label>

                        {facets.map(({key, label, options}) => options.length > 0 && (
                            <label key={key}>
                                {label}
                                <select
                                    value={filters[key]}
                                    onChange={(event) => setFilters({...filters, [key]: event.target.value})}
                                >
                                    <option value="">All</option>
                                    {options.map((option) => (
                                        <option key={option} value={option} dir="auto">
                                            {key === 'status' ? statusLabel(option) : option}
                                        </option>
                                    ))}
                                </select>
                            </label>
                        ))}

                        <Button variant="secondary" onClick={() => setFilters(initialFilters)}>
                            Reset
                        </Button>
                    </div>
                )}
            </div>

            <p className={styles.resultCount} role="status">
                {filters.query.trim() || filters.status || filters.category || filters.tag
                    ? `${visibleProjects.length} of ${projects.length} projects`
                    : null}
            </p>

            <div className={styles.projects}>
                {visibleProjects.length === 0 && (
                    <p className={styles.emptyCatalog}>
                        {projects.length === 0 ? 'No projects to display.' : 'No matching projects. Try a different search or reset the filters.'}
                    </p>
                )}

                {visibleProjects.map((project) => (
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
    );
}
