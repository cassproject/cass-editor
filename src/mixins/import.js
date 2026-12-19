// cass-editor#1423: reference fields whose values must be CTIDs or credential registry URLs for
// this environment, by CTDL-ASN type. Shared by the CSV and JSON-LD imports.
const REGISTRY_URL_FIELDS = {
    framework: {
        "ceasn:CompetencyFramework": ["ceasn:creator", "ceasn:publisher", "asn:hasProgressionModel", "ceasn:hasTopChild"],
        "ceasn:Competency": ["asn:hasProgressionLevel", "ceasn:creator", "ceasn:hasChild", "ceasn:isChildOf", "ceasn:isPartOf", "ceasn:isTopChildOf", "ceterms:hasTask"]
    },
    collection: {
        "ceterms:Collection": ["ceasn:creator", "ceasn:publisher", "ceterms:hasMember"],
        "ceasn:Competency": ["asn:hasProgressionLevel", "ceasn:creator", "ceasn:hasChild", "ceasn:isChildOf", "ceasn:isPartOf", "ceasn:isTopChildOf", "ceterms:hasTask"]
    },
    progressionModel: {
        "asn:ProgressionModel": ["ceasn:creator", "ceasn:publisher", "skos:hasTopConcept", "skos:topConceptOf"],
        "asn:ProgressionLevel": ["ceasn:inProgressionModel", "skos:topConceptOf", "ceterms:precededBy", "ceterms:precedes"]
    },
    conceptScheme: {
        "skos:ConceptScheme": ["ceasn:creator", "ceasn:publisher", "skos:hasTopConcept"],
        "skos:Concept": ["ceterms:precededBy", "ceterms:precedes", "skos:inScheme", "skos:topConceptOf"]
    }
};

/**
 * cass-editor#1184: applies the #1423 registry URL rule to a CTDL-ASN JSON-LD @graph.
 * References to nodes in the same graph are skipped: the import keeps those links consistent,
 * and third-party files (e.g. CareerOneStop) identify their own nodes with their own domain.
 *
 * @param {Object[]} graph - The file's @graph
 * @param {Object} urlRules - As returned by getRegistryUrlRules; undefined skips validation
 * @returns {string[]} Error messages, empty when every reference passes
 */
export function registryUrlErrorsInGraph(graph, urlRules) {
    if (!urlRules || !Array.isArray(graph)) return [];
    const internalIds = new Set(graph.map(node => node && node["@id"]).filter(Boolean));
    const errors = [];
    for (const node of graph) {
        if (!node) continue;
        const type = Array.isArray(node["@type"]) ? node["@type"][0] : node["@type"];
        const fields = urlRules.fields[type];
        if (!fields) continue;
        const label = type + " " + (node["ceterms:ctid"] || node["@id"]);
        for (const field of fields) {
            if (node[field] == null) continue;
            for (const entry of [].concat(node[field])) {
                const value = entry && typeof entry === "object" ? entry["@id"] || entry["@value"] : entry;
                if (value == null || internalIds.has(value)) continue;
                if (CTDLASNCSVImport.validateRegistryUrls({[field]: [value]}, type, 0, urlRules) != null) {
                    errors.push(`${label}: ${field} must be a CTID or a credential registry URL for this environment (got: ${value})`);
                }
            }
        }
    }
    return errors;
}

/**
 * Checks if any competency CTIDs collide with the CTID of an existing framework or concept scheme.
 * A CTID should be globally unique across object types, so a competency sharing a CTID with a
 * framework or concept scheme is always an error. Searches in batches of 50.
 *
 * @param {EcRepository} repo - Repository to search against
 * @param {string[]} competencyIds - Array of competency shortIds (used as keys into competencyCtids)
 * @param {EcFramework[]} frameworkArray - Unused, accepted for consistent check function signature
 * @param {Object} competencyCtids - Map of competency shortId to original CSV CTID
 * @returns {Promise<string[]>} Array of error messages for any CTID collisions found
 */
async function checkCtidCollisionsWithFrameworksAndConceptSchemes(repo, competencyIds, frameworkArray, competencyCtids) {
    const errors = [];
    // Collect unique CTIDs to check
    const ctidSet = new Set();
    for (const compId of competencyIds) {
        const ctid = competencyCtids[compId];
        if (ctid) ctidSet.add(ctid);
    }
    const ctids = Array.from(ctidSet);
    const BATCH_SIZE = 50;
    for (let batch = 0; batch < ctids.length; batch += BATCH_SIZE) {
        const chunk = ctids.slice(batch, batch + BATCH_SIZE);
        const chunkSet = new Set(chunk);
        const queryParts = chunk.map(ctid => 'ceterms\\:ctid:"' + ctid + '"');
        const query = '(' + queryParts.join(' OR ') + ')';
        // Search for frameworks with matching CTIDs
        try {
            const existingFrameworks = await new Promise((resolve, reject) => {
                EcFramework.search(repo, query, resolve, reject, {size: 10000});
            });
            if (existingFrameworks) {
                for (const existingFw of existingFrameworks) {
                    const fwCtid = existingFw["ceterms:ctid"];
                    if (fwCtid && chunkSet.has(fwCtid)) {
                        errors.push(
                            `Competency with CTID ${fwCtid} has the same CTID as existing framework "${existingFw.name || existingFw.shortId()}"`
                        );
                    }
                }
            }
        } catch (e) {
            console.error('Error checking for CTID collisions with frameworks', e);
        }
        // Search for concept schemes with matching CTIDs
        try {
            const existingSchemes = await new Promise((resolve, reject) => {
                EcConceptScheme.search(repo, query, resolve, reject, {size: 10000});
            });
            if (existingSchemes) {
                for (const existingCs of existingSchemes) {
                    const csCtid = existingCs["ceterms:ctid"];
                    if (csCtid && chunkSet.has(csCtid)) {
                        errors.push(
                            `Competency with CTID ${csCtid} has the same CTID as existing concept scheme "${existingCs.name || existingCs.shortId()}"`
                        );
                    }
                }
            }
        } catch (e) {
            console.error('Error checking for CTID collisions with concept schemes', e);
        }
    }
    return errors;
}

/**
 * Checks if any competency IDs already exist in a framework other than the ones being imported.
 * Searches in batches of 50 to avoid overly long queries.
 *
 * @param {EcRepository} repo - Repository to search against
 * @param {string[]} competencyIds - Array of competency shortIds to check
 * @param {EcFramework[]} frameworkArray - Frameworks being imported (excluded from conflict detection)
 * @param {Object} competencyCtids - Map of competency shortId to original CSV CTID for error messages
 * @returns {Promise<string[]>} Array of error messages for any duplicate CTIDs found
 */
async function checkDuplicateCtidsInFrameworks(repo, competencyIds, frameworkArray, competencyCtids) {
    const errors = [];
    const BATCH_SIZE = 50;
    for (let batch = 0; batch < competencyIds.length; batch += BATCH_SIZE) {
        const chunk = competencyIds.slice(batch, batch + BATCH_SIZE);
        // Build an OR query matching any framework whose competency array contains one of the IDs in this batch
        const queryParts = [];
        for (const compId of chunk) {
            queryParts.push('competency:"' + compId + '"');
            const noVersion = EcRemoteLinkedData.trimVersionFromUrl(compId);
            if (noVersion !== compId) {
                queryParts.push('competency:"' + noVersion + '"');
            }
        }
        try {
            const existingFrameworks = await new Promise((resolve, reject) => {
                EcFramework.search(repo, '(' + queryParts.join(' OR ') + ')', resolve, reject, {size: 10000});
            });
            if (existingFrameworks) {
                for (const existingFw of existingFrameworks) {
                    // Skip frameworks that are part of the current import (e.g. re-importing the same framework)
                    const isBeingImported = frameworkArray.some(
                        fw => fw.shortId() === existingFw.shortId()
                    );
                    if (!isBeingImported && existingFw.competency) {
                        // Build a Set of normalized competency IDs for O(1) lookups
                        const fwCompSet = new Set(existingFw.competency.map(c =>
                            EcRemoteLinkedData.trimVersionFromUrl(c)
                        ));
                        for (const compId of chunk) {
                            const noVersion = EcRemoteLinkedData.trimVersionFromUrl(compId);
                            if (fwCompSet.has(compId) || fwCompSet.has(noVersion)) {
                                errors.push(
                                    `Competency with CTID ${competencyCtids[compId] || compId} already exists in framework "${existingFw.name || existingFw.shortId()}"`
                                );
                            }
                        }
                    }
                }
            }
        } catch (e) {
            console.error('Error checking for existing competencies in frameworks', e);
        }
    }
    return errors;
}

/**
 * Checks if any competency IDs already exist in a ConceptScheme other than the ones being imported.
 * Searches the skos:hasTopConcept property in batches of 50.
 *
 * @param {EcRepository} repo - Repository to search against
 * @param {string[]} competencyIds - Array of competency shortIds to check
 * @param {EcFramework[]} frameworkArray - Frameworks/schemes being imported (excluded from conflict detection)
 * @param {Object} competencyCtids - Map of competency shortId to original CSV CTID for error messages
 * @returns {Promise<string[]>} Array of error messages for any duplicate CTIDs found
 */
