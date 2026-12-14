<template>
    <div
        class="lode__hierarchy"
        :class="{'is-dragging': dragging}">
        <div
            class="hierarchy-buttons">
            <div class="columns is-gapless is-paddingless is-mobile is-marginless is-paddingless">
                <!-- CONTROLS FOR EXPAND  -->
                <div class="column is-narrow">
                    <div
                        v-if="expanded && hierarchyEnabled"
                        class="icon is-vcentered"
                        @click="expanded=false">
                        <i class="fa fa-caret-down has-text-primary is-size-2" />
                    </div>
                    <div
                        v-else-if="!expanded && hierarchyEnabled"
                        class="icon is-vcentered"
                        @click="expanded=true">
                        <i class="fa fa-caret-right has-text-primary is-size-2" />
                    </div>
                    <div
                        v-else
                        class="icon is-vcentered">
                        <i class="fa fa-circle is-size-7 has-text-light" />
                    </div>
                    <div
                        v-if="selectButtonText"
                        @click="$emit('select-button-click', selectedArray)"
                        class="button is-outlined is-primary">
                        {{ selectButtonText }}
                    </div>
                </div>
                <!-- CONTROLS FOR SELECT: ENABLED MULTI EDIT  -->
                <div class="column is-narrow">
                    <div
                        v-if="(canEdit && view !== 'importPreview' && view !== 'importLight' && view !== 'crosswalk' && hierarchyEnabled) || queryParams.select || view === 'competencySearch'"
                        class="pl-2 check-radio-all-column">
                        <div
                            class="field">
                            <input
                                class="is-checkradio"
                                id="selectAllCheckbox"
                                type="checkbox"
                                name="selectAllCheckbox"
                                v-model="selectAll">
                            <label for="selectAllCheckbox" />
                        </div>
                    </div>
                </div>
                <!-- CROSSWALK CHANGE FRAMEWORK BUTTONS -->
                <div
                    class="crosswalk-buttons column is-fullwidth"
                    v-if="view === 'crosswalk'">
                    <div class="buttons is-right">
                        <div
                            @click="filterHierarchy('showAligned')"
                            title="show aligned only"
                            class="button is-small is-outlined is-primary"
                            :class="{'is-focused': filter === 'showAligned'}">
                            <span class="icon">
                                <i class="fa fa-link" />
                            </span>
                        </div>
                        <div
                            @click="filterHierarchy('showUnaligned')"
                            title="show unaligned only"
                            class="button is-small is-outlined is-primary"
                            :class="{'is-focused': filter === 'showUnaligned'}">
                            <span class="icon">
                                <i class="fa fa-unlink" />
                            </span>
                        </div>
                        <div
                            @click="filterHierarchy('showAll')"
                            title="show all"
                            class="button is-outlined is-small is-primary"
                            :class="{'is-focused': filter === 'showAll'}">
                            <span class="icon">
                                <i class="fa fa-list-alt" />
                            </span>
                        </div>
                        <button
                            @click="changeFrameworkSource"
                            title="change source"
                            v-if="subview === 'crosswalkSource' && alignmentsToSave.length === 0"
                            class="button is-small is-outlined is-dark">
                            <span class="icon">
                                <i class="fa fa-exchange-alt" />
                            </span>
                        </button>
                        <button
                            @click="changeFrameworkTarget"
                            title="change target"
                            v-else-if="subview === 'crosswalkTarget' && alignmentsToSave.length === 0"
                            class="button is-small is-outlined is-dark">
                            <span class="icon">
                                <i class="fa fa-exchange-alt" />
                            </span>
                        </button>
                    </div>
                </div>
                <!-- EDITING TOOLBAR: every button keeps its place and is disabled when it does not apply (#671).
                     Shown only to users who can edit this framework. -->
                <div
                    class="column is-narrow"
                    v-if="canEdit && view !== 'crosswalk' && view !== 'competencySearch'">
                    <div
                        class="buttons">
                        <button
                            type="button"
                            title="Add a new competency at the top level"
                            :disabled="loading"
                            :class="{'is-loading': loading && addingTo === container.shortId()}"
                            class="button is-outlined is-primary"
                            @click="onClickCreateNew(container.shortId())">
                            <span class="icon">
                                <i class="fa fa-plus" />
                            </span>
                            <span>
                                add new
                            </span>
                        </button>
                        <button
                            type="button"
                            :title="canCopyOrCut ? 'Search for competencies to add under the selected competency' : 'Search for competencies to add'"
                            class="button is-outlined is-primary"
                            @click="clickToSearch">
                            <span class="icon">
                                <i class="fa fa-search" />
                            </span>
                            <span>search to add</span>
                        </button>
                        <!-- Adds competencies from pasted, indented text (#200): under the checked competency, or at the top level. -->
                        <button
                            v-if="canAddFromText"
                            type="button"
                            :title="addFromTextTitle"
                            :disabled="multipleSelected"
                            :class="multipleSelected ? 'is-disabled' : 'is-primary'"
                            class="button is-outlined"
                            @click="openAddFromText">
                            <span class="icon">
                                <i class="fa fa-list-ul" />
                            </span>
                            <span>add from text</span>
                        </button>
                        <template v-if="canSelect">
                            <button
                                type="button"
                                title="Add a new competency under the selected competency"
                                :disabled="!canCopyOrCut || loading"
                                :class="[canCopyOrCut ? 'is-primary' : 'is-disabled', {'is-loading': loading && addingTo !== container.shortId()}]"
                                class="button is-outlined"
                                @click="onClickCreateNew(selectedArray[0])">
                                <span class="icon">
                                    <i class="fa fa-plus-circle" />
                                </span>
                                <span>
                                    add child
                                </span>
                            </button>
                            <button
                                type="button"
                                title="Edit the selected competencies together"
                                :disabled="!multipleSelected"
                                :class="multipleSelected ? 'is-primary' : 'is-disabled'"
                                class="button is-outlined"
                                @click="$emit('edit-multiple-event')">
                                <span class="icon">
                                    <i class="fa fa-cog" />
                                </span>
                                <span>
                                    Edit multiple
                                </span>
                            </button>
                            <button
                                type="button"
                                title="Delete the selected competency"
                                :disabled="!canCopyOrCut"
                                :class="canCopyOrCut ? 'is-danger' : 'is-disabled'"
                                class="button is-outlined"
                                @click="deleteSelected">
                                <span class="icon">
                                    <i class="fa fa-trash" />
                                </span>
                                <span>
                                    delete
                                </span>
                            </button>
                        </template>
                        <template v-if="(view === 'framework' || view === 'concept') && hierarchyEnabled">
                            <button
                                type="button"
                                :disabled="!canCopyOrCut"
                                title="Copy competency"
                                :class="canCopyOrCut ? 'is-primary' : 'is-disabled'"
                                class="button is-outlined"
                                @click="copyClick">
                                <span class="icon">
                                    <i class="fa fa-copy" />
                                </span>
                            </button>
                            <button
                                type="button"
                                title="Cut competency"
                                :disabled="!canCopyOrCut"
                                class="button is-outlined"
                                :class="canCopyOrCut ? 'is-primary' : 'is-disabled'"
                                @click="cutClick">
                                <span class="icon">
                                    <i class="fas handle fa-cut" />
                                </span>
                            </button>
                            <button
                                type="button"
                                :disabled="!canPaste"
                                class="button is-outlined "
                                @click="pasteClick"
                                :class="canPaste ? 'is-primary' : 'is-disabled'"
                                title="Paste competency">
                                <span class="icon">
                                    <i class="fa fa-paste" />
                                </span>
                            </button>
                            <button
                                type="button"
                                :disabled="!clipboardContainsItem"
                                class="button is-outlined "
                                @click="clearClipboard"
                                :class="clipboardContainsItem? 'is-danger' : 'is-disabled'"
                                title="Clear clipboard">
                                <span class="icon">
                                    <i class="fas fa-clipboard" />
                                </span>
                            </button>
                        </template>
                    </div>
                </div>
                <!-- IMPORT WORKFLOW BUTTONS -->
                <div
                    class="column"
                    v-if="view === 'importPreview' || view === 'importLight'">
                    <div class="buttons is-right">
                        <!-- import details options -->
                        <div
                            class="buttons is-small is-right">
                            <!-- cancel button -->
                            <div
                                @click="cancelImport"
                                class=" button is-light is-small is-pulled-right is-dark is-outlined">
                                <span>
                                    Cancel
                                </span>
                                <span class="icon">
                                    <i class="fa fa-times-circle" />
                                </span>
                            </div>
                            <!-- export -->
                            <div
                                v-if="view === 'importLight' && (importType !== 'text' || (importType === 'text' && importStatus === 'Competency detected'))"
                                class="button is-small is-dark is-outlined is-pulled-right"
                                @click="showModal('export')">
                                <span>
                                    Export
                                </span>
                                <span class="icon">
                                    <i class="fa fa-download" />
                                </span>
                            </div>
                            <!--  start over -->
                            <div
                                v-if="view === 'importLight' && (importType !== 'text' || (importType === 'text' && importStatus === 'Competency detected'))"
                                @click="doClearImport"
                                class="button is-small is-dark is-outlined is-pulled-right">
                                <span>
                                    import again
                                </span>
                                <span class="icon">
                                    <i class="fa fa-redo-alt" />
                                </span>
                            </div>
                            <!-- open in editor -->
                            <div
                                v-if="view === 'importLight' && (importType !== 'text' || (importType === 'text' && importStatus === 'Competency detected'))"
                                @click="openFramework"
                                class="button is-small is-dark is-outlined is-pulled-right">
                                <span>view in editor</span>
                                <span class="icon">
                                    <i class="fa fa-edit" />
                                </span>
                            </div>
                            <!--  accept preview -->
                            <div
                                @click="doImportTransitionLight"
                                v-if="view === 'importPreview'"
                                class="button  is-small is-primary is-outlined is-pulled-right">
                                <span>
                                    done editing
                                </span>
                                <span class="icon">
                                    <i class="fa fa-arrow-right" />
                                </span>
                            </div>
                            <!--  home -->
                            <router-link
                                v-if="view === 'importLight' && (importType !== 'text' || (importType === 'text' && importStatus === 'Competency detected'))"
                                class="button is-small is-primary is-outlined is -pulled-right"
                                :to="{path: '/frameworks', query: queryParams}">
                                <span>
                                    Done
                                </span>
                                <span class="icon">
                                    <i class="fa fa-home" />
                                </span>
                            </router-link>
                        </div>
                    </div>
                </div>
            </div>
            <div
                v-if="canEditAssertions && managingAssertions"
                class="columns">
                <div class="column is-narrow assertion-subject-select">
                    <span>Manage Assertions for: </span>
                    <button
                        v-if="selectedSubject"
                        class="button is-outlined is-primary assertion-subject-select-button"
                        @click="openSelectSubjectModal">
                        {{ selectedSubject }}
                    </button>
                </div>
            </div>
        </div>
        <template
            v-if="hierarchy">
            <draggable
                v-bind="dragOptions"
                v-model="hierarchy"
                tag="ul"
                class="lode__hierarchy-ul"
                :class=" scrolled ? 'ul-list-scrolled' : ''"
                :disabled="canEdit !== true || !isDraggable || !hierarchyEnabled"
                :group="{ name: 'test' }"
                @start="beginDrag"
                handle=".handle"
                @end="endDrag"
                :item-key="(el) => el.obj.id">
                <template #item="{ element, index }">
                    <HierarchyNode
                        :depth="1"
                        :view="view"
                        @create-new-node-event="onCreateNewNode"
                        :subview="subview"
                        @mounting-node="handleMountingNode"
                        :key="element.obj.id"
                        :obj="element.obj"
                        class="lode__hierarchy-li"
                        :dragging="dragging"
                        :canEdit="canEdit"
                        :hasChild="element.children"
                        :profile="profile"
                        :highlightList="highlightList"
                        :selectAll="selectAll"
                        :newFramework="newFramework"
                        :index="index"
                        :parentStructure="hierarchy"
                        :parent="container"
                        :frameworkEditable="canEdit"
                        :filter="filter"
                        :selectedArray="selectedArray"
                        @begin-drag="beginDrag"
                        @move="move"
                        @select="select"
                        @add="add"
                        @remove-object="removeObject"
                        @draggable-check="onDraggableCheck"
                        :properties="properties"
                        :expandAll="expanded==true"
                        :shiftKey="shiftKey"
                        :arrowKey="arrowKey"
                        :largeNumberOfItems="hasLargeNumberOfItems"
                        :hierarchyEnabled="hierarchyEnabled"
                        :containerSubType="container.subType"
                        :canEditAssertions="canEditAssertions"
                        propagateParentChecked="false" />
                </template>

            <!--</transition-group>-->
            </draggable>
        </template>
        <modal-template :active="showSelectSubjectModal">
            <template #modal-header>
                <p class="is-size-3 modal-card-title has-text-white">
                    Select Subject
                </p>
            </template>
            <template #modal-body>
                <div
                    class="field">
                    <input
                        type="text"
                        class="input"
                        v-model="personFilter"
                        placeholder="search for person...">
                </div>
                <div v-if="filteredAvailablePersons.length === 0 && personFilter === ''">
                    <i class="fa fa-info-circle" /> No users found
                </div>
                <div v-if="filteredAvailablePersons.length > 0">
                    <h4 class="header is-size-3">
                        Available users
                    </h4>
                    <div class="table-container">
                        <table class="table is-hoverable is-fullwidth">
                            <thead>
                                <tr>
                                    <th title="Add as member">
                                        <i class="fa fa-user" />
                                    </th>
                                    <th title="Add as manager">
                                        <i class="fa fa-user-shield" />
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr
                                    style="cursor: pointer;"
                                    @click="setSubject(prs.owner[0])"
                                    v-for="(prs, index) in filteredAvailablePersons"
                                    :key="index">
                                    <td> {{ prs.getName() }} </td>
                                    <td> {{ prs.email }} </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </template>
            <template #modal-foot>
                <div
                    class="button is-outlined is-small"
                    @click="closeSelectSubjectModal"
                    title="Cancel">
                    <span class="icon">
                        <i class="fa fa-times" />
                    </span>
                    <span>
                        cancel
                    </span>
                </div>
            </template>
        </modal-template>
    </div>
</template>
<script>
import {defineAsyncComponent} from 'vue';
import draggable from 'vuedraggable';
import debounce from 'lodash/debounce';
import common from '@/mixins/common.js';
import competencyEdits from '@/mixins/competencyEdits.js';
import ModalTemplate from '@/components/modalContent/ModalTemplate.vue';
import {mapState} from 'pinia';
import {useAppStore} from '@/stores/app';
import {useEditorStore} from '@/stores/editor';
import {useCrosswalkStore} from '@/stores/crosswalk';
import {useLodeStore} from '@/stores/lode';
import {parseIndentedText, appendToFrameworkLists, restoreFrameworkLists, setFrameworkValue} from '@/utils/textCompetencies.js';
export default {
    name: 'Hierarchy',
    mixins: [ common, competencyEdits ],
    props: {
        scrolled: Boolean,
        container: Object,
        containerType: String,
        containerTypeGet: String,
        containerNodeProperty: String,
        containerEdgeProperty: String,
        nodeType: String,
        edgeType: String,
        edgeRelationProperty: String,
        edgeSourceProperty: String,
        edgeTargetProperty: String,
        edgeRelationLiteral: String,
        viewOnly: Boolean,
        repo: Object,
        profile: Object,
        highlightList: Array,
        newFramework: Boolean,
        properties: String,
        view: {
            type: String,
            default: 'framework'
        },
        subview: {
            type: String,
            default: ''
        },
        canEditAssertions: Boolean
    },
    data: function() {
        return {
            LARGE_NUMBER_OF_ITEMS: 200,
            filter: 'showAll',
            dragIcon: 'fa-arrows-alt',
            dragOptions: {
                delay: 0,
                scroll: true,
                disabled: false,
                emptyInsertThreshold: 5,
                swapThreshold: 0.25,
                invertSwap: true,
                invertedSwapThreshold: 0.25,
                animation: 0,
                ghostClass: 'ghost-drag',
                chosenClass: 'chosen-drag',
                dragClass: 'drag',
                scrollSensitivity: 30,
                scrollSpeed: 5,
                forceFallback: true
            },
            multipleSelected: false,
            // Where the last new competency went (a parent id, or the framework's for the top level),
            // so "done & add another" adds the next one there too.
            addingTo: null,
            structure: [],
            once: true,
            dragging: false,
            controlOnStart: false,
            selectAll: false,
            selectedArray: [],
            selectButtonText: null,
            expanded: true,
            showAligned: false,
            isDraggable: true,
            shiftKey: false,
            arrowKey: null,
            hierarchy: null,
            selectedSubject: null,
            availablePersons: [],
            personFilter: '',
            loading: false
        };
    },
    components: {
        HierarchyNode: defineAsyncComponent(() => import('./HierarchyNode.vue')),
        draggable,
        ModalTemplate
    },
    watch: {
        relations: function() {
            this.once = true;
        },
        competencies: function() {
            this.once = true;
        },
        selectedArray: {
            // deep: selections mutate the array in place (EcArray.setAdd) and
            // Vue 3 no longer fires non-deep watchers on in-place mutation.
            deep: true,
            handler: function() {
                this.multipleSelected = this.selectedArray.length > 1;
                this.$emit('selected-array', this.selectedArray);
            }
        },
        addAnother: function(val) {
            if (val) {
                this.onClickCreateNew(this.addingTo);
                useEditorStore().setAddAnother(false);
            }
        },
        once: function(val) {
            if (val) {
                this.computeHierarchy();
            }
        },
        currentSubject: function() {
            this.getSubjectInfo();
        }
    },
    computed: {
        ...mapState(useAppStore, ['importType', 'importStatus', 'importTransition', 'dynamicModalContent']),
        ...mapState(useEditorStore, ['queryParams', 'addAnother', 'manageAssertions', 'copyId', 'cutId', 'nodeInFocus']),
        showSelectSubjectModal: function() {
            return useAppStore().showModalGetter && this.dynamicModalContent === 'Subject';
        },
        hierarchyEnabled: function() {
            if (this.container.subType === 'Collection') {
                return false;
            } else {
                return true;
            }
        },
        filteredAvailablePersons: function() {
            return this.availablePersons.filter(person => {
                return person.getName() && person.getName().toLowerCase().indexOf(this.personFilter.toLowerCase()) > -1 ||
                        person.email && person.email.toLowerCase().indexOf(this.personFilter.toLowerCase()) > -1
                ;
            });
        },
        relations: function() {
            return this.container.relation;
        },
        competencies: function() {
            return this.container.competency;
        },
        // True if competencies can be selected (checked) for the toolbar's selection-based buttons.
        canSelect: function() {
            return this.canEdit && this.hierarchyEnabled &&
                !['import', 'importPreview', 'importLight', 'crosswalk', 'competencySearch'].includes(this.view);
        },
        // True if competencies can be added to this framework from pasted text ("add from text").
        canAddFromText: function() {
            return this.view === 'framework' && this.hierarchyEnabled && this.nodeType === 'EcCompetency';
        },
        addFromTextTitle: function() {
            if (this.multipleSelected) {
                return 'Check at most one competency to add competencies from text under it';
            } else if (this.selectedArray.length === 1) {
                return 'Add competencies from pasted text under the selected competency';
            }
            return 'Add competencies from pasted text at the top level';
        },
        canCopyOrCut: function() {
            if (this.selectedArray && this.selectedArray.length === 1) {
                return true;
            } else {
                return false;
            }
        },
        clipboardContainsItem: function() {
            if (this.copyId !== null || this.cutId !== null) {
                return true;
            } else {
                return false;
            }
        },
        canPaste: function() {
            // Enable paste when the clipboard holds an item and a different node is
            // selected to paste under. Selection (selectedArray) is the reliable
            // signal: the old gate required nodeInFocus, which was only ever set by
            // an @focus handler on the node checkbox — but that checkbox is
            // display:none (bulma is-checkradio) and can never receive focus, so
            // nodeInFocus stayed null and paste never enabled (DND-05).
            const clipboardId = this.copyId !== null ? this.copyId : this.cutId;
            if (clipboardId === null || clipboardId === undefined) {
                return false;
            }
            return this.selectedArray.some((id) => id !== clipboardId);
        },
        alignmentsToSave() {
            const crosswalkStore = useCrosswalkStore();
            if (crosswalkStore.alignmentsToSave) {
                return crosswalkStore.alignmentsToSave;
            } else {
                return [];
            }
        },
        showAddComments() {
            const editorStore = useEditorStore();
            if (editorStore.queryParams.concepts === "true" || editorStore.conceptMode === true || editorStore.progressionMode === true) {
                return false;
            }
            return useAppStore().canAddComments;
        },
        // True if the current client can edit this object.
        canEdit: function() {
            if (this.viewOnly === true) {
                return false;
            }
            return this.canEditAny(this.container);
        },
        hasLargeNumberOfItems: function() {
            if (this.container == null) {
                return false;
            }
            return this.container.competency && this.container.competency.length >= this.LARGE_NUMBER_OF_ITEMS;
        },
        managingAssertions: function() {
            return this.manageAssertions;
        },
        currentSubject: function() {
            return useEditorStore().getSubject;
        },
        editingCompetency: function() {
            return useEditorStore().selectedCompetency != null;
        }
    },
    mounted: function() {
        let me = this;
        var precache = [];
        if (this.container[this.containerNodeProperty] != null) {
            precache = precache.concat(this.container[this.containerNodeProperty]); 
        }
        if (this.container[this.containerEdgeProperty] != null) {
            precache = precache.concat(this.container[this.containerEdgeProperty]); 
        }
        if (precache.length > 0) {
            this.repo.multiget(precache, function(success) {
                me.computeHierarchy();
            }, appError);
        } else {
            me.computeHierarchy();
        }
        if (this.queryParams) {
            if (this.queryParams.singleSelect) {
                this.selectButtonText = this.queryParams.singleSelect;
            }
            if (this.queryParams.select) {
                if (this.queryParams.select !== "" && this.queryParams.select !== "select") {
                    this.selectButtonText = this.queryParams.select;
                }
            }
        }
        if (this.hasLargeNumberOfItems) {
            this.expanded = false;
        }
        window.addEventListener("keydown", this.keydown);
        window.addEventListener("keyup", this.keyup);
        if (useEditorStore().getSubject) {
            this.getSubjectInfo();
        }
    },
    beforeUnmount: function() {
        window.removeEventListener('keyup', this.keyup);
        window.removeEventListener('keydown', this.keydown);
    },
    methods: {
        doClearImport: function() {
            useAppStore().clearImport();
        },
        doImportTransitionLight: function() {
            useAppStore().setImportTransition('light');
        },
        clearClipboard: function() {
            const editorStore = useEditorStore();
            editorStore.setCopyId(null);
            editorStore.setCutId(null);
            editorStore.setPaste(false);
        },
        cutClick: function() {
            const editorStore = useEditorStore();
            if (this.selectedArray && this.selectedArray.length === 1) {
                editorStore.setCutId(this.selectedArray[0]);
            }
            editorStore.setCopyId(null);
            editorStore.setPaste(false);
        },
        copyClick: function() {
            const editorStore = useEditorStore();
            if (this.selectedArray && this.selectedArray.length === 1) {
                editorStore.setCopyId(this.selectedArray[0]);
            }
            editorStore.setCutId(null);
            editorStore.setPaste(false);
        },
        pasteClick: function() {
            const editorStore = useEditorStore();
            // Paste under the selected target node (the selected node that isn't the
            // clipboard item). Set it as nodeInFocus so the matching HierarchyNode's
            // `paste` watcher performs the move, then trigger the paste.
            const clipboardId = this.copyId !== null ? this.copyId : this.cutId;
            const targetId = this.selectedArray.find((id) => id !== clipboardId);
            if (targetId === undefined) {
                return;
            }
            editorStore.setNodeInFocus(targetId);
            editorStore.setPaste(true);
        },
        // Returns "x", "c" or "v" for a hierarchy clipboard shortcut, otherwise null.
        // Keys typed into a text field are left alone.
        clipboardShortcut(e) {
            if (!e.key || e.altKey || e.metaKey || e.shiftKey === e.ctrlKey) {
                return null;
            }
            const key = e.key.toLowerCase();
            if (key !== "x" && key !== "c" && key !== "v") {
                return null;
            }
            if (!['framework', 'concept'].includes(this.view) || !this.hierarchyEnabled) {
                return null;
            }
            const target = e.target;
            if (!target) {
                return key;
            }
            const typing = target.isContentEditable || target.tagName === "TEXTAREA" || target.tagName === "SELECT" ||
                target.tagName === "INPUT" && !["checkbox", "radio", "button", "submit", "reset"].includes(target.type);
            return typing ? null : key;
        },
        keydown(e) {
            if (!this.editingCompetency) {
                if (this.canEdit) {
                    if (e.shiftKey) {
                        this.shiftKey = true;
                    }
                    if (e.key.indexOf("Arrow") !== -1 && e.shiftKey) {
                        this.arrowKey = e.key;
                    }
                    // Shift + X / C / V (as documented) or Ctrl + X / C / V cut, copy and
                    // paste the selected competency, doing what the toolbar buttons do.
                    // e.key is upper case while Shift is held, so compare case-insensitively.
                    const clipboardKey = this.clipboardShortcut(e);
                    if (clipboardKey === "x" && this.canCopyOrCut) {
                        this.cutClick();
                    } else if (clipboardKey === "c" && this.canCopyOrCut) {
                        this.copyClick();
                    } else if (clipboardKey === "v" && this.canPaste) {
                        this.pasteClick();
                    }
                }
                if (e.key.indexOf("Arrow") !== -1 && !e.shiftKey && !e.ctrlKey) {
                    if (e.key === "ArrowLeft") {
                        this.expanded = false;
                    } else if (e.key === "ArrowRight") {
                        this.expanded = true;
                    }
                }
            }
        },
        keyup(e) {
            if (!e.shiftKey) {
                this.shiftKey = false;
            }
            if (e.key.indexOf("Arrow") !== -1) {
                this.arrowKey = null;
            }
        },
        showModal(val, data) {
            if (val === 'export') {
                useEditorStore().setItemToExport(this.container);
                useAppStore().openModal({title: 'Export Framework', component: 'ExportOptionsModal'});
            } else if (val === 'subject') {
                useAppStore().openModal('Subject');
            }
        },
        openFramework: async function() {
            var f = await EcFramework.get(this.container.shortId());
            useEditorStore().setFramework(f);
            this.$router.push({name: "framework", params: {frameworkId: this.container.id}});
        },
        changeFrameworkTarget: function() {
            useCrosswalkStore().setStep(1);
        },
        changeFrameworkSource: function() {
            useCrosswalkStore().setStep(0);
        },
        filterHierarchy: function(typeOfFilter) {
            // mightnot need val if I can watch something else for css updates on buttons
            this.filter = typeOfFilter;
        },
        onCreateNewNode: function(parentId, previousSiblingId) {
            this.add(parentId, previousSiblingId);
        },
        /*
         * when a child node is mounted it emits an event
         * and a timeout is started
         */
        handleMountingNode: function() {
            this.startTime();
        },
        /*
         * each mount resets the timeout
         * if the timeout length is met (no new nodes)
         * the done loading event is triggered
         */
        startTime: debounce(function() {
            this.$emit('done-loading-nodes');
        }, 100),
        computeHierarchy: async function() {
            var me = this;
            var r = {};
            var top = {};
            if (this.container == null) {
                return r; 
            }
            // Fetch all nodes in parallel
            if (this.container[this.containerNodeProperty] !== null && this.container[this.containerNodeProperty] !== undefined) {
                const nodeIds = this.container[this.containerNodeProperty];
                const nodePromises = nodeIds.map(async(nodeId) => {
                    let c = await window[this.nodeType].get(nodeId);
                    if (c == null) {
                        c = await EcRepository.get(nodeId);
                        if (c && c.encryptedType && c.encryptedType.toLowerCase() === this.containerNodeProperty) {
                            let encryptedType = "Ec" + c.encryptedType;
                            let comp = new window[encryptedType]();
                            comp.copyFrom(await EcEncryptedValue.fromEncryptedValue(c));
                            c = comp;
                        }
                    }
                    return {nodeId, c};
                });
                const results = await Promise.all(nodePromises);
                for (const {nodeId, c} of results) {
                    if (c !== null) {
                        r[nodeId] = r[c.shortId()] = top[c.shortId()] = c;
                    }
                }
            }
            // Fetch all edges in parallel
            if (this.container[this.containerEdgeProperty] != null && this.container[this.containerEdgeProperty] !== undefined) {
                const edgeIds = this.container[this.containerEdgeProperty];
                const edgePromises = edgeIds.map(async(edgeId) => {
                    return window[this.edgeType].get(edgeId);
                });
                const edges = await Promise.all(edgePromises);
                for (const a of edges) {
                    if (a != null) {
                        if (a[this.edgeRelationProperty] === this.edgeRelationLiteral) {
                            if (r[a[this.edgeTargetProperty]] == null) continue;
                            if (r[a[this.edgeSourceProperty]] == null) continue;
                            if (r[a[this.edgeTargetProperty]]._children == null) {
                                r[a[this.edgeTargetProperty]]._children = []; 
                            }
                            r[a[this.edgeTargetProperty]]._children.push(r[a[this.edgeSourceProperty]]);
                            delete top[a[this.edgeSourceProperty]];
                        }
                    } else {
                        appLog("Hierarchy: Could not find edge: (unknown)");
                    }
                }
            }
            if (this.container[this.containerNodeProperty] != null) {
                for (var i = 0; i < this.container[this.containerNodeProperty].length; i++) {
                    if (!r[this.container[this.containerNodeProperty][i]] || r[this.container[this.containerNodeProperty][i]]._children == null) continue;
                    r[this.container[this.containerNodeProperty][i]]._children.sort(function(a, b) {
                        return me.container[me.containerNodeProperty].indexOf(a.shortId()) - me.container[me.containerNodeProperty].indexOf(b.shortId());
                    });
                }
            }
            this.structure.splice(0, this.structure.length);
            var keys = EcObject.keys(top);
            for (var i = 0; i < keys.length; i++) {
                this.structure.push(top[keys[i]]); 
            }
            this.structure.sort(function(a, b) {
                return me.container[me.containerNodeProperty].indexOf(a.shortId()) - me.container[me.containerNodeProperty].indexOf(b.shortId());
            });
            this.packChildren(this.structure);
            this.deleteUnderscore(this.structure);
            this.once = false;
            this.hierarchy = this.structure;
        },
        packChildren: function(item, visited) {
            if (item == null) return;
            if (!visited) visited = new Set();
            for (var i = 0; i < item.length; i++) {
                if (!item[i].obj) {
                    item[i] = {
                        obj: item[i],
                        children: item[i]._children === undefined ? [] : item[i]._children
                    };
                }
            }
            for (var i = 0; i < item.length; i++) {
                var id = item[i].obj && item[i].obj.id ? item[i].obj.id : item[i].obj && item[i].obj.shortId ? item[i].obj.shortId() : i;
                if (visited.has(id)) {
                    item[i].children = [];
                    continue;
                }
                visited.add(id);
                this.packChildren(item[i].children, visited);
            }
        },
        deleteUnderscore: function(item, visited) {
            if (item == null) return;
            if (!visited) visited = new Set();
            for (var i = 0; i < item.length; i++) {
                var id = item[i].obj && item[i].obj.id ? item[i].obj.id : i;
                if (visited.has(id)) continue;
                visited.add(id);
                delete item[i].obj._children;
                this.deleteUnderscore(item[i].children, visited);
            }
        },
        // WARNING: The Daemon of OBO lingers in these here drag and move methods. The library moves the objects, and OBO will then come get you!
        beginDrag: function(event) {
            this.dragging = true;
            if (event !== undefined) {
                this.controlOnStart = event.originalEvent.ctrlKey || event.originalEvent.shiftKey;
            }
        },
        endDrag: function(foo) {
            if (foo.to.id === 'framework_drag') {
                this.dragging = false;
                return;
            }
            appLog(foo.oldIndex, foo.newIndex);
            var toId = null;
            var toLast = false;
            if (this.shiftKey) {
                this.controlOnStart = true;
            }
            if (foo.from.id === foo.to.id) {
                if (foo.newIndex + 1 < this.hierarchy.length) {
                    toId = this.hierarchy[foo.newIndex + 1].obj.shortId();
                } else if (foo.newIndex === this.hierarchy.length - 1) {
                    toLast = true;
                }
            } else {
                if (foo.to.children[foo.newIndex] === undefined) {
                    toId = foo.to.id;
                } else {
                    if (foo.newIndex + 1 < foo.to.children.length) {
                        toId = foo.to.children[foo.newIndex + 1].id;
                    }
                }
            }
            this.move(
                this.structure[foo.oldIndex].obj.shortId(),
                toId,
                foo.from.id,
                foo.to.id,
                !this.controlOnStart, toLast);
        },
        // fromId is the id of the object you're moving. toId is the id of the object that will be immediately below this object after the move, at the same level of hierarchy.
        move: async function(fromId, toId, fromContainerId, toContainerId, removeOldRelations, toLast) {
            this.once = true;
            let last = toLast;
            var me = this;
            var initialCompetencies = me.container[me.containerNodeProperty] ? me.container[me.containerNodeProperty].slice() : null;
            var initialRelations = me.container[me.containerEdgeProperty] ? me.container[me.containerEdgeProperty].slice() : null;
            var addedEdges = [];
            if (!EcArray.isArray(me.container[me.containerEdgeProperty])) {
                me.container[me.containerEdgeProperty] = [];
            }
            if (fromId !== toId) {
                var fromIndex = this.container[this.containerNodeProperty].indexOf(fromId);
                appLog(fromIndex);
                if ((toId == null || toId === undefined) && fromContainerId === toContainerId && fromIndex >= this.container[this.containerNodeProperty].length - 2) {
                    last = true;
                }
                this.container[this.containerNodeProperty].splice(fromIndex, 1);
                var toIndex = null;
                if (toId == null || toId === undefined) {
                    toIndex = -1;
                } else {
                    toIndex = this.container[this.containerNodeProperty].indexOf(toId);
                }
                appLog(toIndex);
                if (last) {
                    this.container[this.containerNodeProperty].push(fromId);
                } else {
                    this.container[this.containerNodeProperty].splice(toIndex, 0, fromId);
                }
            }
            if (fromContainerId !== toContainerId) {
                var source = await window[this.nodeType].get(fromId);
                let target;
                if (toContainerId === this.container.id) {
                    target = toContainerId ? await window['EcFramework'].get(toContainerId) : null;
                } else {
                    target = toContainerId ? await window[this.nodeType].get(toContainerId) : null;
                }
                if (removeOldRelations === true && fromId !== toContainerId) {
                    for (var i = 0; i < this.container[this.containerEdgeProperty].length; i++) {
                        var a = await window[this.edgeType].get(this.container[this.containerEdgeProperty][i]);
                        if (a == null) {
                            continue; 
                        }
                        if (a[this.edgeRelationProperty] === this.edgeRelationLiteral) {
                            if (a[this.edgeTargetProperty] == null) continue;
                            if (a[this.edgeSourceProperty] == null) continue;
                            if (a[this.edgeSourceProperty] !== fromId && (this.cutId ? this.cutId && a[this.edgeTargetProperty] !== fromId : true)) continue;
                            appLog("Identified edge to remove: ", JSON.parse(a.toJson()));
                            this.container[this.containerEdgeProperty].splice(i--, 1);
                        }
                    }
                }
                if (toContainerId != null && toContainerId !== "") {
                    var a = new window[this.edgeType]();
                    if (EcIdentityManager.default.ids != null && EcIdentityManager.default.ids.length > 0) {
                        a.addOwner(EcIdentityManager.default.ids[0].ppk.toPk());
                    }
                    if (this.container.owner && this.container.owner.length > 0) {
                        for (var j = 0; j < this.container.owner.length; j++) {
                            var owner = this.container.owner[j];
                            a.addOwner(EcPk.fromPem(owner));
                        }
                    }
                    if (this.container.reader && this.container.reader.length > 0) {
                        for (var j = 0; j < this.container.reader.length; j++) {
                            var reader = this.container.reader[j];
                            a.addReader(EcPk.fromPem(reader));
                        }
                    }
                    if (target != null && target !== undefined && source.shortId() !== target.shortId()) {
                        if (me.queryParams && me.queryParams.newObjectEndpoint) {
                            a.generateShortId(this.queryParams.newObjectEndpoint);
                        } else {
                            a.assignId(me.repo.selectedServer, EcCrypto.md5(source.shortId()) + "_" + this.edgeRelationLiteral + "_" + EcCrypto.md5(target.shortId()));
                        }
                        a.source = source.shortId();
                        a.target = target.shortId();
                        a.relationType = this.edgeRelationLiteral;
                        this.container[this.containerEdgeProperty].push(a.shortId());
                        addedEdges.push(a.shortId());
                        appLog("Added edge: ", JSON.parse(a.toJson()));
                        if (useEditorStore().private === true) {
                            a = await EcEncryptedValue.toEncryptedValue(a);
                        }
                        this.repo.saveTo(a, appLog, appError);
                    }
                }
            }
            var stripped = this.stripEmptyArrays(this.container);
            var edits = [];
            for (var i = 0; i < addedEdges.length; i++) {
                edits.push({operation: "addNew", id: addedEdges[i]});
            }
            edits.push(
                {operation: "update", id: me.container.shortId(), fieldChanged: ["competency", "relation"], initialValue: [initialCompetencies, initialRelations], changedValue: [this.container.competency, this.container.relation]}
            );
            useEditorStore().addEditsToUndo(edits);
            stripped["schema:dateModified"] = new Date().toISOString();
            if (useEditorStore().private === true && EcEncryptedValue.encryptOnSaveMap[stripped.id] !== true) {
                stripped = await EcEncryptedValue.toEncryptedValue(stripped);
            }
            this.repo.saveTo(stripped, appLog, appError);
            this.dragging = false;
        },
        add: async function(containerId, previousSibling) {
            var me = this;
            this.addingTo = containerId;
            var c = new window[this.nodeType]();
            var initialCompetencies = this.container.competency ? this.container.competency.slice() : null;
            var initialRelations = this.container.relation ? this.container.relation.slice() : null;
            if (this.queryParams) {
                if (this.queryParams.newObjectEndpoint != null) {
                    c.generateShortId(this.queryParams.newObjectEndpoint);
                } else {
                    c.generateId(this.repo.selectedServer);
                }
            } else {
                c.generateId(this.repo.selectedServer);
            }
            if (EcIdentityManager.default.ids != null && EcIdentityManager.default.ids.length > 0) {
                c.addOwner(EcIdentityManager.default.ids[0].ppk.toPk());
            }
            if (this.container.owner && this.container.owner.length > 0) {
                for (var j = 0; j < this.container.owner.length; j++) {
                    var owner = this.container.owner[j];
                    c.addOwner(EcPk.fromPem(owner));
                }
            }
            if (this.container.reader && this.container.reader.length > 0) {
                for (var j = 0; j < this.container.reader.length; j++) {
                    var reader = this.container.reader[j];
                    c.addReader(EcPk.fromPem(reader));
                }
            }
            var nodeType = this.nodeType;
            if (this.nodeType.indexOf("Ec") === 0) {
                nodeType = this.nodeType.substring(2);
            }
            const editorStore = useEditorStore();
            if (editorStore.defaultLanguage) {
                c.name = {"@language": editorStore.defaultLanguage, "@value": "New " + nodeType};
            } else {
                c.name = "New " + nodeType;
            }
            c["schema:dateCreated"] = new Date().toISOString();
            c["schema:dateModified"] = new Date().toISOString();
            this.container["schema:dateModified"] = new Date().toISOString();
            appLog("Added node: ", JSON.parse(c.toJson()));
            useEditorStore().setNewCompetency(c.shortId());
            if (useEditorStore().private === true) {
                c = await EcEncryptedValue.toEncryptedValue(c);
            }
            try {
                await this.repo.saveTo(c);
                if (!EcArray.isArray(me.container[me.containerNodeProperty])) {
                    me.container[me.containerNodeProperty] = [];
                }
                if (previousSibling == null || previousSibling === undefined) {
                    me.container[me.containerNodeProperty].push(c.shortId());
                } else {
                    // Insert immediately after the sibling
                    var index = me.container[me.containerNodeProperty].indexOf(previousSibling);
                    me.container[me.containerNodeProperty].splice(index + 1, 0, c.shortId());
                }
                useEditorStore().addEditsToUndo([
                    {operation: "addNew", id: c.shortId()},
                    {operation: "update", id: me.container.shortId(), fieldChanged: ["competency"], initialValue: [initialCompetencies], changedValue: [me.container.competency]}
                ]);
                if (containerId === me.container.shortId()) {
                    var toSave = me.container;
                    toSave["schema:dateModified"] = new Date().toISOString();
                    if (useEditorStore().private === true && EcEncryptedValue.encryptOnSaveMap[me.container.id] !== true) {
                        toSave = await EcEncryptedValue.toEncryptedValue(me.container);
                    }
                    await me.repo.saveTo(me.stripEmptyArrays(toSave));
                    me.once = true;
                } else {
                    var a = new window[me.edgeType]();
                    if (EcIdentityManager.default.ids != null && EcIdentityManager.default.ids.length > 0) {
                        a.addOwner(EcIdentityManager.default.ids[0].ppk.toPk());
                    }
                    if (me.container.owner && me.container.owner.length > 0) {
                        for (var j = 0; j < me.container.owner.length; j++) {
                            var owner = me.container.owner[j];
                            a.addOwner(EcPk.fromPem(owner));
                        }
                    }
                    if (me.container.reader && me.container.reader.length > 0) {
                        for (var j = 0; j < me.container.reader.length; j++) {
                            var reader = me.container.reader[j];
                            a.addReader(EcPk.fromPem(reader));
                        }
                    }
                    if (me.queryParams && me.queryParams.newObjectEndpoint) {
                        a.generateShortId(me.queryParams.newObjectEndpoint);
                    } else {
                        a.assignId(me.repo.selectedServer, EcCrypto.md5(c.shortId()) + "_" + me.edgeRelationLiteral + "_" + EcCrypto.md5(containerId));
                    }
                    a.source = c.shortId();
                    a.target = containerId;
                    if (a.source !== a.target) {
                        a.relationType = me.edgeRelationLiteral;
                        if (!EcArray.isArray(me.container[me.containerEdgeProperty])) {
                            me.container[me.containerEdgeProperty] = [];
                        }
                        me.container[me.containerEdgeProperty].push(a.shortId());
                        appLog("Added edge: ", JSON.parse(a.toJson()));
                        useEditorStore().addEditsToUndo([
                            {operation: "addNew", id: c.shortId()},
                            {operation: "update", id: me.container.shortId(), fieldChanged: ["competency", "relation"], initialValue: [initialCompetencies, initialRelations], changedValue: [me.container.competency, me.container.relation]}
                        ]);
                        var toSave = me.container;
                        toSave["schema:dateModified"] = new Date().toISOString();
                        if (useEditorStore().private === true) {
                            a = await EcEncryptedValue.toEncryptedValue(a);
                            if (EcEncryptedValue.encryptOnSaveMap[me.container.id] !== true) {
                                toSave = await EcEncryptedValue.toEncryptedValue(me.container);
                            }
                        }
                        await me.repo.multiput([a, me.stripEmptyArrays(toSave)]);
                        me.once = true;
                    }
                }
            } catch (e) {
                appError(e);
            }
        },
        // Supports save() by removing reactify arrays.
        stripEmptyArrays(o) {
            // TODO: Investigate use of Vue.$set instead of reactification method.
            if (EcArray.isArray(o)) {
                if (o.length === 0) {
                    return null;
                }
                for (var i = 0; i < o.length; i++) {
                    o[i] = this.stripEmptyArrays(o[i]);
                    if (o[i] == null) {
                        o.splice(i--, 1);
                    }
                }
            } else if (EcObject.isObject(o)) {
                for (var key in o) {
                    var value = this.stripEmptyArrays(o[key]);
                    if (value == null) {
                        delete o[key];
                    }
                }
            }
            return o;
        },
        select: function(objId, checked) {
            if (checked) {
                EcArray.setAdd(this.selectedArray, objId);
            } else {
                EcArray.setRemove(this.selectedArray, objId);
            }
        },
        removeObject: function(thing) {
            this.$emit('remove-object', thing);
        },
        onDraggableCheck: function(checked) {
            this.isDraggable = checked;
        },
        clickToSearch: async function() {
            let selected = null;
            if (this.selectedArray && this.selectedArray.length === 1) {
                selected = await EcRepository.get(this.selectedArray[0]);
            }
            useEditorStore().setSelectedCompetency(selected);
            var payload = {
                selectedCompetency: selected,
                searchType: 'Competency',
                copyOrLink: true,
                component: 'SearchModal'
            };
            this.$emit('search-things', payload);
            const lodeStore = useLodeStore();
            lodeStore.setCompetencySearchModalOpen(true);
            lodeStore.setSearchType("Competency");
            lodeStore.setCopyOrLink(true);
            lodeStore.setIncludeRelations(this.container.subType !== "Collection");
        },
        cancelImport: function() {
            this.deleteObject(this.container);
            useAppStore().clearImport();
        },
        // Opens the "add from text" box for adding under the checked competency, or at the top level.
        openAddFromText: async function() {
            let parentId = this.container.shortId();
            let target = this.container;
            if (this.selectedArray.length === 1) {
                parentId = this.selectedArray[0];
                target = await EcRepository.get(parentId);
            }
            useAppStore().openModal({
                component: 'AddCompetenciesFromText',
                targetName: target?.getName ? target.getName() : parentId,
                underCompetency: parentId !== this.container.shortId(),
                add: (text) => this.addFromText(text, parentId)
            });
        },
        // Adds the owners and readers a new competency or relation in this framework gets, as add() does.
        addOwnersAndReaders: function(obj) {
            if (EcIdentityManager.default.ids != null && EcIdentityManager.default.ids.length > 0) {
                obj.addOwner(EcIdentityManager.default.ids[0].ppk.toPk());
            }
            for (const owner of this.container.owner || []) {
                obj.addOwner(EcPk.fromPem(owner));
            }
            for (const reader of this.container.reader || []) {
                obj.addReader(EcPk.fromPem(reader));
            }
        },
        /*
         * Adds the competencies written in text (one per line, indented lines under the line above, as
         * the Paste Text import reads them) to this framework, under parentId (the framework's own id
         * for the top level). Saves the competencies, their relations and the framework together, with
         * the owners, readers and ids add() gives a new competency. Resolves to the number added.
         */
        addFromText: async function(text, parentId) {
            const endpoint = this.queryParams?.newObjectEndpoint || null;
            const {competencies, relations, topLevel} = await parseIndentedText(text, endpoint || this.repo.selectedServer, this.repo);
            if (competencies.length === 0) {
                return 0;
            }
            const now = new Date().toISOString();
            this.prepareTextCompetencies(competencies, now);
            // Under a competency, the text's top-level lines narrow it.
            if (parentId !== this.container.shortId()) {
                relations.push(...topLevel.map((c) => this.newTextRelation(c.shortId(), parentId)));
            }
            this.prepareTextRelations(relations, endpoint);
            // Save the new competencies and relations before the framework lists them, as add() does: the
            // hierarchy redraws when the framework changes and must be able to load them.
            await this.saveNewObjects(competencies.concat(relations));
            const before = await this.saveFrameworkWith(competencies, relations, now);
            const edits = competencies.concat(relations).map((o) => ({operation: "addNew", id: o.shortId()}));
            edits.push({operation: "update", id: this.container.shortId(), fieldChanged: ["competency", "relation"], initialValue: [before.nodes, before.edges], changedValue: [this.container.competency, this.container.relation]});
            useEditorStore().addEditsToUndo(edits);
            this.once = true;
            return competencies.length;
        },
        // Gives competencies added from text the owners, readers, language and dates add() gives one.
        prepareTextCompetencies: function(competencies, now) {
            const editorStore = useEditorStore();
            for (const c of competencies) {
                this.addOwnersAndReaders(c);
                if (editorStore.defaultLanguage) {
                    c.name = {"@language": editorStore.defaultLanguage, "@value": c.getName()};
                }
                c["schema:dateCreated"] = now;
                c["schema:dateModified"] = now;
            }
        },
        // A relation saying source narrows target.
        newTextRelation: function(source, target) {
            const a = new window[this.edgeType]();
            a.source = source;
            a.target = target;
            a.relationType = this.edgeRelationLiteral;
            return a;
        },
        // Gives relations added from text the owners, readers and ids add() gives one.
        prepareTextRelations: function(relations, endpoint) {
            for (const a of relations) {
                this.addOwnersAndReaders(a);
                if (endpoint) {
                    a.generateShortId(endpoint);
                } else {
                    a.assignId(this.repo.selectedServer, EcCrypto.md5(a.source) + "_" + this.edgeRelationLiteral + "_" + EcCrypto.md5(a.target));
                }
            }
        },
        // Saves new objects in one request, encrypted in a private framework.
        saveNewObjects: async function(objects) {
            let toSave = objects;
            if (useEditorStore().private === true) {
                toSave = await Promise.all(toSave.map((o) => EcEncryptedValue.toEncryptedValue(o)));
            }
            await this.repo.multiput(toSave);
        },
        /*
         * Lists the competencies and relations in this framework and saves it. Resolves to the lists as
         * they were; if the save fails, puts them back and rejects.
         */
        saveFrameworkWith: async function(competencies, relations, now) {
            const container = this.container;
            const before = appendToFrameworkLists(container, this.containerNodeProperty, this.containerEdgeProperty,
                competencies.map((c) => c.shortId()), relations.map((a) => a.shortId()));
            setFrameworkValue(container, "schema:dateModified", now);
            let framework = container;
            if (useEditorStore().private === true && EcEncryptedValue.encryptOnSaveMap[container.id] !== true) {
                framework = await EcEncryptedValue.toEncryptedValue(container);
            }
            try {
                await this.repo.saveTo(this.stripEmptyArrays(framework));
            } catch (e) {
                // The framework was not saved: show it as it was.
                restoreFrameworkLists(container, this.containerNodeProperty, this.containerEdgeProperty, before);
                throw e;
            }
            return before;
        },
        // Adds a new competency under parent (the framework itself for the top level).
        onClickCreateNew: async function(parent) {
            if (parent == null) {
                parent = this.container.shortId();
            }
            this.loading = true;
            try {
                await this.add(parent, null);
            } catch (e) {
                appError(e);
            }
            this.loading = false;
        },
        deleteSelected: async function() {
            let item = await EcRepository.get(this.selectedArray[0]);
            this.deleteObject(item);
            this.selectedArray.splice(0, this.selectedArray.length);
        },
        setSubject: function(subject) {
            useEditorStore().setSubject(subject);
            this.closeSelectSubjectModal();
        },
        openSelectSubjectModal: async function() {
            let people = await EcPerson.search(window.repo, '*', null, null, {size: 10000});
            this.availablePersons = people;
            this.showModal('subject');
        },
        closeSelectSubjectModal: function() {
            useAppStore().closeModal();
        },
        getSubjectInfo: function() {
            EcPerson.getByPk(window.repo, EcPk.fromPem(useEditorStore().getSubject)).then((person) => {
                let name = person.name;
                if (EcIdentityManager.default.ids[0].ppk.toPk().toPem() === person.owner[0]) {
                    name = 'Myself';
                }
                this.selectedSubject = name;
            });
        }
    }
};
</script>


<style lang="scss">
    @import '@/scss/variables.scss';

    .assertion-subject-select-button {
        margin-left: 1rem;
    }
</style>