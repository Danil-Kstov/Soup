import styles from './brand-mark.module.scss';

export function BrandMark({className = ''}: {className?: string}) {
    return (
        <img
            className={`${styles.mark} ${className}`.trim()}
            src={`${import.meta.env.BASE_URL}images/soup-wall-mark.svg`}
            width={32}
            height={32}
            alt=""
            aria-hidden="true"
        />
    );
}
