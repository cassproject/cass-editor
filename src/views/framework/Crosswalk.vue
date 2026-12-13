<template>
    <div>
        <!-- busy modal-->
        <div
            class="modal"
            :class="[{'is-active': crosswalkSaveBusy}]">
            <div class="modal-background" />
            <div class="modal-content has-text-centered">
                <span class="icon is-large has-text-center has-text-link">
                    <i class="fas fa-2x fa-spinner is-info fa-pulse" />
                </span>
            </div>
        </div>
        <main-layout
            :rightActive="showRightAside"
            :simple="true">
            <template #top>
                <div class="crosswalk-topbar">
                    <div
                        style="width: 100%;"
                        class="columns is-spaced is-vcentered is-multiline is-mobile">
                        <div class="column">
                            <h2 class="has-text-dark has-text-weight-bold is-size-5 text-align-left">
                                Crosswalk
                            </h2>
                        </div>
                        <div class="column">
                            <span class="tags">
                                <span
                                    v-if="alignmentsToSave.length > 0"
                                    class="is-size-6 is-dark tag">
                                    adding {{ alignmentsToSave.length }}
                                </span>
                                <span
                                    v-if="alignmentsToDelete.length > 0"
                                    class="tag is-size-6 is-dark">
                                    removing {{ alignmentsToDelete.length }}
                                </span>
                            </span>
                        </div>
                        <div class="column">
                            <div class="buttons is-right">
                                <a
                                    href="docs/authoring/crosswalk-tool/"
                                    target="_blank"
                                    title="Go to documentation on crosswalking"
                                    class="button is-primary is-outlined">
                                    <span class="icon">
                                        <i class="far fa-question-circle" />
                                    </span>
                                    <span>
                                        Help
                                    </span>
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </template>
            <template #body>
                <div
                    id="crosswalk"
                    class="crosswalk">
                    <div class="crosswalk-column is-gapless is-paddiingless is-marginless is-multiline">
                        <div class="has-background-light crosswalk-top-section">
                            <!-- steps -->
                            <div class="crosswalk__steps">
                                <div
                                    class="step-item"
                                    :class="[{'complete': item.complete}, {'current': index === step}]"
                                    v-for="(item, index) in steps"
                                    :key="index">
                                    <div
                                        class="step-marker"
                                        :class="[{'has-background-primary': index === step}, { 'has-background-success': step > index}, { 'has-background-medium': step < index}]">
                                        <span
                                            v-if="item.name === 'from'"
                                            class="has-text-white">
                                            A
                                        </span>
                                        <span
                                            v-if="item.name === 'to'"
                                            class="has-text-white">
                                            B
                                        </span>
                                        <i
                                            v-if="item.name === 'align'"
                                            class="fa fa-network-wired" />
                                        <i
                                            v-if="item.name === 'review'"
                                            class="fa fa-check" />
                                    </div>
                                    <p class="step-details is-hidden-touch">
                                        <span :class="[{'has-text-primary has-text-weight-bold': index === step}, { 'has-text-success': step > index}, { 'has-text-medium': step < index}]">
                                            {{ item.description }}
                                        </span>
                                        <span
                                            v-if="item.complete"
                                            class="icon has-text-success">
                                            <i class="fa fa-check" />
                                        </span>
                                    </p>
                                </div>
                            </div>
                            <!-- buttons -->
                            <div
                                v-if="step===2"
                                class="crosswalk__buttons">
                                <div class="container">
                                    <h2 class="title is-size-1">
                                        <button type="button"
                                            v-if="workingAlignmentsChanged"
                                            @click="applyWorkingAlignmentChanges"
                                            class="button is-pulled-right is-outlined is-primary">
                                            <span class="icon">
                                                <i class="fa fa-plus" />
                                            </span>
                                            <span>
                                                apply alignments
                                            </span>
                                        </button>
                                        <button type="button"
                                            v-if="(alignmentsToSave.length > 0 || alignmentsToDelete.length > 0) && sourceState === 'ready'"
                                            @click="goToSummaryAndSave"
                                            class="button  is-pulled-right is-outlined is-primary">
                                            <span class="icon">
                                                <i class="fa fa-arrow-right" />
                                            </span>
                                            <span>
                                                save & review
                                            </span>
                                        </button>
                                    </h2>
                                </div>
                            </div>
                            <!-- search -->
                            <div
                                class="crosswalk__search column is-8 is-offset-1"
                                v-if="step < 2 ">
                                <div class="container">
                                    <SearchBar
                                        view="crosswalk"
                                        filterSet="basic"
                                        :ownedByMe="true"
                                        searchType="framework" />
                                </div>
                            </div>
                        </div>
                        <!-- step framework list for selecting a & b -->
                        <transition
                            name="slide-fade">
                            <div
                                v-if="step === 0"
                                class="column is-12 crosswalk__list">
                                <div class="container mt-4">
                                    <List
                                        :type="type"
                                        :repo="repo"
                                        :view="view"
                                        :click="frameworkClickSource"
                                        :searchOptions="searchOptions"
                                        :paramObj="paramObj"
                                        :disallowEdits="true"
                                        :filterToEditable="true" />
                                </div>
                            </div>
                        </transition>
                        <!-- step framework list for selecting a & b -->
                        <transition
                            name="slide-fade">
                            <div
                                v-if="step === 1"
                                class="column is-12 crosswalk__list">
                                <div class="container">
                                    <List
                                        :type="type"
                                        :repo="repo"
                                        :view="view"
                                        :click="frameworkClickTarget"
                                        :searchOptions="searchOptions"
                                        :paramObj="paramObj"
                                        :disallowEdits="true" />
                                </div>
                            </div>
                        </transition>
                        <!-- double hierarchy view -->
                        <transition
                            name="slide-fade">
                            <div
                                v-if="step === 2"
                                class="column is-12 crosswalk__double-hierarchy">
                                <div class="columns is-mobile crosswalk__double-heirarchy__column">
                                    <div
                                        class="column is-6 has-text-centered"
                                        v-if="!crosswalkSourceLoaded">
                                        <span class="icon is-large">
                                            <i class="fa fa-spinner fa-2x fa-pulse" />
                                        </span>
                                    </div>
                                    <div
                                        v-show="crosswalkSourceLoaded"
                                        class="column is-6 source">
                                        <Thing
                                            :obj="frameworkSource"
                                            :repo="repo"
                                            :view="view" />
                                        <Hierarchy
                                            :container="frameworkSource"
                                            view="crosswalk"
                                            subview="crosswalkSource"
                                            containerType="Framework"
                                            containerTypeGet="EcFramework"
                                            containerNodeProperty="competency"
                                            containerEdgeProperty="relation"
                                            nodeType="EcCompetency"
                                            edgeType="EcAlignment"
                                            edgeRelationProperty="relationType"
                                            edgeRelationLiteral="narrows"
                                            edgeSourceProperty="source"
                                            edgeTargetProperty="target"
                                            :viewOnly="queryParams.view === 'true'"
                                            :repo="repo"
                                            :queryParams="queryParams"
                                            :highlightList="null"
                                            @search-things="handleSearch($event)"
                                            @done-loading-nodes="prepareToLoadCrosswalkTarget"
                                            properties="primary" />
                                    </div>
                                    <div
                                        class="column is-6 has-text-centered"
                                        v-if="!loadCrosswalkTarget">
                                        <span class="icon is-large">
                                            <i class="fa fa-spinner fa-2x fa-pulse" />
                                        </span>
                                    </div>
                                    <div
                                        class="column is-6 target"
                                        v-if="loadCrosswalkTarget">
                                        <Thing
                                            :obj="frameworkTarget"
                                            :repo="repo"
                                            :view="view" />
                                        <Hierarchy
                                            :container="frameworkTarget"
                                            view="crosswalk"
                                            subview="crosswalkTarget"
                                            containerType="Framework"
                                            containerTypeGet="EcFramework"
                                            containerNodeProperty="competency"
                                            containerEdgeProperty="relation"
                                            nodeType="EcCompetency"
                                            edgeType="EcAlignment"
                                            edgeRelationProperty="relationType"
                                            edgeRelationLiteral="narrows"
                                            edgeSourceProperty="source"
                                            edgeTargetProperty="target"
                                            :viewOnly="queryParams.view === 'true'"
                                            :repo="repo"
                                            :queryParams="queryParams"
                                            :highlightList="null"
                                            @search-things="handleSearch($event)"
                                            properties="primary" />
                                    </div>
                                </div>
                            </div>
                        </transition>
                        <transition
                            name="slide-fade">
                            <div
                                v-if="step === 3"
                                class="is-12 crosswalk__summary">
                                <div
                                    class="box mt-6"
                                    style="max-width: 600px; display:block; margin: auto;"
                                    v-if="!alignmentsSaved">
                                    <div class="section">
                                        <h4 class="title is-size-2 has-text-centered">
                                            Crosswalk Alignment Summary
                                        </h4>
                                        <p
                                            class="has-text-centered"
                                            v-if="alignmentsToSave.length > 0">
                                            {{ alignmentsToSave.length }} alignment<span v-if="alignmentsToSave.length > 1">s</span> ready to add
                                        </p>
                                        <p
                                            class="has-text-centered"
                                            v-if="alignmentsToDelete.length > 0">
                                            {{ alignmentsToDelete.length }} alignment<span v-if="alignmentsToDelete.length > 1">s</span> ready to remove
                                        </p>
                                    </div>
                                    <div class="section">
                                        <h4 class="title is-size-2 has-text-centered">
                                            Choose which framework to apply alignments
                                        </h4>
                                        <div
                                            v-if="canSaveToSourceFramework"
                                            class="field has-text-centered">
                                            <input
                                                title="You do not have permission to save to this framework"
                                                :disabled="!canSaveToSourceFramework"
                                                v-model="saveToSourceFramework"
                                                class="is-checkradio"
                                                id="saveToSourceFramework"
                                                type="checkbox"
                                                name="saveToSourceFramework">
                                            <label
                                                class="label"
                                                for="saveToSourceFramework">{{ frameworkSource.getName() }}</label>
                                        </div>
                                        <div
                                            v-if="canSaveToTargetFramework"
                                            class="field has-text-centered">
                                            <input
                                                title="You do not have permission to save to this framework"
                                                :disabled="!canSaveToTargetFramework"
                                                v-model="saveToTargetFramework"
                                                class="is-checkradio"
                                                id="saveToTargetFramework"
                                                type="checkbox"
                                                name="saveToTargetFramework">
                                            <label
                                                class="label"
                                                for="saveToTargetFramework">{{ frameworkTarget.getName() }}</label>
                                        </div>
                                    </div>
                                    <div
                                        style="margin-top: 3rem"
                                        class="buttons is-spaced"
                                        v-if="saveToSourceFramework || saveToTargetFramework">
                                        <button type="button"
                                            class="button is-outlined is-dark"
                                            @click="returnToCrosswalkEditing">
                                            <span class="icon">
                                                <i class="fa fa-arrow-left" />
                                            </span>
                                            <span>
                                                continue editing
                                            </span>
                                        </button>
                                        <button type="button"
                                            class="button is-outlined is-primary"
                                            @click="saveAlignments">
                                            <span class="icon">
                                                <i class="fa fa-save" />
                                            </span>
                                            <span>
                                                save alignments
                                            </span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </transition>
                    </div>
                </div>
            </template>
        </main-layout>
    </div>
