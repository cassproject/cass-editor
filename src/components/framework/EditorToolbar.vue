<template>
    <div
        id="framework-editor-toolbar">
        <!-- property view -->
        <div class="container">
            <div class="columns is-mobile">
                <!-- view options -->
                <div class="column is-narrow">
                    <div class="buttons detail-levels">
                        <!-- primary / secondary / tertiary: hovering or focusing one says what it shows -->
                        <div
                            v-for="detail in detailLevels"
                            :key="detail.level"
                            class="detail-level"
                            :class="{'is-dismissed': dismissedDetailLevel === detail.level}"
                            @mouseenter="dismissedDetailLevel = null"
                            @focusin="dismissedDetailLevel = null"
                            @keydown.esc="dismissedDetailLevel = detail.level">
                            <button
                                type="button"
                                :id="'detail-level-' + detail.level"
                                :aria-pressed="activeView === detail.level ? 'true' : 'false'"
                                :aria-describedby="'detail-level-info-' + detail.level"
                                @click="changeProperties(detail.level)"
                                :class="activeView === detail.level ? 'has-text-primary' : 'has-text-dark'"
                                class="button is-text">
                                <span
                                    class="icon"
                                    aria-hidden="true">
                                    <i :class="detail.checked ? 'fas fa-check-square' : 'fas fa-square'" />
                                </span>
                                <span class="is-hidden-touch">{{ detail.name }}</span>
                                <span class="is-hidden-desktop">{{ detail.shortName }}</span>
                            </button>
                            <div
                                :id="'detail-level-info-' + detail.level"
                                role="tooltip"
                                class="detail-level__info">
                                <p class="detail-level__summary">
                                    {{ detail.summary }}
                                </p>
                                <dl v-if="detail.groups.length">
                                    <template
                                        v-for="group in detail.groups"
                                        :key="group.title">
                                        <dt>{{ group.title }}</dt>
                                        <dd>{{ group.labels.length ? group.labels.join(', ') : 'No additional properties' }}</dd>
                                    </template>
                                </dl>
                                <p
                                    v-if="detail.groups.length"
                                    class="detail-level__note">
                                    Properties without a value are not shown.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="column is-narrow">
                    <div class="vl" />
                </div>
                <!-- comments -->
                <div
                    class="column is-narrow"
                    v-if="showAddComments || showViewComments">
                    <!-- show comments -->
                    <div class="buttons">
                        <div
                            title="View all comments"
                            v-if="showViewComments"
                            @click="useAppStore().openRightAside('Comments')"
                            class="button is-text  has-text-dark">
                            <span class="icon">
                                <i class="fas fa-comments" />
                            </span>
                        </div>
                    </div>
                </div>
                <div
                    v-if="showAddComments || showViewComments"
                    class="column is-narrow">
                    <div class="vl" />
                </div>
                <div
                    class="column is-narrow"
                    v-if="canEditFramework">
                    <div class="buttons">
                        <div
                            title="Undo recent change"
                            class="button  is-text has-text-dark"
                            @click="onClickUndo">
                            <span class="icon">
                                <i class="fas fa-undo-alt " />
                            </span>
                        </div>
                        <button
                            v-if="showVersions"
                            type="button"
                            title="View version history"
                            @click="useAppStore().openRightAside('Versions')"
                            class="button is-text  has-text-dark">
                            <span class="icon">
                                <i class="fas fa-history" />
                            </span>
                        </button>
                    </div>
                </div>
                <div
                    v-if="canEditFramework"
                    class="column is-narrow">
                    <div class="vl" />
                </div>
                <!-- divider -->
                <!-- export -->
                <div
                    class="column is-narrow"
                    v-if="canExport">
                    <div
                        title="Export framework"
                        :class="{ 'is-disabled': !canExport}"
                        @click="handleExportClick()"
                        class="button is-text has-text-dark ">
                        <span class="icon">
                            <i class="fas fa-file-export" />
                        </span>
                    </div>
                </div>
                <!-- export -->
                <div
                    class="column is-narrow"
                    v-else>
                    <div
                        title="Export unavailable"
                        :class="{ 'is-disabled': !canExport}"
                        disabled="true"
                        class="button is-text has-text-dark ">
                        <span class="icon">
                            <i class="fas fa-file-export" />
                        </span>
                    </div>
                </div>
                <!-- manage users -->
                <div
                    class="column is-narrow"
                    v-if="showUserManagementIcon">
                    <div
                        v-if="loggedIn"
                        title="Manage users"
                        @click="showManageUsersModal(); showShareDropdown = false;"
                        class="button is-text has-text-dark ">
                        <span class="icon">
                            <i class="fas fa-users" />
                        </span>
                    </div>
                    <!-- get share link -->
                    <div
                        v-else-if="shareEnabled || shareLink"
                        title="Get shareable link"
                        @click="showManageUsersModal(); showShareDropdown = false;"
                        class="button is-text has-text-dark ">
                        <span class="icon">
                            <i class="fas fa-share" />
                        </span>
                    </div>
                </div>
                <div
                    class="column is-narrow"
                    v-if="!showUserManagementIcon">
                    <!-- get share link -->
                    <div
                        v-if="shareEnabled || shareLink"
                        title="Get shareable link"
                        @click="showManageUsersModal(); showShareDropdown = false;"
                        class="button is-text has-text-dark ">
                        <span class="icon">
                            <i class="fas fa-share" />
                        </span>
                    </div>
                </div>
                <!-- configuration -->
                <div
                    v-if="configurationsEnabled && canEditFramework"
                    class="column is-narrow">
                    <div class="vl test" />
                </div>
                <div
                    class="column is-narrow"
                    v-if="configurationsEnabled">
                    <div
                        title="Framework configuration"
                        class="button  is-text has-text-dark is-pulled-right not-lowercase"
                        v-if="canEditFramework && !progressionMode"
                        @click="showManageConfigurationModal(); showShareDropdown = false;">
                        <span class="icon">
                            <i class="fas fa-cog" />
                        </span>
                        <span class="is-hidden-touch">{{ getConfigurationName || "No Configuration" }}</span>
                    </div>
                </div>
                <!-- directory -->
                <div
                    v-if="directoryId"
                    class="column is-narrow">
                    <div class="vl" />
                </div>
                <div
                    v-if="directoryId"
                    class="column is-narrow"
                    @click="goToDirectory">
                    <div class="button is-text has-text-dark">
                        Go to directory
                    </div>
                </div>
                <!-- assertions -->
                <div
                    v-if="canManageAssertions"
                    class="column is-narrow">
                    <div class="vl" />
                </div>
                <div
                    id="manageAssertionsButton"
                    v-if="canManageAssertions"
                    class="column is-narrow"
                    @click="manageAssertions">
                    <div
                        :class="{'is-loading': useEditorStore().searchingAssertions}"
                        class="button is-text has-text-dark">
                        <template v-if="managingAssertions">
                            Stop Managing Assertions
                        </template>
                        <template v-else>
                            Manage Assertions
                        </template>
                    </div>
                </div>
                <div
                    v-if="ceasnDataFields || ceasnDataFields === false"
                    class="column is-narrow">
                    <div class="vl" />
                </div>
                <div
                    v-if="ceasnDataFields || ceasnDataFields === false"
                    class="column">
                    <div

                        class="buttons is-pulled-right">
                        <a
                            href="docs/authoring/competency-and-framework-management/#creating-a-new-competency-framework"
                            target="_blank"
                            title="Go to documentation on creating a new competency framework"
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
    </div>
