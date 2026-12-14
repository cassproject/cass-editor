import {createQueuedFetch, dropEmptyHeaders} from '@/utils/fetchQueue.js';

// cass-editor#771: the editor keeps at most 10 requests in flight and queues the rest.

/** A fake fetch whose calls stay pending until the test settles them. */
function controlledFetch() {
    const calls = [];
    const fetch = vi.fn((input, init) => new Promise((resolve, reject) => {
        calls.push({input, init, resolve, reject});
    }));
    return {fetch, calls};
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('createQueuedFetch', () => {
    it('keeps at most the cap in flight and starts queued calls as earlier ones settle', async() => {
        let pending = 0;
        let maxPending = 0;
        const settle = [];
        const queued = createQueuedFetch((input) => {
            pending++;
            maxPending = Math.max(maxPending, pending);
            return new Promise((resolve) => settle.push(() => {
                pending--;
                resolve(input);
            }));
        }, 3);
        const urls = Array.from({length: 20}, (_, i) => `/r${i}`);
        const results = urls.map((url) => queued(url));
        await flush();
        expect(settle).toHaveLength(3);

        for (let i = 0; i < urls.length; i++) {
            settle[i]();
            await flush();
            expect(settle).toHaveLength(Math.min(urls.length, i + 4));
        }
        expect(maxPending).toBe(3);
        await expect(Promise.all(results)).resolves.toEqual(urls);
    });

    it('starts queued calls in the order they were made', async() => {
        const {fetch, calls} = controlledFetch();
        const queued = createQueuedFetch(fetch, 2);
        for (let i = 0; i < 6; i++) {
            queued(`/r${i}`);
        }
        await flush();
        // Settle the newest started call each time: the next to start is still the oldest waiting.
        for (let i = 0; i < 4; i++) {
            calls[calls.length - 1].resolve();
            await flush();
        }
        expect(calls.map((c) => c.input)).toEqual(['/r0', '/r1', '/r2', '/r3', '/r4', '/r5']);
    });

    it('does not let a new call overtake waiting ones when a slot frees up', async() => {
        const {fetch, calls} = controlledFetch();
        const queued = createQueuedFetch(fetch, 1);
        queued('/first');
        queued('/waiting');
        await flush();
        calls[0].resolve();
        queued('/late');
        await flush();
        expect(calls.map((c) => c.input)).toEqual(['/first', '/waiting']);
    });

    it('frees the slot of a call that rejects, is aborted or throws, and passes the error on', async() => {
        const {fetch, calls} = controlledFetch();
        const queued = createQueuedFetch((input, init) => {
            if (input === '/thrown') {
                throw new TypeError('bad init');
            }
            return fetch(input, init);
        }, 1);

        const rejected = queued('/rejected');
        const aborted = queued('/aborted');
        const thrown = queued('/thrown');
        const last = queued('/last');
        await flush();
        expect(calls.map((c) => c.input)).toEqual(['/rejected']);

        calls[0].reject(new TypeError('Failed to fetch'));
        await expect(rejected).rejects.toThrow('Failed to fetch');
        await flush();
        expect(calls.map((c) => c.input)).toEqual(['/rejected', '/aborted']);

        calls[1].reject(new DOMException('The user aborted a request.', 'AbortError'));
        await expect(aborted).rejects.toMatchObject({name: 'AbortError'});
        // A fetch that throws instead of returning a promise rejects, as the platform fetch would.
        await expect(thrown).rejects.toThrow('bad init');
        await flush();
        expect(calls.map((c) => c.input)).toEqual(['/rejected', '/aborted', '/last']);

        calls[2].resolve('ok');
        await expect(last).resolves.toBe('ok');
    });

    it('passes the arguments through and resolves to the same response object', async() => {
        const response = {ok: true};
        const base = vi.fn(async() => response);
        const queued = createQueuedFetch(base, 10);
        const init = {method: 'POST', body: 'x'};
        await expect(queued('/a', init)).resolves.toBe(response);
        expect(base).toHaveBeenCalledWith('/a', init);
        expect(queued.length).toBe(1);
    });
});

describe('dropEmptyHeaders', () => {
    it('drops null and empty plain-object headers', () => {
        expect(dropEmptyHeaders({method: 'GET', headers: null})).toEqual({method: 'GET'});
        expect(dropEmptyHeaders({headers: {}})).toEqual({});
    });

    it('keeps other headers and inits', () => {
        const headers = new Headers({signatureSheet: '[]'});
        expect(dropEmptyHeaders({headers}).headers).toBe(headers);
        expect(dropEmptyHeaders({headers: {a: 'b'}})).toEqual({headers: {a: 'b'}});
        expect(dropEmptyHeaders(undefined)).toBeUndefined();
    });
});
