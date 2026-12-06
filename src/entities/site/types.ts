export interface SiteLink {
    kind?: string;
    label: string;
    url?: string;
}

export interface Company {
    name: string;
    tagline?: string;
    about?: string;
    email?: string;
    links: SiteLink[];
    journey?: {title: string; text: string; project: string}[];
}

export interface Project {
    id: string;
    name: string;
    status?: string;
    tagline?: string;
    summary?: string;
    description?: string;
    audience?: string;
    statusNote?: string;
    category?: string;
    tags: string[];
    license?: string;
    install?: string;
    links: SiteLink[];
    highlights: {value: string; label: string}[];
    features: {title: string; text: string}[];
    image?: string;
    parent?: string;
    featured: boolean;
    updated?: string;
    relations?: {label: string; project: string}[];
}

export interface SiteData {
    company: Company;
    projects: Project[];
}
