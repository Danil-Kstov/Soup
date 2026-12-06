import {useEffect, useRef, useState} from 'react';
import {Button} from '../../shared/ui/button';
import styles from './install-command.module.scss';

export function InstallCommand({command, compact = false, guide, animated = false, showCopyLabel = false}: {
    command: string;
    compact?: boolean;
    guide?: {href: string; label: string};
    animated?: boolean;
    showCopyLabel?: boolean;
}) {
    const [result, setResult] = useState<'idle' | 'copied' | 'error'>('idle');
    const [pending, setPending] = useState(false);
    const [seen, setSeen] = useState(false);
    const [copyCount, setCopyCount] = useState(0);
    const commandPanel = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const panel = commandPanel.current;

        if (!animated || !panel || typeof IntersectionObserver === 'undefined')
            return;

        const threshold = .35;
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.intersectionRatio < threshold)
                return;

            observer.disconnect();
            setSeen(true);
        }, {threshold});

        observer.observe(panel);

        return () => observer.disconnect();
    }, [animated]);

    useEffect(() => {
        if (result !== 'copied')
            return;

        const timer = window.setTimeout(() => setResult('idle'), 1500);

        return () => window.clearTimeout(timer);
    }, [result, copyCount]);

    async function copyCommand() {
        setPending(true);
        setResult('idle');

        try {
            await navigator.clipboard.writeText(command);
            setResult('copied');

            if (animated)
                setCopyCount((current) => current + 1);
        } catch {
            setResult('error');
        } finally {
            setPending(false);
        }
    }

    return (
        <div className={`${styles.install} ${compact ? styles.compact : ''}`.trim()}>
            <p className={styles.guidance}>
                Run in your terminal.
                {guide && <a href={guide.href}>Read setup instructions first</a>}
            </p>
            <div
                ref={commandPanel}
                className={styles.command}
                data-animated={animated || undefined}
                data-sweep={animated && seen ? true : undefined}
            >
                <code dir="ltr">{command}</code>
                <Button
                    className={styles.copyButton}
                    variant="secondary"
                    aria-label="Copy install command"
                    onClick={copyCommand}
                    disabled={pending}
                >
                    <svg className={styles.copyIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
                        {result === 'copied' ? (
                            <path d="m5 12 4 4L19 6"/>
                        ) : (
                            <>
                                <rect x="8" y="8" width="12" height="12" rx="2"/>
                                <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>
                            </>
                        )}
                    </svg>
                    {showCopyLabel && 'Copy'}
                </Button>

                {animated && result === 'copied' && (
                    <span key={copyCount} className={styles.copyPulse} aria-hidden="true"/>
                )}
            </div>

            <p className={result === 'error' ? styles.copyFeedback : 'sr-only'} role="status">
                {result === 'copied' && 'Command copied to clipboard.'}
                {result === 'error' && 'Could not copy. Select the command and copy it manually.'}
            </p>
        </div>
    );
}
