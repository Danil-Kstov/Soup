import {Badge, type BadgeTone} from '../../shared/ui/badge';
import {statusLabel} from './normalize';

const statusTones = new Map<string, BadgeTone>([
    ['released', 'accent'],
    ['beta', 'blue'],
    ['in_development', 'green'],
]);

export function ProjectStatus({status}: {status?: string}) {
    if (!status)
        return <Badge>Status unavailable</Badge>;

    return <Badge tone={statusTones.get(status)}>{statusLabel(status)}</Badge>;
}
