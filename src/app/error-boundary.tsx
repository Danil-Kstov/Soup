import {Component, useEffect} from 'react';
import type {ReactNode} from 'react';
import {Button} from '../shared/ui/button';
import {PageState} from '../shared/ui/page-state';

function CrashPage() {
    useEffect(() => {
        document.title = 'Something went wrong';
    }, []);

    return (
        <main className="container">
            <PageState
                variant="crash"
                title="Something went wrong"
                description="This page could not be displayed. Reload the page to start again."
            >
                <Button onClick={() => window.location.reload()}>Reload page</Button>
            </PageState>
        </main>
    );
}

export class ErrorBoundary extends Component<{children: ReactNode}, {failed: boolean}> {
    state = {failed: false};

    static getDerivedStateFromError() {
        return {failed: true};
    }

    render() {
        return this.state.failed ? <CrashPage/> : this.props.children;
    }
}
