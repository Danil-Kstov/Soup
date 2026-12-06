export function safeExternalUrl(value: string | undefined): string | undefined {
    if (!value)
        return undefined;

    try {
        const url = new URL(value);

        return ['http:', 'https:', 'mailto:'].includes(url.protocol) ? url.href : undefined;
    } catch {
        return undefined;
    }
}

export function localImage(value: string | undefined, files: readonly string[]): string | undefined {
    if (!value || value.startsWith('//') || value.includes('\\') || /^[a-z][a-z0-9+.-]*:/i.test(value))
        return undefined;

    try {
        const base = new URL('https://local.invalid/');
        const url = new URL(value, base);
        const path = decodeURIComponent(url.pathname.slice(1));

        return url.origin === base.origin && !url.search && !url.hash && files.includes(path)
            ? `./${path}`
            : undefined;
    } catch {
        return undefined;
    }
}
