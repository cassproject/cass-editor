import {createTestingPinia} from '@pinia/testing';
import CTDLASNCSVImport from 'cassproject/src/org/cass/importer/CTDLASNCSVImport.js';
import importMixin, {registryUrlErrorsInGraph} from '@/mixins/import.js';
import {useEditorStore} from '@/stores/editor';

// cass-editor#1184: CTDL-ASN JSON-LD imports apply the #1423 rule, so reference URLs must match
// the environment's registry. Modelled on the CareerOneStop HEP file attached to the issue.
const SANDBOX = 'https://sandbox.credentialengineregistry.org/resources/';
const PROD_PUBLISHER = 'https://credentialengineregistry.org/resources/ce-00efc2bd-d322-4242-a7fd-4a9783d99e54';
const COS = 'https://www.careeronestop.org/CompetencyModel/ctdlasn/resources/';

function hepLikeGraph(publisher) {
    return [
        {
            '@id': COS + 'ce-c958bc3e-27e3-44ea-8e9d-e487389345ee',
            '@type': 'ceasn:CompetencyFramework',
            'ceterms:ctid': 'ce-c958bc3e-27e3-44ea-8e9d-e487389345ee',
            'ceasn:publisher': [publisher],
            'ceasn:creator': {'@id': SANDBOX + 'ce-11111111-2222-4333-8444-555555555555'},
            'ceasn:hasTopChild': [COS + 'ce-4c548022-dfd1-4e24-9bbe-3b552ae66785']
        },
        {
            '@id': COS + 'ce-4c548022-dfd1-4e24-9bbe-3b552ae66785',
            '@type': 'ceasn:Competency',
            'ceterms:ctid': 'ce-4c548022-dfd1-4e24-9bbe-3b552ae66785',
            'ceasn:isPartOf': COS + 'ce-c958bc3e-27e3-44ea-8e9d-e487389345ee',
            'ceasn:isTopChildOf': COS + 'ce-c958bc3e-27e3-44ea-8e9d-e487389345ee',
            'ceterms:hasTask': ['ce-99999999-8888-4777-8666-555555555555']
        }
    ];
}

// Calls the mixin method the import page uses, with the real field lists and rules.
function errorsFor(graph, queryParams) {
    const {getRegistryUrlRules, importQueryParams, getJsonLdRegistryUrlErrors} = importMixin.methods;
    const vm = {queryParams, getRegistryUrlRules, importQueryParams};
    return getJsonLdRegistryUrlErrors.call(vm, graph);
}
const CE_SANDBOX = {ceasnDataFields: 'true', newObjectEndpoint: SANDBOX};

describe('CTDL-ASN JSON-LD import registry URL rule', () => {
    beforeAll(() => {
        globalThis.CTDLASNCSVImport = CTDLASNCSVImport;
    });

    it('rejects a production registry publisher when importing into sandbox', () => {
        const errors = errorsFor(hepLikeGraph(PROD_PUBLISHER), CE_SANDBOX);
        expect(errors).toEqual([
            'ceasn:CompetencyFramework ce-c958bc3e-27e3-44ea-8e9d-e487389345ee: ceasn:publisher must be a CTID ' +
            'or a credential registry URL for this environment (got: ' + PROD_PUBLISHER + ')'
        ]);
    });

    it('accepts references to nodes in the same file, CTIDs, and this environment\'s registry URLs', () => {
        expect(errorsFor(hepLikeGraph(SANDBOX + 'ce-00efc2bd-d322-4242-a7fd-4a9783d99e54'), CE_SANDBOX)).toEqual([]);
        expect(errorsFor(hepLikeGraph('ce-00efc2bd-d322-4242-a7fd-4a9783d99e54'), CE_SANDBOX)).toEqual([]);
    });

    it('rejects a reference outside the file that is not a registry URL', () => {
        const graph = hepLikeGraph(SANDBOX + 'ce-00efc2bd-d322-4242-a7fd-4a9783d99e54');
        graph[1]['ceasn:isChildOf'] = [COS + 'ce-not-in-this-file'];
        expect(errorsFor(graph, CE_SANDBOX)).toEqual([
            'ceasn:Competency ce-4c548022-dfd1-4e24-9bbe-3b552ae66785: ceasn:isChildOf must be a CTID ' +
            'or a credential registry URL for this environment (got: ' + COS + 'ce-not-in-this-file)'
        ]);
    });

    it('reads the environment from the editor store when the component does not map queryParams', () => {
        // ImportUrl.vue uses the mixin without mapping queryParams; its URL imports must still be checked.
        createTestingPinia({createSpy: vi.fn});
        useEditorStore().queryParams = CE_SANDBOX;
        expect(errorsFor(hepLikeGraph(PROD_PUBLISHER), undefined)).toHaveLength(1);
    });

    it('applies only in CE mode with a newObjectEndpoint, like the CSV import', () => {
        expect(errorsFor(hepLikeGraph(PROD_PUBLISHER), {newObjectEndpoint: SANDBOX})).toEqual([]);
        expect(errorsFor(hepLikeGraph(PROD_PUBLISHER), {ceasnDataFields: 'true'})).toEqual([]);
        expect(registryUrlErrorsInGraph(hepLikeGraph(PROD_PUBLISHER), undefined)).toEqual([]);
    });
});
