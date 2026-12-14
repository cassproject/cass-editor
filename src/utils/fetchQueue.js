// A fetch that keeps at most `maxInFlight` requests open at once and queues the rest (cass-editor#771).
//
// A request holds its slot until its fetch settles (the response headers arrive, or it rejects or
// is aborted), not while its body is read, so no caller can keep a slot by awaiting another fetch.

/**
 * Wraps `baseFetch` so that at most `maxInFlight` calls are pending at once. Further calls wait
 * in first-in, first-out order and start as earlier ones settle. The wrapper takes the same
 * arguments as fetch and returns a promise of the same Response (or the same rejection).
 *
 * @param {typeof fetch} baseFetch the fetch to call
 * @param {number} maxInFlight how many calls may be pending at once
 * @returns {typeof fetch}
 */
export function createQueuedFetch(baseFetch, maxInFlight) {
    let inFlight = 0;
    const waiting = [];

    const acquire = () => {
        if (inFlight < maxInFlight) {
            inFlight++;
            return Promise.resolve();
        }
        return new Promise((resolve) => waiting.push(resolve));
    };
    // Hands the slot straight to the oldest waiting call, so a new call cannot overtake the queue.
    const release = () => {
        const next = waiting.shift();
        if (next != null) {
            next();
        } else {
            inFlight--;
        }
    };

    // `init = undefined` keeps fetch's length of 1.
    return function fetch(input, init = undefined) {
        // A baseFetch that throws instead of rejecting still releases its slot: the throw rejects
        // the async function's promise, and finally runs either way.
        return acquire().then(async() => {
            try {
                return await baseFetch(input, init);
            } finally {
                release();
            }
        });
    };
}

/**
 * Drops header values the platform fetch rejects or does not need: cassproject sometimes passes
 * `headers: null`, which fetch rejects with a TypeError, and `headers: {}`. Returns a copy of
 * `init` without them, or `init` itself when there is nothing to drop.
 *
 * @param {RequestInit|undefined} init
 * @returns {RequestInit|undefined}
 */
export function dropEmptyHeaders(init) {
    if (init == null || typeof init !== 'object' || !isEmptyHeaders(init.headers)) {
        return init;
    }
    const rest = {...init};
    delete rest.headers;
    return rest;
}

// True for `null` and for a plain object with no keys; false for undefined, Headers and the rest.
function isEmptyHeaders(headers) {
    if (headers === null) {
        return true;
    }
    return headers != null && Object.getPrototypeOf(headers) === Object.prototype && Object.keys(headers).length === 0;
}
