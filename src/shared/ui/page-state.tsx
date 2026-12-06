import {useEffect, useId, useRef} from 'react';
import type {ReactNode} from 'react';
import styles from './page-state.module.scss';

type PageStateProps = {
    variant: 'loading' | 'error' | 'not-found' | 'crash';
    title: string;
    description: string;
    children?: ReactNode;
    focusHeading?: boolean;
};

export function PageState({variant, title, description, children, focusHeading = true}: PageStateProps) {
    const heading = useRef<HTMLHeadingElement>(null);
    const id = useId();
    const loading = variant === 'loading';

    useEffect(() => {
        if (focusHeading)
            heading.current?.focus();
    }, [focusHeading]);

    return (
        <section className={styles.state} aria-labelledby={`${id}-title`}>
            <div className={styles.panel}>
                <div className={`${styles.symbol} ${loading ? styles.loading : ''}`} aria-hidden="true">
                    {variant === 'not-found' ? '404' : loading ? <span/> : '!'}
                </div>

                <span className={styles.eyebrow}>
                    {loading ? 'Just a moment' : variant === 'not-found' ? 'Page unavailable' : 'Let’s try again'}
                </span>

                <h1 id={`${id}-title`} ref={heading} tabIndex={-1} aria-describedby={`${id}-description`}>
                    {title}
                </h1>

                <p id={`${id}-description`} className={styles.description}>{description}</p>

                {children && <div className={styles.actions}>{children}</div>}
            </div>

            {loading && (
                <div className={styles.skeletons} aria-hidden="true">
                    {[0, 1, 2].map((item) => (
                        <div className={styles.skeleton} key={item}>
                            <span className={styles.shortLine}/>
                            <span className={styles.titleLine}/>
                            <span/>
                            <span/>
                            <span className={styles.shortLine}/>
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
}
