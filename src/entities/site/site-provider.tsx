import {createContext, useContext, useEffect, useState} from 'react';
import type {ReactNode} from 'react';
import {loadSite, SiteLoadError} from './load';
import type {SiteData} from './types';
import {Button} from '../../shared/ui/button';
import {PageState} from '../../shared/ui/page-state';

type LoadState =
    | {status: 'loading'}
    | {status: 'error'; reason: SiteLoadError['reason']}
    | {status: 'ready'; data: SiteData};

const SiteContext = createContext<SiteData | null>(null);

const errorDescriptions: Record<SiteLoadError['reason'], string> = {
    timeout: 'The request took too long. Check your connection and try again.',
    unavailable: "We couldn't load the project information. Please try again in a moment.",
    invalid: "We couldn't read the site data. Try again once the data has been corrected.",
};

export function useSite(): SiteData {
    const data = useContext(SiteContext);

    if (!data)
        throw new Error('Site provider is missing');

    return data;
}

export function SiteProvider({children}: {children: ReactNode}) {
    const [attempt, setAttempt] = useState(0);
    const [state, setState] = useState<LoadState>({status: 'loading'});

    useEffect(() => {
        let active = true;
        const controller = new AbortController();

        loadSite(controller.signal).then(
            (data) => {
                if (active)
                    setState({status: 'ready', data});
            },
            (error: unknown) => {
                if (active)
                    setState({status: 'error', reason: error instanceof SiteLoadError ? error.reason : 'unavailable'});
            },
        );

        return () => {
            active = false;
            controller.abort();
        };
    }, [attempt]);

    useEffect(() => {
        if (state.status !== 'ready')
            document.title = state.status === 'loading' ? 'Loading projects' : 'Could not load projects';
    }, [state.status]);

    let announcement = '';

    if (state.status === 'loading')
        announcement = 'Loading projects.';
    else if (state.status === 'ready')
        announcement = 'Projects loaded.';

    return (
        <>
            <p className="sr-only" role="status" aria-atomic="true">
                {announcement}
            </p>

            {state.status === 'ready' ? (
                <SiteContext.Provider value={state.data}>
                    {children}
                </SiteContext.Provider>
            ) : (
                <main className="container" aria-busy={state.status === 'loading'}>
                    {state.status === 'loading' ? (
                        <PageState
                            key="loading"
                            variant="loading"
                            title="Loading projects"
                            description="Getting everything ready for you. This should only take a moment."
                            focusHeading={attempt > 0}
                        />
                    ) : (
                        <PageState
                            key="error"
                            variant="error"
                            title="Could not load projects"
                            description={errorDescriptions[state.reason]}
                        >
                            <Button onClick={() => {
                                setState({status: 'loading'});
                                setAttempt((current) => current + 1);
                            }}>
                                Retry
                            </Button>
                        </PageState>
                    )}
                </main>
            )}
        </>
    );
}