async function checkDuplicateCtidsInConceptSchemes(repo, competencyIds, frameworkArray, competencyCtids) {
    const errors = [];
    const BATCH_SIZE = 50;
    for (let batch = 0; batch < competencyIds.length; batch += BATCH_SIZE) {
        const chunk = competencyIds.slice(batch, batch + BATCH_SIZE);
        // Build an OR query matching any concept scheme whose hasTopConcept array contains one of the IDs
        const queryParts = [];
        for (const compId of chunk) {
            queryParts.push('skos\\:hasTopConcept:"' + compId + '"');
            const noVersion = EcRemoteLinkedData.trimVersionFromUrl(compId);
            if (noVersion !== compId) {
                queryParts.push('skos\\:hasTopConcept:"' + noVersion + '"');
            }
        }
        try {
            const existingSchemes = await new Promise((resolve, reject) => {
                EcConceptScheme.search(repo, '(' + queryParts.join(' OR ') + ')', resolve, reject, {size: 10000});
            });
            if (existingSchemes) {
                for (const existingCs of existingSchemes) {
                    // Skip concept schemes that are part of the current import
                    const isBeingImported = frameworkArray.some(
                        fw => fw.shortId() === existingCs.shortId()
                    );
                    if (!isBeingImported && existingCs["skos:hasTopConcept"]) {
                        // Build a Set of normalized concept IDs for O(1) lookups
                        const csCompSet = new Set(existingCs["skos:hasTopConcept"].map(c =>
                            EcRemoteLinkedData.trimVersionFromUrl(c)
                        ));
                        for (const compId of chunk) {
                            const noVersion = EcRemoteLinkedData.trimVersionFromUrl(compId);
                            if (csCompSet.has(compId) || csCompSet.has(noVersion)) {
                                errors.push(
                                    `Competency with CTID ${competencyCtids[compId] || compId} already exists in concept scheme "${existingCs.name || existingCs.shortId()}"`
                                );
                            }
                        }
                    }
                }
            }
        } catch (e) {
            console.error('Error checking for existing competencies in concept schemes', e);
        }
    }
    return errors;
}

/**
 * Extracts creator/publisher identifiers from a framework or concept scheme object.
 * Handles string, object (with @id), and array forms. Returns a Set of identifier strings.
 * Checks ceasn:publisher, schema:creator, and dcterms:creator fields.
 */
function getCreatorIdentifiers(obj) {
    const ids = new Set();
    const fields = ["ceasn:publisher", "schema:creator", "dcterms:creator"];
    for (const field of fields) {
        const value = obj[field];
        if (!value) continue;
        const values = Array.isArray(value) ? value : [value];
        for (const v of values) {
            if (typeof v === "string") ids.add(v);
            else if (v && typeof v === "object" && v["@id"]) ids.add(v["@id"]);
        }
    }
    return ids;
}

/**
 * Checks if any framework/scheme being imported has a CTID that already belongs to
 * an existing framework or concept scheme on the server with a *different* creator.
 * If the existing object shares a creator (ceasn:publisher / schema:creator / dcterms:creator)
 * with the one being imported, it is treated as an update and allowed.
 * Extracts CTIDs directly from the frameworkArray objects via ceterms:ctid.
 *
 * @param {EcRepository} repo - Repository to search against
 * @param {string[]} competencyIds - Unused, accepted for consistent check function signature
 * @param {EcFramework[]} frameworkArray - Frameworks/schemes being imported
 * @param {Object} competencyCtids - Unused, accepted for consistent check function signature
 * @returns {Promise<string[]>} Array of error messages for any CTID collisions found
 */
async function checkFrameworkCtidCollisions(repo, competencyIds, frameworkArray, competencyCtids) {
    const errors = [];
    // Collect CTIDs and owning framework refs from the frameworks/schemes being imported
    const ctidsToCheck = [];
    const ctidToImportedFw = {};
    for (const fw of frameworkArray) {
        const ctid = fw["ceterms:ctid"];
        if (ctid) {
            ctidsToCheck.push({ctid, fw});
            ctidToImportedFw[ctid] = fw;
        }
    }
    if (ctidsToCheck.length === 0) return errors;
    const BATCH_SIZE = 50;
    for (let batch = 0; batch < ctidsToCheck.length; batch += BATCH_SIZE) {
        const chunk = ctidsToCheck.slice(batch, batch + BATCH_SIZE);
        const chunkCtids = new Set(chunk.map(c => c.ctid));
        const queryParts = chunk.map(c => 'ceterms\\:ctid:"' + c.ctid + '"');
        const query = '(' + queryParts.join(' OR ') + ')';
        // Compares creators between the imported framework and an existing object.
        // If creators overlap, the import is treated as an update (allowed).
        // If creators differ (or are missing on either side), it's flagged as a collision.
        const reportCollisionIfDifferentCreator = (existing, kind) => {
            const existingCtid = existing["ceterms:ctid"];
            if (!existingCtid || !chunkCtids.has(existingCtid)) return;
            const importedFw = ctidToImportedFw[existingCtid];
            if (!importedFw) return;
            // Same object being re-imported (matching shortId) — always an update
            if (importedFw.shortId() === existing.shortId()) return;
            const importedCreators = getCreatorIdentifiers(importedFw);
            const existingCreators = getCreatorIdentifiers(existing);
            const sharesCreator = importedCreators.size > 0 && existingCreators.size > 0 &&
                [...importedCreators].some(c => existingCreators.has(c));
            if (sharesCreator) return;
            errors.push(
                `Framework/scheme with CTID ${existingCtid} has the same CTID as existing ${kind} "${existing.name || existing.shortId()}" with a different creator`
            );
        };
        // Search for existing frameworks with matching CTIDs
        try {
            const existingFrameworks = await new Promise((resolve, reject) => {
                EcFramework.search(repo, query, resolve, reject, {size: 10000});
            });
            if (existingFrameworks) {
                for (const existingFw of existingFrameworks) {
                    reportCollisionIfDifferentCreator(existingFw, "framework");
                }
            }
        } catch (e) {
            console.error('Error checking for framework CTID collisions with frameworks', e);
        }
        // Search for existing concept schemes with matching CTIDs
        try {
            const existingSchemes = await new Promise((resolve, reject) => {
                EcConceptScheme.search(repo, query, resolve, reject, {size: 10000});
            });
            if (existingSchemes) {
                for (const existingCs of existingSchemes) {
                    reportCollisionIfDifferentCreator(existingCs, "concept scheme");
                }
            }
        } catch (e) {
            console.error('Error checking for framework CTID collisions with concept schemes', e);
        }
    }
    return errors;
}

import {useAppStore} from '@/stores/app';
import {useEditorStore} from '@/stores/editor';
import {nextTick} from 'vue';
import {withoutEmptyCsvRows} from '@/utils/csv.js';
import {asnDocumentFields, asnStatementFields, asnNarrowsPairs} from '@/utils/asn.js';

