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
        return acquire().then(() => {
            let started;
            try {
                started = Promise.resolve(baseFetch(input, init));
            } catch (e) {
                started = Promise.reject(e);
            }
            return started.finally(release);
        });
    };
}

/**
 * Drops header values the platform fetch rejects or does not need: cassproject sometimes passes
 * `headers: null`, which fetch rejects with a TypeError, and `headers: {}`. Changes `init` in place
 * and returns it.
 *
 * @param {RequestInit|undefined} init
 * @returns {RequestInit|undefined}
 */
export function dropEmptyHeaders(init) {
    if (init == null || typeof init !== 'object') {
        return init;
    }
    const {headers} = init;
    if (headers === null) {
        delete init.headers;
    } else if (headers != null && Object.getPrototypeOf(headers) === Object.prototype && Object.keys(headers).length === 0) {
        delete init.headers;
    }
    return init;
}
