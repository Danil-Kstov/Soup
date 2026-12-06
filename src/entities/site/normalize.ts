import {localImage, safeExternalUrl} from '../../shared/urls';
import type {Project, SiteData, SiteLink} from './types';

function isAbsent(value: unknown): boolean {
    return value == null || (typeof value === 'string' && !value.trim()) || (Array.isArray(value) && value.length === 0);
}

function createFieldReader() {
    const issues = new Set<string>();

    function record(value: unknown, field: string): Record<string, unknown> {
        if (value !== null && typeof value === 'object' && !Array.isArray(value))
            return value as Record<string, unknown>;

        if (!isAbsent(value))
            issues.add(`${field} must be an object`);

        return {};
    }

    function text(value: unknown, field: string, required = false): string | undefined {
        if (typeof value === 'string' && value.trim())
            return value;

        if (required || !isAbsent(value))
            issues.add(`${field} must be a non-empty string`);
    }

    function entries<T>(value: unknown, field: string, read: (item: unknown, path: string) => T | undefined): T[] {
        if (!Array.isArray(value)) {
            if (!isAbsent(value))
                issues.add(`${field} must be an array`);

            return [];
        }

        return value.flatMap((item, index) => {
            if (isAbsent(item))
                return [];

            const path = `${field}[${index}]`;
            const issueCount = issues.size;
            const result = read(item, path);

            if (result === undefined) {
                if (issues.size === issueCount)
                    issues.add(`${path} has no usable data`);

                return [];
            }

            return [result];
        });
    }

    function links(value: unknown): SiteLink[] {
        return entries(value, 'links', (item, path) => {
            const entry = record(item, path);
            const url = text(entry.url, `${path}.url`);
            const label = text(entry.label, `${path}.label`);
            const kind = text(entry.kind, `${path}.kind`);

            if (url && !safeExternalUrl(url)) {
                issues.add(`${path}.url is invalid or uses an unsupported protocol`);
                return label ? {label, kind} : undefined;
            }

            const displayLabel = label ?? url;
            return displayLabel ? {label: displayLabel, kind, url} : undefined;
        });
    }

    return {issues, record, text, entries, links};
}

export function normalizeSite(
    value: unknown,
    imageFiles?: readonly string[],
    reportWarning?: (message: string) => void,
): SiteData {
    const companyFields = createFieldReader();
    const raw = companyFields.record(value, 'site data');
    const company = companyFields.record(raw.company, 'company');
    const name = companyFields.text(company.name, 'name', true);
    const tagline = companyFields.text(company.tagline, 'tagline');
    const about = companyFields.text(company.about, 'about');
    const contact = companyFields.record(company.contact, 'contact');
    const email = companyFields.text(contact.email, 'contact.email');
    const companyLinks = companyFields.links(company.links);
    const journey = companyFields.entries(company.journey, 'journey', (item, path) => {
        const entry = companyFields.record(item, path);
        const title = companyFields.text(entry.title, `${path}.title`, true);
        const content = companyFields.text(entry.text, `${path}.text`, true);
        const project = companyFields.text(entry.project, `${path}.project`, true);

        return title && content && project ? {title, text: content, project} : undefined;
    });

    if (companyFields.issues.size > 0)
        reportWarning?.(`Invalid company data. ${[...companyFields.issues].join('. ')}.`);

    const records = Array.isArray(raw.projects) ? raw.projects : [];
    const projectIds = new Set<string>();

    if (!Array.isArray(raw.projects))
        reportWarning?.('The projects field must be an array.');

    const projects = records.flatMap<Project>((item, index) => {
        const {issues, record, text, entries, links} = createFieldReader();
        const location = `projects[${index}]`;
        const entry = record(item, location);
        const id = text(entry.id, 'id', true);

        if (!id || !/^[a-z0-9-]{1,40}$/.test(id)) {
            reportWarning?.(`Skipped ${location} because its project ID is missing or invalid.`);
            return [];
        }

        if (projectIds.has(id)) {
            reportWarning?.(`Skipped ${location} because the project ID "${id}" is duplicated.`);
            return [];
        }

        projectIds.add(id);

        const name = text(entry.name, 'name', true);
        const status = text(entry.status, 'status', true);
        let image = text(entry.image, 'image');

        if (image && imageFiles && !localImage(image, imageFiles) && !safeExternalUrl(image)) {
            issues.add('image points to a missing or unsupported file');
            image = undefined;
        }

        if (!isAbsent(entry.featured) && typeof entry.featured !== 'boolean')
            issues.add('featured must be a boolean');

        const project: Project = {
            id,
            name: name ?? id,
            status,
            tagline: text(entry.tagline, 'tagline'),
            summary: text(entry.summary, 'summary'),
            description: text(entry.description, 'description'),
            audience: text(entry.audience, 'audience'),
            statusNote: text(entry.status_note, 'status_note'),
            category: text(entry.category, 'category'),
            tags: [...new Set(entries(entry.tags, 'tags', text))],
            license: text(entry.license, 'license'),
            install: text(entry.install, 'install'),
            links: links(entry.links),
            highlights: entries(entry.highlights, 'highlights', (item, path) => {
                const highlight = record(item, path);
                const value = text(highlight.value, `${path}.value`, true);
                const label = text(highlight.label, `${path}.label`, true);

                return value && label ? {value, label} : undefined;
            }),
            features: entries(entry.features, 'features', (item, path) => {
                const feature = record(item, path);
                const title = text(feature.title, `${path}.title`);
                const content = text(feature.text, `${path}.text`);

                return title || content ? {title: title ?? '', text: content ?? ''} : undefined;
            }),
            image,
            parent: text(entry.parent, 'parent'),
            featured: entry.featured === true,
            updated: text(entry.updated, 'updated'),
            relations: entries(entry.relations, 'relations', (item, path) => {
                const relation = record(item, path);
                const label = text(relation.label, `${path}.label`, true);
                const project = text(relation.project, `${path}.project`, true);

                return label && project ? {label, project} : undefined;
            }),
        };

        if (issues.size > 0)
            reportWarning?.(`Project "${id}" (${location}) has invalid data. ${[...issues].join('. ')}.`);

        return [project];
    });

    if (!name && !tagline && !about && !email && companyLinks.length === 0 && projects.length === 0)
        throw new Error('No usable company or project data');

    return {
        company: {name: name ?? 'Projects', tagline, about, email, links: companyLinks, journey},
        projects,
    };
}

export function statusLabel(status: string): string {
    const labels: Record<string, string> = {
        released: 'Available now',
        beta: 'Beta',
        in_development: 'In development',
        archived: 'Archived',
    };

    return Object.hasOwn(labels, status) ? labels[status] : status;
}

export function paragraphs(value: string): string[] {
    return value.split(/\r?\n\s*\r?\n/).filter((part) => part.trim());
}
