import {readFileSync} from 'node:fs';
import {describe, expect, it, vi} from 'vitest';
import {normalizeSite, paragraphs, statusLabel} from './normalize';

describe('site data boundary', () => {
    it('keeps valid journey steps and relationships when optional entries are incomplete', () => {
        const site = normalizeSite({
            company: {
                name: 'Example',
                journey: [null, {title: 'Teach'}, {title: 'Teach', text: 'Use your examples', project: 'tool'}],
            },
            projects: [
                {id: 'tool', name: 'Tool', status: 'beta', relations: [null, {label: 'Uses'}, {label: 'Uses', project: 'other'}]},
                {id: 'other', name: 'Other', status: 'beta'},
            ],
        });

        expect(site.company.journey).toEqual([{title: 'Teach', text: 'Use your examples', project: 'tool'}]);
        expect(site.projects[0].relations).toEqual([{label: 'Uses', project: 'other'}]);
        expect(site.projects[1].relations).toEqual([]);

        const stress = normalizeSite(JSON.parse(readFileSync('data/site.stress.json', 'utf8')));

        expect(stress.company.journey).toEqual([]);
    });

    it('reads both data files and preserves every project', () => {
        for (const name of ['site.json', 'site.stress.json']) {
            const raw = JSON.parse(readFileSync(`data/${name}`, 'utf8'));
            const site = normalizeSite(raw);

            expect(site.company.name).toBe(raw.company.name);
            expect(site.projects.map((project) => project.name)).toEqual(
                raw.projects.map((project: {name: string}) => project.name)
            );
        }
    });

    it('accepts minimal data and normalizes absent optional fields', () => {
        const warn = vi.fn();
        const data = normalizeSite({
            company: {name: 'شركة', about: null},
            projects: [
                {
                    id: 'one',
                    name: '工具',
                    status: 'sunset_2027',
                    summary: [],
                    tags: ['A', 'A', 'B', null],
                    links: ''
                },
            ]
        }, undefined, warn);

        expect(warn).not.toHaveBeenCalled();
        expect(data.company.about).toBeUndefined();
        expect(data.projects[0]).toMatchObject({status: 'sunset_2027', tags: ['A', 'B'], links: [], features: []});
        expect(data.projects[0].summary).toBeUndefined();
        expect(statusLabel('sunset_2027')).toBe('sunset_2027');
        expect(statusLabel('__proto__')).toBe('__proto__');
    });

    it('rejects a file with no usable company or project data', () => {
        expect(() => normalizeSite(null)).toThrow();
        expect(() => normalizeSite({company: {}, projects: []})).toThrow();
        expect(() => normalizeSite({projects: [null, {name: 'No route'}]})).toThrow();
    });

    it('keeps valid fields and unique routes when other records are broken', () => {
        const warn = vi.fn();
        const data = normalizeSite({
            company: {name: 'Company'},
            projects: [
                null,
                {id: '../bad', name: 'Broken route'},
                {
                    id: 'one',
                    name: 42,
                    summary: 'A usable description',
                    audience: ['invalid'],
                    links: [
                        {label: 'Guide', url: 'https://example.com/'},
                        false,
                        {label: 'File reference', url: 'ftp://example.com/file'},
                        {url: 'ftp://example.com/other'},
                    ],
                    highlights: [{value: '7', label: 'Recipes'}, {label: 'Missing value'}],
                },
                {id: 'one', name: 'Duplicate', status: 'beta'},
                {id: 'two', name: 'Two', status: 'released'},
            ],
        }, undefined, warn);

        expect(warn.mock.calls.flat()).toEqual([
            'Skipped projects[0] because its project ID is missing or invalid.',
            'Skipped projects[1] because its project ID is missing or invalid.',
            expect.stringContaining('Project "one" (projects[2]) has invalid data. name must be a non-empty string. status must be a non-empty string.'),
            'Skipped projects[3] because the project ID "one" is duplicated.',
        ]);
        expect(warn.mock.calls[2][0]).toContain('links[2].url');
        expect(data.projects.map((project) => project.id)).toEqual(['one', 'two']);
        expect(data.projects[0]).toMatchObject({
            name: 'one',
            summary: 'A usable description',
            links: [{label: 'Guide', url: 'https://example.com/'}, {label: 'File reference'}],
            highlights: [{value: '7', label: 'Recipes'}],
        });
        expect(data.projects[0].status).toBeUndefined();
        expect(data.projects[0].audience).toBeUndefined();
        expect(data.projects[1].name).toBe('Two');
    });

    it('recovers a catalog without company details and company details without a catalog', () => {
        const warn = vi.fn();
        const catalog = normalizeSite({projects: [{id: 'one', name: 'One', status: 'beta'}]}, undefined, warn);
        const company = normalizeSite({company: {name: 'Company'}, projects: {}}, undefined, warn);
        normalizeSite({company: {name: 'Company'}, projects: []}, undefined, warn);

        expect(catalog).toMatchObject({company: {name: 'Projects'}, projects: [{id: 'one'}]});
        expect(company).toMatchObject({company: {name: 'Company'}, projects: []});
        expect(warn.mock.calls.flat()).toEqual([
            'Invalid company data. name must be a non-empty string.',
            'The projects field must be an array.',
        ]);
    });

    it('preserves plain text, unknown parents and paragraphs', () => {
        const data = normalizeSite({
            company: {name: '<b>Company</b>'},
            projects: [
                {
                    id: 'one',
                    name: 'One',
                    status: 'released',
                    parent: 'missing',
                    summary: '<script>alert(1)</script>'
                },
            ]
        });

        expect(data.projects[0].summary).toBe('<script>alert(1)</script>');
        expect(data.projects[0].parent).toBe('missing');
        expect(paragraphs('First\r\n\r\nSecond')).toEqual(['First', 'Second']);
    });
});
