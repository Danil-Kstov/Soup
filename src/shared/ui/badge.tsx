import type {ReactNode} from 'react';
import styles from './controls.module.scss';

export type BadgeTone = 'accent' | 'blue' | 'green';

export function Badge({children, tone}: {children: ReactNode; tone?: BadgeTone}) {
    return (
        <span className={styles.badge} data-tone={tone} dir="auto">
            {children}
        </span>
    );
}
