import {useId, useLayoutEffect, useRef, useState} from 'react';
import {Button} from '../../shared/ui/button';
import controlStyles from '../../shared/ui/controls.module.scss';
import styles from './home.module.scss';

const triggerLabel = 'Who is it for?';
const blurClass = `${controlStyles.button} ${styles.audienceTrigger} ${styles.audienceBlur}`;

export function SpotlightAudience({audience}: {audience: string}) {
    const [revealed, setRevealed] = useState(false);
    const answerId = useId();
    const answer = useRef<HTMLParagraphElement>(null);
    const moveFocus = useRef(false);

    useLayoutEffect(() => {
        if (revealed && moveFocus.current)
            answer.current?.focus({preventScroll: true});
    }, [revealed]);

    return (
        <div className={styles.audience}>
            {revealed ? (
                <span className={blurClass} aria-hidden="true">{triggerLabel}</span>
            ) : (
                <Button
                    variant="secondary"
                    className={styles.audienceTrigger}
                    aria-controls={answerId}
                    aria-expanded={false}
                    onClick={(event) => {
                        moveFocus.current = document.activeElement === event.currentTarget;
                        setRevealed(true);
                    }}
                >
                    {triggerLabel}
                </Button>
            )}

            <p id={answerId} ref={answer} className={styles.audienceAnswer} hidden={!revealed} tabIndex={-1} dir="auto">
                {audience}
            </p>
        </div>
    );
}
