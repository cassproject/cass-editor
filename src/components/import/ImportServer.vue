<template>
    <div
        id="import-from-server"
        class="columns is-mobile">
        <div class="column is-12">
            <div class="container py-6">
                <slot name="import-server-title">
                    <p>Nothing send from import.vue</p>
                </slot>
                <div class="columns is-multiline">
                    <div class="column is-12">
                        <ImportTabs />
                    </div>
                    <div
                        class="column is-12"
                        v-if="importTransition !== 'preview' && importTransition !== 'light'">
                        <!-- server input -->
                        <div
                            class="remote-server">
                            <template v-if="importTransition === 'upload'">
                                <div
                                    v-for="item in serverDetails"
                                    :key="item"
                                    class="field">
                                    <label class="label">
                                        {{ item.label }}
                                    </label>
                                    <div class="field">
                                        <div class="control is-expanded">
                                            <input
                                                class="input is-large"
                                                v-model="importServerUrl"
                                                type="url">
                                        </div>
                                    </div>
                                    <div
                                        class="field"
                                        v-if="!conceptMode">
                                        <div class="buttons is-right">
                                            <button
                                                class="button is-large is-outlined is-primary"
                                                :disabled="!importServerUrl"
                                                @click="connectCaseEndpoint">
                                                <span class="icon">
                                                    <i class="fas fa-network-wired" />
                                                </span>
                                                <span>
                                                    connect to CASE endpoint
                                                </span>
                                            </button>
                                        </div>
                                    </div>
                                    <div class="field">
                                        <div class="buttons is-right">
                                            <button
                                                class="button is-large is-outlined is-primary"
                                                :disabled="!importServerUrl"
                                                @click="connectCassEndpoint">
                                                <span class="icon">
                                                    <i class="fas fa-network-wired" />
                                                </span>
                                                <span>
                                                    connect to CaSS endpoint
                                                </span>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                                <div class="py-4">
                                    <h3 class="title is-size-5">
                                        Looking for an example? Try out an example from the <a @click="importServerUrl='https://opensalt.net'">OpenSalt.net endpoint</a> to test the workflow.
                                    </h3>
                                </div>
                            <!--<div class="column is-12">
                                    <div
                                        class="button is-dark is-small"
                                        @click="importServerUrl='https://opensalt.net'">
                                        Use OpenSalt.net
                                    </div>
                                </div>-->
                            </template>
                            <div
                                v-if="importTransition === 'connectToServer'"
                                class="section has-text-centered">
                                <span class="icon is-large">
                                    <i class="fa fa-spinner fa-pulse fa-2x" />
                                </span>
                            </div>
                            <div
                                v-else-if="(importTransition === 'process' || importTransition === 'info') && importErrors.length === 0"
                                class="column">
                                <div class="section has-text-centered">
                                    <span
                                        class="icon is-large"
                                        v-if="importTransition === 'process'">
                                        <i class="fa fa-spinner fa-pulse fa-2x" />
                                    </span>
                                </div>
                                <div class="section">
                                    <p
                                        class="is-size-6">
                                        {{ importStatus }}
                                    </p>
                                </div>
                            </div>
                            <!-- import errors -->
                            <div
                                v-else-if="importErrors.length > 0"
                                class="column has-text-danger">
                                <ul>
                                    <li
                                        class="is-size-6"
                                        v-for="(error, index) in importErrors"
                                        :key="index">
                                        <span class="">
                                            <span class="icon">
                                                <i class="fa fa-times" />
                                            </span>
                                            {{ error }}
                                        </span>
                                    </li>
                                    <li />
                                </ul>
                                <div class="buttons is-centered">
                                    <button type="button"
                                        @click="cancelImport()"
                                        class="button is-primary">
                                        <span class="icon">
                                            <i class="fa fa-redo" />
                                        </span>
                                        <span>start over</span>
                                    </button>
                                </div>
                            </div>
                            <!-- HANDLE CASE DOCS -->
                            <div
                                class=""
                                v-if="caseDocs.length">
                                <h3 class="subtitle has-text-weight-bold is-size-4">
                                    Found Frameworks
                                </h3>
                                <p>
                                    Select the framework you would like to import.
                                </p>
                                <div
                                    class="field is-grouped"
                                    v-for="doc in caseDocs"
                                    :key="doc.id">
                                    <input
                                        class="is-checkradio is-small"
                                        type="checkbox"
                                        :checked="doc.checked"
                                        :id="'check' + doc.id"
                                        :name="'check' + doc.id"
                                        v-model="doc.checked"
                                        v-if="!doc.loading && !doc.success && !doc.error">

                                    <label
                                        class="label"
                                        :for="'check' + doc.id">{{ doc.name }}</label>
                                    <span class="icon is-pulled-right">
                                        <i
                                            class="fa fa-spinner fa-pulse"
                                            v-if="doc.loading" />
                                        <i
                                            class="fa fa-exclamation-triangle"
                                            v-else-if="doc.error" />
                                        <i
                                            class="fa fa-check"
                                            v-else-if="doc.success" />

                                    </span>
                                </div>
                                <div class="buttons is-right">
                                    <button type="button"
                                        class="button is-outlined is-dark"
                                        @click="cancelImport">
                                        Cancel
                                    </button>
                                    <button type="button"
                                        v-if="importTransition !== 'importingCaseFrameworks'"
                                        class="button is-outlined is-primary"
                                        @click="importCaseDocs()">
                                        Import
                                    </button>
                                </div>
                            </div>
                            <!-- HANDLE CASS DOCS -->
                            <div
                                class="cass__import--cass"
                                v-if="cassDirectories.length || cassFrameworks.length || cassTaxonomies.length">
                                <div class="cass__import--frameworks">
                                    <h3 class="has-text-weight-bold is-size-4">
                                        <span v-if="!conceptMode">Found Frameworks</span>
                                        <span v-else>Found Taxonomies</span>
                                    </h3>
                                    <div class="field">
                                        <SearchBar
                                            :searchType="conceptMode ? 'taxonomy' : 'framework'" />
                                    </div>
                                    <div class="field">
                                        <div class="label">
                                            <label>Select a directory to filter results</label>
                                        </div>
                                        <div class="select is-fullwidth is-primary">
                                            <select v-model="selectDirectory">
                                                <label>Directories</label>
                                                <option
                                                    value="all">
                                                    <span
                                                        v-if="!conceptMode"
                                                        class="has-text-dark">All frameworks</span>
                                                    <span
                                                        v-else
                                                        class="has-text-dark">All taxonomies</span>
                                                </option>
                                                <option
                                                    v-for="directory in cassDirectories"
                                                    :key="directory.id"
                                                    :value="directory">
                                                    <span class="has-text-dark">{{ directory.getName() }}</span>
                                                </option>
                                            </select>
                                        </div>
                                    </div>
                                    <div
                                        v-if="selectDirectory"
                                        class="breadcrumb is-medium"
                                        aria-label="breadcrumbs has-text-dark">
                                        <ul>
                                            <li
                                                v-for="each in directoryTrail"
                                                :key="each.id">
                                                <a>{{ each.name }}</a>
                                            </li>
                                            <li>
                                                <a>{{ selectDirectory.name }}</a>
                                            </li>
                                        </ul>
                                    </div>
                                    <div class="field">
                                        <div class="buttons is-right">
                                            <button type="button"
                                                class="button is-primary"
                                                @click="selectAllFrameworks">
                                                Select all
                                            </button>
                                        </div>
                                    </div>
                                    <!-- multi select for frameworks -->
                                    <div
                                        class="field"
                                        v-if="!conceptMode">
                                        <div
                                            class="select is-fullwidth is-primary is-multiple">
                                            <select
                                                multiple
                                                size="6"
                                                v-model="selectedFrameworks">
                                                <option
                                                    v-for="doc in cassFrameworks"
                                                    :key="doc.id"
                                                    :id="'check' + doc.id"
                                                    :value="doc.id">
                                                    {{ doc.getName() }}
                                                </option>
                                            </select>
                                        </div>
                                        <p class="help is-info">
                                            Select the framework(s) to import.
                                        </p>
                                    </div>
                                    <div
                                        class="field"
                                        v-else>
                                        <div
                                            class="select is-fullwidth is-primary is-multiple">
                                            <select
                                                multiple
                                                size="6"
                                                v-model="selectedTaxonomies">
                                                <option
                                                    v-for="doc in cassTaxonomies"
                                                    :key="doc.id"
                                                    :id="'check' + doc.id"
                                                    :value="doc.id">
                                                    {{ Array.isArray(doc['dcterms:title']) ? doc['dcterms:title'][0]['@value'] : doc['dcterms:title']['@value'] }}
                                                </option>
                                            </select>
                                        </div>
                                        <p class="help is-info">
                                            Select the taxonomies to import.
                                        </p>
                                    </div>
                                </div>
                                <div class="is-12">
                                    <div class="buttons is-right">
                                        <button type="button"
                                            class="button is-outlined is-dark"
                                            @click="cancelImport">
                                            Cancel
                                        </button>
                                        <button type="button"
                                            class="button is-outlined is-dark"
                                            v-if="directoryThatsOpen"
                                            @click="goBack">
                                            Back
                                        </button>
                                        <button type="button"
                                            v-if="importTransition !== 'importingCassFrameworks'"
                                            class="button is-outlined is-primary"
                                            @click="conceptMode ? importCassTaxonomies() : importCassFrameworks()">
                                            Import
                                        </button>
                                    </div>
                                </div>
                            </div>
                            <div v-else-if="remoteRepo">
                                <div class="field">
                                    <SearchBar
                                        searchType="framework" />
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="column is-12">
                        <slot name="import-framework" />
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import ImportTabs from '@/components/import/ImportTabs';
import imports from '@/mixins/import.js';
import common from '@/mixins/common.js';
import SearchBar from '../framework/SearchBar.vue';
import debounce from 'lodash/debounce';
import {markRaw} from 'vue';
import {mapState} from 'pinia';
import {useAppStore} from '@/stores/app';
import {useEditorStore} from '@/stores/editor';
export default {
    name: 'ImportServer',
    components: {
        ImportTabs,
        SearchBar
    },
    mixins: [ imports, common ],
    props: {
        importTransition: {
            type: String,
            default: ''
        }
    },
    data() {
        return {
            caseDocs: [],
            serverDetails: [
                {
                    label: 'Paste URL endpoint of server'
                }
            ],
            serverType: '',
            cassDirectories: [],
            cassFrameworks: [],
            cassTaxonomies: [],
            remoteRepo: null,
            directoryThatsOpen: null,
            selectDirectory: 'all',
            selectedFrameworks: [],
            selectedTaxonomies: [],
            directoryTrail: []
        };
    },
    computed: {
        ...mapState(useAppStore, ['importErrors', 'importStatus', 'searchTerm']),
        ...mapState(useEditorStore, ['conceptMode']),
        importInfoVisible: function() {
            return useAppStore().showRightAsideGetter;
        },
        importServerUrl: {
            get() {
                return useAppStore().importServerUrl;
            },
            set(url) {
                useAppStore().setImportServerUrl(url);
            }
        }
    },
    mounted: function() {
        useAppStore().setSearchTerm('');
    },
    methods: {
        connectCaseEndpoint() {
            useAppStore().setImportTransition('connectToServer');
            this.serverType = 'case';
            this.connectToServer();
        },
        connectCassEndpoint() {
            useAppStore().setImportTransition('connectToServer');
            this.serverType = 'cass';
            this.connectToServer();
        },
        importCaseDocs: function() {
            this.handleImportFromTabs(this.caseDocs);
            useAppStore().setImportTransition('importingCaseFrameworks');
        },
        handleImportFromTabs: function(e) {
            this.caseDocs = e;
            this.importCase();
        },
        isValidUrl(s) {
            try {
                let u = new URL(s);
            } catch (e) {
                return false;
            }
            return true;
        },
        connectToServer: function() {
            appLog("connecting to server 1");
            const appStore = useAppStore();
            appStore.clearImportErrors();
            let error = {
                message: "Unable to import from the URL Endpoint provided.",
                details: ""
            };
            if (!this.isValidUrl(this.importServerUrl)) {
                error.details = "The endpoint provided is not a valid URL.";
                appStore.addImportError(error.details);
                appStore.setImportTransition('upload');
                this.showModal('error', error);
                return;
            }
            this.caseDocs.splice(0, this.caseDocs.length);
            this.cassDirectories.splice(0, this.cassDirectories.length);
            this.cassFrameworks.splice(0, this.cassFrameworks.length);
            this.cassTaxonomies.splice(0, this.cassTaxonomies.length);
            if (this.serverType === 'cass') {
                this.cassDetectEndpoint();
            } else if (this.serverType === 'case') {
                this.caseDetectEndpoint();
            }
        },
        cassDetectEndpoint: function() {
            let remoteServer = this.importServerUrl;
            if (!remoteServer.endsWith("/")) {
                remoteServer += "/";
            }
            if (!remoteServer.endsWith("api/")) {
                remoteServer += "api/";
            }
            let remoteRepo = new EcRepository();
            // Constructor adds repo to our repository list but we don't want it there in this case
            EcRepository.repos.pop();
            remoteRepo.selectedServer = remoteServer;
            this.remoteRepo = markRaw(remoteRepo);
            this.cassSearchEndpoint();
        },
        cassSearchEndpoint: debounce(function() {
            this.searchingTopLevel = true;
            useEditorStore().setFirstSearchProcessing(true);
            let me = this;
            let paramObj = {};
            paramObj.size = 10000;
            paramObj.sort = this.conceptMode ? '[]' : '[ { "name.keyword": {"order" : "asc"}} ]';
            let search = "(*)";
            if (this.searchTerm) {
                search = this.searchTerm;
            }
            EcDirectory.search(this.remoteRepo, search, function(success) {
                me.cassDirectories.splice(0, me.cassDirectories.length);
                me.cassSearchSuccess(success, "directory");
            }, function(error) {
                appLog(error);
                me.cassDirectories.splice(0, me.cassDirectories.length);
            }, paramObj);
            if (!this.conceptMode) {
                EcFramework.search(this.remoteRepo, search, function(success) {
                    me.cassFrameworks.splice(0, me.cassFrameworks.length);
                    me.cassSearchSuccess(success, "framework");
                }, function(error) {
                    me.cassFrameworks.splice(0, me.cassFrameworks.length);
                    appLog(error);
                    me.cassSearchError();
                }, paramObj);
            } else {
                EcConceptScheme.search(this.remoteRepo, search, function(success) {
                    me.cassTaxonomies.splice(0, me.cassTaxonomies.length);
                    me.cassSearchSuccess(success, "taxonomy");
                }, function(error) {
                    me.cassTaxonomies.splice(0, me.cassTaxonomies.length);
                    appLog(error);
                    me.cassSearchError();
                }, paramObj);
            }
        }, 1000),
        cassSearchError: function() {
            const appStore = useAppStore();
            useEditorStore().setFirstSearchProcessing(false);
            let error = {
                message: "Unable to search the URL Endpoint provided.",
                details: "Make sure you entered the URL of a CaSS Repository."
            };
            appStore.addImportError(error.details);
            appStore.setImportTransition('upload');
            this.showModal('error', error);
        },
        cassSearchSuccess: function(success, objectType) {
            const appStore = useAppStore();
            useEditorStore().setFirstSearchProcessing(false);
            if (objectType === "framework") {
                let message = success.length + " frameworks detected.";
                appStore.setImportStatus(message);
                appStore.setImportTransition('serverFrameworksDetected');
            } else if (objectType === 'taxonomy') {
                let message = success.length + " taxonomies detected.";
                appStore.setImportStatus(message);
                appStore.setImportTransition('serverFrameworksDetected');
            }
            for (let each in success) {
                success[each].loading = false;
                success[each].success = false;
                success[each].error = false;
                success[each].checked = false;
                if (objectType === "directory" && (!success[each].parentDirectory || !this.searchingTopLevel)) {
                    this.cassDirectories.push(success[each]);
                } else if (objectType === "framework") {
                    this.cassFrameworks.push(success[each]);
                } else if (objectType === 'taxonomy') {
                    this.cassTaxonomies.push(success[each]);
                }
            }
        },
        importCassTaxonomies: function(dataArray) {
            useAppStore().setImportTransition('importingCassFrameworks');
            if (dataArray) {
                // User has clicked cancel on this import item
                var localFirstIndex = dataArray[1];
                this.cassTaxonomies[localFirstIndex].loading = false;
                this.cassTaxonomies[localFirstIndex].error = true;
            }
            for (var i = this.cassTaxonomies.length - 1; i >= 0; i--) {
                if (!this.cassTaxonomies[i].checked) {
                    this.cassTaxonomies.splice(i, 1);
                } else if (this.cassTaxonomies[i].success === false && this.cassTaxonomies[i].error === false) {
                    this.cassTaxonomies[i].loading = true;
                }
            }
            let lis = 0;
            let firstIndex = null;
            for (var i = 0; i < this.cassTaxonomies.length; i++) {
                if (this.cassTaxonomies[i].loading === true) {
                    lis++;
                    if (firstIndex == null) {
                        firstIndex = i;
                    }
                }
            }
            if (lis === 0) {
                const appStore = useAppStore();
                appStore.setImportFramework(useEditorStore().framework);
                if (this.cassTaxonomies.length === 1) {
                    this.importSuccess();
                } else {
                    appStore.setSortResults({
                        id: 'lastEdited',
                        label: 'last modified'
                    });
                    this.$router.push({name: "concepts"});
                }
                appStore.setImportStatus("Import finished.");
            } else {
                var me = this;
                EcRepository.cacheBacking = {};
                EcConceptScheme.get(this.cassTaxonomies[firstIndex].shortId(), function(found) {
                    useAppStore().setImportStatus('taxonomy found...');
                    me.showModal('duplicateOverwriteOnly', [[me.cassTaxonomies[firstIndex], firstIndex], found]);
                }, function(notFound) {
                    useAppStore().setImportStatus('no match, saving new taxonomy...');
                    me.continueCassTaxonomyImport([me.cassTaxonomies[firstIndex], firstIndex]);
                });
            }
        },
        importCassFrameworks: function(dataArray) {
            useAppStore().setImportTransition('importingCassFrameworks');
            if (dataArray) {
                // User has clicked cancel on this import item
                var localFirstIndex = dataArray[1];
                this.cassFrameworks[localFirstIndex].loading = false;
                this.cassFrameworks[localFirstIndex].error = true;
            }
            for (var i = this.cassFrameworks.length - 1; i >= 0; i--) {
                if (!this.cassFrameworks[i].checked) {
                    this.cassFrameworks.splice(i, 1);
                } else if (this.cassFrameworks[i].success === false && this.cassFrameworks[i].error === false) {
                    this.cassFrameworks[i].loading = true;
                }
            }
            let lis = 0;
            let firstIndex = null;
            for (var i = 0; i < this.cassFrameworks.length; i++) {
                if (this.cassFrameworks[i].loading === true) {
                    lis++;
                    if (firstIndex == null) {
                        firstIndex = i;
                    }
                }
            }
            if (lis === 0) {
                const appStore = useAppStore();
                appStore.setImportFramework(useEditorStore().framework);
                if (this.cassFrameworks.length === 1) {
                    this.importSuccess();
                } else {
                    appStore.setSortResults({
                        id: 'lastEdited',
                        label: 'last modified'
                    });
                    this.$router.push({name: "frameworks"});
                }
                appStore.setImportStatus("Import finished.");
            } else {
                var me = this;
                EcRepository.cacheBacking = {};
                EcFramework.get(this.cassFrameworks[firstIndex].shortId(), function(found) {
                    useAppStore().setImportStatus('framework found...');
                    me.showModal('duplicateOverwriteOnly', [[me.cassFrameworks[firstIndex], firstIndex], found]);
                }, function(notFound) {
                    useAppStore().setImportStatus('no match, saving new framework...');
                    me.continueCassFrameworkImport([me.cassFrameworks[firstIndex], firstIndex]);
                });
            }
        },
        precacheRemoteServer: function(urls, success, failure) {
            var cacheUrls = [];
            for (var i = 0; i < urls.length; i++) {
                var url = urls[i];
                if (url.startsWith(this.remoteRepo.selectedServer)) {
                    cacheUrls.push(url.replace(this.remoteRepo.selectedServer, "").replace("custom/", ""));
                } else {
                    cacheUrls.push("data/" + EcCrypto.md5(url));
                }
            }
            if (cacheUrls.length === 0) {
                if (success != null) {
                    success();
                }
                return;
            }
            var fd = new FormData();
            fd.append("data", JSON.stringify(cacheUrls));
            EcRemote.postExpectingObject(this.remoteRepo.selectedServer, "sky/repo/multiGet", fd, function(p1) {
                var results = p1;
                for (var i = 0; i < results.length; i++) {
                    var d = new EcRemoteLinkedData(null, null);
                    d.copyFrom(results[i]);
                    results[i] = d;
                    if (EcRepository.caching) {
                        if (!EcRepository.shouldTryUrl(d.id)) {
                            var md5 = EcCrypto.md5(d.shortId());
                            for (var j = 0; j < cacheUrls.length; j++) {
                                var url = cacheUrls[j];
                                if (url.indexOf(md5) !== -1) {
                                    EcRepository.cache[url] = d;
                                    break;
                                }
                            }
                        }
                        EcRepository.cache[d.shortId()] = d;
                        EcRepository.cache[d.id] = d;
                    }
                }
                if (success != null) {
                    success();
                }
            }, null);
        },
        cleanData(thing) {
            delete thing.owner;
            delete thing.reader;
            if (EcIdentityManager.default.ids.length > 0) {
                thing.addOwner(EcIdentityManager.default.ids[0].ppk.toPk());
            }
            thing.id = thing.shortId();
            thing["schema:dateModified"] = new Date().toISOString();
            delete thing.loading;
            delete thing.success;
            delete thing.error;
            delete thing.checked;
            delete thing.directory;
        },
        saveSubobjects(subObjects, toSave, callback) {
            this.precacheRemoteServer(subObjects, function() {
                new EcAsyncHelper().each(subObjects, function(subId, done) {
                    EcRepository.get(subId, function(result) {
                        let type = "Ec" + result.type;
                        if (type === "EcRelation") {
                            type = "EcAlignment";
                        }
                        let newObj = new window[type]();
                        newObj.copyFrom(result);
                        delete newObj.owner;
                        delete newObj.reader;
                        if (EcIdentityManager.default.ids.length > 0) {
                            newObj.addOwner(EcIdentityManager.default.ids[0].ppk.toPk());
                        }
                        newObj.id = newObj.shortId();
                        toSave.push(newObj);
                        done();
                    }, done);
                }, callback);
            }, function(error) {
                appError(error);
            });
        },
        async continueCassTaxonomyImport(dataArray) {
            var data = dataArray[0];
            var firstIndex = dataArray[1];
            var me = this;
            let taxonomy = new EcConceptScheme();
            taxonomy.copyFrom(data);
            this.cleanData(taxonomy);
            // To do: address directory
            let toSave = [];
            toSave.push(taxonomy);
            let subObjects = [];
            if (taxonomy['skos:hasTopConcept'] && taxonomy['skos:hasTopConcept'].length) {
                subObjects = (await EcConcept.search(this.remoteRepo, 'skos:inScheme\\:"' + taxonomy.shortId() + '"', undefined, undefined, {size: 10000})).map(x => x.shortId());
            }
            EcRepository.alwaysTryUrl = true;
            this.saveSubobjects(subObjects, toSave, function() {
                EcRepository.alwaysTryUrl = false;
                me.repo.multiput(toSave, function() {
                    me.cassTaxonomies[firstIndex].loading = false;
                    me.cassTaxonomies[firstIndex].success = true;
                    useEditorStore().setFramework(taxonomy);
                    me.spitEvent("importFinished", taxonomy.shortId(), "importPage");
                    me.importCassTaxonomies();
                }, function() {
                    me.cassTaxonomies[firstIndex].loading = false;
                    me.cassTaxonomies[firstIndex].error = true;
                    me.importCassTaxonomies();
                });
            });
        },
        continueCassFrameworkImport(dataArray) {
            var data = dataArray[0];
            var firstIndex = dataArray[1];
            var me = this;
            let framework = new EcFramework();
            framework.copyFrom(data);
            this.cleanData(framework);
            // To do: address directory
            let toSave = [];
            toSave.push(framework);
            let subObjects = [];
            if (framework.competency && framework.competency.length) {
                subObjects = framework.competency;
            }
            if (framework.relation && framework.relation.length) {
                subObjects = subObjects.concat(framework.relation);
            }
            if (framework.level && framework.level.length) {
                subObjects = subObjects.concat(framework.level);
            }
            EcRepository.alwaysTryUrl = true;
            this.saveSubobjects(subObjects, toSave, function() {
                EcRepository.alwaysTryUrl = false;
                me.repo.multiput(toSave, function() {
                    me.cassFrameworks[firstIndex].loading = false;
                    me.cassFrameworks[firstIndex].success = true;
                    useEditorStore().setFramework(framework);
                    me.spitEvent("importFinished", framework.shortId(), "importPage");
                    me.importCassFrameworks();
                }, function() {
                    me.cassFrameworks[firstIndex].loading = false;
                    me.cassFrameworks[firstIndex].error = true;
                    me.importCassFrameworks();
                });
            });
        },
        openDirectory: async function(directory) {
            this.directoryThatsOpen = directory;
            let childDirectories = [];
            let childFrameworks = [];
            if (directory.directories) {
                for (let child of directory.directories) {
                    let childObj = await EcDirectory.get(child);
                    childDirectories.push(childObj);
                }
                this.cassDirectories.splice(0, this.cassDirectories.length);
                this.searchingTopLevel = false;
                this.cassSearchSuccess(childDirectories, "directory");
            }
            if (directory.frameworks) {
                for (let child of directory.frameworks) {
                    let childObj = await EcFramework.get(child);
                    childFrameworks.push(childObj);
                }
                this.cassFrameworks.splice(0, this.cassFrameworks.length);
                this.cassSearchSuccess(childFrameworks, "framework");
            }
        },
        selectAllFrameworks: function() {
            if (!this.conceptMode) {
                for (let each in this.cassFrameworks) {
                    this.cassFrameworks[each].checked = true;
                    EcArray.setAdd(this.selectedFrameworks, this.cassFrameworks[each].id);
                }
            } else {
                for (let each in this.cassTaxonomies) {
                    this.cassTaxonomies[each].checked = true;
                    EcArray.setAdd(this.selectedTaxonomies, this.cassTaxonomies[each].id);
                }
            }
        },
        caseDetectEndpoint: async function() {
            let serverUrl = this.importServerUrl;
            if (!serverUrl.endsWith("/")) {
                serverUrl += "/";
            }
            this.caseDocs = [];
            let limit = 100;
            let offset = 0;
            let success = await this.caseGetDocsBatch(serverUrl, limit, offset);
            while (success === true) {
                offset += 100;
                success = await this.caseGetDocsBatch(serverUrl, limit, offset);
            }
        },
        caseGetDocsFailure: function(failure) {
            let error = {
                message: "Unable to import from the URL Endpoint provided.",
                details: ""
            };

            error.details = "Error: " + failure;
            if (failure === 401) {
                error.details += " A CASE framework cannot be imported if it uses API Key authentication.";
            }
            useAppStore().setImportTransition('upload');
            useAppStore().addImportError(error.details);
            this.showModal('error', error);
        },
        caseGetDocsBatch: function(serverUrl, limit, offset) {
            return new Promise((resolve) => {
                var me = this;
                let error = {
                    message: "Unable to import from the URL Endpoint provided.",
                    details: ""
                };
                this.get(serverUrl, `ims/case/v1p0/CFDocuments?limit=${limit}&offset=${offset}`, {"Accept": "application/json"}, function(result) {
                    const success = me.caseGetDocsSuccess(result);
                    resolve(success);
                }, function() {
                    resolve(me.caseGetServerSide());
                });
            });
        },
        parseCaseDocs: function(result) {
            for (var i = 0; i < result.CFDocuments.length; i++) {
                var doc = result.CFDocuments[i];
                var obj = {};
                obj.name = doc.title;
                obj.id = doc.uri;
                obj.identifier = doc.identifier;
                obj.loading = false;
                obj.success = false;
                obj.error = false;
                obj.checked = false;
                this.caseDocs.push(obj);
            }
        },  
        caseGetDocsSuccess: function(result, done) {
            return new Promise((resolve) => {
                try {
                    result = JSON.parse(result);
                    let error;
                    if (result.CFDocuments == null) {
                        error = "No frameworks found. Please check the URL and try again.";
                        useAppStore().addImportError(error);
                        useAppStore().setImportTransition('process');
                        resolve(false);
                    } else {
                        if (result.CFDocuments.length === 0 || done) {
                            if (done) {
                                this.parseCaseDocs(result);
                            }
                            let message = this.caseDocs.length + " frameworks detected.";
                            const appStore2 = useAppStore();
                            appStore2.setImportStatus(message);
                            appStore2.setImportTransition('serverFrameworksDetected');
                            this.caseCancel = false;
                            resolve(false);
                        } else {
                            this.parseCaseDocs(result);
                            this.caseCancel = false;
                            resolve(true);
                        }
                    }
                } catch (e) {
                    this.caseGetDocsFailure(e.toString());
                    resolve(false);
                }
            });
        },
        caseGetServerSide: function() {
            return new Promise((resolve) => {
                var me = this;
                let url = this.importServerUrl;
                // Add trailing slash if not present.
                if (url.charAt(url.length - 1) !== '/') {
                    url += '/';
                }
                EcRemote.getExpectingString(this.repo.selectedServer, "ims/case/getDocs?url=" + url, function(success) {
                    try {
                        if (typeof success !== 'string') {
                            success = JSON.stringify(success);
                        }
                        me.caseGetDocsSuccess(success, true).then(() => {
                            resolve(false);
                        });
                    } catch (e) {
                        me.caseGetDocsFailure(e.toString());
                        resolve(false);
                    }
                }, function(failure) {
                    me.caseGetDocsFailure();
                    resolve(false);
                });
            });
        },
        importCase: function(dataArray) {
            if (dataArray) {
                // User has clicked cancel on this import item
                var firstIndex = dataArray[1];
                this.caseDocs[firstIndex].loading = false;
                this.caseDocs[firstIndex].error = true;
            }
            for (var i = this.caseDocs.length - 1; i >= 0; i--) {
                if (!this.caseDocs[i].checked) {
                    this.caseDocs.splice(i, 1);
                } else if (this.caseDocs[i].success === false && this.caseDocs[i].error === false) {
                    this.caseDocs[i].loading = true;
                }
            }
            if (!this.caseCancel) {
                let lis = 0;
                let firstIndex = null;
                for (var i = 0; i < this.caseDocs.length; i++) {
                    if (this.caseDocs[i].loading === true) {
                        lis++;
                        if (firstIndex == null) {
                            firstIndex = i;
                        }
                    }
                }
                if (lis === 0) {
                    const appStoreLocal = useAppStore();
                    appStoreLocal.setImportFramework(useEditorStore().framework);
                    this.importSuccess();
                    appStoreLocal.setImportStatus("Import finished.");
                } else {
                    var me = this;
                    var id = this.caseDocs[firstIndex].id;
                    me.repo.search("(@id:\"" + id + "\") AND (@type:Framework)", function() {}, function(frameworks) {
                        appLog(frameworks);
                        if (frameworks.length > 0) {
                            useAppStore().setImportStatus('framework found...');
                            me.showModal('duplicateOverwriteOnly', [[me.caseDocs[firstIndex], firstIndex], frameworks[0]]);
                        } else {
                            useAppStore().setImportStatus('no match, saving new framework...');
                            me.continueCaseImport([me.caseDocs[firstIndex], firstIndex]);
                        } /* TO DO - ERROR HANDLING HERE */
                    }, function(error) {
                        const appStore3 = useAppStore();
                        appStore3.setImportStatus(error);
                        appStore3.setImportTransition('process');
                        appStore3.addImportError(error);
                    });
                }
            }// if not canceled
        },
        continueCaseImport: function(dataArray) {
            var data = dataArray[0];
            var firstIndex = dataArray[1];
            var me = this;
            var id = data.id;
            var uuid = data.identifier;
            var identity = EcIdentityManager.default.ids[0];
            var formData = new FormData();
            if (identity != null) {
                formData.append('owner', identity.ppk.toPk().toPem()); 
            }
            EcRemote.postInner(this.repo.selectedServer, "ims/case/harvest?caseEndpoint=" + this.importServerUrl + "&dId=" + uuid, formData, null, function(success) {
                me.caseDocs[firstIndex].loading = false;
                me.caseDocs[firstIndex].success = true;
                appLog(id);
                var onFrameworkLoaded = function(f) {
                    // useAppStore().setImportFramework(f);
                    // Preserve the framework so we can set it as importFramework when they're all done
                    useEditorStore().setFramework(f);
                    me.spitEvent("importFinished", f.shortId(), "importPage");
                    me.importCase();
                };
                EcFramework.get(id, onFrameworkLoaded, function(error) {
                    // The harvest adapter may save the framework under a CASS-local
                    // id rather than the upstream CASE document URI (e.g. for the
                    // IMS validator endpoint). When the upstream-id lookup fails,
                    // fall back to the frameworkId reported by the server.
                    var fallbackId = null;
                    var report = success;
                    if (typeof report === 'string') {
                        try {
                            report = JSON.parse(report); 
                        } catch (e) {
                            report = null; 
                        }
                    }
                    if (report && report.results && report.results[0] && report.results[0].frameworkId) {
                        fallbackId = report.results[0].frameworkId;
                    }
                    if (fallbackId && fallbackId !== id) {
                        EcFramework.get(fallbackId, onFrameworkLoaded, function(fallbackError) {
                            appError(fallbackError);
                            me.importCase();
                        });
                    } else {
                        appError(error);
                        me.importCase();
                    }
                });
            }, function(failure) {
                me.caseDocs[firstIndex].loading = false;
                me.caseDocs[firstIndex].error = true;
                me.importCase();
            });
        },
        cancelCase: function() {
            this.caseCancel = true;
            var first = null;
            for (var i = 0; i < this.caseDocs.length; i++) {
                if (this.caseDocs[i].loading === true) {
                    if (first == null) {
                        first = i;
                    } else {
                        this.caseDocs[i].loading = false;
                        this.caseDocs[i].error = true;
                    }
                }
            }
            this.clearImport();
            useAppStore().setImportTransition('upload');
        },
        goBack: function() {
            let me = this;
            if (this.directoryThatsOpen && this.directoryThatsOpen.parentDirectory) {
                EcRepository.get(this.directoryThatsOpen.parentDirectory, function(success) {
                    me.openDirectory(success);
                }, function(error) {
                    appError(error);
                    me.directoryThatsOpen = null;
                    me.cassSearchEndpoint();
                });
            } else {
                this.directoryThatsOpen = null;
                this.cassSearchEndpoint();
            }
        },
        findDirectoryTrail: function(directory) {
            let me = this;
            if (directory.parentDirectory) {
                EcDirectory.get(directory.parentDirectory, function(parent) {
                    if (parent && !parent.parentDirectory) {
                        me.directoryTrail.unshift(parent);
                    } else if (parent) {
                        me.directoryTrail.unshift(parent);
                        me.findDirectoryTrail(parent);
                    }
                }, appError);
            }
        }
    },
    watch: {
        importServerUrl: function(val) {
            this.caseDocs = [];
        },
        searchTerm: function(val) {
            this.cassSearchEndpoint();
        },
        selectDirectory: function() {
            if (this.selectDirectory === "all") {
                this.selectDirectory = null;
                this.directoryThatsOpen = null;
                this.cassSearchEndpoint();
            } else {
                this.openDirectory(this.selectDirectory);
                this.directoryTrail.splice(0, this.directoryTrail.length);
                this.findDirectoryTrail(this.selectDirectory);
            }
        },
        selectedFrameworks: {
            // deep: mutated in place; Vue 3 non-deep watchers miss array mutations.
            deep: true,
            handler: function() {
                for (let each in this.cassFrameworks) {
                    if (EcArray.has(this.selectedFrameworks, this.cassFrameworks[each].id)) {
                        this.cassFrameworks[each].checked = true;
                    } else {
                        this.cassFrameworks[each].checked = false;
                    }
                }
            }
        },
        selectedTaxonomies: {
            // deep: mutated in place; Vue 3 non-deep watchers miss array mutations.
            deep: true,
            handler: function() {
                for (let each in this.cassTaxonomies) {
                    if (EcArray.has(this.selectedTaxonomies, this.cassTaxonomies[each].id)) {
                        this.cassTaxonomies[each].checked = true;
                    } else {
                        this.cassTaxonomies[each].checked = false;
                    }
                }
            }
        },
        // Reset the current selection only when the SET of results changes (a new
        // search or directory load changes the count). This MUST watch `.length`,
        // not be deep: a deep watcher also fires when the `selectedFrameworks`
        // watcher toggles each item's `.checked`, which then clears the selection —
        // a feedback loop that unchecked every box, so imports saved nothing.
        // An import also shortens the list (it drops what was not selected); keep
        // the selection then, or the next pass drops the item being imported too
        // and a single import ends on the list instead of its preview.
        'cassFrameworks.length': function() {
            if (this.importTransition === 'importingCassFrameworks') return;
            this.selectedFrameworks.splice(0, this.selectedFrameworks.length);
        },
        'cassTaxonomies.length': function() {
            if (this.importTransition === 'importingCassFrameworks') return;
            this.selectedTaxonomies.splice(0, this.selectedTaxonomies.length);
        }
    }
};
</script>

<style>
.cass__import--cass {
    display: flex;
    width: 100%;
    flex-direction: row;
    justify-content: space-between;
    flex-wrap: wrap;
}
.cass__import--directories {
    width: 100%;
    padding: 1rem 0rem;

}
.cass__import--frameworks {
    width: 100%;
    padding: 1rem 0rem;
}
.cass__import--cass--list {
    height: 200px;
    overflow-y: auto;
    border-radius: 10px;
    padding: 0rem;
    margin-bottom: 1rem;
    cursor: pointer;
}

.cass__import--cass--list-item {
    padding: .5rem 1rem;
}
.cass__import--cass--list-item:hover {
    background-color: rgba(0, 0, 0, .25);
    padding: .5rem 1rem;
}

@media only screen and (max-width: 600px) {
  .cass__import--directories,
  .cass__import--frameworks {
    width: 100%;
  }
}
</style>