export default {
    data() {
        return {
            repo: window.repo
        };
    },
    methods: {
        showRightAside: function() {
            useAppStore().openRightAside({});
        },
        selectedArrayEvent: function(ary) {
            this.selectedArray = ary;
        },
        clearFiles: function() {
            useAppStore().clearImportFiles();
        },
        cancelImport: function() {
            this.$emit("delete-object", this.importFramework);
            this.resetImport();
        },
        resetImport: function() {
            useAppStore().resetImport();
        },
        onEditMultiple: function() {
            this.showEditMultiple = true;
            var payload = {
                profile: this.hierarchyProfile,
                selectedCompetencies: this.selectedArray,
                component: 'MultiEdit'
            };
            useAppStore().openModal(payload);
        },
        handleSearch: function(e) {
            useAppStore().openModal(e);
        },
        onEditNode: function() {
            this.editingNode = true;
        },
        onDoneEditingNode: async function() {
            this.changedObj = await EcRepository.get(this.importFramework.shortId());
            this.editingNode = false;
        },
        handleDoneLoading: function() {
            appLog("done loading");
            this.hierarchyIsdoneLoading = true;
        },
        showModal(val, data) {
            let params = {};
            var appStore = useAppStore();
            if (val === 'duplicate') {
                params = {
                    type: val,
                    title: "Duplicate framework",
                    text: "A framework has already been imported under the name " + data.name + ". Do you want to overwrite it?",
                    options: ["Overwrite framework", "Save import as a new framework"],
                    currentName: data.name,
                    onConfirm: (newName) => {
                        return this.savePdfImport(data, newName);
                    },
                    onCancel: () => {
                        return this.clearImport();
                    }
                };
            } else if (val === 'duplicateOverwriteOnly') {
                if (data[1] && (!EcIdentityManager.default.ids || EcIdentityManager.default.ids.length === 0)) {
                    // An owner is attached from the server-side import so it can be overwritten, just not edited
                    let type = data[1].subType === "Collection" ? "collection" : data[1] && data[1].type === "ConceptScheme" ? "taxonomy" : "framework";
                    params = {
                        type: val,
                        title: "Duplicate " + type,
                        text: (data[0].name ? "The " + type + " " + data[0].name : "This " + type) + " has already been imported. You can overwrite it but will not be able to edit it since you're not logged in. Do you want to overwrite it?",
                        onConfirm: () => {
                            if (this.importType === "url") {
                                return this.importJsonLd(data[0]);
                            }
                            if (this.serverType === "cass") {
                                if (!this.conceptMode) {
                                    return this.continueCassFrameworkImport(data[0]);
                                } else {
                                    return this.continueCassTaxonomyImport(data[0]);
                                }
                            }
                            return this.continueCaseImport(data[0]);
                        },
                        onCancel: () => {
                            if (data[0][1]) {
                                // more imports in the queue
                                if (this.serverType === "cass") {
                                    return this.importCassFrameworks(data[0]);
                                }
                                return this.importCase(data[0]);
                            }
                            return this.clearImport();
                        }
                    };
                } else {
                    let type = data[1].subType === "Collection" ? "collection" : data[1] && data[1].type === "ConceptScheme" ? "taxonomy" : "framework";
                    params = {
                        type: val,
                        title: "Duplicate " + type,
                        text: (data[0].name ? "The " + type + " " + data[0].name : "This " + type) + " has already been imported. If you're a " + type + " admin you can overwrite it. Do you want to overwrite it?",
                        onConfirm: () => {
                            if (this.importType === "url") {
                                return this.importJsonLd(data[0]);
                            } else if (this.serverType === "cass") {
                                if (!this.conceptMode) {
                                    return this.continueCassFrameworkImport(data[0]);
                                } else {
                                    return this.continueCassTaxonomyImport(data[0]);
                                }
                            }
                            return this.continueCaseImport(data[0]);
                        },
                        onCancel: () => {
                            if (this.importType === "url") {
                                return this.clearImport();
                            }
                            if (this.serverType === "cass") {
                                return this.importCassFrameworks(data[0]);
                            }
                            return this.importCase(data[0]);
                        }
                    };
                }
            } else if (val === 'error') {
                params = {
                    type: val,
                    title: "Error",
                    text: data.message,
                    details: data.details
                };
                appStore.setImportModalParams(params);
                appStore.openModal({component: 'ImportError'});
                return;
            }
            // reveal modal
            appStore.setImportModalParams(params);
            appStore.openModal({component: 'DuplicateImport'});
        },
        unsupportedFile: function(val) {
            var appStore = useAppStore();
            appStore.setImportFileType(val);
            let error = "File type " + fileType + " is unsupported in this workflow";
            appStore.addImportError(error);
            appStore.setImportTransition('process');
        },
        // cass-editor#1423: CSV reference fields must contain CTIDs or
        // credential registry URLs for the environment defined by
        // newObjectEndpoint. Returns undefined (validation skipped) when no
        // endpoint is configured.
        getRegistryUrlRules: function(fields) {
            const queryParams = this.importQueryParams();
            if (!queryParams || !queryParams.newObjectEndpoint) {
                return undefined;
            }
            try {
                return {
                    fields: fields,
                    allowedOrigins: [new URL(queryParams.newObjectEndpoint).origin]
                };
            } catch (e) {
                return undefined;
            }
        },
        // Not every component using this mixin maps queryParams (ImportUrl doesn't), so fall back to the store.
        importQueryParams: function() {
            return this.queryParams || useEditorStore().queryParams;
        },
        // cass-editor#1184: the #1423 rule for CTDL-ASN JSON-LD imports, in CE mode only (as for CSV).
        getJsonLdRegistryUrlErrors: function(graph) {
            const queryParams = this.importQueryParams();
            if (!queryParams || queryParams.ceasnDataFields !== 'true') {
                return [];
            }
            const fields = Object.assign({}, ...Object.values(REGISTRY_URL_FIELDS));
            return registryUrlErrorsInGraph(graph, this.getRegistryUrlRules(fields));
        },
        // Helper method to handle both single errors and arrays of errors
        handleImportErrors: function(errors) {
            var appStore = useAppStore();
            if (Array.isArray(errors)) {
                for (let error of errors) {
                    appStore.addImportError(error);
                }
                // Set status to show error count
                appStore.setImportStatus(`${errors.length} error(s) found in import file`);
            } else {
                appStore.addImportError(errors);
                appStore.setImportStatus(errors);
            }
            appStore.setImportTransition('process');
        },
        /* When an import is "successful" */
        importSuccess: function() {
            var appStore = useAppStore();
            if (!this.conceptMode && !this.progressionMode) {
                let feedback = "Competency detected";
                appStore.setImportStatus(feedback);
                if (this.isT3Import) {
                    nextTick(() => {
                        appStore.setImportTransition('detail'); 
                    });
                } else {
                    nextTick(() => {
                        appStore.setImportTransition('preview'); 
                    });
                }
            } else if (this.progressionMode) {
                let name = "Progression Model";
                appStore.setImportStatus(name + " Imported.");
                nextTick(() => {
                    appStore.setImportTransition('preview'); 
                });
            } else {
                let name = "Taxonomy";
                if (this.importQueryParams()?.ceasnDataFields === 'true') {
                    name = "Concept Scheme";
                }
                appStore.setImportStatus(name + " Imported.");
                nextTick(() => {
                    appStore.setImportTransition('preview'); 
                });
            }
        },
        importDetailsAccept: function() {
            var appStore = useAppStore();
            appStore.setImportStatus('Edit and approve');
            appStore.setImportTransition('preview');
        },
        importPreviewAccept: function() {
            var appStore = useAppStore();
            appStore.setImportStatus('Import Complete!');
            appStore.setImportTransition('light');
        },
        clearImport: function() {
            var appStore = useAppStore();
            appStore.setImportFramework(null);
            appStore.clearImportFiles();
            appStore.clearImportErrors();
            appStore.setImportTransition('upload');
            appStore.setImportStatus('');
            appStore.setImportFeedback('');
            appStore.setImportFileType('');
            appStore.setImportDuplicates([]);
            appStore.setImportSkip([]);
            if (this.caseDocs) {
                this.caseDocs = [];
            }
        },
        uploadFiles: function() {
            this.fileChange(this.importFile);
        },
        fileChange: function(e) {
            appLog('file change', e);
            var appStore = useAppStore();
            appStore.clearImportErrors();
            appStore.setImportTransition('process');
            appStore.setFirstImport(true);
            this.analyzeImportFile();
        },
        /**
         * CTDL-ASN Import Fix: Convert embedded structure to @graph
         * 
         * The CASS backend expects CTDL-ASN files in @graph structure.
         * However, the CTDL-ASN spec allows embedded competencies using ceterms:competencies.
         * This function converts embedded structures to @graph before sending to backend.
         * 
         * Supports:
         * - CompetencyFramework (ceterms:competencies)
         * - ConceptScheme (skos:hasTopConcept)
         * - ProgressionModel (skos:hasTopConcept)
         * - Collection (ceterms:hasMember)
         * 
         * @param {Object} jsonObj - The CTDL-ASN JSON-LD object
         * @returns {Object} JSON-LD in @graph structure
         */
        convertToGraphStructure: function(jsonObj) {
            // If already in @graph format, return as-is
            if (jsonObj["@graph"]) {
                return jsonObj;
            }
            
            // If embedded structure (has @type at root level)
            if (jsonObj["@type"] && 
                (jsonObj["@type"] === "ceterms:CompetencyFramework" || 
                 jsonObj["@type"] === "ceasn:CompetencyFramework" ||
                 jsonObj["@type"].indexOf("ConceptScheme") !== -1 ||
                 jsonObj["@type"].indexOf("ProgressionModel") !== -1 ||
                 jsonObj["@type"].indexOf("Collection") !== -1)) {
                // Extract embedded items based on type
                var embeddedItems = jsonObj["ceterms:competencies"] || 
                                   jsonObj["ceasn:competencies"] ||
                                   jsonObj["skos:hasTopConcept"] ||
                                   jsonObj["ceterms:hasMember"] || [];
                
                // Build framework object (everything except the embedded items)
                var framework = {};
                for (var key in jsonObj) {
                    if (Object.prototype.hasOwnProperty.call(jsonObj, key) &&
                        key !== "ceterms:competencies" && 
                        key !== "ceasn:competencies" &&
                        key !== "skos:hasTopConcept" &&
                        key !== "ceterms:hasMember") {
                        framework[key] = jsonObj[key];
                    }
                }
                
                // Return in @graph structure: [framework, ...items]
                return {
                    "@context": jsonObj["@context"],
                    "@graph": [framework].concat(embeddedItems)
                };
            }
            
            // Not a recognized structure, return unchanged
            return jsonObj;
        },
        analyzeImportFile: function() {
            this.analyzeImportFileAsync().catch((error) => this.reportFileReadError(error));
        },
        /** Reading a selected file failed (e.g. it was deleted or moved meanwhile): show it as an import error. */
        reportFileReadError: function(error) {
            appError(error);
            const appStore = useAppStore();
            appStore.addImportError(`Could not read the file: ${error?.message || error}`);
            appStore.setImportTransition('process');
        },
        analyzeImportFileAsync: async function() {
            var me = this;
            var file = this.importFile[0];
            appLog("file is", file);
            var feedback;
            if (file.name.endsWith(".csv")) {
                // Empty rows (e.g. a line break at the end of the file) are not data; the importers
                // would report them as rows missing required fields.
                file = await withoutEmptyCsvRows(file);
                this.importFile.splice(0, 1, file);
                if (this.conceptMode || this.progressionMode) {
                    CTDLASNCSVConceptImport.analyzeFile(file, function(frameworkCount, competencyCount, progressionCount) {
                        var appStore = useAppStore();
                        if (progressionCount) {
                            appStore.setImportFileType('progressioncsv');
                            let name = "progression models";
                            feedback = "Import " + progressionCount + " " + name + " and " + competencyCount + " levels.";
                        } else {
                            appStore.setImportFileType('conceptcsv');
                            let name = "taxonomies";
                            if (me.queryParams.ceasnDataFields === 'true') {
                                name = "concept schemes";
                            }
                            feedback = "Import " + frameworkCount + " " + name + " and " + competencyCount + " concepts.";
                        }
                        appStore.setImportStatus(feedback);
                        appStore.setImportTransition('info');
                    }, function(errorMsg) {
                        var appStore = useAppStore();
                        appStore.addImportError(errorMsg);
                        appStore.setImportTransition('process');
                    });
                } else {
                    CTDLASNCSVImport.analyzeFile(file, function(frameworkCount, competencyCount, collectionCount, duplicates) {
                        var appStore = useAppStore();
                        if (frameworkCount) {
                            appStore.setImportFileType('ctdlasncsv');
                            feedback = "Import " + frameworkCount + " frameworks and " + competencyCount + " competencies.";
                        } else if (collectionCount) {
                            appStore.setImportFileType('collectioncsv');
                            feedback = "Import " + collectionCount + " collections and " + competencyCount + " competencies.";
                        }
                        if (duplicates && duplicates.length) {
                            appStore.setImportDuplicates(duplicates);
                        } else {
                            appStore.setImportDuplicates([]);
                        }
                        appStore.setImportStatus(feedback);
                        appStore.setImportTransition('info');
                    }, function(errorMsg) {
                        if (errorMsg.indexOf('CTDLASN Parse Error') !== -1) {
                            var appStore = useAppStore();
                            appStore.addImportError(errorMsg);
                            appStore.setImportTransition('process');
                        } else {
                            CSVImport.analyzeFile(file, function(data) {
                                var appStore = useAppStore();
                                appStore.setImportFileType('csv');
                                me.importFrameworkName = file.name.replace(".csv", "");
                                for (let i = 0; i < data.length; i++) {
                                    if (data[i][0] === "") {
                                        data.splice(i, 1);
                                    }
                                }
                                // Offer only this file's columns, whatever an earlier file left behind.
                                appStore.setCsvColumns([]);
                                for (var i = 0; i < data[0].length; i++) {
                                    let column = {};
                                    column.name = data[0][i];
                                    column.index = i;
                                    me.csvColumns.push(column);
                                    if (column.name.toLowerCase().indexOf("name") !== -1) {
                                        me.importCsvColumnName = column;
                                    }
                                    if (column.name.toLowerCase().indexOf("description") !== -1) {
                                        me.importCsvColumnDescription = column;
                                    }
                                    if (column.name.toLowerCase().indexOf("scope") !== -1) {
                                        me.importCsvColumnScope = column;
                                    }
                                    if (column.name.toLowerCase().indexOf("id") !== -1) {
                                        me.importCsvColumnId = column;
                                    }
                                }
                                appStore.setImportStatus((me.competencyCount = data.length - 1) + " Competencies Detected.");
                                appStore.setImportTransition('info');
                            }, function(error) {
                                var appStore = useAppStore();
                                appStore.addImportError(error);
                                appStore.setImportTransition('process');
                            });
                        }
                    });
                }
            } else if (file.name.endsWith(".json") || file.name.endsWith(".jsonld")) {
                // Try JSON-LD first, checks for @graph
                this.analyzeJsonLdFramework(file, function(data, ctdlasn) {
                    var appStore = useAppStore();
                    var invalid = false;
                    var error;
                    var feedback;
                    if (ctdlasn === "ctdlasnConcept") {
                        if (me.conceptMode) {
                            if (me.queryParams.ceasnDataFields === 'true') {
                                appStore.setImportStatus("1 Concept Scheme Detected.");
                            } else {
                                appStore.setImportStatus("1 Taxonomy Detected.");
                            }
                            appStore.setImportFileType('ctdlasnjsonld');
                            appStore.setImportTransition('info');
                        } else {
                            if (me.queryParams.ceasnDataFields === 'true') {
                                var message = "Concept Schemes must be imported in the concept scheme editor.";
                            } else {
                                var message = "Taxonomies must be imported in the taxonomy editor.";
                            }
                            invalid = true;
                            appStore.addImportError(message);
                            appStore.setImportTransition('process');
                        }
                    } else if (ctdlasn === "ctdlasnProgression") {
                        if (me.conceptMode || me.progressionMode) {
                            appStore.setImportStatus("1 Progression Detected.");
                            appStore.setImportFileType('ctdlasnjsonldprogression');
                            appStore.setImportTransition('info');
                        } else {
                            var message = "Progression Models must be imported in the concept scheme editor.";
                            invalid = true;
                            appStore.addImportError(message);
                            appStore.setImportTransition('process');
                        }
                    } else {
                        if (!me.conceptMode && !me.progressionMode) {
                            if (ctdlasn === 'ctdlasnCollection') {
                                appStore.setImportFileType('ctdlasnjsonldcollection');
                                feedback = "1 Collection and " + (EcObject.keys(data).length - 1) + " Competencies Detected.";
                            } else {
                                appStore.setImportFileType('ctdlasnjsonld');
                                feedback = "1 Framework and " + (EcObject.keys(data).length - 1) + " Competencies Detected.";
                            }
                            appStore.setImportStatus(feedback);
                            appStore.setImportTransition('info');
                        } else {
                            error = "Frameworks must be imported in the competency editor.";
                            invalid = true;
                            appStore.addImportError(error);
                            appStore.setImportTransition('process');
                        }
                    }
                    me.competencyCount = EcObject.keys(data).length;
                    if (!invalid && (ctdlasn === "ctdlasn" || ctdlasn === "ctdlasnConcept" || ctdlasn === "ctdlasnProgression" || ctdlasn === "ctdlasnCollection")) {
                        const urlErrors = me.getJsonLdRegistryUrlErrors(data);
                        if (urlErrors.length > 0) {
                            me.handleImportErrors(urlErrors);
                        }
                    } else if (!invalid) {
                        let error = "Context is not CTDL-ASN";
                        appStore.addImportError(error);
                        appStore.setImportTransition('process');
                    }
                }, function(failure) {
                    if (file.name.endsWith(".json") && !me.conceptMode && !me.progressionMode) {
                        // If JSON-LD doesn't work, try JSON
                        ASNImport.analyzeFile(file, function(data) {
                            var appStore = useAppStore();
                            appStore.setImportFileType('asn');
                            appStore.setImportStatus("1 Framework and " + EcObject.keys(data).length + " Competencies Detected.");
                            appStore.setImportTransition('info');
                            me.competencyCount = EcObject.keys(data).length;
                        }, function(error) {
                            var appStore = useAppStore();
                            appStore.addImportError(error);
                            appStore.setImportTransition('process');
                        });
                    } else {
                        var appStore = useAppStore();
                        appStore.addImportError(failure);
                        appStore.setImportTransition('process');
                    }
                });
            } else if (file.name.endsWith(".xml")) {
                if (this.conceptMode) {
                    var appStore = useAppStore();
                    appStore.setImportTransition('process');
                    if (me.queryParams.ceasnDataFields === 'true') {
                        appStore.addImportError("This is not a valid file format for concept schemes");
                    } else {
                        appStore.addImportError("This is not a valid file format for taxonomies");
                    }
                } else if (this.progressionMode) {
                    var appStore = useAppStore();
                    appStore.setImportTransition('process');
                    appStore.addImportError("This is not a valid file format for progression models");
                } else {
                    MedbiqImport.analyzeFile(file, function(data) {
                        var appStore = useAppStore();
                        appStore.setImportFileType('medbiq');
                        me.importFrameworkName = file.name.replace(".xml", "");
                        appStore.setImportStatus("1 Framework and " + EcObject.keys(data).length + " Competencies Detected.");
                        me.competencyCount = EcObject.keys(data).length;
                        appStore.setImportTransition('info');
                    }, function(error) {
                        var appStore = useAppStore();
                        appStore.setImportTransition('process');
                        appStore.addImportError(error);
                    });
                }
            } else if (file.name.endsWith(".pdf")) {
                if (this.conceptMode) {
                    var appStore = useAppStore();
                    appStore.setImportTransition('process');
                    if (me.queryParams.ceasnDataFields === 'true') {
                        appStore.addImportError("This is not a valid file format for concept schemes");
                    } else {
                        appStore.addImportError("This is not a valid file format for taxonomies");
                    }
                } else if (this.progressionMode) {
                    var appStore = useAppStore();
                    appStore.setImportTransition('process');
                    appStore.addImportError("This is not a valid file format for progression models");
                } else {
                    var appStore = useAppStore();
                    appStore.setImportFileType('pdf');
                    me.firstImport = false;
                    me.detailsDetected.fileType = "pdf";
                    appStore.setImportStatus("File selected.");
                    appStore.setImportTransition('info');
                }
            } else if (file.name.endsWith(".docx")) {
                if (this.conceptMode) {
                    var appStore = useAppStore();
                    appStore.setImportTransition('process');
                    if (me.queryParams.ceasnDataFields === 'true') {
                        appStore.addImportError("This is not a valid file format for concept schemes");
                    } else {
                        appStore.addImportError("This is not a valid file format for taxonomies");
                    }
                } else if (this.progressionMode) {
                    var appStore = useAppStore();
                    appStore.setImportTransition('process');
                    appStore.addImportError("This is not a valid file format for progression models");
                } else {
                    var appStore = useAppStore();
                    appStore.setImportFileType("pdf");
                    me.firstImport = false;
                    appStore.setImportStatus("File selected.");
                    appStore.setImportTransition('info');
                }
            } else if (file.name.endsWith(".html")) {
                if (this.conceptMode) {
                    var appStore = useAppStore();
                    appStore.setImportTransition('process');
                    if (me.queryParams.ceasnDataFields === 'true') {
                        appStore.addImportError("This is not a valid file format for concept schemes");
                    } else {
                        appStore.addImportError("This is not a valid file format for taxonomies");
                    }
                } else if (this.progressionMode) {
                    var appStore = useAppStore();
                    appStore.setImportTransition('process');
                    appStore.addImportError("This is not a valid file format for progression models");
                } else {
                    var appStore = useAppStore();
                    appStore.setImportFileType("pdf");
                    me.detailsDetected.fileType = "html";
                    me.firstImport = false;
                    appStore.setImportStatus("File selected.");
                    appStore.setImportTransition('info');
                }
            } else {
                var appStore = useAppStore();
                appStore.setImportFileType('');
                let error = "CaSS cannot read the file " + file.name + ". Please check that the file has the correct file extension.";
                appStore.addImportError(error);
                appStore.setImportTransition('process');
                return;
            }
            if (!me.firstImport) {
                me.importFromFile();
            }
        },
        analyzeCsvRelation: function(e) {
            this.analyzeCsvRelationAsync(e).catch((error) => this.reportFileReadError(error));
        },
        analyzeCsvRelationAsync: async function(e) {
            appLog(e);
            var files = e.target.files || e.dataTransfer.files;
            var relationFile;
            if (!files.length) {
                relationFile = null;
            } else {
                relationFile = await withoutEmptyCsvRows(files[0]);
            }
            useAppStore().setCsvRelationFile(relationFile);
            let me = this;
            CSVImport.analyzeFile(relationFile, function(data) {
                useAppStore().setCsvRelationColumns([]);
                for (var i = 0; i < data[0].length; i++) {
                    let column = {};
                    column.name = data[0][i];
                    column.index = i;
                    me.csvRelationColumns.push(column);
                    if (column.name.toLowerCase().indexOf("source") !== -1) {
                        me.importSourceColumn = column;
                    }
                    if (column.name.toLowerCase().indexOf("origin") !== -1) {
                        me.importSourceColumn = column;
                    }
                    if (column.name.toLowerCase().indexOf("type") !== -1) {
                        me.importRelationColumn = column;
                    }
                    if (column.name.toLowerCase().indexOf("target") !== -1) {
                        me.importTargetColumn = column;
                    }
                    if (column.name.toLowerCase().indexOf("destination") !== -1) {
                        me.importTargetColumn = column;
                    }
                }
                me.relationCount = data.length - 1;
            }, function(error) {
                var appStore = useAppStore();
                appStore.setImportStatus(error);
                appStore.setImportTransition('process');
                appStore.addImportError(error);
            });
        },
        /**
         * CTDL-ASN Detection Fix (PR #1408)
         * 
         * Analyzes CTDL-ASN JSON-LD files for import detection.
         * 
         * Fixes applied:
         * 1. Context array handling - Accepts both string and array @context per JSON-LD spec
         * 2. Embedded structure support - Handles ceterms:competencies alongside @graph
         * 
         * Supports multiple CTDL-ASN structures:
         * - Standard @graph: { "@context": ..., "@graph": [framework, ...competencies] }
         * - Embedded: { "@context": ..., "@type": "Framework", "ceterms:competencies": [...] }
         * 
         * @param {File} file - The file to analyze
         * @param {Function} success - Callback with (data, ctdlType) on success
         * @param {Function} failure - Callback with error message on failure
         */
        analyzeJsonLdFramework: function(file, success, failure) {
            if (file == null) {
                failure("No file to analyze");
                return;
            }
            if (file["name"] == null) {
                failure("Invalid file");
                return;
            }
            var me = this;
            var reader = new FileReader();
            reader.onload = function(e) {
                var result = e["target"]["result"];
                var jsonObj = JSON.parse(result);
                
                var data;
                var framework;
                var contextToCheck;
                
                // FIX #2: Handle both @graph and embedded structures
                // The CTDL-ASN spec allows both formats:
                // - @graph: Standard JSON-LD named graph structure
                // - Embedded: Framework with ceterms:competencies array
                if (jsonObj["@graph"]) {
                    // Standard @graph structure
                    data = jsonObj["@graph"];
                    framework = data[0];
                    contextToCheck = jsonObj["@context"];
                } else if (jsonObj["@type"]) {
                    // Embedded structure with competencies at framework level. Use the same @graph the
                    // import sends ([framework, ...items]), so the count and the registry URL check
                    // below see the framework too.
                    framework = jsonObj;
                    var converted = me.convertToGraphStructure(jsonObj);
                    data = converted["@graph"] || [jsonObj];
                    contextToCheck = jsonObj["@context"];
                } else {
                    failure("Invalid file - no @graph or @type found");
                    return;
                }
                
                // FIX #1: Normalize context (handle both string and array)
                // Per JSON-LD spec, @context can be:
                // - A string: "https://credreg.net/ctdl/schema/context/json"
                // - An array: ["https://...", {...}]
                // Previous code only checked for exact string match
                var context = contextToCheck;
                var contextString = "";
                var hasCtdlContext = false;
                
                if (Array.isArray(context)) {
                    // Context is an array - check first element and search all elements
                    contextString = context[0];
                    hasCtdlContext = context.some(function(c) {
                        if (typeof c === 'string') {
                            return c.indexOf('credreg.net/ctdl') !== -1 || 
                                   c.indexOf('credreg.net/ctdlasn') !== -1 ||
                                   c.indexOf('purl.org/ctdl') !== -1;
                        }
                        return false;
                    });
                } else if (typeof context === 'string') {
                    // Context is a string - use directly
                    contextString = context;
                    hasCtdlContext = context.indexOf('credreg.net/ctdl') !== -1 || 
                                    context.indexOf('credreg.net/ctdlasn') !== -1 ||
                                    context.indexOf('purl.org/ctdl') !== -1;
                }
                
                // Check if this is a CTDL-ASN file
                // Support both old (credreg.net) and new (purl.org) CTDL contexts
                if (hasCtdlContext || 
                    contextString === "http://credreg.net/ctdlasn/schema/context/json" || 
                    contextString === "http://credreg.net/ctdl/schema/context/json" ||
                    contextString === "https://credreg.net/ctdlasn/schema/context/json" || 
                    contextString === "https://credreg.net/ctdl/schema/context/json") {
                    var typeString = framework["@type"];
                    if (!typeString) {
                        success(data, null);
                        return;
                    }
                    
                    // Determine specific CTDL-ASN type
                    if (typeString.indexOf("Concept") !== -1) {
                        success(data, "ctdlasnConcept");
                    } else if (typeString.indexOf("Progression") !== -1) {
                        success(data, "ctdlasnProgression");
                    } else if (typeString.indexOf("Collection") !== -1) {
                        success(data, "ctdlasnCollection");
                    } else {
                        success(data, "ctdlasn");
                    }
                } else {
                    success(data, null);
                }
            };
            reader.readAsText(file, "UTF-8");
        },
        importMedbiq: function() {
            var identity = EcIdentityManager.default.ids[0];
            var f = new EcFramework();
            if (identity != null) {
                f.addOwner(identity.ppk.toPk()); 
            }
            if (this.queryParams.newObjectEndpoint != null && this.queryParams.newObjectEndpoint !== undefined) {
                f.generateShortId(this.queryParams.newObjectEndpoint == null ? this.repo.selectedServer : this.queryParams.newObjectEndpoint);
            } else {
                f.generateId(this.queryParams.newObjectEndpoint == null ? this.repo.selectedServer : this.queryParams.newObjectEndpoint);
            }
            f["schema:dateCreated"] = new Date().toISOString();
            appLog(this.importFrameworkName);
            f.setName(this.importFrameworkName);
            f.setDescription(this.importFrameworkDescription);
            let me = this;
            var appStore = useAppStore();
            appStore.setImportAllowCancel(true);
            MedbiqImport.importCompetencies(this.queryParams.newObjectEndpoint == null ? this.repo.selectedServer : this.queryParams.newObjectEndpoint, identity, function(competencies) {
                var appStore = useAppStore();
                appStore.setImportAllowCancel(false);
                for (var i = 0; i < competencies.length; i++) {
                    f.addCompetency(competencies[i].shortId());
                }
                me.repo.saveTo(f, function(success) {
                    me.importFile.splice(0, 1);
                    if (me.importFile.length > 0) {
                        me.firstImport = false;
                        me.analyzeImportFile();
                    } else {
                        var appStore = useAppStore();
                        appStore.setImportFramework(f);
                        useEditorStore().setFramework(f);
                        me.importSuccess();
                        me.spitEvent("importFinished", f.shortId(), "importPage");
                    }
                }, function(failure) {
                    var appStore = useAppStore();
                    appStore.setImportStatus(failure);
                    appStore.setImportTransition('process');
                    appStore.addImportError(failure);
                });
            },
            function(failure) {
                var appStore = useAppStore();
                appStore.setImportStatus(failure);
                appStore.setImportTransition('process');
                appStore.addImportError(failure);
            },
            function(increment) {
                useAppStore().setImportStatus(increment.competencies + "/" + me.competencyCount + " competencies imported.");
            }, me.repo);
        },
        /**
         * Builds the framework, competencies and narrows relations of the ASN file read by
         * ASNImport.analyzeFile. cass-editor#716: ASNImport.importCompetencies keeps only the name,
         * description and id, so the objects are built here with every ASN field (src/utils/asn.js).
         */
        asnImportObjects: function(owner) {
            const server = this.repo.selectedServer;
            const addOwner = (o) => {
                if (owner != null) o.addOwner(owner.ppk.toPk());
            };
            const framework = new EcFramework();
            Object.assign(framework, asnDocumentFields(ASNImport.jsonFramework));
            framework.id = ASNImport.frameworkUrl;
            framework.competency = [];
            framework.relation = [];
            addOwner(framework);
            const competencies = [];
            for (const key in ASNImport.jsonCompetencies) {
                const c = new EcCompetency();
                Object.assign(c, asnStatementFields(ASNImport.jsonCompetencies[key]));
                c.id = key;
                addOwner(c);
                framework.addCompetency(c.shortId());
                competencies.push(c);
            }
            const relations = asnNarrowsPairs(ASNImport.jsonCompetencies, (id) => EcRemoteLinkedData.trimVersionFromUrl(id)).map(([source, target]) => {
                const r = new EcAlignment();
                r.generateId(server);
                r.source = source;
                r.target = target;
                r.relationType = EcAlignment.NARROWS;
                addOwner(r);
                framework.addRelation(r.shortId());
                return r;
            });
            return {framework, competencies, relations};
        },
        importAsn: function() {
            let me = this;
            var appStore = useAppStore();
            appStore.setImportTransition('process');
            let objects;
            try {
                objects = me.asnImportObjects(EcIdentityManager.default.ids[0]);
            } catch (e) {
                appError(e);
                appStore.addImportError("Could not read the ASN file: " + (e?.message ?? e));
                return;
            }
            const f = objects.framework;
            const all = [f].concat(objects.competencies).concat(objects.relations);
            appStore.setImportStatus("Saving " + all.length + " objects.");
            me.repo.multiput(all, function() {
                var appStore = useAppStore();
                me.importFile.splice(0, 1);
                if (me.importFile.length > 0) {
                    me.firstImport = false;
                    me.analyzeImportFile();
                } else {
                    appStore.setImportFramework(f);
                    useEditorStore().setFramework(f);
                    me.importSuccess();
                    me.spitEvent("importFinished", f.shortId(), "importPage");
                }
            }, function(failure) {
                var appStore = useAppStore();
                appStore.setImportTransition('process');
                appStore.addImportError(failure);
            });
        },
        importCtdlAsnCsv: function() {
            let ceo = null;
            if (EcIdentityManager.default.ids.length > 0) {
                ceo = EcIdentityManager.default.ids[0]; 
            }
            let me = this;
            var appStore = useAppStore();
            appStore.setImportAllowCancel(true);
            let skip = appStore.importSkip;

            // Define validation rules based on import type
            var validationRules = null;
            if (this.queryParams.ceasnDataFields === 'true') {
                if (me.importFileType === 'collectioncsv') {
                    // Validation rules for Collections
                    validationRules = {
                        requiredProps: {
                            "ceterms:Collection": ["@id", "ceasn:name", "ceasn:description", "ceasn:inLanguage", "ceterms:ownedBy"],
                            "ceasn:Competency": ["@id", "ceasn:competencyText"]
                        },
                        hierarchyRules: {
                            "ceterms:Collection": {
                                requiredProperties: ["ceterms:hasMember"],
                                childProperties: ["ceterms:isMemberOf"],
                                errorMessage: "CSV must contain at least one of: ceterms:hasMember (for collection level) or ceterms:isMemberOf (for competency level)"
                            }
                        },
                        validateHierarchy: true,
                        urlRules: this.getRegistryUrlRules(REGISTRY_URL_FIELDS.collection)
                    };
                } else {
                    // Validation rules for Frameworks
                    validationRules = {
                        requiredProps: {
                            "ceasn:CompetencyFramework": ["@id", "ceasn:name", "ceasn:description", "ceasn:inLanguage", "ceasn:publisher"],
                            "ceasn:Competency": ["@id", "ceasn:competencyText"]
                        },
                        hierarchyRules: {
                            "ceasn:CompetencyFramework": {
                                requiredProperties: ["ceasn:hasTopChild"],
                                childProperties: ["ceasn:isPartOf", "ceasn:isTopChildOf"],
                                errorMessage: "CSV must contain at least one of: ceasn:hasTopChild (for framework level) or ceasn:isPartOf/ceasn:isTopChildOf (for competency level)"
                            }
                        },
                        validateHierarchy: true,
                        urlRules: this.getRegistryUrlRules(REGISTRY_URL_FIELDS.framework)
                    };
                }
            }

            CTDLASNCSVImport.importFrameworksAndCompetencies(me.repo, me.importFile[0], function(frameworks, competencies, relations) {
                var appStore = useAppStore();
                appStore.setImportAllowCancel(false);
                for (var i = 0; i < frameworks.length; i++) {
                    if (me.queryParams.ceasnDataFields === true) {
                        if (frameworks[i]["schema:inLanguage"] == null || frameworks[i]["schema:inLanguage"] === undefined) {
                            me.setDefaultLanguage();
                            frameworks[i]["schema:inLanguage"] = useEditorStore().defaultLanguage;
                        }
                    }
                }
                var all = frameworks.concat(competencies).concat(relations);
                appStore.setImportStatus("Saving " + all.length + " objects.");
                me.repo.multiput(all, function() {
                    var appStore = useAppStore();
                    var editorStore = useEditorStore();
                    for (var i = 0; i < frameworks.length; i++) {
                        appStore.setImportFramework(frameworks[i]);
                        editorStore.setFramework(frameworks[i]);
                        me.spitEvent("importFinished", frameworks[i].shortId(), "importPage");
                    }
                    me.importFile.splice(0, 1);
                    if (me.importFile.length > 0) {
                        me.firstImport = false;
                        me.analyzeImportFile();
                    } else {
                        if (frameworks.length === 1) {
                            me.importSuccess();
                        } else {
                            // If multiple frameworks uploaded, go to list instead of the last framework in the spreadsheet
                            appStore.setSortResults({
                                id: 'dateCreated',
                                label: 'created date'
                            });
                            if (me.importFileType === 'ctdlasncsv') {
                                me.$router.push({name: "frameworks"});
                            } else {
                                me.$router.push({name: "collections"});
                            }
                        }
                    }
                }, function(failure) {
                    me.handleImportErrors(failure);
                });
            }, function(failure) {
                me.handleImportErrors(failure);
            }, ceo, this.queryParams.newObjectEndpoint ? this.queryParams.newObjectEndpoint : null, EcIdentityManager.default, me.importFileType === 'collectioncsv', skip, validationRules,
            this.queryParams.ceasnDataFields === 'true' ? [
                checkDuplicateCtidsInFrameworks,
                checkDuplicateCtidsInConceptSchemes,
                checkCtidCollisionsWithFrameworksAndConceptSchemes,
                checkFrameworkCtidCollisions
            ] : null);
        },
        importPdf: function() {
            var me = this;
            var appStore = useAppStore();
            appStore.setImportStatus('importing framework...');
            var formData = new FormData();
            formData.append(me.importFile[0].name, me.importFile[0]);
            appStore.setImportStatus('importing file...');
            EcRemote.postExpectingString(
                "https://t3.cassproject.org/service/parse/",
                "docx",
                formData,
                function(s) {
                    var d = s;
                    if (d == null) {
                        var appStore = useAppStore();
                        appStore.setImportStatus(s);
                        appStore.setImportTransition('process');
                        appStore.addImportError(s);
                        return;
                    }
                    var uuid = new UUID(3, "nil", d.name).format();
                    var f = new EcFramework();
                    var appStore = useAppStore();
                    appStore.setImportStatus('looking for existing framework...');
                    if (me.queryParams && me.queryParams.newObjectEndpoint) {
                        f.id = me.queryParams.newObjectEndpoint + uuid;
                    } else {
                        f.assignId(me.repo.selectedServer, uuid);
                    }
                    me.repo.search("(@id:\"" + f.shortId() + "\") AND (@type:Framework)", function() {}, function(frameworks) {
                        appLog(frameworks);
                        var appStore = useAppStore();
                        appStore.setImportStatus('looking for existing framwork...');
                        if (frameworks.length > 0) {
                            appStore.setImportStatus('framework found...');
                            me.showModal('duplicate', d);
                        } else {
                            appStore.setImportStatus('no match, saving new framework...');
                            me.savePdfImport(d);
                        } /* TO DO - ERROR HANDLING HERE */
                    }, function(error) {
                        var appStore = useAppStore();
                        appStore.setImportStatus(error);
                        appStore.setImportTransition('process');
                        appStore.addImportError(error);
                    });
                },
                /* TO DO - ERROR HANDLING HERE */
                function(error) {
                    appLog("error here");
                    if (error === "") {
                        error = "Server unresponsive.";
                    }
                    var appStore = useAppStore();
                    appStore.setImportStatus(error);
                    appStore.setImportTransition('process');
                    appStore.addImportError(error);
                }
            );
            appStore.setImportTransition('process');
            appStore.setImportStatus('processing file...');
        },
        savePdfImport: function(d, newName) {
            var me = this;
            var appStore = useAppStore();
            appStore.setImportStatus('saving file...');
            var toSave = [];
            var f = new EcFramework();
            var name = newName || d.name;
            if (name) {
                f.setName(name);
            } else {
                f.setName("Unknown Name");
            }
            if (d.description && d.description !== "") {
                f.setDescription(d.description);
            }
            var uuid = new UUID(3, "nil", name).format();
            if (me.queryParams && me.queryParams.newObjectEndpoint) {
                f.id = me.queryParams.newObjectEndpoint + uuid;
            } else {
                f.assignId(me.repo.selectedServer, uuid);
            }
            f.competency = [];
            f.relation = [];
            f.level = [];
            f["schema:dateCreated"] = new Date().toISOString();
            toSave.push(f);
            appLog("d", d);
            appLog("message: ", JSON.parse(f.toJson()));
            var cs = {};
            if (!d.competencies) {
                appStore.setImportStatus("Error importing competencies.");
                appStore.setImportTransition('process');
                appStore.addImportError("Error importing competencies, no competencies found in file.");
                return;
            }
            me.detailsDetected.competencies = d.competencies.length;
            for (var i = 0; i < d.competencies.length; i++) {
                var c = new EcCompetency();
                if (me.queryParams && me.queryParams.newObjectEndpoint) {
                    c.id = me.queryParams.newObjectEndpoint + d.competencies[i].id;
                } else {
                    c.assignId(me.repo.selectedServer, d.competencies[i].id);
                }
                cs[d.competencies[i].id] = c.shortId();
                if (d.competencies[i].name != null) {
                    c.setName(d.competencies[i].name.trim());
                } else {
                    c.setName("Unknown name");
                }
                if (d.competencies[i].name !== d.competencies[i].description && d.competencies[i].description) {
                    c.setDescription(d.competencies[i].description.trim()); 
                }
                if (d.competencies[i]["ceasn:codedNotation"] != null) {
                    c["ceasn:codedNotation"] = d.competencies[i]["ceasn:codedNotation"];
                }
                if (d.competencies[i]["ceasn:altCodedNotation"] != null) {
                    c["ceasn:altCodedNotation"] = d.competencies[i]["ceasn:altCodedNotation"];
                }
                f.addCompetency(c.shortId());
                toSave.push(c);
            }
            for (var i = 0; i < d.relation.length; i++) {
                var c = new EcAlignment();
                if (me.queryParams && me.queryParams.newObjectEndpoint) {
                    c.generateShortId(this.queryParams.newObjectEndpoint);
                } else {
                    c.assignId(me.repo.selectedServer, d.relation[i].source + "_" + d.relation[i].relationType + "_" + d.relation[i].target);
                }
                c.source = cs[d.relation[i].source];
                c.target = cs[d.relation[i].target];
                c.relationType = d.relation[i].relationType;
                if (c.source !== undefined && c.target !== undefined) {
                    f.addRelation(c.shortId());
                    toSave.push(c);
                } else {
                    appLog(JSON.parse(c.toJson()));
                }
            }
            me.repo.multiput(toSave, function() {
                var appStore = useAppStore();
                var editorStore = useEditorStore();
                appStore.setImportFramework(f);
                editorStore.setFramework(f);
                editorStore.setT3Profile(true);
                appStore.setImportStatus("");
                me.importSuccess();
            }, function(error) {
                var appStore = useAppStore();
                appStore.setImportStatus(error);
                appStore.setImportTransition('process');
                appStore.addImportError(error);
            });
            appStore.setImportTransition('process');
            appStore.setImportStatus('saving import...');
        },
        importCsv: function() {
            var file = this.importFile[0];
            var relations = this.csvRelationFile;
            var identity = EcIdentityManager.default.ids[0];
            var endpoint = this.queryParams.newObjectEndpoint == null ? this.repo.selectedServer : this.queryParams.newObjectEndpoint;

            var f = new EcFramework();
            if (identity != null) {
                f.addOwner(identity.ppk.toPk()); 
            }
            if (this.queryParams.newObjectEndpoint !== null && this.queryParams.newObjectEndpoint !== undefined) {
                f.generateShortId(endpoint);
            } else {
                f.generateId(endpoint);
            }
            f["schema:dateCreated"] = new Date().toISOString();
            f.setName(this.importFrameworkName);
            f.setDescription(this.importFrameworkDescription);
            let me = this;
            useAppStore().setImportAllowCancel(true);
            CSVImport.importCompetencies(
                file,
                endpoint,
                identity,
                this.importCsvColumnName ? this.importCsvColumnName.index : -1,
                this.importCsvColumnDescription ? this.importCsvColumnDescription.index : -1,
                this.importCsvColumnScope ? this.importCsvColumnScope.index : -1,
                this.importCsvColumnId ? this.importCsvColumnId.index : -1,
                relations,
                this.importCsvColumnSource ? this.importCsvColumnSource.index : -1,
                this.importCsvColumnRelationType ? this.importCsvColumnRelationType.index : -1,
                this.importCsvColumnTarget ? this.importCsvColumnTarget.index : -1,
                function(competencies, alignments) {
                    var appStore = useAppStore();
                    appStore.setImportAllowCancel(false);
                    f.competency = [];
                    f.relation = [];
                    for (var i = 0; i < competencies.length; i++) {
                        f.competency.push(competencies[i].shortId());
                    }
                    for (var i = 0; i < alignments.length; i++) {
                        f.relation.push(alignments[i].shortId());
                    }
                    me.repo.saveTo(f, function(success) {
                        me.importFile.splice(0, 1);
                        if (me.importFile.length > 0) {
                            me.firstImport = false;
                            me.analyzeImportFile();
                        } else {
                            var appStore = useAppStore();
                            appStore.setImportFramework(f);
                            useEditorStore().setFramework(f);
                            me.importSuccess();
                            me.spitEvent("importFinished", f.shortId(), "importPage");
                        }
                    }, function(failure) {
                        var appStore = useAppStore();
                        appStore.setImportTransition('process');
                        appStore.addImportError(failure);
                    });
                },
                function(failure) {
                    var appStore = useAppStore();
                    appStore.setImportStatus(failure);
                    appStore.setImportTransition('process');
                    appStore.addImportError(failure);
                },
                function(increment) {
                    if (increment.relations != null && increment.relations !== undefined) {
                        useAppStore().setImportStatus(increment.relations + "/" + me.relationCount + " relations imported.");
                    } else if (increment.competencies != null && increment.competencies !== undefined) {
                        useAppStore().setImportStatus(increment.competencies + "/" + me.competencyCount + " competencies imported.");
                    } else {
                        useAppStore().setImportStatus("Importing...");
                    }
                }, false, me.repo);
        },
        /**
         * Import CTDL-ASN JSON-LD file
         * 
         * Converts embedded structures to @graph before sending to backend.
         * This works around backend limitation that only accepts @graph format.
         * 
         * @param {Object} importData - Optional pre-loaded data (for URL imports)
         * @returns {Promise} Resolves when import completes
         */
        importJsonLd: function(importData) {
            return new Promise((resolve, reject) => {
                var appStore = useAppStore();
                appStore.setImportTransition('process');
                let me = this;

                // Sends the file's JSON-LD to the server, after converting an embedded structure to @graph
                var sendData = function(jsonData) {
                    // CTDL-ASN Import Fix: Convert embedded to @graph before sending to backend
                    var convertedData = me.convertToGraphStructure(jsonData);
                    var formData = new FormData();
                    formData.append('data', JSON.stringify(convertedData));
                    var identity = EcIdentityManager.default.ids[0];
                    if (identity != null) {
                        formData.append('owner', identity.ppk.toPk().toPem());
                    }
                    appStore.setImportAllowCancel(true);
                    appStore.setImportFramework(null);
                    EcRemote.postInner(me.repo.selectedServer, "ctdlasn", formData, null, async function(data) {
                        var appStore = useAppStore();
                        appStore.setImportAllowCancel(false);
                        var framework;
                        if (EcRepository.cache) {
                            delete EcRepository.cache[data];
                        }
                        if (me.conceptMode || me.progressionMode) {
                            framework = await EcConceptScheme.get(data);
                        } else {
                            framework = await EcFramework.get(data);
                            appStore.setImportFramework(framework);
                        }
                        useEditorStore().setFramework(framework);
                        appStore.setImportFramework(framework);
                        me.spitEvent("importFinished", framework.shortId(), "importPage");
                        if (me.importFile != null) {
                            me.importFile.splice(0, 1);
                        }
                        if (me.importFile && me.importFile.length > 0) {
                            me.firstImport = false;
                            me.analyzeImportFile();
                        } else {
                            me.importSuccess();
                            resolve();
                        }
                    }, function(failure) {
                        var appStore = useAppStore();
                        appStore.setImportTransition('process');
                        appStore.setImportStatus("Import failed. Check your import file for any errors.");
                        appLog(failure.statusText);
                        appStore.addImportError(failure);
                        reject(failure.statusText);
                    }).catch((err) => {
                        var appStore = useAppStore();
                        appStore.setImportTransition('process');
                        appStore.setImportStatus("Import failed. Check your import file for any errors.");
                        appLog(err);
                        appStore.addImportError(err);
                        reject(err);
                    });
                };

                if (importData != null && importData !== undefined) {
                    // URL import - data already parsed
                    sendData(importData);
                } else {
                    // File upload - read and parse it first, so an embedded structure can be converted too
                    var file = this.importFile[0];
                    var reader = new FileReader();
                    reader.onload = function(e) {
                        var jsonData;
                        try {
                            jsonData = JSON.parse(e.target.result);
                        } catch (error) {
                            appStore.setImportTransition('process');
                            appStore.addImportError("Failed to parse JSON file: " + error);
                            reject(new Error("Failed to parse JSON file: " + error));
                            return;
                        }
                        sendData(jsonData);
                    };
                    reader.onerror = function() {
                        appStore.setImportTransition('process');
                        appStore.addImportError("Failed to read file");
                        reject(new Error("Failed to read file"));
                    };
                    reader.readAsText(file, "UTF-8");
                }
                if (me.conceptMode || me.progressionMode) {
                    if (me.importFileType === 'ctdlasnjsonldprogression') {
                        appStore.setImportStatus("Importing Progression Model");
                    } else {
                        if (me.queryParams.ceasnDataFields === 'true') {
                            appStore.setImportStatus("Importing Concept Scheme");
                        } else {
                            appStore.setImportStatus("Importing Taxonomy");
                        }
                    }
                } else {
                    if (me.importFileType === 'ctdlasnjsonldcollection') {
                        appStore.setImportStatus('Importing Collection');
                    } else {
                        appStore.setImportStatus('Importing Framework');
                    }
                }
            });
        },
        importCtdlAsnConceptCsv: function() {
            var me = this;
            var ceo = null;
            if (EcIdentityManager.default.ids.length > 0) {
                ceo = EcIdentityManager.default.ids[0];
            }
            var appStore = useAppStore();
            appStore.setImportStatus('process');
            appStore.setImportAllowCancel(true);

            // Define validation rules based on import type
            var validationRules = null;
            if (this.queryParams.ceasnDataFields === 'true') {
                if (me.importFileType === 'progressioncsv') {
                    // Validation rules for Progression Models
                    validationRules = {
                        requiredProps: {
                            "asn:ProgressionModel": ["@id", "ceasn:name", "ceasn:description", "ceasn:inLanguage", "ceasn:publicationStatusType", "ceasn:publisher"],
                            "asn:ProgressionLevel": ["@id", "skos:prefLabel"]
                        },
                        hierarchyRules: {
                            "asn:ProgressionModel": {
                                requiredProperties: ["skos:hasTopConcept"],
                                childProperties: ["ceasn:inProgressionModel"],
                                errorMessage: "CSV must contain at least one of: skos:hasTopConcept (for Progression Model level) or ceasn:inProgressionModel (for progression level)"
                            }
                        },
                        validateHierarchy: true,
                        urlRules: this.getRegistryUrlRules(REGISTRY_URL_FIELDS.progressionModel)
                    };
                } else {
                    // Validation rules for Concept Schemes
                    validationRules = {
                        requiredProps: {
                            "skos:ConceptScheme": ["@id", "ceasn:name", "ceasn:description", "ceasn:inLanguage", "ceasn:publicationStatusType", "ceasn:publisher"],
                            "skos:Concept": ["@id", "skos:prefLabel"]
                        },
                        hierarchyRules: {
                            "skos:ConceptScheme": {
                                requiredProperties: ["skos:hasTopConcept"],
                                childProperties: ["skos:inScheme", "skos:topConceptOf"],
                                errorMessage: "CSV must contain at least one of: skos:hasTopConcept (for Concept Scheme level) or skos:inScheme (for concept level)"
                            }
                        },
                        validateHierarchy: true,
                        urlRules: this.getRegistryUrlRules(REGISTRY_URL_FIELDS.conceptScheme)
                    };
                }
            }

            CTDLASNCSVConceptImport.importFrameworksAndCompetencies(me.repo, me.importFile[0], function(frameworks, competencies) {
                var appStore = useAppStore();
                appStore.setImportAllowCancel(false);
                if (me.queryParams.ceasnDataFields === 'true') {
                    for (var i = 0; i < frameworks.length; i++) {
                        if (frameworks[i]["dcterms:language"] == null || frameworks[i]["dcterms:language"] === undefined) {
                            me.setDefaultLanguage();
                            frameworks[i]["dcterms:language"] = useEditorStore().defaultLanguage;
                        }
                    }
                }
                if (me.importFileType === "progressioncsv") {
                    for (var i = 0; i < frameworks.length; i++) {
                        frameworks[i]["subType"] = "Progression";
                    }
                    for (var i = 0; i < competencies.length; i++) {
                        competencies[i]["subType"] = "Progression";
                    }
                }
                var all = frameworks.concat(competencies);
                appStore.setImportStatus("Saving " + all.length + " objects.");
                me.repo.multiput(all, function() {
                    var editorStore = useEditorStore();
                    var appStore = useAppStore();
                    for (var i = 0; i < frameworks.length; i++) {
                        me.spitEvent("importFinished", frameworks[i].shortId(), "importPage");
                    }
                    editorStore.setFramework(frameworks[0]);
                    appStore.setImportFramework(frameworks[0]);
                    me.importSuccess();
                }, function(failure) {
                    var appStore = useAppStore();
                    appStore.setImportTransition('process');
                    appStore.addImportError("Failed to save: " + failure);
                    appError(failure);
                });
            }, function(failure) {
                me.handleImportErrors(failure);
                appError(failure);
            }, ceo, this.queryParams.newObjectEndpoint ? this.queryParams.newObjectEndpoint : null, EcIdentityManager.default, me.importFileType === 'progressioncsv', validationRules,
            this.queryParams.ceasnDataFields === 'true' ? [
                checkDuplicateCtidsInFrameworks,
                checkDuplicateCtidsInConceptSchemes,
                checkCtidCollisionsWithFrameworksAndConceptSchemes,
                checkFrameworkCtidCollisions
            ] : null);
        },
        importFromFile: function() {
            let me = this;
            try {
                const fileType = useAppStore().importFileType;
                appLog(fileType);
                var appStore = useAppStore();
                appStore.setImportTransition('process');
                if (fileType === "csv") {
                    me.importCsv();
                } else if (fileType === "ctdlasncsv" || fileType === "collectioncsv") {
                    me.importCtdlAsnCsv();
                } else if (fileType === "conceptcsv" || fileType === "progressioncsv") {
                    me.importCtdlAsnConceptCsv();
                } else if (fileType === "ctdlasnjsonld" || fileType === "ctdlasnjsonldprogression" || fileType === "ctdlasnjsonldcollection") {
                    // Failures are already shown as import errors by importJsonLd.
                    me.importJsonLd().catch(appLog);
                } else if (fileType === "asn") {
                    me.importAsn();
                } else if (fileType === "pdf") {
                    me.importPdf();
                } else if (fileType === "medbiq") {
                    me.importMedbiq();
                } else {
                    appLog("unsupported file type");
                    let error = "Unsupported file type" + fileType;
                    appStore.addImportError(error);
                    appStore.setImportTransition('process');
                }
            } catch (error) {
                appLog("error during importFromFile", error);
                var appStore = useAppStore();
                appStore.addImportError(error);
                appStore.setImportTransition('process');
            }
        },
        parseText: function() {
            var me = this;
            if (EcIdentityManager.default.ids != null && EcIdentityManager.default.ids.length > 0) {
                this.importFramework.addOwner(EcIdentityManager.default.ids[0].ppk.toPk());
            }
            if (this.queryParams.newObjectEndpoint !== null && this.queryParams.newObjectEndpoint !== undefined) {
                this.importFramework.generateShortId(this.queryParams.newObjectEndpoint);
            } else {
                this.importFramework.generateId(this.repo.selectedServer);
            }
            this.importFramework.name = useAppStore().importFrameworkName;
            this.importFramework["schema:dateCreated"] = new Date().toISOString();
            this.importFramework["schema:dateModified"] = new Date().toISOString();
            var toSave = [this.importFramework];
            for (var i = 0; i < this.importFramework.competency.length; i++) {
                var comp = EcRepository.cache[this.importFramework.competency[i]];
                if (EcIdentityManager.default.ids != null && EcIdentityManager.default.ids.length > 0) {
                    comp.addOwner(EcIdentityManager.default.ids[0].ppk.toPk());
                }
                toSave.push(comp);
            }
            if (this.importFramework.relation) {
                for (var i = 0; i < this.importFramework.relation.length; i++) {
                    var relation = EcRepository.cache[this.importFramework.relation[i]];
                    if (EcIdentityManager.default.ids != null && EcIdentityManager.default.ids.length > 0) {
                        relation.addOwner(EcIdentityManager.default.ids[0].ppk.toPk());
                    }
                    toSave.push(relation);
                }
            }
            this.repo.multiput(toSave, function() {
                me.spitEvent("importFinished", me.importFramework.shortId(), "importPage");
                useEditorStore().setFramework(me.importFramework);
                me.$router.push({name: "framework", params: {frameworkId: me.importFramework.shortId()}});
            }, function(failure) {
                appLog("failure", failure);
                var appStore = useAppStore();
                appStore.addImportError(failure);
                appStore.setImportTransition('process');
            });
        },
        showImportModal: function(type) {
            let modalObject = {
                component: 'SupportedImportDetails',
                documentContent: type
            };
            useAppStore().openModal(modalObject);
        },
        importFromUrl: function() {
            return new Promise((resolve, reject) => {
                let me = this;
                let error = {
                    message: "Unable to import from the URL source provided.",
                    details: ""
                };
                if (!this.isValidUrl(this.importUrl)) {
                    error.details = "The URL provided is not valid.";
                    var appStore = useAppStore();
                    appStore.addImportError(error.details);
                    appStore.setImportTransition('upload');
                    me.showModal('error', error);
                    reject(error.details);
                    return;
                }
                EcRemote.getExpectingString(this.importUrl, null, function(result) {
                    var graph = result["@graph"];
                    if (graph != null) {
                        const urlErrors = me.getJsonLdRegistryUrlErrors(graph);
                        if (urlErrors.length > 0) {
                            me.handleImportErrors(urlErrors);
                            reject(urlErrors.join("\n"));
                            return;
                        }
                        var id = graph[0]["@id"];
                        if (id) {
                            me.repo.search("(@id:\"" + id + "\") AND (@type:Framework)", function() {}, function(frameworks) {
                                appLog(frameworks);
                                if (frameworks.length > 0) {
                                    useAppStore().setImportStatus('framework found...');
                                    if (me.importType === 'url') {
                                        me.showModal('duplicateOverwriteOnly', [result, frameworks[0]]);
                                        resolve();
                                    }
                                } else {
                                    useAppStore().setImportStatus('no match, saving new framework...');
                                    me.importJsonLd(result).then(resolve).catch(reject);
                                } /* TO DO - ERROR HANDLING HERE */
                            }, function(failure) {
                                error.details = failure;
                                var appStore = useAppStore();
                                appStore.setImportStatus(failure);
                                appStore.setImportTransition('process');
                                appStore.addImportError(failure);
                                me.showModal('error', error);
                                reject(error.details);
                            });
                        } else {
                            me.importJsonLd(result).then(resolve).catch(reject);
                        }
                    } else {
                        error.details = "URL must have an '@graph' field at the top level.";
                        var appStore = useAppStore();
                        appStore.addImportError(error.details);
                        appStore.setImportTransition('process');
                        me.showModal('error', error);
                        reject(error.details);
                        return;
                    }
                    if (graph[0]["@type"].indexOf("Concept") !== -1) {
                        if (me.ceasnDataFields === 'true') {
                            error.details = "Competency Editor cannot be used to import concept schemes.";
                        } else {
                            error.details = "Competency Editor cannot be used to import taxonomies.";
                        }
                        var appStore = useAppStore();
                        appStore.addImportError(error.details);
                        appStore.setImportTransition('process');
                        me.showModal('error', error);
                        reject(error.details);
                    }
                }, function(failure) {
                    if (!failure) {
                        var appStore = useAppStore();
                        appStore.addImportError(error.message);
                        appStore.setImportTransition('upload');
                        me.showModal('error', error);
                    } else {
                        error.details = failure;
                        var appStore = useAppStore();
                        appStore.addImportError(failure);
                        appStore.setImportTransition('upload');
                        me.showModal('error', error);
                    }
                    reject(error.message || error.failure);
                });
            });
        },
        isValidUrl(s) {
            try {
                let u = new URL(s);
            } catch (e) {
                return false;
            }
            return true;
        },
        scrollFunction(e) {
            let documentObject = document.getElementsByClassName('parent-object');
            let scrollValue = e.target.scrollTop;
            if (scrollValue !== 0) {
                this.parentObjectClass = 'parent-object scrolled';
            } else {
                this.parentObjectClass = 'parent-object';
            }
        }
    },
    watch: {
        importType: function(val) {
            this.caseDocs = [];
            this.clearImport();
        },
        importTransition: function(val) {
            if (val === 'processFiles') {
                return this.uploadFiles(this.importFile);
            } else if (val === 'uploadCsv' || val === 'uploadMedbiq' || val === 'uploadOtherNonPdf') {
                this.importFromFile();
            }
        },
        importText: function(newText, oldText) {
            var me = this;
            TabStructuredImport.importCompetencies(
                newText,
                this.queryParams.newObjectEndpoint ? this.queryParams.newObjectEndpoint : this.repo.selectedServer,
                EcIdentityManager.default.ids[0],
                function(competencies, relations) {
                    var appStore = useAppStore();
                    appStore.setImportTransition('light');
                    let feedback = competencies.length + " competencies and " + relations.length + " relations.";
                    appStore.setImportStatus(feedback);
                    var f = new EcFramework();
                    appStore.setImportFramework(null);
                    for (var i = 0; i < competencies.length; i++) {
                        // TabStructuredImport uses each line's leading spaces/tabs for the hierarchy
                        // but keeps them in the name; the indentation is not part of the name.
                        let name = competencies[i].getName();
                        if (typeof name === 'string' && name !== name.trim()) {
                            competencies[i].setName(name.trim());
                        }
                        EcRepository.cache[competencies[i].shortId()] = competencies[i];
                        f.addCompetency(competencies[i].shortId());
                    }
                    for (var i = 0; i < relations.length; i++) {
                        EcRepository.cache[relations[i].shortId()] = relations[i];
                        f.addRelation(relations[i].shortId());
                    }
                    if (me.importFrameworkName) {
                        f.name = me.importFrameworkName;
                    }
                    me.$nextTick(function() {
                        var appStore = useAppStore();
                        appStore.setImportFramework(f);
                        useEditorStore().setFramework(f);
                    });
                }, function(status) {
                    useAppStore().setImportStatus(status);
                },
                appError,
                this.repo,
                false);
        },
        importFrameworkName: function() {
            if (this.importType === "text" && this.importFramework) {
                let framework = this.importFramework;
                framework.name = this.importFrameworkName;
                useEditorStore().setChangedObject("update");
                useAppStore().setImportFramework(framework);
            }
        },
        importFramework: function() {
            if (this.importFramework && !this.conceptMode && !this.progressionMode && (!this.importFramework.competency || this.importFramework.competency === 0)) {
                this.hierarchyIsdoneLoading = true;
            }
        }
    }
};
