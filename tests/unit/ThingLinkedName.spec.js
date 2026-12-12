import {mount, flushPromises} from '@vue/test-utils';
import {createTestingPinia} from '@pinia/testing';
import Thing from '@/lode/components/Thing.vue';
import {useEditorStore} from '@/stores/editor';

// cass-editor#1405: a linked item (e.g. Skill Embodied) shows its URI under its name, and is
// flagged when it can't be loaded from CaSS, so users can tell which references to remove.
const URI = 'https://credentialengineregistry.org/resources/ce-9a3f71b9-817c-4166-99cc-b85d3a716ce4';

function mountLinkedThing({inCass, external}) {
    globalThis.EcRepository = {
        get: vi.fn((url, success, failure) => inCass ? success(inCass) : failure('404'))
    };
    globalThis.EcObject = {isObject: (o) => o != null && typeof o === 'object' && !Array.isArray(o)};
    globalThis.schema = {Thing: {getDisplayStringFrom: (v) => v}};
    globalThis.appLog = vi.fn();

    const pinia = createTestingPinia({createSpy: vi.fn, initialState: {editor: {framework: null}}});
    useEditorStore(pinia).getThing.mockImplementation((payload) => {
        if (external) {
            payload.success(external);
        } else {
            payload.failure(new Error('HTTP 404 from ' + URI));
        }
    });
    // load() expands the full object for the click-to-load view; it isn't needed to resolve the name.
    vi.spyOn(Thing.methods, 'load').mockImplementation(() => {});
    return mount(Thing, {
        props: {
            uri: URI,
            clickToLoad: true,
            competencyAsPropertyType: 'Skill Embodied',
            competencyAsPropertyObjectType: 'Competency'
        },
        global: {plugins: [pinia]}
    });
}

describe('Thing linked by URI (click to load)', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('shows the name and the URI for an item found in CaSS, with no status tag', async() => {
        const wrapper = mountLinkedThing({inCass: {name: 'Public Health'}});
        await flushPromises();
        expect(wrapper.find('.thing-as-property__text').text()).toBe('Public Health');
        expect(wrapper.find('.thing-as-property__uri').text()).toBe(URI);
        expect(wrapper.find('.thing-as-property__status').exists()).toBe(false);
        expect(wrapper.text()).toContain('details');
    });

    it('flags an item whose name only came from its URL as not in CaSS', async() => {
        const wrapper = mountLinkedThing({external: {'ceasn:competencyText': 'Public Health'}});
        await flushPromises();
        expect(wrapper.find('.thing-as-property__text').text()).toBe('Public Health');
        expect(wrapper.find('.thing-as-property__uri').text()).toBe(URI);
        expect(wrapper.find('.thing-as-property__status').text()).toBe('Not in CaSS');
    });

    it('flags an item that cannot be loaded anywhere as not found and shows its URI once', async() => {
        const wrapper = mountLinkedThing({});
        await flushPromises();
        expect(wrapper.find('.thing-as-property__text').text()).toBe(URI);
        // The URI wraps rather than being truncated, since its tail is what identifies it.
        expect(wrapper.find('.thing-as-property__text').classes()).toContain('thing-as-property__text--uri');
        expect(wrapper.find('.thing-as-property__uri').exists()).toBe(false);
        expect(wrapper.find('.thing-as-property__status').text()).toBe('Not found');
        expect(wrapper.text()).not.toContain('details');
    });
});
