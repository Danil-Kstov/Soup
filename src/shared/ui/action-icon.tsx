import styles from './controls.module.scss';

const paths = {
    right: 'M4 12h16m-6-6 6 6-6 6',
    left: 'M20 12H4m6-6-6 6 6 6',
    down: 'M12 4v16m-6-6 6 6 6-6',
    external: 'M6 18 18 6M6 6h12v12',
};

export function ActionIcon({direction = 'right'}: {direction?: keyof typeof paths}) {
    return (
        <span className={styles.actionIcon} aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" focusable="false">
                <path d={paths[direction]}/>
            </svg>
        </span>
    );
}
