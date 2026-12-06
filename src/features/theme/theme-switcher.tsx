import {useState, useSyncExternalStore} from 'react';
import styles from './theme-switcher.module.scss';

type Theme = 'light' | 'dark';

const themes: {value: Theme; label: string; path: string}[] = [
    {value: 'light', label: 'Light theme', path: 'M12 3v1 M12 20v1 M3 12h1 M20 12h1 M5.6 5.6l.7.7 M17.7 17.7l.7.7 M5.6 18.4l.7-.7 M17.7 6.3l.7-.7 M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0'},
    {value: 'dark', label: 'Dark theme', path: 'M20.5 13.5A8.5 8.5 0 0 1 10.5 3a8.5 8.5 0 1 0 10 10.5Z'},
];

function readTheme(): Theme | null {
    try {
        const saved = localStorage.getItem('color-theme');

        return saved === 'light' || saved === 'dark' ? saved : null;
    } catch {
        return null;
    }
}

function browserTheme(): Theme {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function subscribeToBrowserTheme(onChange: () => void) {
    const query = window.matchMedia('(prefers-color-scheme: dark)');

    query.addEventListener('change', onChange);

    return () => query.removeEventListener('change', onChange);
}

export function ThemeSwitcher() {
    const [theme, setTheme] = useState<Theme | null>(readTheme);
    const preferredTheme = useSyncExternalStore(subscribeToBrowserTheme, browserTheme);
    const selectedTheme = theme ?? preferredTheme;

    function selectTheme(next: Theme) {
        setTheme(next);

        document.documentElement.setAttribute('data-theme', next);

        try {
            localStorage.setItem('color-theme', next);
        } catch {
            // The selection still applies when browser storage is unavailable.
        }
    }

    return (
        <div className={styles.switcher} role="group" aria-label="Color theme">
            {themes.map((option) => (
                <button
                    key={option.value}
                    type="button"
                    aria-label={option.label}
                    aria-pressed={selectedTheme === option.value}
                    title={option.label}
                    onClick={() => selectTheme(option.value)}
                >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d={option.path}/>
                    </svg>
                </button>
            ))}
        </div>
    );
}
