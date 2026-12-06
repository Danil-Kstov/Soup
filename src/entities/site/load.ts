import {normalizeSite} from './normalize';
import type {SiteData} from './types';

export class SiteLoadError extends Error {
    constructor(public reason: 'timeout' | 'unavailable' | 'invalid') {
        super(`Could not load site data: ${reason}`);
        this.name = 'SiteLoadError';
    }
}

export async function loadSite(signal?: AbortSignal): Promise<SiteData> {
    const controller = new AbortController();
    const requestSignal = signal ? AbortSignal.any([signal, controller.signal]) : controller.signal;
    const timeout = setTimeout(() => {
        controller.abort(new DOMException('Site data request timed out', 'TimeoutError'));
    }, 15_000);

    try {
        const response = await fetch('./site.json', {cache: 'no-store', signal: requestSignal});

        if (!response.ok)
            throw new SiteLoadError('unavailable');

        try {
            const data = await response.json();

            requestSignal.throwIfAborted();

            return normalizeSite(data, __LOCAL_IMAGES__, (message) => {
                console.warn(`[site.json] ${message}`);
            });
        } catch (error) {
            if (requestSignal.aborted)
                throw error;

            throw new SiteLoadError('invalid');
        }
    } catch (error) {
        if (signal?.aborted)
            throw signal.reason;

        if (controller.signal.aborted)
            throw new SiteLoadError('timeout');

        throw error instanceof SiteLoadError ? error : new SiteLoadError('unavailable');
    } finally {
        clearTimeout(timeout);
    }
}
