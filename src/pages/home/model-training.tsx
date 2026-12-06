import {useEffect, useRef, useState} from 'react';
import {Button} from '../../shared/ui/button';
import styles from './model-training.module.scss';

export function ModelTraining() {
    const diagram = useRef<HTMLElement>(null);
    const [run, setRun] = useState(() => typeof IntersectionObserver === 'undefined' ? 1 : 0);

    useEffect(() => {
        const element = diagram.current;

        if (!element || typeof IntersectionObserver === 'undefined')
            return;

        const threshold = .55;
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.intersectionRatio < threshold)
                return;

            observer.disconnect();
            setRun((current) => Math.max(1, current));
        }, {threshold});

        observer.observe(element);

        return () => observer.disconnect();
    }, []);

    return (
        <section ref={diagram} className={`container ${styles.section}`} aria-labelledby="model-training-title">
            <header className={styles.header}>
                <h2 id="model-training-title">How fine-tuning works</h2>
                <Button
                    variant="secondary"
                    className={styles.replay}
                    onClick={() => setRun((current) => current + 1)}
                >
                    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M3 9a7 7 0 1 1 2 6.2M3 4v5h5"/>
                    </svg>
                    Replay
                </Button>
            </header>

            <ol key={run} role="list" className={styles.flow} data-playing={run > 0}>
                <li className={`${styles.stage} ${styles.input}`}>
                    <div className={styles.graphic} aria-hidden="true">
                        <svg className={styles.inputArt} viewBox="0 0 112 64" fill="none" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                            <path className={styles.paper} d="M28 7h32l10 10v34a4 4 0 0 1-4 4H28a4 4 0 0 1-4-4V11a4 4 0 0 1 4-4Z"/>
                            <path className={styles.paper} d="M48 14h31l9 9v30a4 4 0 0 1-4 4H48a4 4 0 0 1-4-4V18a4 4 0 0 1 4-4Z"/>
                            <path className={styles.signal} d="M79 14v9h9M53 28h5m5 0h11M53 36h5m5 0h16M53 44h5m5 0h9M31 19h6m-6 8h6m-6 8h6"/>
                        </svg>
                    </div>
                    <div className={styles.label}>
                        <h3>Examples &amp; config</h3>
                        <p>Choose examples of the answers you want.</p>
                    </div>
                    <span className={styles.connector} aria-hidden="true"/>
                </li>

                <li className={`${styles.stage} ${styles.training}`}>
                    <div className={styles.graphic} aria-hidden="true">
                        <svg className={styles.network} viewBox="0 0 112 58" fill="none" strokeWidth="1.5">
                            <path className={styles.connections} d="M24 18 56 10 88 18 56 29 24 18 56 48 88 18M24 40 56 10 88 40 56 29 24 40 56 48 88 40"/>
                            <g className={styles.nodes}>
                                <circle cx="24" cy="18" r="4"/>
                                <circle cx="24" cy="40" r="4"/>
                                <circle cx="56" cy="10" r="4"/>
                                <circle cx="56" cy="29" r="4"/>
                                <circle cx="56" cy="48" r="4"/>
                                <circle cx="88" cy="18" r="4"/>
                                <circle cx="88" cy="40" r="4"/>
                            </g>
                        </svg>
                        <div className={styles.track}/>
                    </div>
                    <div className={styles.label}>
                        <h3>Train the model</h3>
                        <p>Let the model learn from those examples.</p>
                    </div>
                    <span className={styles.connector} aria-hidden="true"/>
                </li>

                <li className={styles.stage}>
                    <div className={styles.graphic} aria-hidden="true">
                        <svg className={styles.outputArt} viewBox="0 0 112 64" fill="none" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                            <path className={styles.paper} d="M39 8h29l12 12v29a7 7 0 0 1-7 7H39a7 7 0 0 1-7-7V15a7 7 0 0 1 7-7Z"/>
                            <path className={styles.signal} d="M68 8v12h12M46 35l7 7 13-14M23 24h4m-7 8h7m-4 8h4m58-16h4m-4 8h7m-7 8h4"/>
                        </svg>
                    </div>
                    <div className={styles.label}>
                        <h3>Training result</h3>
                        <p>Check the results on fresh examples.</p>
                    </div>
                </li>
            </ol>
        </section>
    );
}
