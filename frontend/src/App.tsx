import { useEffect, useState } from 'react';
import { fetchHealth } from './api/health.ts';

type ApiStatus = 'loading' | 'available' | 'unavailable';

const STATUS_LABELS: Record<ApiStatus, string> = {
    loading: 'Chargement…',
    available: 'API disponible',
    unavailable: 'API indisponible',
};

export default function App() {
    const [status, setStatus] = useState<ApiStatus>('loading');

    useEffect(() => {
        const controller = new AbortController();

        fetchHealth(controller.signal)
            .then(() => {
                setStatus('available');
            })
            .catch(() => {
                // Appel annulé au démontage du composant : ce n'est pas une panne
                if (!controller.signal.aborted) {
                    setStatus('unavailable');
                }
            });

        return () => {
            controller.abort();
        };
    }, []);

    return (
        <main>
            <h1>ChantierDevis</h1>
            <p role="status" className={`status status--${status}`}>
                {STATUS_LABELS[status]}
            </p>
        </main>
    );
}
