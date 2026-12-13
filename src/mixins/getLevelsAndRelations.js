import pLimit from 'p-limit';
import {useEditorStore} from '@/stores/editor';

const limit = pLimit(50);

// Competencies per resource-alignment search (their ids are OR'd into one query).
const ALIGNMENT_SEARCH_BATCH_SIZE = 100;
// Resources asked for per competency (what the former one-search-per-competency asked for).
const ALIGNMENT_RESULTS_PER_COMPETENCY = 25;
// Elasticsearch's default index.max_result_window: results past it cannot be paged to.
const SEARCH_RESULT_WINDOW = 10000;

function asArray(value) {
    if (value == null) {
        return [];
    }
    return Array.isArray(value) ? value : [value];
}

/**
 * Files each resource under alignments["<alignmentType> (resource)"][competencyId] for every one of
 * its educationalAlignments that targets a competency in competencyIds. A resource may carry several
 * alignments (to several competencies, maybe in other batches), so its targets are matched one by
 * one rather than assuming it belongs to whichever competency the search was for.
 */
function fileResourceAlignments(alignments, competencyIds, resources) {
    const byTarget = new Map();
    for (const id of competencyIds) {
        byTarget.set(id, id);
        byTarget.set(EcRemoteLinkedData.trimVersionFromUrl(id), id);
    }
    for (const resource of resources) {
        if (!resource) {
            continue;
        }
        for (const alignment of asArray(resource.educationalAlignment)) {
            for (const target of asArray(alignment?.targetUrl)) {
                if (typeof target !== "string") {
                    continue;
                }
                const compId = byTarget.get(target) || byTarget.get(EcRemoteLinkedData.trimVersionFromUrl(target));
                if (!compId) {
                    continue;
                }
                const resourceType = alignment.alignmentType + " (resource)";
                if (!alignments[resourceType]) {
                    alignments[resourceType] = {};
                }
                if (!alignments[resourceType][compId]) {
                    alignments[resourceType][compId] = [];
                }
                const id = resource.shortId();
                if (alignments[resourceType][compId].some((value) => value["@id"] === id)) {
                    continue;
                }
                alignments[resourceType][compId].push({"@id": id, "name": resource.name, "@value": resource.url});
            }
        }
    }
}

