import {PageState} from '../../shared/ui/page-state';
import {ActionLink} from '../../shared/ui/action-link';
import {ActionIcon} from '../../shared/ui/action-icon';

export function NotFoundPage() {
    return (
        <PageState
            variant="not-found"
            title="Project not found"
            description="This page may have moved, or the project is no longer listed. Explore all projects to find what you need."
        >
            <ActionLink to="/" variant="primary">
                All projects
                <ActionIcon/>
            </ActionLink>
        </PageState>
    );
}