</template>
<script>

import common from '@/mixins/common.js';
import {cassUtil} from '../../mixins/cassUtil';
import {useAppStore} from '@/stores/app';
import {useUserStore} from '@/stores/user';
import {useLodeStore} from '@/stores/lode';
import {useFeaturesEnabledStore} from '@/stores/featuresEnabled';
import {useEditorStore} from '@/stores/editor';
import {DETAIL_LEVELS, propertiesByDetailLevel} from '@/utils/detailLevels.js';
export default {
    name: 'EditorToolbar',
    mixins: [ common, cassUtil ],
    props: {
        properties: {
            type: String,
            default: 'primary'
        },
        // The profiles the view displays its container (e.g. the framework) and its items (e.g. the
        // competencies) with; the detail level buttons list the properties each level shows.
        frameworkProfile: {
            type: Object,
            default: null
        },
        competencyProfile: {
            type: Object,
            default: null
        },
        frameworkProfileName: {
            type: String,
            default: 'Framework'
        },
        competencyProfileName: {
            type: String,
            default: 'Competencies'
        }
    },
    data() {
        return {
            showPropertyViewDropDown: false,
            showShareDropdown: false,
            activeView: "primary",
            repo: window.repo,
            editsFinishedCounter: 0,
            totalEditsCounter: 0,
            privateFramework: false,
            getConfigurationName: 'No Configuration',
            // The detail level whose information was closed with Escape.
            dismissedDetailLevel: null
        };
    },
    methods: {
        useAppStore,
        useEditorStore,
        closeViewDropDown: function() {
            if (this.showPropertyViewDropDown) {
                this.showPropertyViewDropDown = false;
            }
        },
        closeShareDropDown: function() {
            if (this.showShareDropdown) {
                this.showShareDropdown = false;
            }
        },
        handleExportClick: function() {
            if (this.canExport) {
                this.$emit('show-export-modal');
                this.showShareDropdown = false;
            }
        },
        handleClickAddComment: function() {
            useEditorStore().setAddCommentAboutId(useEditorStore().framework.shortId());
            useEditorStore().setAddCommentType('new');
            useAppStore().openModal({component: 'AddComment'});
        },
        showExportModal() {
            useAppStore().openModal('Export');
        },
        showManageUsersModal() {
            useAppStore().openModal({component: 'Share'});
        },
        showManageConfigurationModal() {
            useAppStore().openModal({component: 'FrameworkConfiguration'});
        },
        changeProperties(type) {
            let properties = this.properties;
            let newType = type;
            /* If clicking something that is selected, reduce
               to lower level view, essentially unclicking */
            if (newType === 'secondary' && properties === 'secondary') {
                newType = 'primary';
            } else if (newType === 'tertiary' && properties === 'tertiary') {
                newType = 'secondary';
            }
            this.$emit('change-properties', newType);
            this.showPropertyViewDropDown = false;
            this.activeView = newType;
        },
        onClickUndo: function() {
            this.$Progress.start();
            let editToUndo = useEditorStore().popLastEditToUndo();
            if (editToUndo) {
                if (!EcArray.isArray(editToUndo)) {
                    editToUndo = [editToUndo];
                }
                this.totalEditsCounter += editToUndo.length;
                for (let i = 0; i < editToUndo.length; i++) {
                    let editType = editToUndo[i].operation;
                    if (editType === "addNew") {
                        this.undoAdd(editToUndo[i].id);
                    } else if (editType === "delete") {
                        this.undoDelete(editToUndo[i].obj);
                    } else if (editType === "update") {
                        this.undoUpdate(editToUndo[i]);
                    }
                }
            }
            useEditorStore().setLastEditToUndo(null);
        },
        async undoAdd(id) {
            // Delete
            var me = this;
            let obj = await EcRepository.get(id);
            this.repo.deleteRegistered(obj, function() {
                me.editsFinishedCounter++;
            }, function(failure) {
                appLog(failure);
                me.editsFinishedCounter++;
                me.$Progress.fail();
            });
        },
        undoDelete(obj) {
            // Re-add
            var toSave = obj;
            var me = this;
            if (obj.type === "Concept") {
                toSave = new EcConcept();
                toSave.copyFrom(obj);
            }
            this.repo.saveTo(toSave, function() {
                me.editsFinishedCounter++;
                me.$Progress.finish();
            }, function(failure) {
                appLog(failure);
                me.editsFinishedCounter++;
                me.$Progress.fail();
            });
        },
        undoUpdate(update) {
            // Revert to initial value
            let me = this;
            EcRepository.get(update.id, function(success) {
                if (update.expandedProperty) {
                    return me.undoUpdateWithExpandedProperty(update, success);
                }
                for (var i = 0; i < update.fieldChanged.length; i++) {
                    success[update.fieldChanged[i]] = update.initialValue[i];
                }
                me.repo.saveTo(success, function() {
                    me.editsFinishedCounter++;
                    const editorStore = useEditorStore();
                    editorStore.setChangedObject(null);
                    setTimeout(function() {
                        editorStore.setChangedObject(success.shortId());
                    }, 0);
                    me.$Progress.finish();
                }, function() {
                    me.editsFinishedCounter++;
                    me.$Progress.fail();
                });
            }, function(error) {
                appError(error);
                me.editsFinishedCounter++;
                me.$Progress.fail();
            });
        },
        undoUpdateWithExpandedProperty(update, updatedObject) {
            var me = this;
            this.expand(updatedObject, function(expanded) {
                for (var i = 0; i < update.fieldChanged.length; i++) {
                    expanded[update.fieldChanged[i]] = update.initialValue[i];
                    if (expanded[update.fieldChanged[i]].length === 0) {
                        delete expanded[update.fieldChanged[i]];
                    }
                    me.saveExpanded(expanded);
                }
            });
        },
        expand: async function(o, after) {
            var toExpand = JSON.parse(o.toJson());
            if (toExpand["@context"] != null && toExpand["@context"].startsWith("http://")) {
                toExpand["@context"] = toExpand["@context"].replace("http://", "https://");
            }
            if (toExpand["@context"] != null && toExpand["@context"].indexOf("skos") !== -1) {
                toExpand["@context"] = "https://schema.cassproject.org/0.4/skos/";
            }
            try {
                let expanded = await jsonld.expand(toExpand);
                after(expanded[0]);
            } catch (err) {
                after(null);
            }
        },
        saveExpanded: async function(expandedCompetency) {
            var me = this;
            var context = "https://schema.cassproject.org/0.4";
            if (expandedCompetency["@type"][0].toLowerCase().indexOf("concept") !== -1) {
                context = "https://schema.cassproject.org/0.4/skos";
            }
            try {
                let compacted = await jsonld.compact(expandedCompetency, useLodeStore().rawSchemata[context]);
                if (compacted) {
                    // Re-arrayify owner/reader/etc BEFORE copyFrom — jsonld 9
                    // compacts single-element arrays to scalars, and copyFrom's
                    // handleForwarding throws on a bare owner string.
                    compacted = me.turnFieldsBackIntoArrays(compacted);
                    var rld = new EcRemoteLinkedData();
                    rld.copyFrom(compacted);
                    rld.context = context;
                    delete rld["@context"];
                    rld["schema:dateModified"] = new Date().toISOString();
                    if (useEditorStore().private === true && EcEncryptedValue.encryptOnSaveMap[rld.id] !== true) {
                        rld = await EcEncryptedValue.toEncryptedValue(rld);
                    }
                    me.repo.saveTo(rld, function() {
                        me.editsFinishedCounter++;
                        const editorStore = useEditorStore();
                        editorStore.setChangedObject(null);
                        setTimeout(function() {
                            editorStore.setChangedObject(rld.shortId());
                        }, 0);
                        me.$Progress.finish();
                    }, function(error) {
                        appError(error);
                        me.editsFinishedCounter++;
                        me.$Progress.fail();
                    });
                }
            } catch (err) {
                appError(err);
            }
        },
        // Compact operation removes arrays when length is 1, but some fields need to be arrays in the data that's saved
        turnFieldsBackIntoArrays: function(rld) {
            var fields = [
                "owner", "reader", "signature", "signatureSha256", "competency", "level", "relation", "skos:hasTopConcept", "skos:narrower", "skos:broader", "skos:broadMatch", "skos:closeMatch",
                "skos:exactMatch", "skos:narrowMatch", "skos:related"
            ];
            for (var i = 0; i < fields.length; i++) {
                var field = fields[i];
                if (rld[field] && !EcArray.isArray(rld[field])) {
                    rld[field] = [rld[field]];
                }
            }
            return rld;
        },
        goToDirectory: function() {
            let me = this;
            EcDirectory.get(this.directoryId, function(success) {
                useAppStore().selectDirectory(success);
                me.$router.push({name: "directory"});
            }, appError);
        },
        checkIsPrivate: function() {
            let obj = this.framework;
            delete EcRepository.cache[obj.shortId()];
            let me = this;
            EcRepository.get(obj.shortId(), function(success) {
                if (success.type === "EncryptedValue") {
                    me.privateFramework = true;
                } else {
                    me.privateFramework = false;
                }
            }, function(failure) {
                appError(failure);
            });
        },
        manageAssertions: async function() {
            if (this.managingAssertions) {
                useEditorStore().setManageAssertions(false);
            } else {
                EcPerson.search(window.repo, '*').then((people) => {
                    useEditorStore().setPeople(people.map((x) => {
                        return {name: x.name, key: x.owner[0]};
                    }));
                });
                useEditorStore().searchForAssertions().then(() => {
                    useEditorStore().setManageAssertions(true);
                }).catch(() => {
                    // TODO: Handle assertion search error
                });
            }
        },
        fetchConfigurationName: async function() {
            try {
                if (useEditorStore().framework && useEditorStore().framework.configuration) {
                    let config = await EcRepository.get(useEditorStore().framework.configuration);
                    if (config) {
                        this.getConfigurationName = config.name;
                    } else {
                        this.getConfigurationName = "No configuration";
                    }
                } else {
                    if (localStorage.getItem("cassAuthoringToolDefaultBrowserConfigId")) {
                        let config = await EcRepository.get(localStorage.getItem("cassAuthoringToolDefaultBrowserConfigId"));
                        if (config) {
                            this.getConfigurationName = config.name;
                        } else {
                            this.getConfigurationName = "No configuration";
                        }
                    } else if (window.repo) {
                        let ca = await window.repo.searchWithParams("@type:Configuration", {'size': 10000}, null);
                        for (let c of ca) {
                            if (c.isDefault === true || c.isDefault === "true") {
                                this.getConfigurationName = c.name;
                                return;
                            }
                        }
                        this.getConfigurationName = "No Configuration";
                    }
                }
            } catch (e) {
                appError(e);
                this.getConfigurationName = "No Configuration";
            }
        }
    },

    computed: {
        detailLevels() {
            const names = this.ceasnDataFields ? ['Low Detail', 'Moderate Detail', 'High Detail'] : ['Primary', 'Secondary', 'Tertiary'];
            const fallbackSummaries = ['View only primary properties', 'View primary and secondary properties', 'View all properties'];
            const options = {conceptMode: useEditorStore().conceptMode === true, ceasn: this.ceasnDataFields};
            const profiles = [
                {name: this.frameworkProfileName, levels: propertiesByDetailLevel(this.frameworkProfile, options)},
                {name: this.competencyProfileName, levels: propertiesByDetailLevel(this.competencyProfile, options)}
            ].filter((profile) => profile.levels);
            const activeIndex = DETAIL_LEVELS.indexOf(this.activeView);
            return DETAIL_LEVELS.map((level, i) => {
                let groups = profiles.map((profile) => ({title: profile.name, labels: profile.levels[level]}));
                // One list when both say the same.
                if (groups.length === 2 && groups[0].labels.join('\n') === groups[1].labels.join('\n')) {
                    groups = [{title: groups[0].title + ' and ' + groups[1].title.toLowerCase(), labels: groups[0].labels}];
                }
                let summary = fallbackSummaries[i];
                if (groups.length) {
                    summary = i === 0 ? names[i] + ' shows:' : names[i] + ' shows everything in ' + names[i - 1] + ', plus:';
                }
                return {
                    level,
                    name: names[i],
                    shortName: ['1st', '2nd', '3rd'][i],
                    checked: i <= activeIndex,
                    summary,
                    groups
                };
            });
        },
        showAddComments() {
            if (useEditorStore().conceptMode === true) {
                return false;
            }
            if (useEditorStore().progressionMode === true) {
                return false;
            }
            return useAppStore().canAddComments;
        },
        showViewComments() {
            if (useEditorStore().conceptMode === true) {
                return false;
            }
            if (useEditorStore().progressionMode === true) {
                return false;
            }
            return useAppStore().canViewComments;
        },
        // Version history (read-only) is offered for frameworks, not concept schemes or progression models.
        showVersions() {
            if (useEditorStore().conceptMode === true || useEditorStore().progressionMode === true) {
                return false;
            }
            return useAppStore().framework.versionsEnabled;
        },
        framework: function() {
            return useEditorStore().framework;
        },
        queryParams: function() {
            return useEditorStore().queryParams;
        },
        ceasnDataFields: function() {
            return this.queryParams.ceasnDataFields === 'true';
        },
        canEditFramework: function() {
            if (this.queryParams && this.queryParams.view === 'true') {
                return false;
            } else if (!this.canEditAny(this.framework)) {
                return false;
            }
            return true;
        },
        loggedIn: function() {
            if (EcIdentityManager.default.ids && EcIdentityManager.default.ids.length > 0) {
                return true;
            }
            return false;
        },
        loggedInPerson: function() {
            return useUserStore().loggedOnPerson;
        },
        configuration: function() {
            return useEditorStore().framework.configuration;
        },
        conceptMode: function() {
            return useEditorStore().conceptMode;
        },
        progressionMode: function() {
            return useEditorStore().progressionMode;
        },
        canExport: function() {
            if (useEditorStore().private) {
                return false;
            } else if (this.framework.reader && this.framework.reader.length > 0) {
                return false;
            } else if (this.privateFramework) {
                return false;
            } else {
                return true;
            }
        },
        configurationsEnabled: function() {
            return useFeaturesEnabledStore().configurationsEnabled;
        },
        shareEnabled: function() {
            return useFeaturesEnabledStore().shareEnabled;
        },
        shareLink: function() {
            return useFeaturesEnabledStore().shareLink;
        },
        userManagementEnabled: function() {
            return useFeaturesEnabledStore().userManagementEnabled;
        },
        showUserManagementIcon: function() {
            if (!this.shareEnabled && !this.canEditFramework) {
                return false;
            }
            if (!this.shareEnabled && !this.userManagementEnabled) {
                return false;
            }
            return true;
        },
        directoryId: function() {
            return this.framework.directory;
        },
        canManageAssertions: function() {
            if (this.queryParams.disableAssertions !== 'true' && this.loggedInPerson && this.loggedInPerson.name && !this.conceptMode && !this.progressionMode) {
                return true;
            }
            return false;
        },
        managingAssertions: function() {
            return useEditorStore().manageAssertions;
        }
    },
    watch: {
        configuration: {
            async handler() {
                await this.fetchConfigurationName();
            },
            immediate: true
        },
        editsFinishedCounter: async function() {
            if (this.editsFinishedCounter && this.editsFinishedCounter === this.totalEditsCounter) {
                this.editsFinishedCounter = 0;
                this.totalEditsCounter = 0;
                // If changes were made to the framework, make sure they get into the store.
                var framework = useEditorStore().framework;
                let obj = await EcRepository.get(framework.shortId());
                useEditorStore().setFramework(obj);
                useEditorStore().setRecomputeHierarchy(true);
                useEditorStore().setRefreshAlignments(true);
            }
        }
    },
    mounted: function() {
        if (useEditorStore().propertyLevel) {
            this.changeProperties(useEditorStore().propertyLevel);
            useEditorStore().setPropertyLevel(null);
        }
        this.checkIsPrivate();
        this.fetchConfigurationName();
    }
};
</script>

