<template>
    <div
        ref="framework"
        id="framework">
        <main-layout
            v-if="framework"
            :rightActive="showRightAside"
            :simple="true">
            <!-- begin framework -->
            <template #top>
                <FrameworkEditorToolbar
                    :properties="properties"
                    :frameworkProfile="frameworkProfile"
                    :competencyProfile="competencyProfile"
                    @show-export-modal="onOpenExportModal"
                    @change-properties="changeProperties" />
            </template>
            <template #body>
                <div
                    class="framework-content"
                    id="framework-content">
                    <div class="framework-body columns is-multiline is-gapless is-paddingless is-marginless">
                        <div class="column is-12">
                            <!-- loading section -- dummy content to show while loading dome elemnts -->
                            <div
                                class="container is-paddingless">
                                <draggable
                                    v-bind="dragOptions"
                                    v-model="frameworkDrag"
                                    tag="div"
                                    id="framework_drag"
                                    :disabled="canEdit !== true"
                                    :group="{ name: 'test' }"
                                    handle=".handle"
                                    :item-key="(el) => el.obj.id">
                                    <template #item>
                                        <div class="is-hidden" />
                                    </template>
                                    <template #header>
                                        <Component
                                            :class="[dynamicThingComponent === 'Thing' ? parentObjectClass: '']"
                                            :is="dynamicThingComponent"
                                            :id="'scroll-' + framework.shortId().split('/').pop()"
                                            :obj="framework"
                                            :repo="repo"
                                            :newFramework="newFramework"
                                            :parentNotEditable="queryParams.view==='true'"
                                            :profile="frameworkProfile"
                                            @remove-object="removeObject"
                                            @edit-node-event="onEditNode()"
                                            @done-editing-node-event="onDoneEditingNode()"
                                            :properties="properties">
                                            <template #frameworkDetails>
                                                <div class="lode__framework__info-bar">
                                                    <span
                                                        class="tag is-medium-grey has-text-dark"
                                                        v-if="framework.competency && framework.competency.length == 1">
                                                        {{ framework.competency.length }} item
                                                    </span>
                                                    <span
                                                        class="tag is-medium-grey has-text-dark"
                                                        v-else-if="framework.competency && framework.competency.length > 1">
                                                        {{ framework.competency.length }} items
                                                    </span>
                                                    <span
                                                        class="tag is-medium-grey has-text-dark"
                                                        v-if="timestamp"
                                                        :title="new Date(timestamp)">
                                                        Last modified {{ isCeasn ? "(in CaSS)" : "" }} {{ lastModified }}
                                                    </span>
                                                    <span
                                                        class="tag is-medium-grey has-text-dark"
                                                        v-if="framework['schema:dateCreated']"
                                                        :title="new Date(framework['schema:dateCreated'])">
                                                        Created  {{ isCeasn ? "(in CaSS)" : "" }} {{ $moment(framework['schema:dateCreated']).format("MMM D YYYY") }}
                                                    </span>
                                                    <span
                                                        class="tag is-medium-grey has-text-dark"
                                                        v-if="framework['Approved']"
                                                        :title="framework['Approved']">
                                                        Approved
                                                    </span>
                                                    <span
                                                        class="tag is-medium-grey has-text-dark"
                                                        v-if="framework['Published']"
                                                        :title="framework['Published']">Published</span>
                                                </div>
                                            </template>
                                        </Component>
                                    </template>
                                </draggable>
                                <div
                                    class="section"
                                    v-if="!hierarchyIsdoneLoading">
                                    <ul class="processing-list">
                                        <li />
                                        <li />
                                        <ul>
                                            <li />
                                            <li />
                                            <li />
                                            <ul>
                                                <li />
                                                <li />
                                                <li />
                                                <ul>
                                                    <li />
                                                    <li />
                                                </ul>
                                            </ul>
                                        </ul>
                                        <li />
                                        <li />
                                        <ul>
                                            <li />
                                            <li />
                                        </ul>
                                    </ul>
                                </div>
                                <Hierarchy
                                    :class="{'is-hidden': !hierarchyIsdoneLoading}"
                                    :container="framework"
                                    :scrolled="scrolled"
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
                                    :highlightList="highlightCompetency"
                                    :profile="competencyProfile"
                                    :newFramework="newFramework"
                                    :canEditAssertions="true"
                                    @edit-multiple-event="onEditMultiple"
                                    @remove-object="removeObject"
                                    @search-things="handleSearch($event)"
                                    @select-button-click="onSelectButtonClick"
                                    :properties="properties"
                                    @selected-array="selectedArrayEvent"
                                    @done-loading-nodes="preloadRelations" />
                            </div>
                        </div>
                    </div>
                </div>
            </template>
            <template #right>
                <RightAside v-if="showRightAside" />
            </template>
            <div
                v-if="scrolled"
                class="extra-space-for-scroll" />
        </main-layout>
    </div>
</template>
<script>
import {defineAsyncComponent} from 'vue';
import draggable from 'vuedraggable';
import dayjs from 'dayjs';
import MainLayout from '@/layouts/MainLayout.vue';
import common from '@/mixins/common.js';
import getLevelsAndRelations from '@/mixins/getLevelsAndRelations.js';
import competencyEdits from '@/mixins/competencyEdits.js';
import ctdlasnProfile from '@/mixins/ctdlasnProfile.js';
import t3Profile from '@/mixins/t3Profile.js';
import tlaProfile from '@/mixins/tlaProfile.js';
import debounce from 'lodash/debounce';
import {mapState} from 'pinia';
import {useEditorStore} from '@/stores/editor';
import {useAppStore} from '@/stores/app';

// Resource alignment types ("<type> (resource)") offered when no configuration applies: the ones a
// new configuration turns on by default (src/mixins/configuration.js).
const DEFAULT_RESOURCE_ALIGNMENT_TYPES = ["teaches", "assesses", "requires", "desires"];

