import {statusLabel} from '../../entities/site/normalize';
import type {Project} from '../../entities/site/types';

export const initialFilters = {query: '', status: '', category: '', tag: ''};

export function filterProjects(projects: readonly Project[], filters: typeof initialFilters) {
    const terms = filters.query.trim().normalize('NFC').toLowerCase().split(/\s+/).filter(Boolean);

    return projects.filter((project) => {
        if ((filters.status && project.status !== filters.status)
            || (filters.category && project.category !== filters.category)
            || (filters.tag && !project.tags.includes(filters.tag)))
            return false;

        if (terms.length === 0)
            return true;

        const searchableText = [
            project.name,
            project.tagline,
            project.summary,
            project.audience,
            project.category,
            project.status && statusLabel(project.status),
            ...project.tags,
        ].join(' ').normalize('NFC').toLowerCase();

        return terms.every((term) => searchableText.includes(term));
    });
}
