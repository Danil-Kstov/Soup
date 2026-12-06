import {safeExternalUrl} from '../../shared/urls';
import type {SiteLink} from './types';

export function primaryProjectLink(links: readonly SiteLink[]) {
    const available = links.flatMap((link) => {
        const href = safeExternalUrl(link.url);

        return href ? [{...link, href}] : [];
    });

    for (const kind of ['site', 'docs', 'github']) {
        const link = available.find((item) => item.kind === kind);

        if (link)
            return link;
    }

    return available[0];
}

export function setupGuideLink(links: readonly SiteLink[]) {
    return primaryProjectLink(links.filter((link) => link.kind === 'site' || link.kind === 'docs'));
}