export default {
    name: "Framework",
    props: {
        profileOverride: Object
    },
    components: {
        MainLayout,
        FrameworkButtons: defineAsyncComponent(() => import('@/components/FrameworkButtons.vue')),
        Hierarchy: defineAsyncComponent(() => import('@/lode/components/Hierarchy.vue')),
        Thing: defineAsyncComponent(() => import('@/lode/components/Thing.vue')),
        ThingEditing: defineAsyncComponent(() => import('@/lode/components/ThingEditing.vue')),
        FrameworkEditorToolbar: defineAsyncComponent(() => import('@/components/framework/EditorToolbar.vue')),
        RightAside: defineAsyncComponent(() => import('@/components/framework/RightAside.vue')),
        draggable
    },
    mixins: [common, competencyEdits, ctdlasnProfile, t3Profile, tlaProfile, getLevelsAndRelations],
    data: function() {
        return {
            ulListClass: '',
            scrolled: false,
            hierarchyIsdoneLoading: false,
            parentObjectClass: 'parent-object',
            showVersionHistory: false,
            showEditMultiple: false,
            showClipboardSuccessModal: false,
            showComments: false,
            repo: window.repo,
            highlightCompetency: null,
            editingFramework: false,
            properties: "primary",
            config: null,
            selectedArray: [],
            configSetOnFramework: false,
            gotInitialLevelsRelationsAndAlignments: false,
            dragOptions: {
                scroll: true,
                delay: 0,
                swapThreshold: 0.25,
                emptyInsertThreshold: 4,
                invertedSwapThreshold: 0.25,
                invertSwap: true,
                disabled: false,
                animation: 0,
                ghostClass: 'ghost-drag',
                chosenClass: 'chosen-drag',
                dragClass: 'drag',
                scrollSensitivity: 30,
                scrollSpeed: 5,
                forceFallback: true
            },
            frameworkDrag: [],
            configHasAlignments: false,
            configHasLevels: false
        };
    },
    computed: {
        ...mapState(useEditorStore, ['framework', 'queryParams', 'commentScrollTo']),
        ...mapState(useAppStore, ['showRightAside']),
        newFramework: function() {
            const editorStore = useEditorStore();
            return editorStore.newFramework === this.framework.shortId();
        },
        isCeasn: function() {
            if (this.queryParams["ceasnDataFields"] && this.queryParams["ceasnDataFields"] === 'true') {
                return true;
            } else {
                return false;
            }
        },
        dynamicThingComponent: function() {
            const editorStore = useEditorStore();
            if (this.editingFramework || this.framework && editorStore.newFramework === this.framework.shortId()) {
                return 'ThingEditing';
            } else {
                return 'Thing';
            }
        },
        timestamp: function() {
            if (this.framework.getTimestamp()) {
                return this.framework.getTimestamp();
            } else if (this.framework["schema:dateModified"]) {
                return this.framework["schema:dateModified"];
            } else {
                return null;
            }
        },
        lastModified: function() {
            if (this.framework == null) return "Unknown.";
            if (this.timestamp) {
                return dayjs(this.timestamp).format("MMM D YYYY");
            } else {
                return null;
            }
        },
        shortId: function() {
            if (this.framework) {
                return this.framework.shortId();
            } else {
                return null;
            }
        },
        loggedIn: function() {
            if (EcIdentityManager.default.ids && EcIdentityManager.default.ids.length > 0) {
                return true;
            }
            return false;
        },
        frameworkProfile: function() {
            if (useEditorStore().t3Profile === true) {
                return this.t3FrameworkProfile;
            }
            if (this.isCeasn && this.framework.subType === 'Collection') {
                return this.ctdlAsnCollectionProfile;
            }
            if (this.isCeasn && (this.config && !this.configSetOnFramework || !this.config)) {
                return this.ctdlAsnFrameworkProfile;
            }
            if (this.queryParams.tlaProfile === "true" && (this.config && !this.configSetOnFramework || !this.config)) {
                return this.tlaFrameworkProfile;
            }
            if (this.config) {
                return this.config.frameworkConfig;
            }
            return {
                "http://schema.org/name": {
                    "@id": "http://schema.org/name",
                    "@type": ["http://www.w3.org/2000/01/rdf-schema#Property"],
                    "http://schema.org/domainIncludes":
                    [{"@id": "https://schema.cassproject.org/0.4/Framework"}],
                    "http://schema.org/rangeIncludes": [{"@id": "http://www.w3.org/2000/01/rdf-schema#langString"}],
                    "http://www.w3.org/2000/01/rdf-schema#comment":
                    [{"@language": "en", "@value": "The name of the framework. One name per language."}],
                    "http://www.w3.org/2000/01/rdf-schema#label": [{"@language": "en", "@value": "Framework Name"}],
                    "heading": "General",
                    "isRequired": "true",
                    "onePerLanguage": "true"
                },
                "http://schema.org/description": {
                    "@id": "http://schema.org/description",
                    "@type": ["http://www.w3.org/2000/01/rdf-schema#Property"],
                    "http://schema.org/domainIncludes":
                    [{"@id": "https://schema.cassproject.org/0.4/Framework"}],
                    "http://schema.org/rangeIncludes": [{"@id": "http://www.w3.org/2000/01/rdf-schema#langString"}],
                    "http://www.w3.org/2000/01/rdf-schema#comment":
                    [{"@language": "en", "@value": "The description of the framework. One description per language"}],
                    "http://www.w3.org/2000/01/rdf-schema#label": [{"@language": "en", "@value": "Description"}],
                    "heading": "General",
                    "onePerLanguage": "true"
                },
                "https://schema.cassproject.org/0.4/classification": {
                    "@id": "https://schema.cassproject.org/0.4/classification",
                    "@type": ["http://www.w3.org/2000/01/rdf-schema#Property"],
                    "http://schema.org/domainIncludes":
                    [{"@id": "https://schema.cassproject.org/0.4/Framework"}],
                    "http://schema.org/rangeIncludes": [{"@id": "http://schema.org/Text"}],
                    "http://www.w3.org/2000/01/rdf-schema#comment":
                    [{"@language": "en", "@value": "The classification of the framework."}],
                    "http://www.w3.org/2000/01/rdf-schema#label": [{"@language": "en", "@value": "Classification"}],
                    "heading": "General"
                },
                "https://schema.cassproject.org/0.4/markings": {
                    "@id": "https://schema.cassproject.org/0.4/markings",
                    "@type": ["http://www.w3.org/2000/01/rdf-schema#Property"],
                    "http://schema.org/domainIncludes":
                    [{"@id": "https://schema.cassproject.org/0.4/Framework"}],
                    "http://schema.org/rangeIncludes": [{"@id": "http://schema.org/Text"}],
                    "http://www.w3.org/2000/01/rdf-schema#comment":
                    [{"@language": "en", "@value": "The markings of the framework."}],
                    "http://www.w3.org/2000/01/rdf-schema#label": [{"@language": "en", "@value": "Markings"}],
                    "heading": "General"
                },
                "@id": {
                    "@id": "https://schema.cassproject.org/0.4/Framework/id",
                    "@type": ["http://www.w3.org/2000/01/rdf-schema#Property"],
                    "http://schema.org/domainIncludes":
                    [{"@id": "https://schema.cassproject.org/0.4/Framework"}],
                    "http://schema.org/rangeIncludes": [{"@id": "http://schema.org/URL"}],
                    "http://www.w3.org/2000/01/rdf-schema#comment":
                    [{"@language": "en", "@value": "The URL of the framework."}],
                    "http://www.w3.org/2000/01/rdf-schema#label": [{"@language": "en", "@value": "Framework URL"}],
                    "readOnly": "true",
                    "max": 1,
                    "heading": "Keys"
                },
                "headings": ["General", "Keys"],
                "primaryProperties": [
                    "http://schema.org/name",
                    "http://schema.org/description",
                    "https://schema.cassproject.org/0.4/classification",
                    "https://schema.cassproject.org/0.4/markings"
                ],
                "secondaryProperties": ["@id"],
                "tertiaryProperties": []
            };
        },
        competencyProfile: function() {
            if (useEditorStore().t3Profile === true) {
                return this.t3CompetencyProfile;
            }
            if (this.isCeasn && (this.config && !this.configSetOnFramework || !this.config)) {
                return this.ctdlAsnCompetencyProfile;
            }
            if (this.queryParams.tlaProfile === "true" && (this.config && !this.configSetOnFramework || !this.config)) {
                return this.tlaCompetencyProfile;
            }
            if (this.config) {
                var profile = JSON.parse(JSON.stringify(this.config.competencyConfig));
                var compKeys = EcObject.keys(profile);
                for (var i = 0; i < compKeys.length; i++) {
                    let key = compKeys[i];
                    if (profile[key] && profile[key]["http://schema.org/rangeIncludes"] && profile[key]["http://schema.org/rangeIncludes"][0]["@id"] === "https://schema.cassproject.org/0.4/Competency") {
                        profile[key]["isDirectLink"] = 'true';
                    }
                }
                if (this.config.levelsConfig) {
                    // eslint-disable-next-line vue/no-side-effects-in-computed-properties
                    this.configHasLevels = true;
                    var me = this;
                    var key = EcObject.keys(this.config.levelsConfig);
                    key = key[0];
                    profile.secondaryProperties.push(key);
                    profile[key] = JSON.parse(JSON.stringify(this.config.levelsConfig[key]));
                    profile[key]["http://schema.org/rangeIncludes"] = [{"@id": "https://schema.cassproject.org/0.4/Level"}];
                    profile[key]["valuesIndexed"] = function() {
                        return me.levels; 
                    };
                    if (!profile[key]["options"]) {
                        profile[key]["noTextEditing"] = 'true';
                        profile[key]["add"] = function(selectedCompetency, levelId) {
                            me.addLevel(selectedCompetency, levelId); 
                        };
                        profile[key]["save"] = function() {
                            me.saveFramework(); 
                        };
                        profile[key]["remove"] = function(competency, levelId) {
                            me.removeLevelFromFramework(levelId); 
                        };
                    } else {
                        profile[key]["add"] = "checkedOptions";
                        profile[key]["save"] = function(selectedCompetency, checkedOptions, allOptions) {
                            me.saveCheckedLevels(selectedCompetency, checkedOptions, allOptions); 
                        };
                    }
                }
                var relationshipsHeading = null;
                if (this.config.relationshipConfig) {
                    var keys = EcObject.keys(this.config.relationshipConfig);
                    var relationshipsPriority;
                    if (profile["relationshipsPriority"] && profile["relationshipsPriority"].length > 0) {
                        relationshipsPriority = profile["relationshipsPriority"] + "Properties";
                    } else {
                        relationshipsPriority = "secondaryProperties";
                    }
                    if (profile["relationshipsHeading"] && profile["relationshipsHeading"].length > 0) {
                        if (profile["headings"] && !EcArray.has(profile["headings"], profile["relationshipsHeading"])) {
                            profile["headings"].push(profile["relationshipsHeading"]);
                        }
                        relationshipsHeading = profile["relationshipsHeading"];
                    }
                    for (var i = 0; i < keys.length; i++) {
                        let key = keys[i];
                        var me = this;
                        profile[relationshipsPriority].push(key);
                        profile[key] = JSON.parse(JSON.stringify(this.config.relationshipConfig[key]));
                        profile[key]["http://schema.org/rangeIncludes"] = [{"@id": "https://schema.cassproject.org/0.4/Competency"}];
                        profile[key]["valuesIndexed"] = function() {
                            return me.relations[key]; 
                        };
                        profile[key]["noTextEditing"] = 'true';
                        profile[key]["remove"] = async function(source, target) {
                            await me.removeRelationFromFramework(source, key, target); 
                        };
                        profile[key]["add"] = async function(selectedCompetency, values) {
                            await me.addRelationsToFramework(selectedCompetency, key, values); 
                        };
                        profile[key]["save"] = function() {};
                        if (relationshipsHeading) {
                            profile[key]["heading"] = relationshipsHeading;
                        }
                    }
                }
                // eslint-disable-next-line vue/no-side-effects-in-computed-properties
                this.configHasAlignments = !!this.config.alignConfig;
                if (this.config.alignConfig) {
                    this.addResourceAlignmentProperties(profile, this.config.alignConfig, relationshipsHeading);
                }
                return profile;
            }
            if (this.profileOverride) {
                return this.profileOverride;
            } else {
                var me = this;
                var defaultProfile = {
                    "http://schema.org/name": {
                        "@id": "http://schema.org/name",
                        "@type": ["http://www.w3.org/2000/01/rdf-schema#Property"],
                        "http://schema.org/domainIncludes":
                        [{"@id": "https://schema.cassproject.org/0.4/Competency"}],
                        "http://schema.org/rangeIncludes": [{"@id": "http://www.w3.org/2000/01/rdf-schema#langString"}],
                        "http://www.w3.org/2000/01/rdf-schema#comment":
                        [{"@language": "en", "@value": "The name of the competency. One name per language."}],
                        "http://www.w3.org/2000/01/rdf-schema#label": [{"@language": "en", "@value": "Name"}],
                        "heading": "General",
                        "isRequired": "true",
                        "onePerLanguage": "true"
                    },
                    "http://schema.org/description": {
                        "@id": "http://schema.org/description",
                        "@type": ["http://www.w3.org/2000/01/rdf-schema#Property"],
                        "http://schema.org/domainIncludes":
                        [{"@id": "https://schema.cassproject.org/0.4/Competency"}],
                        "http://schema.org/rangeIncludes": [{"@id": "http://www.w3.org/2000/01/rdf-schema#langString"}],
                        "http://www.w3.org/2000/01/rdf-schema#comment":
                        [{"@language": "en", "@value": "The description of the competency."}],
                        "http://www.w3.org/2000/01/rdf-schema#label": [{"@language": "en", "@value": "Description"}],
                        "heading": "General"
                    },
                    "@id": {
                        "@id": "https://schema.cassproject.org/0.4/Competency/id",
                        "@type": ["http://www.w3.org/2000/01/rdf-schema#Property"],
                        "http://schema.org/domainIncludes":
                        [{"@id": "https://schema.cassproject.org/0.4/Competency"}],
                        "http://schema.org/rangeIncludes": [{"@id": "http://schema.org/URL"}],
                        "http://www.w3.org/2000/01/rdf-schema#comment":
                        [{"@language": "en", "@value": "The URL of the competency."}],
                        "http://www.w3.org/2000/01/rdf-schema#label": [{"@language": "en", "@value": "URL"}],
                        "readOnly": "true",
                        "max": 1,
                        "heading": "Keys"
                    },
                    "https://schema.cassproject.org/0.4/classification": {
                        "@id": "https://schema.cassproject.org/0.4/classification",
                        "@type": ["http://www.w3.org/2000/01/rdf-schema#Property"],
                        "http://schema.org/domainIncludes":
                        [{"@id": "https://schema.cassproject.org/0.4/Competency"}],
                        "http://schema.org/rangeIncludes": [{"@id": "http://schema.org/Text"}],
                        "http://www.w3.org/2000/01/rdf-schema#comment":
                        [{"@language": "en", "@value": "The classification of the competency."}],
                        "http://www.w3.org/2000/01/rdf-schema#label": [{"@language": "en", "@value": "Classification"}],
                        "heading": "General"
                    },
                    "https://schema.cassproject.org/0.4/markings": {
                        "@id": "https://schema.cassproject.org/0.4/markings",
                        "@type": ["http://www.w3.org/2000/01/rdf-schema#Property"],
                        "http://schema.org/domainIncludes":
                        [{"@id": "https://schema.cassproject.org/0.4/Competency"}],
                        "http://schema.org/rangeIncludes": [{"@id": "http://schema.org/Text"}],
                        "http://www.w3.org/2000/01/rdf-schema#comment":
                        [{"@language": "en", "@value": "The markings of the competency."}],
                        "http://www.w3.org/2000/01/rdf-schema#label": [{"@language": "en", "@value": "Markings"}],
                        "heading": "General"
                    },
                    "https://schema.cassproject.org/0.4/scope": {
                        "@id": "https://schema.cassproject.org/0.4/scope",
                        "@type": ["http://www.w3.org/2000/01/rdf-schema#Property"],
                        "http://schema.org/domainIncludes":
                        [{"@id": "https://schema.cassproject.org/0.4/Competency"}],
                        "http://schema.org/rangeIncludes": [{"@id": "http://schema.org/Text"}],
                        "http://www.w3.org/2000/01/rdf-schema#comment":
                        [{"@language": "en", "@value": "The scope of the competency."}],
                        "http://www.w3.org/2000/01/rdf-schema#label": [{"@language": "en", "@value": "Scope"}],
                        "heading": "General"
                    },
                    "https://schema.cassproject.org/0.4/Level": {
                        "@id": "https://schema.cassproject.org/0.4/Level",
                        "@type": ["http://www.w3.org/2000/01/rdf-schema#Property"],
                        "http://schema.org/domainIncludes":
                        [{"@id": "https://schema.cassproject.org/0.4/Competency"}],
                        "http://www.w3.org/2000/01/rdf-schema#comment":
                        [
                            {"@language": "en",
                                "@value":
                        "When an individual's performance in a competency can be measured, a level specifies milestones that an individual can reach, creating fine-grained distinction between the proficient and the adept."}
                        ],
                        "http://www.w3.org/2000/01/rdf-schema#label": [{"@language": "en", "@value": "Level"}],
                        "http://schema.org/rangeIncludes": [{"@id": "https://schema.cassproject.org/0.4/Level"}],
                        "valuesIndexed": function() {
                            return me.levels; 
                        },
                        "noTextEditing": "true",
                        "add": function(selectedCompetency) {
                            me.addLevel(selectedCompetency); 
                        },
                        "remove": function(competency, levelId) {
                            me.removeLevelFromFramework(levelId); 
                        },
                        "save": function() {
                            me.saveFramework(); 
                        },
                        "heading": "Connections"
                    },
                    "narrows": {
                        "http://schema.org/rangeIncludes": [{"@id": "https://schema.cassproject.org/0.4/Competency"}],
                        "http://www.w3.org/2000/01/rdf-schema#comment":
                        [{"@language": "en", "@value": "A sub-competency relationship which has relevance to this competency."}],
                        "http://www.w3.org/2000/01/rdf-schema#label": [{"@language": "en", "@value": "Narrows"}],
                        "valuesIndexed": function() {
                            return me.relations["narrows"]; 
                        },
                        "noTextEditing": "true",
                        "add": async function(selectedCompetency, values) {
                            await me.addRelationsToFramework(selectedCompetency, "narrows", values); 
                        },
                        "save": function() {},
                        "remove": async function(source, target) {
                            await me.removeRelationFromFramework(source, "narrows", target); 
                        },
                        "heading": "Connections"
                    },
                    "broadens": {
                        "http://schema.org/rangeIncludes": [{"@id": "https://schema.cassproject.org/0.4/Competency"}],
                        "http://www.w3.org/2000/01/rdf-schema#comment":
                        [{"@language": "en", "@value": "Covers other relevant competencies not found in this competency."}],
                        "http://www.w3.org/2000/01/rdf-schema#label": [{"@language": "en", "@value": "Broadens"}],
                        "valuesIndexed": function() {
                            return me.relations["broadens"]; 
                        },
                        "noTextEditing": "true",
                        "add": async function(selectedCompetency, values) {
                            await me.addRelationsToFramework(selectedCompetency, "broadens", values); 
                        },
                        "save": function() {},
                        "remove": async function(source, target) {
                            await me.removeRelationFromFramework(source, "broadens", target); 
                        },
                        "heading": "Connections"
                    },
                    "isEquivalentTo": {
                        "http://schema.org/rangeIncludes": [{"@id": "https://schema.cassproject.org/0.4/Competency"}],
                        "http://www.w3.org/2000/01/rdf-schema#comment":
                        [{"@language": "en", "@value": "Represents same capability in all aspects to another competency."}],
                        "http://www.w3.org/2000/01/rdf-schema#label": [{"@language": "en", "@value": "Equivalent To"}],
                        "valuesIndexed": function() {
                            return me.relations["isEquivalentTo"]; 
                        },
                        "noTextEditing": "true",
                        "add": async function(selectedCompetency, values) {
                            await me.addRelationsToFramework(selectedCompetency, "isEquivalentTo", values); 
                        },
                        "save": function() {},
                        "remove": async function(source, target) {
                            await me.removeRelationFromFramework(source, "isEquivalentTo", target); 
                        },
                        "heading": "Connections"
                    },
                    "requires": {
                        "http://schema.org/rangeIncludes": [{"@id": "https://schema.cassproject.org/0.4/Competency"}],
                        "http://www.w3.org/2000/01/rdf-schema#comment":
                        [{"@language": "en", "@value": "Another competency is prerequisite for this."}],
                        "http://www.w3.org/2000/01/rdf-schema#label": [{"@language": "en", "@value": "Requires"}],
                        "valuesIndexed": function() {
                            return me.relations["requires"]; 
                        },
                        "noTextEditing": "true",
                        "add": async function(selectedCompetency, values) {
                            await me.addRelationsToFramework(selectedCompetency, "requires", values); 
                        },
                        "save": function() {},
                        "remove": async function(source, target) {
                            await me.removeRelationFromFramework(source, "requires", target); 
                        },
                        "heading": "Connections"
                    },
                    "implies": {
                        "http://schema.org/rangeIncludes": [{"@id": "https://schema.cassproject.org/0.4/Competency"}],
                        "http://www.w3.org/2000/01/rdf-schema#comment":
                        [{"@language": "en", "@value": "Another competency is implied by this."}],
                        "http://www.w3.org/2000/01/rdf-schema#label": [{"@language": "en", "@value": "Implies"}],
                        "valuesIndexed": function() {
                            return me.relations["implies"]; 
                        },
                        "noTextEditing": "true",
                        "add": async function(selectedCompetency, values) {
                            await me.addRelationsToFramework(selectedCompetency, "implies", values); 
                        },
                        "save": function() {},
                        "remove": async function(source, target) {
                            await me.removeRelationFromFramework(source, "implies", target); 
                        },
                        "heading": "Connections"
                    },
                    "isRequiredBy": {
                        "http://schema.org/rangeIncludes": [{"@id": "https://schema.cassproject.org/0.4/Competency"}],
                        "http://www.w3.org/2000/01/rdf-schema#comment":
                        [{"@language": "en", "@value": "This is a prerequisite for another competency."}],
                        "http://www.w3.org/2000/01/rdf-schema#label": [{"@language": "en", "@value": "Is Required By"}],
                        "valuesIndexed": function() {
                            return me.relations["isRequiredBy"]; 
                        },
                        "noTextEditing": "true",
                        "add": async function(selectedCompetency, values) {
                            await me.addRelationsToFramework(selectedCompetency, "isRequiredBy", values); 
                        },
                        "save": function() {},
                        "remove": async function(source, target) {
                            await me.removeRelationFromFramework(source, "isRequiredBy", target); 
                        },
                        "heading": "Connections"
                    },
                    "isEnabledBy": {
                        "http://schema.org/rangeIncludes": [{"@id": "https://schema.cassproject.org/0.4/Competency"}],
                        "http://www.w3.org/2000/01/rdf-schema#comment":
                        [{"@language": "en", "@value": "A recommended option that speeds up acquisition of this competency."}],
                        "http://www.w3.org/2000/01/rdf-schema#label": [{"@language": "en", "@value": "Is Enabled By"}],
                        "valuesIndexed": function() {
                            return me.relations["isEnabledBy"]; 
                        },
                        "noTextEditing": "true",
                        "add": async function(selectedCompetency, values) {
                            await me.addRelationsToFramework(selectedCompetency, "isEnabledBy", values); 
                        },
                        "save": function() {},
                        "remove": async function(source, target) {
                            await me.removeRelationFromFramework(source, "isEnabledBy", target); 
                        },
                        "heading": "Connections"
                    },
                    "isRelatedTo": {
                        "http://schema.org/rangeIncludes": [{"@id": "https://schema.cassproject.org/0.4/Competency"}],
                        "http://www.w3.org/2000/01/rdf-schema#comment":
                        [{"@language": "en", "@value": "This competency has some degree of overlap with another."}],
                        "http://www.w3.org/2000/01/rdf-schema#label": [{"@language": "en", "@value": "Is Related To"}],
                        "valuesIndexed": function() {
                            return me.relations["isRelatedTo"]; 
                        },
                        "noTextEditing": "true",
                        "add": async function(selectedCompetency, values) {
                            await me.addRelationsToFramework(selectedCompetency, "isRelatedTo", values); 
                        },
                        "save": function() {},
                        "remove": async function(source, target) {
                            await me.removeRelationFromFramework(source, "isRelatedTo", target); 
                        },
                        "heading": "Connections"
                    },
                    "desires": {
                        "http://schema.org/rangeIncludes": [{"@id": "https://schema.cassproject.org/0.4/Competency"}],
                        "http://www.w3.org/2000/01/rdf-schema#comment":
                        [{"@language": "en", "@value": "Recommended, assumed, or expected competency not essential to acquisition of this competency."}],
                        "http://www.w3.org/2000/01/rdf-schema#label": [{"@language": "en", "@value": "Desires"}],
                        "valuesIndexed": function() {
                            return me.relations["desires"]; 
                        },
                        "noTextEditing": "true",
                        "add": async function(selectedCompetency, values) {
                            await me.addRelationsToFramework(selectedCompetency, "desires", values); 
                        },
                        "save": function() {},
                        "remove": async function(source, target) {
                            await me.removeRelationFromFramework(source, "desires", target); 
                        },
                        "heading": "Connections"
                    },
                    "isDesiredBy": {
                        "http://schema.org/rangeIncludes": [{"@id": "https://schema.cassproject.org/0.4/Competency"}],
                        "http://www.w3.org/2000/01/rdf-schema#comment":
                        [{"@language": "en", "@value": "This is recommended, assumed, or expected but not essential to acquisition of another competency."}],
                        "http://www.w3.org/2000/01/rdf-schema#label": [{"@language": "en", "@value": "Is Desired By"}],
                        "valuesIndexed": function() {
                            return me.relations["isDesiredBy"]; 
                        },
                        "noTextEditing": "true",
                        "add": async function(selectedCompetency, values) {
                            await me.addRelationsToFramework(selectedCompetency, "isDesiredBy", values); 
                        },
                        "save": function() {},
                        "remove": async function(source, target) {
                            await me.removeRelationFromFramework(source, "isDesiredBy", target); 
                        },
                        "heading": "Connections"
                    },
                    "headings": ["General", "Connections", "Keys"],
                    "primaryProperties": [
                        "http://schema.org/name",
                        "http://schema.org/description",
                        "https://schema.cassproject.org/0.4/classification",
                        "https://schema.cassproject.org/0.4/markings"
                    ],
                    "secondaryProperties": [
                        "@id",
                        "https://schema.cassproject.org/0.4/scope",
                        "https://schema.cassproject.org/0.4/Level"
                    ],
                    "tertiaryProperties": [
                        "narrows",
                        "broadens",
                        "isEquivalentTo",
                        "requires",
                        "implies",
                        "isEnabledBy",
                        "isRelatedTo",
                        "desires",
                        "isDesiredBy",
                        "isRequiredBy"
                    ]
                };
                // Without a configuration, offer the resource alignments a new configuration has (#723).
                // eslint-disable-next-line vue/no-side-effects-in-computed-properties
                this.configHasAlignments = true;
                this.addResourceAlignmentProperties(defaultProfile, DEFAULT_RESOURCE_ALIGNMENT_TYPES, "Connections");
                return defaultProfile;
            }
        },
        defaultFrameworkConfiguration: function() {
            return this.framework ? this.framework.configuration : null;
        },
        canEdit: function() {
            if (this.queryParams.view === 'true') {
                return false;
            }
            if (this.framework != null) {
                return this.canEditAny(this.framework);
            }
            return false;
        }
    },
    created: function() {
        // Set configuration create() happens before mount, make sure framework exists in case
        // the page was being refreshed and no longer exists.
        if (this.framework !== null) {
            this.getConfiguration();
            this.refreshPage();
            this.spitEvent('viewChanged');
        }
    },
    mounted: async function() {
        this._scrollHandler = debounce(this.scrollFunction, 20, {'immediate': true});
        if (!this.framework) {
            const rawFrameworkId = this.$route.params.frameworkId;
            const frameworkId = rawFrameworkId ? EcRemoteLinkedData.trimVersionFromUrl(rawFrameworkId) : rawFrameworkId;
            if (frameworkId) {
                try {
                    const fw = await EcFramework.get(frameworkId);
                    if (this._isUnmounted) return;
                    if (fw) {
                        const editorStore = useEditorStore();
                        const appStore = useAppStore();
                        editorStore.setFramework(fw);
                        editorStore.clearFrameworkCommentData();
                        appStore.setCanViewComments(this.canViewCommentsCurrentFramework());
                        appStore.setCanAddComments(this.canAddCommentsCurrentFramework());
                        this.getConfiguration();
                        this.refreshPage();
                        this.spitEvent('viewChanged');
                        appStore.setObjForShareModal(this.object);
                        await this.$nextTick();
                        if (this._isUnmounted) return;
                        let documentBody = document.getElementsByClassName('cass--main-layout--body')[0];
                        if (documentBody) {
                            documentBody.addEventListener('scroll', this._scrollHandler);
                        }
                        if (!this.framework.competency || this.framework.competency.length === 0) {
                            this.hierarchyIsdoneLoading = true;
                        }
                        return;
                    }
                } catch (e) {
                    if (this._isUnmounted) return;
                    appError(e);
                }
            }
            if (!this._isUnmounted) {
                this.$router.push({name: "frameworks"});
            }
            return;
        }
        const appStore = useAppStore();
        appStore.setObjForShareModal(this.object);
        let documentBody = document.getElementsByClassName('cass--main-layout--body')[0];
        if (documentBody) {
            documentBody.addEventListener('scroll', this._scrollHandler);
        }
        if (!this.framework.competency || this.framework.competency.length === 0) {
            this.hierarchyIsdoneLoading = true;
        }
    },
    beforeUnmount() {
        this._isUnmounted = true;
        if (this.queryParams && this.queryParams.private !== 'true') {
            const editorStore = useEditorStore();
            editorStore.setPrivate(false);
        }
        // Clean up scroll listener to prevent post-unmount DOM access
        if (this._scrollHandler) {
            let documentBody = document.getElementsByClassName('cass--main-layout--body')[0];
            if (documentBody) {
                documentBody.removeEventListener('scroll', this._scrollHandler);
            }
        }
    },
    watch: {
        shortId: function() {
            this.refreshPage();
        },
        config: function() {
            const editorStore = useEditorStore();
            editorStore.setConfiguration(this.config);
        },
        commentScrollTo: function() {
            this.$scrollTo(this.commentScrollTo.scrollId);
        },
        defaultFrameworkConfiguration: function() {
            this.getConfiguration();
        },
        frameworkDrag: function() {
            if (this.frameworkDrag.length > 0) {
                let id = EcRemoteLinkedData.trimVersionFromUrl(this.frameworkDrag[0].obj.id);
                this.moveToTopLevel(id);
                this.frameworkDrag = [];
            }
        },
        configHasLevels: function() {
            if (this.hierarchyIsdoneLoading) {
                this.gotInitialLevelsRelationsAndAlignments = false;
                this.preloadRelations();
            }
        }
    },
    methods: {
        /**
         * Adds a "<type> (resource)" property to a competency profile for each alignment type: the
         * CreativeWorks whose educationalAlignment targets the competency with that type.
         */
        addResourceAlignmentProperties: function(profile, alignmentTypes, heading) {
            let me = this;
            for (let i = 0; i < alignmentTypes.length; i++) {
                let key = alignmentTypes[i] + " (resource)";
                profile["tertiaryProperties"].push(key);
                profile[key] = {};
                profile[key]["@id"] = key;
                profile[key]["@type"] = ["http://www.w3.org/2000/01/rdf-schema#Property"];
                profile[key]["http://schema.org/rangeIncludes"] = [{"@id": "http://schema.org/URL"}];
                profile[key]["http://www.w3.org/2000/01/rdf-schema#label"] = [{"@language": "en", "@value": key}];
                profile[key]["http://www.w3.org/2000/01/rdf-schema#comment"] = [{"@language": "en", "@value": key}];
                profile[key]["valuesIndexed"] = function() {
                    return me.alignments[key];
                };
                profile[key]["remove"] = function(competency, id) {
                    return me.removeResourceAlignment(id, competency, alignmentTypes[i]);
                };
                profile[key]["add"] = function(selectedCompetencyId, values) {
                    return me.addResourceAlignments(selectedCompetencyId, key, values);
                };
                profile[key]["save"] = function() {};
                profile[key]["update"] = function(value) {
                    return me.updateResourceAlignments(key, value);
                };
                if (heading) {
                    profile[key]["heading"] = heading;
                }
                profile[key]["resource"] = true;
            }
        },
        handleDoneLoading: function() {
            appLog("done loading");
            this.hierarchyIsdoneLoading = true;
        },
        scrollFunction(e) {
            let documentObject = document.getElementsByClassName('parent-object');
            let scrollValue = e.target.scrollTop;
            if (scrollValue > 0) {
                this.parentObjectClass = 'parent-object scrolled';
                this.scrolled = true;
            } else {
                this.parentObjectClass = 'parent-object';
                this.scrolled = false;
            }
        },
        handleSearch: function(e) {
            const appStore = useAppStore();
            appStore.openModal(e);
        },
        getConfiguration: async function() {
            var me = this;
            if (!this.framework) {
                return;
            }
            if (this.framework.configuration) {
                var c = await EcRepository.get(this.framework.configuration);
                appLog("c is: ", c);
                if (c) {
                    appLog("c is: ", c);
                    this.config = c;
                    this.configSetOnFramework = true;
                }
                appLog("c is: ", c);
            }
            if (!this.config && localStorage.getItem("cassAuthoringToolDefaultBrowserConfigId")) {
                // If no framework configuration, use browser default
                var c = await EcRepository.get(localStorage.getItem("cassAuthoringToolDefaultBrowserConfigId"));
                if (c) {
                    this.config = c;
                }
            }
            if (!this.config) {
                this.repo.searchWithParams("@type:Configuration", {'size': 10000}, function(c) {
                    if (c.isDefault === "true" || c.isDefault === true) {
                        me.config = c;
                    }
                }, function() {}, function() {});
            }
        },
        onCancelEditMultiple: function() {
            this.showEditMultiple = false;
        },
        onEditMultiple: function() {
            this.showEditMultiple = true;
            var payload = {
                profile: this.competencyProfile,
                selectedCompetencies: this.selectedArray,
                component: 'MultiEdit'
            };
            const appStore = useAppStore();
            appStore.openModal(payload);
        },
        onEditNode: function() {
            this.editingFramework = true;
        },
        onDoneEditingNode: function() {
            const editorStore = useEditorStore();
            editorStore.setNewFramework(null);
            this.editingFramework = false;
        },
        onOpenComments: function() {
            this.showComments = true;
        },
        onCloseComments: function() {
            this.showComments = false;
        },
        selectedArrayEvent: function(ary) {
            this.selectedArray = ary;
        },
        refreshPage: function() {
            if (!this.framework) {
                appLog("no framework to refresh");
                return;
            }
            this.setDefaultLanguage();
            this.highlightCompetency = [];
            if (this.queryParams.highlightCompetency) {
                if (!EcArray.isArray(this.queryParams.highlightCompetency)) {
                    this.highlightCompetency = [this.queryParams.highlightCompetency];
                } else {
                    this.highlightCompetency = this.queryParams.highlightCompetency;
                }
            }
        },
        changeProperties: function(type) {
            this.properties = type;
        },
        onSelectButtonClick: function(ids) {
            this.selectButton(ids);
        },
        onOpenExportModal() {
            const editorStore = useEditorStore();
            const appStore = useAppStore();
            editorStore.setItemToExport(this.framework);
            appStore.openModal({title: 'Export Framework', component: 'ExportOptionsModal'});
        },
        // Speed up load of secondary properties
        preloadRelations: function() {
            this.handleDoneLoading();
            if (!this.gotInitialLevelsRelationsAndAlignments) {
                if (this.configHasLevels) {
                    this.updateLevels();
                }
                this.updateRelations();
                if (this.configHasAlignments) {
                    this.updateAlignments();
                }
                this.gotInitialLevelsRelationsAndAlignments = true;
            }
        },
        addResourceAlignments: function(selectedCompetencyId, alignmentType, values) {
            let me = this;
            alignmentType = alignmentType.substring(0, alignmentType.indexOf(' '));
            for (let i = 0; i < values.length; i++) {
                let c = new schema.CreativeWork();
                c.generateId(this.repo.selectedServer);
                c.name = values[i]["name"];
                c.url = values[i]["@value"];
                c.educationalAlignment = new schema.AlignmentObject();
                c.educationalAlignment.targetUrl = selectedCompetencyId;
                c.educationalAlignment.alignmentType = alignmentType;
                if (EcIdentityManager.default.ids.length > 0) {
                    c.addOwner(EcIdentityManager.default.ids[0].ppk.toPk());
                }
                this.repo.saveTo(c, function() {
                    let edits = [{operation: "addNew", id: c.shortId()}];
                    const editorStore = useEditorStore();
                    editorStore.addEditsToUndo(edits);
                    editorStore.setRefreshAlignments(true);
                }, appError);
            }
        },
        updateResourceAlignments: async function(alignmentType, value) {
            let me = this;
            if (value["name"] && value["@value"]) {
                var c = await EcRepository.get(value["@id"]);
                let initialName = c.name;
                let initialUrl = c.url;
                c.name = value["name"];
                c.url = value["@value"];
                this.repo.saveTo(c, function() {
                    let edits = [{operation: "update", id: c.shortId(), fieldChanged: ["name", "url"], initialValue: [initialName, initialUrl], changedValue: [c.name, c.url]}];
                    const editorStore = useEditorStore();
                    editorStore.addEditsToUndo(edits);
                    editorStore.setRefreshAlignments(true);
                }, appError);
            }
        },
        /**
         * Removes a resource's alignmentType alignment to competencyId (versioned or not). The
         * resource keeps its other alignments; it is deleted only when none remain.
         */
        removeResourceAlignment: async function(resourceId, competencyId, alignmentType) {
            let c = await EcRepository.get(resourceId);
            if (!c) {
                return;
            }
            const editorStore = useEditorStore();
            const competency = EcRemoteLinkedData.trimVersionFromUrl(competencyId);
            const isCompetency = (target) => typeof target === "string" && EcRemoteLinkedData.trimVersionFromUrl(target) === competency;
            let initial = c.educationalAlignment == null ? [] : c.educationalAlignment;
            if (!EcArray.isArray(initial)) {
                initial = [initial];
            }
            let removed = false;
            let remaining = [];
            for (const alignment of initial) {
                if (!alignment || alignment.alignmentType !== alignmentType) {
                    remaining.push(alignment);
                    continue;
                }
                const targets = EcArray.isArray(alignment.targetUrl) ? alignment.targetUrl : [alignment.targetUrl];
                const kept = targets.filter((target) => !isCompetency(target));
                if (kept.length === targets.length) {
                    remaining.push(alignment);
                    continue;
                }
                removed = true;
                if (kept.length > 0) {
                    remaining.push({...alignment, targetUrl: EcArray.isArray(alignment.targetUrl) ? kept : kept[0]});
                }
            }
            if (!removed) {
                editorStore.setRefreshAlignments(true);
                return;
            }
            if (remaining.length === 0) {
                this.repo.deleteRegistered(c, function() {
                    editorStore.addEditsToUndo([{operation: "delete", obj: c}]);
                    editorStore.setRefreshAlignments(true);
                }, appError);
                return;
            }
            const initialValue = JSON.parse(JSON.stringify(c.educationalAlignment));
            c.educationalAlignment = remaining.length === 1 ? remaining[0] : remaining;
            this.repo.saveTo(c, function() {
                editorStore.addEditsToUndo([{operation: "update", id: c.shortId(), fieldChanged: ["educationalAlignment"], initialValue: [initialValue], changedValue: [c.educationalAlignment]}]);
                editorStore.setRefreshAlignments(true);
            }, appError);
        },
        moveToTopLevel: async function(id) {
            var me = this;
            for (var i = 0; i < this.framework.relation.length; i++) {
                var a = await EcAlignment.get(this.framework.relation[i]);
                if (a == null) {
                    continue; 
                }
                if (a.relationType === "narrows") {
                    if (a.target == null) continue;
                    if (a.source == null) continue;
                    if (a.source !== id) continue;
                    appLog("Identified edge to remove: ", JSON.parse(a.toJson()));
                    this.framework.relation.splice(i--, 1);
                }
                repo.saveTo(this.framework, function() {
                    me.once = true;
                }, function() {});
            }
        }
    }
};
</script>

<style lang="scss">
    @import './../../scss/framework.scss';

</style>