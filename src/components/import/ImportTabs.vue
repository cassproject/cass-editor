<!--ImportTabs.vue
    Displays options for importing a framework
    Components:
        DragAndDrop.vue
        Container which accepts drag and dropped files
-->
<template>
    <!-- import drop area and tabs -->
    <div
        id="import-bottom-section"
        class="container is-fluid">
        <!-- types of import for tabs -->
        <div
            v-if="!importFramework || (importFramework && importType === 'text')"
            class="pt-4">
            <div class="tile is-vertical">
                <div class="section is-medium">
                    <!-- columns for tabs -->
                    <div class="columns is-multiline is-mobile">
                        <!-- file -->
                        <div class="column">
                            <div
                                class="import-tab"
                                :class="{ 'is-active-tab': importType === 'file'}">
                                <button

                                    @click="setImportTypeFile">
                                    <i
                                        class="fa fa-2x fa-file has-text-centered is-block"
                                        aria-hidden="true" />
                                    <div class="is-hidden-mobile is-block has-text-centered">
                                        File Import
                                    </div>
                                </button>
                            </div>
                        </div>
                        <!-- server tab -->
                        <div
                            class="column"
                            v-if="!progressionMode">
                            <div
                                class="import-tab"
                                :class="{ 'is-active-tab': importType === 'server'}">
                                <button

                                    @click="setImportTypeServer">
                                    <i
                                        class="fa fa-2x fa-server is-block has-text-centered"
                                        aria-hidden="true" />
                                    <div class="is-hidden-mobile is-block has-text-centered">
                                        Remote Server
                                    </div>
                                </button>
                            </div>
                        </div>
                        <!-- text tab -->
                        <div
                            class="column"
                            v-if="!conceptMode && !progressionMode">
                            <div
                                class="import-tab"
                                :class="{ 'is-active-tab': importType === 'text'}">
                                <button

                                    @click="setImportTypeText">
                                    <i
                                        class="fa fa-2x fa-paste has-text-centered is-block"
                                        aria-hidden="true" />
                                    <div class="is-hidden-mobile is-block has-text-centered">
                                        Paste Text
                                    </div>
                                </button>
                            </div>
                        </div>
                        <!-- url tab -->
                        <div
                            class="column"
                            v-if="!conceptMode && !progressionMode">
                            <div
                                class="import-tab"
                                :class="{ 'is-active-tab': importType === 'url'}">
                                <button

                                    @click="setImportTypeUrl">
                                    <i
                                        class="fa fa-link has-text-centered is-block fa-2x"
                                        aria-hidden="true" />
                                    <div class="is-hidden-mobile is-block has-text-centered">
                                        URL Source
                                    </div>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <!-- import status messages -->
        <div v-if="importType === 'file'">
            <h2 class="is-size-3">
                Import from file
            </h2>
            <span>Status:
                <span
                    v-if="importTransition === 'upload' && (!importFile || importFile.length === 0) && conceptMode"
                    class="is-size-5 has-text-dark">
                    Upload documents to transform into CaSS {{ queryParams.ceasnDataFields === 'true' ? 'Concept Schemes' : 'Taxonomies' }}.
                </span>
                <span
                    v-else-if="importTransition === 'upload' && (!importFile || importFile.length === 0) && progressionMode"
                    class="is-size-5 has-text-dark">
                    Upload documents to transform into CaSS Progression Models.
                </span>
                <span
                    v-else-if="importTransition === 'process'"
                    class="is-size-5 has-text-dark">
                    processing
                </span>
                <span
                    v-else-if="importTransition === 'upload' && (!importFile || importFile.length === 0) "
                    class="is-size-5">
                    Upload documents to transform into CaSS Competency Frameworks.
                </span>
                <span v-else-if="importTransition === 'detail'">
                    <span
                        class="is-size-5">
                        <span class="has-text-success has-text-weight-bold">
                            CaSS has detected a framework!
                        </span>
                        <br><br>
                        Please review the competency framework and file details gathered below. To continue with the input of this competency framework, press Accept Details & Review. To cancel and review or change your input file, press cancel.
                    </span>
                </span>
                <span v-if="importTransition === 'preview'">
                    <span
                        class=" is-size-5 has-text-success has-text-weight-bold"
                        v-if="frameworkSize !== null">
                        Import success, {{ frameworkSize }} competencies ready to edit.
                    </span>
                    <span
                        class=" is-size-5 has-text-success has-text-weight-bold"
                        v-else>
                        Import success, concepts ready to edit.
                    </span>
                </span>
                <span v-if="importTransition === 'light' && importType !== 'text'">
                    <span
                        class="is-size-5">
                        <span class="has-text-success has-text-weight-bold">
                            Your import is complete!
                        </span>
                        <br><br>
                    </span>
                </span>
            </span>
        </div>
        <div v-if="importType === 'server'">
            <h2 class=" is-size-3">
                Import from remote server
            </h2>
            <span>Status:
                <span v-if="importTransition === 'process'">
                    <span
                        class="icon">
                        <i class="fa fa-spinner fa-pulse fa-2x" />
                    </span>
                </span>
                <span v-else-if="importTransition === 'importingCaseFrameworks'">
                    Processing...
                </span>
                <span v-else-if="importTransition === 'upload'">
                    Ready
                </span>
                <span v-else>
                    {{ importStatus }}
                </span>
            </span>
        </div>
        <div
            class=""
            v-if="importType === 'text'">
            <h2 class="is-size-3">
                Import framework from text
            </h2>
            <span>
                Status:
                <span v-if="importTransition === 'upload'">
                    Ready
                </span>
                <!-- 'parseText' is the request to save (Import.vue watches for it), not a message -->
                <span v-if="importStatus === 'parseText'">
                    Saving the framework...
                </span>
                <span v-else>
                    {{ importStatus }}
                </span>
            </span>
        </div>
        <div v-if="importType === 'url'">
            <h2 class=" is-size-3">
                Import from URL source
            </h2>
            <span>
                <span v-if="importTransition === 'upload'">
                    Ready
                </span>
                <span v-else-if="importTransition === 'light'">
                    Complete
                </span>
                <span v-else-if="importTransition === 'preview'">
                    Processed, ready to edit
                </span>
                <span v-else>
                    {{ importStatus }}
                </span>
            </span>
        </div>
        <h2 v-else />
    </div>
