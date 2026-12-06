import {readFileSync} from 'node:fs';
import {afterEach, expect, it, vi} from 'vitest';
import {loadSite, SiteLoadError} from './load';

afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.useRealTimers();
});

it('loads fresh data with a relative URL', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({company: {name: 'New company'}, projects: []})));
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    vi.stubGlobal('fetch', fetchMock);
    expect((await loadSite()).company.name).toBe('New company');
    expect(warn).not.toHaveBeenCalled();
    expect(fetchMock).toHaveBeenCalledExactlyOnceWith('./site.json', {
        cache: 'no-store',
        signal: expect.any(AbortSignal),
    });
});

it('rejects HTTP errors and malformed JSON', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('Missing', {status: 404})));
    await expect(loadSite()).rejects.toMatchObject({reason: 'unavailable'});
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{broken')));
    await expect(loadSite()).rejects.toMatchObject({reason: 'invalid'});
});

it('loads all projects from the stress fixture and logs the missing image by project ID', async () => {
    const fixture = readFileSync('data/site.stress.json', 'utf8');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(fixture)));

    const data = await loadSite();

    expect(warn).toHaveBeenCalledWith(expect.stringMatching(/\[site\.json\] Project "acme-img".*image points to a missing/));
    expect(data.projects.find((project) => project.id === 'acme-img')?.image).toBeUndefined();
    expect(data.projects.map((project) => project.id)).toEqual(
        JSON.parse(fixture).projects.map((project: {id: string}) => project.id)
    );
});

it('rejects invalid required data without retrying', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({company: {}, projects: []})));
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    vi.stubGlobal('fetch', fetchMock);
    await expect(loadSite()).rejects.toBeInstanceOf(SiteLoadError);
    expect(warn).toHaveBeenCalledWith('[site.json] Invalid company data. name must be a non-empty string.');
    expect(fetchMock).toHaveBeenCalledTimes(1);
});

it('reports a network failure and allows a fresh manual attempt', async () => {
    const fetchMock = vi.fn()
        .mockRejectedValueOnce(new TypeError('Failed to fetch'))
        .mockResolvedValueOnce(new Response(JSON.stringify({company: {name: 'Recovered'}, projects: []})));

    vi.stubGlobal('fetch', fetchMock);
    await expect(loadSite()).rejects.toMatchObject({reason: 'unavailable'});
    expect((await loadSite()).company.name).toBe('Recovered');
    expect(fetchMock).toHaveBeenCalledTimes(2);
});

function pendingRequest() {
    vi.stubGlobal('fetch', vi.fn((_url, {signal}: RequestInit) => new Promise((_resolve, reject) => {
        signal?.addEventListener('abort', () => reject(signal.reason), {once: true});
    })));
}

it('aborts a stalled request after 15 seconds without retrying', async () => {
    vi.useFakeTimers();
    pendingRequest();

    const result = expect(loadSite()).rejects.toMatchObject({reason: 'timeout'});

    await vi.advanceTimersByTimeAsync(15_000);
    await result;
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
});

it('cancels a request when its caller aborts and clears the timeout', async () => {
    vi.useFakeTimers();
    pendingRequest();

    const controller = new AbortController();
    const result = expect(loadSite(controller.signal)).rejects.toMatchObject({name: 'AbortError'});

    controller.abort();
    await result;
    expect(vi.getTimerCount()).toBe(0);
});

it('also times out while the response body is still downloading', async () => {
    vi.useFakeTimers();
    vi.stubGlobal('fetch', vi.fn((_url, {signal}: RequestInit) => Promise.resolve({
        ok: true,
        json: () => new Promise((_resolve, reject) => {
            signal?.addEventListener('abort', () => reject(signal.reason), {once: true});
        }),
    })));

    const result = expect(loadSite()).rejects.toMatchObject({reason: 'timeout'});

    await vi.advanceTimersByTimeAsync(15_000);
    await result;
});