</template>

<script>
import {mapState} from 'pinia';
import {useCrosswalkStore} from '@/stores/crosswalk';
import {useAppStore} from '@/stores/app';
import {useEditorStore} from '@/stores/editor';
import MainLayout from '@/layouts/MainLayout.vue';
import List from '@/lode/components/List.vue';
import Hierarchy from '@/lode/components/Hierarchy.vue';
import Thing from '@/lode/components/Thing.vue';
import SearchBar from '@/components/framework/SearchBar.vue';
import common from '@/mixins/common.js';
import {cassUtil} from '@/mixins/cassUtil.js';
import t3Profile from '@/mixins/t3Profile.js';
import tlaProfile from '@/mixins/tlaProfile.js';
import ctdlProfile from '@/mixins/ctdlasnProfile.js';

export default {
    name: 'FrameworkCrosswalk',
    data: () => ({
        view: 'crosswalk',
        loadCrosswalkTarget: false,
        crosswalkSourceLoaded: false,
        canSaveToSourceFramework: false,
        saveToSourceFramework: false,
        canSaveToTargetFramework: false,
        saveToTargetFramework: false,
        alignmentsSaved: false,
        crosswalkSaveBusy: false,
        numAlignmentsToDelete: 0,
        numAlignmentsDeleted: 0,
        sourceFrameworkSaving: null,
        targetFrameworkSaving: null,
        repo: window.repo,
        steps: [
            {
                name: 'from',
                description: 'select source',
                complete: false
            },
            {
                name: 'to',
                description: 'select target',
                complete: false
            },
            {
                name: 'align',
                description: 'align frameworks',
                complete: false
            },
            {
                name: 'review',
                description: 'save & review',
                complete: false
            }
        ],
        sortBy: "name.keyword",
        showMine: false
    }),
    mixins: [common, cassUtil, t3Profile, tlaProfile, ctdlProfile],
    props: {
        queryParams: {
            type: Object,
            default: () => {
                return {}; 
            }
        }
    },
    components: {
        List,
        SearchBar,
        Hierarchy,
        Thing,
        MainLayout
    },
    mounted() {
        const crosswalkStore = useCrosswalkStore();
        const appStore = useAppStore();
        crosswalkStore.resetCrosswalk();
        crosswalkStore.resetCrosswalkFrameworks();
        appStore.setSearchTerm("");
    },
    beforeUnmount: function() {
        const crosswalkStore = useCrosswalkStore();
        const appStore = useAppStore();
        crosswalkStore.resetCrosswalk();
        crosswalkStore.resetCrosswalkFrameworks();
        appStore.clearSearchFilters();
        appStore.setSearchTerm("");
    },
    watch: {
        step: function(val) {
            appLog("step, ", val);
            appLog("steps, ", this.steps);
            if (val === 0) {
                this.steps[0].complete = false;
                this.steps[1].complete = false;
                this.steps[2].complete = false;
                this.steps[3].complete = false;
                const crosswalkStore = useCrosswalkStore();
                crosswalkStore.resetFrameworkSourceRelationships();
                crosswalkStore.resetCrosswalkAlignmentsAndState();
            } else if (val === 1) {
                this.steps[0].complete = true;
                this.steps[1].complete = false;
                this.steps[2].complete = false;
                this.steps[3].complete = false;
                const crosswalkStore = useCrosswalkStore();
                crosswalkStore.resetFrameworkTargetRelationships();
                crosswalkStore.resetCrosswalkAlignmentsAndState();
            } else if (val === 2) {
                this.steps[0].complete = true;
                this.steps[1].complete = true;
                this.steps[2].complete = false;
                this.steps[3].complete = false;
            } else if (val === 3) {
                this.steps[0].complete = true;
                this.steps[1].complete = true;
                this.steps[2].complete = true;
                this.steps[3].complete = false;
            } else if (val === 4) {
                this.steps[0].complete = true;
                this.steps[1].complete = true;
                this.steps[2].complete = true;
                this.steps[3].complete = true;
            }
        },
        sortResults: {
            // Immediate, so the list matches the search bar, which starts from the stored sort.
            immediate: true,
            handler: function() {
                if (this.sortResults.id === "lastEdited") {
                    this.sortBy = "schema:dateModified";
                } else {
                    this.sortBy = "name.keyword";
                }
            }
        },
        filteredQuickFilters: function() {
            this.showMine = false;
            for (var i = 0; i < this.filteredQuickFilters.length; i++) {
                if (this.filteredQuickFilters[i].id === "ownedByMe") {
                    this.showMine = true;
                }
            }
        },
        alignmentsSaved: function() {
            if (this.alignmentsSaved) {
                if (this.saveToSourceFramework && !this.saveToTargetFramework) {
                    let id = this.sourceFrameworkSaving.shortId();
                    const editorStore = useEditorStore();
                    editorStore.setFramework(this.sourceFrameworkSaving);
                    editorStore.setPropertyLevel("tertiary");
                    this.$router.push({name: 'framework', params: {frameworkId: id}});
                } else {
                    // If saving to both frameworks, go to list sorted by last modified
                    const appStore = useAppStore();
                    appStore.setSortResults({
                        id: 'lastEdited',
                        label: 'last modified'
                    });
                    this.$router.push({name: "frameworks"});
                }
            }
        }
    },
    computed: {
        ...mapState(useEditorStore, {
            queryParamsComputed: 'queryParams'
        }),
        ...mapState(useAppStore, ['filterByOwnedByMe', 'sortResults', 'quickFilters']),
        ...mapState(useCrosswalkStore, [
            'step', 'frameworkSource', 'frameworkTarget',
            'frameworkSourceRelationships', 'frameworkTargetRelationships',
            'relevantExistingAlignmentsMap',
            'alignmentsToSave', 'alignmentsToDelete',
            'targetState', 'sourceState',
            'targetNodesToHighlight', 'enabledRelationshipTypes'
        ]),
        workingAlignmentsSource: function() {
            return useCrosswalkStore().workingAlignmentsMap.source;
        },
        workingAlignmentsTargets: function() {
            return useCrosswalkStore().workingAlignmentsMap.targets;
        },
        workingAlignmentsInitialTargets: function() {
            return useCrosswalkStore().workingAlignmentsMap.initialTargets;
        },
        workingAlignmentsRemovedTargets: function() {
            return useCrosswalkStore().workingAlignmentsMap.removedTargets;
        },
        workingAlignmentsChanged: function() {
            return useCrosswalkStore().workingAlignmentsMap.changed;
        },
        workingAlignmentsType: function() {
            return useCrosswalkStore().workingAlignmentsMap.type;
        },
        workingAlignmentsMap: function() {
            return useCrosswalkStore().workingAlignmentsMap;
        },
        showRightAside: function() {
            return useAppStore().showRightAside;
        },
        type: function() {
            return "Framework";
        },
        paramObj: function() {
            let obj = {};
            obj.size = 20;
            var order = this.sortBy === "name.keyword" || this.sortBy === "dcterms:title.keyword" ? "asc" : "desc";
            let type = this.sortBy === "name.keyword" || this.sortBy === "dcterms:title.keyword" ? "keyword" : "date";
            obj.sort = '[ { "' + this.sortBy + '": {"order" : "' + order + '" , "unmapped_type" : "' + type + '",  "missing" : "_last"}} ]';
            if (this.filterByOwnedByMe) {
                obj.ownership = 'me';
            }
            return obj;
        },
        searchOptions: function() {
            let search = "";
            if (this.queryParams && this.queryParams.filter != null) {
                search += " AND (" + this.queryParams.filter + ")";
            }
            if (this.showMine || this.queryParams && this.queryParams.show === "mine") {
                if (EcIdentityManager.default.ids.length > 0) {
                    search += " AND (";
                    for (var i = 0; i < EcIdentityManager.default.ids.length; i++) {
                        if (i !== 0) {
                            search += " OR ";
                        }
                        var id = EcIdentityManager.default.ids[i];
                        search += "\\*owner:\"" + id.ppk.toPk().toPem() + "\"";
                    }
                    search += ")";
                }
            }
            return search;
        },
        filteredQuickFilters: function() {
            if (this.quickFilters) {
                let filterValues = this.quickFilters.filter(item => item.checked === true);
                appLog('filtered value', filterValues);
                return filterValues;
            } else {
                return [];
            }
        }
    },
    methods: {
        handleSearch: function(e) {
            const appStore = useAppStore();
            appStore.openModal(e);
        },
        determineAbilityToSaveToFrameworks: function() {
            if (this.isObjectOwnerless(this.frameworkSource) || this.doesAnyIdentityOwnObject(this.frameworkSource)) {
                this.canSaveToSourceFramework = true;
                this.saveToSourceFramework = true;
            } else {
                this.canSaveToSourceFramework = false;
                this.saveToSourceFramework = false;
            }
            if (this.isObjectOwnerless(this.frameworkTarget) || this.doesAnyIdentityOwnObject(this.frameworkTarget)) {
                this.canSaveToTargetFramework = true;
                this.saveToTargetFramework = true;
            } else {
                this.canSaveToTargetFramework = false;
                this.saveToTargetFramework = false;
            }
        },
        goToSummaryAndSave: function() {
            this.alignmentsSaved = false;
            this.crosswalkSaveBusy = false;
            this.determineAbilityToSaveToFrameworks();
            const crosswalkStore = useCrosswalkStore();
            crosswalkStore.setStep(3);
        },
        returnToCrosswalkEditing: function() {
            const crosswalkStore = useCrosswalkStore();
            crosswalkStore.setStep(2);
        },
        addRelationshipsToFrameworks: function() {
            let ats = this.alignmentsToSave;
            for (let ata of ats) {
                if (this.saveToSourceFramework) this.sourceFrameworkSaving.addRelation(ata.shortId());
                if (this.saveToTargetFramework) this.targetFrameworkSaving.addRelation(ata.shortId());
            }
        },
        removeRelationshipsFromFrameworks: function() {
            let atd = this.alignmentsToDelete;
            for (let atr of atd) {
                if (atr.id && atr.shortId()) {
                    this.sourceFrameworkSaving.removeRelation(atr.shortId());
                    this.targetFrameworkSaving.removeRelation(atr.shortId());
                }
            }
        },
        generateRelationId(relType, sourceId, targetId) {
            return 'crswlk' + '-' + Date.now() + '---' + this.genPartialIdPiece(sourceId) + '-' + relType + '-' + this.genPartialIdPiece(targetId);
        },
        addIdsAndOwnersToNewRelationships: function() {
            let ats = this.alignmentsToSave;
            for (let ata of ats) {
                ata.assignId(window.repo.selectedServer, this.generateRelationId(ata.relationType, ata.source, ata.target));
                appLog("New crosswalk alignment: " + ata.shortId());
                this.addAllIdentityPksAsOwners(ata);
            }
            const crosswalkStore = useCrosswalkStore();
            crosswalkStore.setAlignmentsToSave(ats);
        },
        handleSaveTargetFrameworkSuccess: function() {
            this.alignmentsSaved = true;
            this.crosswalkSaveBusy = false;
        },
        handleSaveTargetFrameworkFailed: function(msg) {
            appLog("Failed to save target framework for crosswalk: " + msg);
            this.crosswalkSaveBusy = false;
        },
        saveTargetFramework: function() {
            if (this.isObjectOwnerless(this.targetFrameworkSaving) || this.doesAnyIdentityOwnObject(this.targetFrameworkSaving)) {
                appLog("Saving target framework for crosswalk...");
                this.targetFrameworkSaving["schema:dateModified"] = new Date().toISOString();
                this.targetFrameworkSaving.save(this.handleSaveTargetFrameworkSuccess, this.handleSaveTargetFrameworkFailed, this.repo);
            } else {
                this.alignmentsSaved = true;
                this.crosswalkSaveBusy = false;
            }
        },
        handleSaveSourceFrameworkFailed: function(msg) {
            appLog("Failed to save source framework for crosswalk: " + msg);
            this.crosswalkSaveBusy = false;
        },
        saveSourceFrameworkAndGo: function() {
            if (this.isObjectOwnerless(this.sourceFrameworkSaving) || this.doesAnyIdentityOwnObject(this.sourceFrameworkSaving)) {
                appLog("Saving source framework for crosswalk...");
                this.sourceFrameworkSaving["schema:dateModified"] = new Date().toISOString();
                this.sourceFrameworkSaving.save(this.saveTargetFramework, this.handleSaveSourceFrameworkFailed, this.repo);
            } else this.saveTargetFramework();
        },
        saveFrameworks: function() {
            appLog("Saving frameworks for crosswalk...");
            this.saveSourceFrameworkAndGo();
        },
        checkDeleteAlignments: function() {
            this.numAlignmentsDeleted += 1;
            if (this.numAlignmentsDeleted >= this.numAlignmentsToDelete) this.saveFrameworks();
            else this.deleteAlignmentToRemove(this.numAlignmentsDeleted);
        },
        handleDeleteAlignmentFailed: function(msg) {
            appLog("Failed to remove crosswalk alignment: " + msg);
            this.checkDeleteAlignments();
        },
        deleteAlignmentToRemove: function(atrIdx) {
            appLog("Deleting crosswalk alignment to remove: " + atrIdx);
            let atr = this.alignmentsToDelete[atrIdx];
            this.repo.deleteRegistered(atr, this.checkDeleteAlignments, this.handleDeleteAlignmentFailed);
        },
        deleteAlignmentsToRemoveAndGo: function() {
            if (this.alignmentsToDelete.length > 0) {
                appLog("Deleting crosswalk alignments to remove...");
                this.deleteAlignmentToRemove(0);
            } else this.saveFrameworks();
        },
        handleSaveAlignmentsToAddSuccess: function() {
            appLog("New crosswalk alignments added");
            this.deleteAlignmentsToRemoveAndGo();
        },
        handleSaveAlignmentsToAddFailed: function(msg) {
            appLog("Failed to add crosswalk alignments: " + msg);
            this.crosswalkSaveBusy = false;
        },
        saveAlignmentsToAddAndGo: function() {
            let ats = this.alignmentsToSave;
            if (ats.length > 0) {
                appLog("Saving crosswalk alignments to add...");
                this.repo.multiput(ats, this.handleSaveAlignmentsToAddSuccess, this.handleSaveAlignmentsToAddFailed);
            } else this.deleteAlignmentsToRemoveAndGo();
        },
        saveAlignments: function() {
            if (this.saveToSourceFramework || this.saveToTargetFramework) {
                this.crosswalkSaveBusy = true;
                this.numAlignmentsToDelete = this.alignmentsToDelete.length;
                this.numAlignmentsDeleted = 0;
                this.sourceFrameworkSaving = this.frameworkSource;
                this.targetFrameworkSaving = this.frameworkTarget;
                this.addIdsAndOwnersToNewRelationships();
                this.addRelationshipsToFrameworks();
                this.removeRelationshipsFromFrameworks();
                this.saveAlignmentsToAddAndGo();
            } else {
                this.alignmentsSaved = true;
            }
        },
        prepareToLoadCrosswalkTarget: function() {
            this.crosswalkSourceLoaded = true;
            setTimeout(() => {
                this.loadCrosswalkTarget = true;
            }, 2000);
        },
        getEcAlignmentObjectFromRelevantAlignmentsMap(source, target, type) {
            let ret = null;
            if (this.relevantExistingAlignmentsMap[source]) {
                if (this.relevantExistingAlignmentsMap[source][type]) {
                    if (this.relevantExistingAlignmentsMap[source][type][target]) {
                        ret = this.relevantExistingAlignmentsMap[source][type][target];
                    }
                }
            }
            return ret;
        },
        applyRemovedWorkingAlignmentChanges: function() {
            for (let wart of this.workingAlignmentsRemovedTargets) {
                let ecaObj = this.getEcAlignmentObjectFromRelevantAlignmentsMap(this.workingAlignmentsSource, wart, this.workingAlignmentsType);
                if (ecaObj && ecaObj.id && ecaObj.id.trim() !== '') {
                    const crosswalkStore = useCrosswalkStore();
                    crosswalkStore.appendAlignmentsToDelete(ecaObj);
                }
                let alignProps = {};
                alignProps.source = this.workingAlignmentsSource;
                alignProps.target = wart;
                alignProps.type = this.workingAlignmentsType;
                const crosswalkStore = useCrosswalkStore();
                crosswalkStore.removeAlignmentFromRelevantAlignmentsMap(alignProps);
                crosswalkStore.removeAlignmentFromAlignmentsToSave(alignProps);
            }
        },
        getAndRemoveEcAlignmentObjectFromAlignmentsToDelete(alignProps) {
            let ret = null;
            for (let a of this.alignmentsToDelete) {
                if (a.source === alignProps.source && a.target === alignProps.target && a.relationType === alignProps.type) {
                    ret = a;
                }
            }
            if (ret) {
                const crosswalkStore = useCrosswalkStore();
                crosswalkStore.removeAlignmentFromAlignmentsToDelete(alignProps);
            }
            return ret;
        },
        genPartialIdPiece(compId) {
            if (compId.lastIndexOf("/") <= -1) return compId;
            return compId.substr(compId.lastIndexOf("/") + 1);
        },
        generateAlignmentObjectFromAlignProps(alignProps) {
            let eca = new EcAlignment();
            this.addAllIdentityPksAsOwners(eca);
            // leave the id blank for now
            // eca.assignId(window.repo.selectedServer, this.generateRelationId(alignProps.type, alignProps.source, alignProps.target));
            eca.target = alignProps.target;
            eca.source = alignProps.source;
            eca.relationType = alignProps.type;
            return eca;
        },
        applyAddedWorkingAlignmentChanges: function() {
            let newTargets = this.workingAlignmentsTargets.filter(x => !this.workingAlignmentsInitialTargets.includes(x));
            for (let nt of newTargets) {
                let alignProps = {};
                alignProps.source = this.workingAlignmentsSource;
                alignProps.target = nt;
                alignProps.type = this.workingAlignmentsType;
                let ecaObj = this.getAndRemoveEcAlignmentObjectFromAlignmentsToDelete(alignProps);
                if (!ecaObj) ecaObj = this.generateAlignmentObjectFromAlignProps(alignProps);
                if (!ecaObj.id || ecaObj.id.trim() === '') {
                    const crosswalkStore = useCrosswalkStore();
                    crosswalkStore.appendAlignmentsToSave(ecaObj);
                }
                const crosswalkStore2 = useCrosswalkStore();
                crosswalkStore2.addAlignmentToRelevantAlignmentsMap(ecaObj);
            }
        },
        applyWorkingAlignmentChanges: function() {
            if (this.workingAlignmentsChanged) {
                this.applyRemovedWorkingAlignmentChanges();
                this.applyAddedWorkingAlignmentChanges();
                const crosswalkStore = useCrosswalkStore();
                crosswalkStore.setRelevantExistingAlignmentsMapLastUpdate(Date.now());
                crosswalkStore.populateAlignedCompetenciesList();
            }
            const crosswalkStore = useCrosswalkStore();
            crosswalkStore.setSourceState('ready');
            crosswalkStore.resetWorkingAlignmentsMap();
        },
        addRelationshipListToRelevantAlignments(relArray, processedRelationshipIds, relAlignmentMap) {
            for (let r of relArray) {
                if (!processedRelationshipIds.includes(r.shortId())) {
                    processedRelationshipIds.push(r.shortId());
                    if (this.frameworkSource.competency && this.frameworkSource.competency.includes(r.source) && this.frameworkTarget.competency && this.frameworkTarget.competency.includes(r.target)) {
                        if (!relAlignmentMap[r.source]) relAlignmentMap[r.source] = {};
                        if (!relAlignmentMap[r.source][r.relationType]) relAlignmentMap[r.source][r.relationType] = {};
                        if (!relAlignmentMap[r.source][r.relationType][r.target]) relAlignmentMap[r.source][r.relationType][r.target] = r;
                    }
                }
            }
        },
        buildRelevantAlignmentsMap() {
            let processedRelationshipIds = [];
            let relAlignmentMap = {};
            if (this.frameworkSourceRelationships && this.frameworkTargetRelationships) {
                this.addRelationshipListToRelevantAlignments(this.frameworkSourceRelationships, processedRelationshipIds, relAlignmentMap);
                this.addRelationshipListToRelevantAlignments(this.frameworkTargetRelationships, processedRelationshipIds, relAlignmentMap);
            }
            const crosswalkStore = useCrosswalkStore();
            crosswalkStore.setRelevantExistingAlignmentsMap(relAlignmentMap);
            crosswalkStore.populateAlignedCompetenciesList();
        },
        async handleBuildFrameworkTargetRelationshipsSuccess(ecrlda) {
            appLog("Building framework target relationship list...");
            const crosswalkStore = useCrosswalkStore();
            crosswalkStore.setFrameworkTargetRelationships(await this.buildEcAlignmentsFromRemoteLinkedData(ecrlda));
            this.buildRelevantAlignmentsMap();
            crosswalkStore.setStep(2);
        },
        buildFrameworkTargetRelationships() {
            let repo = window.repo;
            if (this.frameworkTarget.relation && this.frameworkTarget.relation.length > 0) {
                let me = this;
                repo.multiget(this.frameworkTarget.relation,
                    me.handleBuildFrameworkTargetRelationshipsSuccess,
                    function(msg) {
                        appError("buildFrameworkTargetRelationships failed: " + msg);
                    }
                );
            } else this.handleBuildFrameworkTargetRelationshipsSuccess([]);
        },
        async handleBuildFrameworkSourceRelationshipsSuccess(ecrlda) {
            appLog("Building framework source relationship list...");
            const crosswalkStore = useCrosswalkStore();
            crosswalkStore.setFrameworkSourceRelationships(await this.buildEcAlignmentsFromRemoteLinkedData(ecrlda));
            this.buildRelevantAlignmentsMap();
            if (this.frameworkTarget) crosswalkStore.setStep(2);
            else crosswalkStore.setStep(1);
        },
        buildFrameworkSourceRelationships() {
            let repo = window.repo;
            if (this.frameworkSource.relation && this.frameworkSource.relation.length > 0) {
                let me = this;
                repo.multiget(this.frameworkSource.relation,
                    me.handleBuildFrameworkSourceRelationshipsSuccess,
                    function(msg) {
                        appError("buildFrameworkSourceRelationships failed: " + msg);
                    }
                );
            } else this.handleBuildFrameworkSourceRelationshipsSuccess([]);
        },
        getLabelForRelationship: function(relObject, defaultLabel) {
            try {
                if (relObject && relObject["http://www.w3.org/2000/01/rdf-schema#label"] && relObject["http://www.w3.org/2000/01/rdf-schema#label"][0] &&
                    relObject["http://www.w3.org/2000/01/rdf-schema#label"][0]["@value"]) {
                    return relObject["http://www.w3.org/2000/01/rdf-schema#label"][0]["@value"];
                } else return defaultLabel;
            } catch (e) {
                return defaultLabel;
            }
        },
        getFallbackEnabledRelationshipTypes: function() {
            appLog("Returning fallback relationship types for crosswalk");
            let fallbackRelTypes = [];
            fallbackRelTypes.push({relationship: 'narrows', label: 'narrows'});
            fallbackRelTypes.push({relationship: 'broadens', label: 'broadens'});
            fallbackRelTypes.push({relationship: 'isEquivalentTo', label: 'is equivalent to'});
            fallbackRelTypes.push({relationship: 'desires', label: 'desires'});
            fallbackRelTypes.push({relationship: 'requires', label: 'requires'});
            fallbackRelTypes.push({relationship: 'implies', label: 'implies'});
            fallbackRelTypes.push({relationship: 'isRelatedTo', label: 'is related to'});
            return fallbackRelTypes;
        },
        getEnabledRelationshipTypesFromObject: function(relationshipContainerObj) {
            try {
                if (relationshipContainerObj) {
                    appLog("Determining relationship types for crosswalk");
                    let enabledRelTypes = [];
                    if (relationshipContainerObj.isEnabledBy) enabledRelTypes.push({relationship: 'isEnabledBy', label: this.getLabelForRelationship(relationshipContainerObj.isEnabledBy, 'is enabled by')});
                    if (relationshipContainerObj.requires) enabledRelTypes.push({relationship: 'requires', label: this.getLabelForRelationship(relationshipContainerObj.requires, 'requires')});
                    if (relationshipContainerObj.desires) enabledRelTypes.push({relationship: 'desires', label: this.getLabelForRelationship(relationshipContainerObj.desires, 'desires')});
                    if (relationshipContainerObj.narrows) enabledRelTypes.push({relationship: 'narrows', label: this.getLabelForRelationship(relationshipContainerObj.narrows, 'narrows')});
                    if (relationshipContainerObj.isRelatedTo) enabledRelTypes.push({relationship: 'isRelatedTo', label: this.getLabelForRelationship(relationshipContainerObj.isRelatedTo, 'is related to')});
                    if (relationshipContainerObj.isEquivalentTo) enabledRelTypes.push({relationship: 'isEquivalentTo', label: this.getLabelForRelationship(relationshipContainerObj.isEquivalentTo, 'is equivalent to')});
                    if (relationshipContainerObj.broadens) enabledRelTypes.push({relationship: 'broadens', label: this.getLabelForRelationship(relationshipContainerObj.broadens, 'broadens')});
                    if (relationshipContainerObj.majorRelated) enabledRelTypes.push({relationship: 'majorRelated', label: this.getLabelForRelationship(relationshipContainerObj.majorRelated, 'is majorly related to')});
                    if (relationshipContainerObj.minorRelated) enabledRelTypes.push({relationship: 'minorRelated', label: this.getLabelForRelationship(relationshipContainerObj.minorRelated, 'is minorly related to')});
                    if (relationshipContainerObj.isSimilarTo) enabledRelTypes.push({relationship: 'isSimilarTo', label: this.getLabelForRelationship(relationshipContainerObj.isSimilarTo, 'is similar to')});
                    if (relationshipContainerObj.isPartiallySameAs) enabledRelTypes.push({relationship: 'isPartiallySameAs', label: this.getLabelForRelationship(relationshipContainerObj.isPartiallySameAs, 'is partially the same as')});
                    if (relationshipContainerObj.enables) enabledRelTypes.push({relationship: 'enables', label: this.getLabelForRelationship(relationshipContainerObj.enables, 'enables')});
                    if (relationshipContainerObj.implies) enabledRelTypes.push({relationship: 'implies', label: this.getLabelForRelationship(relationshipContainerObj.implies, 'implies')});
                    if (relationshipContainerObj.isImpliedBy) enabledRelTypes.push({relationship: 'isImpliedBy', label: this.getLabelForRelationship(relationshipContainerObj.isImpliedBy, 'is implied by')});
                    if (relationshipContainerObj.hasChild) enabledRelTypes.push({relationship: 'hasChild', label: this.getLabelForRelationship(relationshipContainerObj.hasChild, 'has child')});
                    if (relationshipContainerObj.isChildOf) enabledRelTypes.push({relationship: 'isChildOf', label: this.getLabelForRelationship(relationshipContainerObj.isChildOf, 'is child of')});
                    return enabledRelTypes;
                } else return this.getFallbackEnabledRelationshipTypes();
            } catch (e) {
                return this.getFallbackEnabledRelationshipTypes();
            }
        },
        setEnabledRelationshipTypesFromT3ProfileConfig: function() {
            appLog('Using T3 configuration for enabled relationship types');
            let ert = this.getEnabledRelationshipTypesFromObject(this.t3CompetencyProfile);
            const crosswalkStore = useCrosswalkStore();
            crosswalkStore.setEnabledRelationshipTypes(ert);
            crosswalkStore.setEnabledRelationshipTypesLastUpdate(Date.now());
        },
        setEnabledRelationshipTypesFromCeasnProfileConfig: function() {
            appLog('Using CEASN configuration for enabled relationship types');
            let ert = this.getEnabledRelationshipTypesFromObject(this.ctdlAsnCompetencyProfile);
            const crosswalkStore = useCrosswalkStore();
            crosswalkStore.setEnabledRelationshipTypes(ert);
            crosswalkStore.setEnabledRelationshipTypesLastUpdate(Date.now());
        },
        setEnabledRelationshipTypesFromTlaProfileConfig: function() {
            appLog('Using TLA configuration for enabled relationship types');
            let ert = this.getEnabledRelationshipTypesFromObject(this.tlaCompetencyProfile);
            const crosswalkStore = useCrosswalkStore();
            crosswalkStore.setEnabledRelationshipTypes(ert);
            crosswalkStore.setEnabledRelationshipTypesLastUpdate(Date.now());
        },
        setEnabledRelationshipListFromCatConfigObj: function(configObj) {
            const crosswalkStore = useCrosswalkStore();
            if (!configObj || !configObj.relationshipConfig) {
                let ert = this.getFallbackEnabledRelationshipTypes();
                crosswalkStore.setEnabledRelationshipTypes(ert);
                crosswalkStore.setEnabledRelationshipTypesLastUpdate(Date.now());
            } else {
                let ert = this.getEnabledRelationshipTypesFromObject(configObj.relationshipConfig);
                crosswalkStore.setEnabledRelationshipTypes(ert);
                crosswalkStore.setEnabledRelationshipTypesLastUpdate(Date.now());
            }
        },
        setEnabledRelationshipTypesFromOtherConfig: async function() {
            if (this.frameworkSource.configuration) {
                appLog('Using framework configuration for enabled relationship types...');
                let c = await EcRepository.get(this.frameworkSource.configuration);
                this.setEnabledRelationshipListFromCatConfigObj(c);
            } else if (this.getDefaultBrowserConfigId() && !this.getDefaultBrowserConfigId().trim().equals('')) {
                appLog('Using browser configuration for enabled relationship types...');
                let c = await EcRepository.get(this.getDefaultBrowserConfigId());
                this.setEnabledRelationshipListFromCatConfigObj(c);
            } else {
                let me = this;
                try {
                    let ca = await window.repo.searchWithParams("@type:Configuration", {'size': 10000}, null);
                    let found = false;
                    for (let c of ca) {
                        if (c.isDefault === "true" || c.isDefault === true) {
                            appLog('Using instance default configuration for enabled relationship types');
                            me.setEnabledRelationshipListFromCatConfigObj(c);
                            found = true;
                            break;
                        }
                    }
                    if (!found) me.setEnabledRelationshipListFromCatConfigObj(null);
                } catch (e) {
                    me.setEnabledRelationshipListFromCatConfigObj(null);
                }
            }
        },
        determineEnabledRelationshipTypesFromSourceConfiguration: async function() {
            if (useEditorStore().t3Profile === true) this.setEnabledRelationshipTypesFromT3ProfileConfig();
            else if (this.queryParamsComputed.ceasnDataFields === "true") this.setEnabledRelationshipTypesFromCeasnProfileConfig();
            else if (this.queryParamsComputed.tlaProfile === "true") this.setEnabledRelationshipTypesFromTlaProfileConfig();
            else await this.setEnabledRelationshipTypesFromOtherConfig();
        },
        frameworkClickSource: async function(framework) {
            let me = this;
            const crosswalkStore = useCrosswalkStore();
            crosswalkStore.resetFrameworkSourceRelationships();
            /* Should we exclude framework A from framework B options */
            EcFramework.get(framework.id, async function(success) {
                crosswalkStore.setFrameworkSource(success);
                await me.determineEnabledRelationshipTypesFromSourceConfiguration();
                me.buildFrameworkSourceRelationships();
            }, appError);
            const appStore = useAppStore();
            appStore.setSearchTerm('');
        },
        frameworkClickTarget: function(framework) {
            var me = this;
            const crosswalkStore = useCrosswalkStore();
            crosswalkStore.resetFrameworkTargetRelationships();
            /* Should we exclude framework A from framework B options */
            EcFramework.get(framework.id, function(success) {
                crosswalkStore.setFrameworkTarget(success);
                me.buildFrameworkTargetRelationships();
            }, appError);
            const appStore = useAppStore();
            appStore.setSearchTerm('');
        }
    }
};
</script>

<style lang="scss">
    @import './../../scss/crosswalk.scss';
    @import './../../scss/framework.scss';
    h4 {
        font-size: 1.3rem;
        padding-bottom: .5rem;
    }
</style>