</template>

<script>
import imports from '@/mixins/import.js';
import {mapState} from 'pinia';
import {useAppStore} from '@/stores/app';
import {useEditorStore} from '@/stores/editor';

export default {
    name: 'ImportTabs',
    mixins: [ imports ],
    methods: {
        setImportTypeFile() {
            useAppStore().setImportType('file');
        },
        setImportTypeServer() {
            useAppStore().setImportType('server');
        },
        setImportTypeText() {
            useAppStore().setImportType('text');
        },
        setImportTypeUrl() {
            useAppStore().setImportType('url');
        },
        // delete these?
        importCaseDocs: function() {
            this.$emit('import-case', this.caseDocs);
            useAppStore().setImportTransition('importingCaseFrameworks');
        },
        importFromUrl: function() {
            const appStore = useAppStore();
            appStore.setImportStatus('importFromUrl');
            appStore.setImportTransition('importingFromUrl');
        },
        importFromFile: function() {
            const appStore = useAppStore();
            // import.vue watches for framework and file to be defined
            appStore.setImportType('file');
            appStore.setImportFramework(null);
            appStore.setImportTransition('upload');
        }
    },
    computed: {
        ...mapState(useAppStore, ['importErrors', 'importFiles', 'importTransition', 'importType', 'importFileType', 'importFramework', 'importStatus']),
        ...mapState(useEditorStore, ['conceptMode', 'progressionMode', 'queryParams']),
        importFile() {
            return this.importFiles;
        },
        frameworkSize: function() {
            if (this.conceptMode || this.progressionMode) {
                return null;
            }
            if (this.importFramework && this.importFramework.competency) {
                return this.importFramework.competency.length;
            } else {
                return 0;
            }
        }
    }
};
</script>

<style>
.is-vcentered {
    display: flex;
}

.remote-server {
    min-height: 300px;
}
</style>