// Caps the editor's requests in flight at MAX_REQUESTS_IN_FLIGHT (cass-editor#771). Opening a
// large framework otherwise sends hundreds of requests at once, and the browser fails them for
// lack of resources.
//
// main.js must import this module first. cassproject's EcRemote keeps a reference to
// globalThis.fetch when it is loaded, so the wrapper has to be in place before any module that
// imports cassproject is evaluated. Imports are evaluated in order, each with its own imports
// first, so the first import of main.js runs before every later one.
import {createQueuedFetch, dropEmptyHeaders} from './utils/fetchQueue.js';

const MAX_REQUESTS_IN_FLIGHT = 10;

const platformFetch = globalThis.fetch.bind(globalThis);

globalThis.fetch = createQueuedFetch(
    (input, init) => platformFetch(input, dropEmptyHeaders(init)),
    MAX_REQUESTS_IN_FLIGHT
);
