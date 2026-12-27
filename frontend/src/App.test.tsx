import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import App from './App.tsx';

function stubFetch(implementation: typeof fetch) {
    const fetchMock = vi.fn(implementation);
    vi.stubGlobal('fetch', fetchMock);

    return fetchMock;
}

async function expectStatus(label: string) {
    await waitFor(() => {
        expect(screen.getByRole('status')).toHaveTextContent(label);
    });
}

describe("Page d'accueil", () => {
    it("affiche le chargement tant que l'API n'a pas répondu", () => {
        const fetchMock = stubFetch(() => new Promise<Response>(() => undefined));

        render(<App />);

        expect(screen.getByRole('heading', { name: 'ChantierDevis' })).toBeInTheDocument();
        expect(screen.getByRole('status')).toHaveTextContent('Chargement…');
        expect(fetchMock).toHaveBeenCalledExactlyOnceWith('/api/health', expect.anything());
    });

    it("affiche que l'API est disponible", async () => {
        stubFetch(() => Promise.resolve(Response.json({ status: 'ok' })));

        render(<App />);

        await expectStatus('API disponible');
    });

    it.each<[string, typeof fetch]>([
        ['le réseau échoue', () => Promise.reject(new TypeError('Failed to fetch'))],
        ["l'API renvoie une erreur HTTP", () => Promise.resolve(Response.json({ status: 'ok' }, { status: 500 }))],
        ['la réponse est inattendue', () => Promise.resolve(Response.json({ status: 'ko' }))],
    ])("affiche que l'API est indisponible quand %s", async (_cas, implementation) => {
        stubFetch(implementation);

        render(<App />);

        await expectStatus('API indisponible');
    });
});