export default {
    data() {
        return {
            levels: null,
            relations: {},
            alignments: {}
        };
    },
    watch: {
        refreshLevels: function() {
            if (this.refreshLevels) {
                this.updateLevels();
            }
        },
        relationArray: function() {
            this.updateRelations();
        },
        refreshAlignments: function() {
            if (this.refreshAlignments) {
                this.updateAlignments();
            }
        }
    },
    computed: {
        refreshLevels: function() {
            const editorStore = useEditorStore();
            return editorStore.refreshLevels;
        },
        relationArray: function() {
            if (this.framework) {
                return this.framework.relation;
            } else if (this.importFramework) {
                return this.importFramework.relation;
            }
        },
        refreshAlignments: function() {
            const editorStore = useEditorStore();
            return editorStore.refreshAlignments;
        }
    },
    methods: {
        updateLevels: function() {
            var me = this;
            // Make reactive when the same level is applied to multiple competencies in the same framework
            const editorStore = useEditorStore();
            if (editorStore.refreshLevels === true) {
                editorStore.setRefreshLevels(false);
            }
            var levels = {};
            if (!this.framework) {
                return;
            }
            if (!this.framework.level) {
                this.levels = null;
                return;
            }
            new EcAsyncHelper().each(this.framework.level, function(levelId, done) {
                EcLevel.get(levelId, function(level) {
                    var comp = level.competency;
                    if (!EcArray.isArray(comp)) {
                        comp = [comp];
                    }
                    for (var j = 0; j < comp.length; j++) {
                        if (!EcArray.isArray(levels[comp[j]])) {
                            levels[comp[j]] = [];
                        }
                        levels[comp[j]].push({"@id": level.shortId()});
                    }
                    done();
                }, done);
            }, function(levelIds) {
                me.levels = levels;
            });
        },
        updateRelations: function() {
            if (!this.framework?.relation && !this.importFramework?.relation) {
                this.relations = {};
                const editorStore = useEditorStore();
                editorStore.setRelations({});
                return;
            }
            var me = this;
            var relations = [];
            new EcAsyncHelper().each(this.framework ? this.framework.relation : this.importFramework.relation, function(relationId, done) {
                EcAlignment.get(relationId, function(a) {
                    if (a && a.source && a.target) {
                        var relation = {};
                        var relationType = a.relationType;
                        var reciprocalRelation = null;
                        if (me.queryParams.ceasnDataFields === "true" && relationType === "narrows") {
                            let framework = me.framework;
                            if (!framework) {
                                framework = me.importFramework;
                            }
                            if (framework.competency.indexOf(a.target) !== -1 && framework.competency.indexOf(a.source) !== -1) {
                                relationType = "isChildOf";
                                reciprocalRelation = "hasChild";
                            }
                        }
                        if (relationType === "narrows") {
                            reciprocalRelation = "broadens";
                        } else if (relationType === "broadens") {
                            reciprocalRelation = "narrows";
                        } else if (relationType === "isEquivalentTo") {
                            reciprocalRelation = "isEquivalentTo";
                        } else if (relationType === "requires") {
                            reciprocalRelation = "isRequiredBy";
                        } else if (relationType === "implies") {
                            reciprocalRelation = "isImpliedBy";
                        } else if (relationType === "desires") {
                            reciprocalRelation = "isDesiredBy";
                        } else if (relationType === "isRelatedTo") {
                            reciprocalRelation = "isRelatedTo";
                        }
                        relation.type = relationType;
                        relation.source = a.source;
                        relation.target = {"@id": a.target};
                        relations.push(relation);
                        if (reciprocalRelation) {
                            var reciprocal = {};
                            reciprocal.type = reciprocalRelation;
                            reciprocal.source = a.target;
                            reciprocal.target = {"@id": a.source};
                            relations.push(reciprocal);
                        }
                    }
                    done();
                }, done);
            }, function(relationIds) {
                let relationObject = {};
                for (let i = 0; i < relations.length; i++) {
                    let each = relations[i];
                    if (!relationObject[each.type]) {
                        relationObject[each.type] = {};
                    }
                    if (!relationObject[each.type][each.source]) {
                        relationObject[each.type][each.source] = [];
                    }
                    relationObject[each.type][each.source].push(each.target);
                }
                me.relations = relationObject;
                const editorStore = useEditorStore();
                editorStore.setRelations(me.relations);
            });
        },
        updateAlignments: async function() {
            var me = this;
            const editorStore = useEditorStore();
            if (editorStore.refreshAlignments === true) {
                editorStore.setRefreshAlignments(false);
            }
            if (!this.framework) {
                return;
            }
            if (!this.framework.competency) {
                return;
            }
            var alignments = {};
            const competencyIds = asArray(this.framework.competency);

            // One search per batch of competencies, not one per competency: a framework of
            // n competencies sends ceil(n / ALIGNMENT_SEARCH_BATCH_SIZE) searches on every load.
            let promises = [];
            for (let i = 0; i < competencyIds.length; i += ALIGNMENT_SEARCH_BATCH_SIZE) {
                const batch = competencyIds.slice(i, i + ALIGNMENT_SEARCH_BATCH_SIZE);
                promises.push(limit(async() => {
                    try {
                        const resources = await me.searchAlignedResources(batch);
                        fileResourceAlignments(alignments, batch, resources);
                    } catch (e) {
                        appLog("Could not load resource alignments", e);
                    }
                }));
            }

            await Promise.all(promises);
            me.alignments = alignments;
        },
        /** CreativeWorks aligned to any of competencyIds, following pages up to the search window. */
        searchAlignedResources: async function(competencyIds) {
            const search = "@type:CreativeWork AND educationalAlignment.targetUrl:(" +
                competencyIds.map((id) => "\"" + id + "\"").join(" OR ") + ")";
            // As many results as the per-competency searches allowed (25 each), a page at a time.
            const pageSize = ALIGNMENT_RESULTS_PER_COMPETENCY * competencyIds.length;
            const resources = [];
            for (let start = 0; start < SEARCH_RESULT_WINDOW; start += pageSize) {
                const page = await this.repo.searchWithParams(search, {size: pageSize, start: start});
                resources.push(...page);
                if (page.length < pageSize) {
                    break;
                }
            }
            return resources;
        }
    }
};