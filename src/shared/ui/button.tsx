import type {ButtonHTMLAttributes} from 'react';
import styles from './controls.module.scss';

export type ButtonVariant = 'primary' | 'secondary' | 'accent';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: ButtonVariant;
};

export function Button({className = '', type = 'button', variant = 'primary', ...props}: ButtonProps) {
    return (
        <button
            {...props}
            type={type}
            className={`${styles.button} ${styles[variant] ?? ''} ${className}`.trim()}
        />
    );
}
