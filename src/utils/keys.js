// Long enough for a slow computer without native key generation (an http:// page), which searches for primes in workers.
const KEY_TIMEOUT = 120000;

/**
 * Generates an RSA key without blocking the page. Fails, rather than waiting forever, when no key arrives in time:
 * forge does not report a worker script that cannot be loaded.
 * @returns {Promise<EcPpk>}
 */
export async function generateKey() {
    let timer;
    const timeout = new Promise((resolve, reject) => {
        timer = setTimeout(() => reject(new Error('Creating a key took too long. Please try again.')), KEY_TIMEOUT);
    });
    try {
        return await Promise.race([EcPpk.generateKeyAsync(), timeout]);
    } finally {
        clearTimeout(timer);
    }
}
