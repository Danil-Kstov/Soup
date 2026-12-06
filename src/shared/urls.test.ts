import {describe, expect, it} from 'vitest';
import {localImage, safeExternalUrl} from './urls';

describe('data URLs', () => {
    it('allows only supported external schemes', () => {
        expect(safeExternalUrl('https://example.com')).toBe('https://example.com/');
        expect(safeExternalUrl('mailto:team@example.com')).toBe('mailto:team@example.com');
        for (const url of [
            'javascript:alert(1)',
            'data:text/html,hi',
            '//example.com/a',
            '#/projects/a',
            'not a url'
        ]) {
            expect(safeExternalUrl(url)).toBeUndefined();
        }
    });

    it('loads only known local image files', () => {
        const files = ['images/mark.svg'];

        expect(localImage('./images/mark.svg', files)).toBe('./images/mark.svg');
        for (const url of [
            'images/missing.png',
            'https://example.com/mark.svg',
            'https://local.invalid/images/mark.svg',
            '//example.com/mark.svg',
            'data:image/svg+xml,x',
            'images/%invalid',
            'images/mark.svg?x=1'
        ]) {
            expect(localImage(url, files)).toBeUndefined();
        }
    });
});
