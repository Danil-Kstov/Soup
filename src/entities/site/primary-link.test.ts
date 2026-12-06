import {readFileSync} from 'node:fs';
import {expect, it} from 'vitest';
import {normalizeSite} from './normalize';
import {primaryProjectLink} from './primary-link';

it('selects useful actions from the real project links without changing labels', () => {
    const site = normalizeSite(JSON.parse(readFileSync('data/site.json', 'utf8')));

    expect(Object.fromEntries(site.projects.map((project) => [project.id, primaryProjectLink(project.links)?.label]))).toEqual({
        'soup-cli': 'Get started',
        'layer-streaming': 'How it works',
        'soup-zero': 'About Soup Zero',
        'soup-wall': 'GitHub',
    });
});

it('skips unsafe preferred links and supports projects without usable links', () => {
    const action = primaryProjectLink([
        {kind: 'site', label: 'Unsafe', url: 'javascript:alert(1)'},
        {kind: 'docs', label: 'Read the guide', url: 'https://example.com/guide'},
    ]);

    expect(action).toMatchObject({label: 'Read the guide', href: 'https://example.com/guide'});
    expect(primaryProjectLink([{kind: 'site', label: 'Unsafe', url: 'javascript:alert(1)'}])).toBeUndefined();
    expect(primaryProjectLink([])).toBeUndefined();
});

it('uses an available link when its kind is unknown', () => {
    expect(primaryProjectLink([
        {kind: 'custom', label: 'Project resources', url: 'https://example.com/resources'},
    ])).toMatchObject({label: 'Project resources', href: 'https://example.com/resources'});
});
