/** Réponse de GET /api/health */
export interface HealthResponse {
    status: 'ok';
}

const TIMEOUT_MS = 5000;

function isHealthResponse(data: unknown): data is HealthResponse {
    return typeof data === 'object' && data !== null && 'status' in data && data.status === 'ok';
}

/**
 * Échoue si l'API ne répond pas à temps, renvoie une erreur HTTP ou une réponse inattendue.
 */
export async function fetchHealth(signal: AbortSignal): Promise<HealthResponse> {
    const response = await fetch('/api/health', {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]),
    });

    if (!response.ok) {
        throw new Error(`GET /api/health : HTTP ${response.status}`);
    }

    const data: unknown = await response.json();

    if (!isHealthResponse(data)) {
        throw new Error('GET /api/health : réponse inattendue');
    }

    return data;
}
