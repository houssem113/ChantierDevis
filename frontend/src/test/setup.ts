import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, expect, vi } from 'vitest';

// Aucun test ne touche le réseau : chaque test remplace fetch par sa propre réponse.
// Un oubli fait échouer le test, même si le composant intercepte l'erreur.
const unexpectedFetch = vi.fn<typeof fetch>(() =>
    Promise.reject(new Error('Appel réseau non prévu : remplacez fetch dans le test')),
);

beforeEach(() => {
    vi.stubGlobal('fetch', unexpectedFetch);
});

afterEach(() => {
    const calls = [...unexpectedFetch.mock.calls];

    cleanup();
    vi.unstubAllGlobals();
    unexpectedFetch.mockClear();

    expect(calls, 'Appel réseau non prévu : remplacez fetch dans le test').toEqual([]);
});
