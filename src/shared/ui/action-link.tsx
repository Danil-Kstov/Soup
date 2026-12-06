import type {AnchorHTMLAttributes} from 'react';
import {Link} from 'react-router-dom';
import type {ButtonVariant} from './button';
import styles from './controls.module.scss';

type ActionLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
    variant?: ButtonVariant;
} & ({to: string; href?: never} | {href: string; to?: never});

export function ActionLink({to, href, variant = 'secondary', className = '', children, ...props}: ActionLinkProps) {
    const classes = `${styles.button} ${styles[variant] ?? ''} ${className}`.trim();

    if (to !== undefined) {
        return (
            <Link {...props} to={to} className={classes}>
                {children}
            </Link>
        );
    }

    return (
        <a {...props} href={href} className={classes}>
            {children}
        </a>
    );
}
