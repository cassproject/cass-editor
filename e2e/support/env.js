// Where the tests find CaSS. Defaults match e2e/docker-compose.yml.
export const CASS_URL = (process.env.E2E_CASS_URL || `http://localhost:${process.env.E2E_CASS_PORT || '18080'}/api/`).replace(/\/?$/, '/');
// Where the tests find the editor's dev server (playwright.config.js webServer).
export const EDITOR_URL = `http://localhost:${process.env.E2E_EDITOR_PORT || '5179'}/`;

/**
 * Whether the CaSS server under test is at least `minimum` (e.g. '1.7.18'), from its /api/ping version.
 * For known-bug tests whose server fix ships in a given release: the suite runs against the latest
 * release (e2e/docker-compose.yml) and against release candidates (CaSS's release workflow).
 * A server that reports no version counts as older.
 */
export async function cassAtLeast(request, minimum) {
    const response = await request.get(CASS_URL + 'ping');
    const version = response.ok() ? (await response.json()).version : null;
    if (typeof version !== 'string') return false;
    const have = version.split(/[.-]/).map(Number);
    const want = minimum.split('.').map(Number);
    for (let i = 0; i < want.length; i++) {
        const part = Number.isNaN(have[i]) || have[i] === undefined ? 0 : have[i];
        if (part !== want[i]) return part > want[i];
    }
    return true;
}
