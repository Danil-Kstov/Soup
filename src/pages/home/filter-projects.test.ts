import {describe, expect, it} from 'vitest';
import type {Project} from '../../entities/site/types';
import {filterProjects, initialFilters} from './filter-projects';

const project = {
    id: 'tool',
    name: 'Café CLI',
    summary: 'Train a model',
    category: 'Developer tool',
    status: 'released',
    tags: ['Fine-tuning'],
    featured: false,
    links: [],
    highlights: [],
    features: [],
} satisfies Project;

const projects: Project[] = [
    project,
    {...project, id: 'beta-cli', status: 'beta'},
    {...project, id: 'research', category: 'Research'},
    {...project, id: 'other-tag', tags: ['Desktop']},
    {...project, id: 'rtl', name: 'أداة محلية', status: 'Preview', category: undefined, tags: []},
];

describe('filterProjects', () => {
    it('shows all projects in their original order when filters are cleared', () => {
        expect(filterProjects(projects, initialFilters)).toEqual(projects);
    });

    it('combines search terms and all selected filters', () => {
        expect(filterProjects(projects, {
            query: '  train CAFE\u0301 ',
            status: 'released',
            category: 'Developer tool',
            tag: 'Fine-tuning',
        })).toEqual([project]);
    });

    it('supports RTL names and unknown statuses', () => {
        expect(filterProjects(projects, {...initialFilters, query: 'محلية', status: 'Preview'}))
            .toEqual([projects[4]]);
    });

    it('returns an empty result when the query does not match', () => {
        expect(filterProjects(projects, {...initialFilters, query: 'No match'})).toEqual([]);
    });
});