<style lang="scss">
    @import './../../scss/variables.scss';
#framework-editor-toolbar {
    width: 100%;
    z-index: 10;
    background-color: white;
    .fet__wrapper {
        max-width: 1400px;
        display: flex;
        margin: auto;
        flex-direction: row;
        flex-wrap: nowrap;
        width: 100%;
        justify-content: space-between;
        justify-items: center;
        align-content: center;
        align-items: stretch;
        .right-side {
            justify-content: flex-end;
        }
         .left-side {
            justify-content: flex-start;
        }
    }
    .dropdown, .framework-search {
        padding: 0px .5rem;
    }
    .framework-search {
        width: 100%;
    }
    .dropdown-menu {
        padding-top: 0;
        .dropdown-item:hover {
            background-color: $link;
        }
    }
    .fet_view-options {

    }
    .detail-level {
        position: relative;
        &:not(:last-child) {
            margin-right: .5rem;
        }
        .button {
            margin-right: 0;
        }
    }
    .detail-level__info {
        display: none;
        position: absolute;
        top: 100%;
        left: 0;
        z-index: 40;
        width: max-content;
        max-width: 24rem;
        padding: .75rem 1rem;
        background-color: white;
        border: 1px solid rgba($dark, .3);
        border-radius: 4px;
        box-shadow: 0 .5em 1em -.125em rgba($dark, .2);
        color: $dark;
        font-size: .875rem;
        text-align: left;
        white-space: normal;
        dt {
            font-weight: 600;
            margin-top: .5rem;
        }
        .detail-level__note {
            margin-top: .5rem;
            font-style: italic;
        }
    }
    /* Shown while the button is hovered or has keyboard focus, until Escape closes it. */
    .detail-level:hover:not(.is-dismissed) .detail-level__info,
    .detail-level:has(.button:focus-visible):not(.is-dismissed) .detail-level__info {
        display: block;
    }
    .vl {
        border-right:1px solid rgba($dark, .3);
        height:100%;
        width: 0px;
    }
}
</style>