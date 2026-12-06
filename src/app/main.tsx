import {createRoot} from 'react-dom/client';
import {App} from './app';
import {ErrorBoundary} from './error-boundary';
import './styles.scss';

createRoot(document.getElementById('root')!).render(
    <ErrorBoundary>
        <App/>
    </ErrorBoundary>
);
