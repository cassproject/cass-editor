<template>
    <div
        class="assertions-group">
        <div class="assertions-buttons">
            <div class="left-buttons">
                <button
                    type="button"
                    data-id="positiveAssertionButton"
                    class="button is-text"
                    :disabled="loading"
                    :class="{'active': canAssertion}"
                    @click="handleCanClick">
                    <i :class="canButtonIcon" />
                    {{ canButtonText }}
                </button>
                <button
                    type="button"
                    data-id="negativeAssertionButton"
                    class="button is-text"
                    :disabled="loading"
                    :class="{'active': cannotAssertion}"
                    @click="handleCannotClick">
                    <i :class="cantButtonIcon" />
                    {{ cantButtonText }}
                </button>
            </div>
            <div class="right-button">
                <button
                    type="button"
                    data-id="badgeButton"
                    class="button is-text"
                    :disabled="loading"
                    v-if="canAssertion"
                    @click="handleBadgeClick">
                    <template v-if="badgeExists">
                        <span class="text-icon">-</span> Remove Badge
                    </template>
                    <template v-else>
                        <span class="text-icon">+</span> Add Badge
                    </template>
                </button>
                <button type="button"
                    data-id="viewBadgeButton"
                    class="button is-text"
                    @click="viewBadge"
                    v-if="badgeExists">
                    View Badge
                </button>
            </div>
        </div>
        <div class="assertions-input">
            <input
                :disabled="loading"
                class="input is-narrow"
                type="text"
                v-if="assertionExists"
                @keyup.enter="handleEvidenceAssertion"
                v-model="assertionText"
                :placeholder="reasonPlaceholder">
        </div>
        <small
            class="assertions-evidence"
            v-if="evidenceExplanation && (assertionExists)">
            <hr>
            <ul>
                <li
                    data-id="evidenceElement"
                    v-for="(evidenceThing, index) in evidenceExplanation"
                    :key="index">
                    <a
                        v-if="evidenceThing.url"
                        :href="evidenceThing.url"
                        target="_blank">
                        {{ evidenceThing.text }}
                    </a>
                    <span v-else>{{ evidenceThing.text }}</span>
                    <button type="button"
                        data-id="removeEvidenceButton"
                        class="button is-text"
                        @click="handleUnevidenceAssertion(evidenceThing.original)">
                        <i class="fas fa-times" />
                    </button>
                </li>
            </ul>
        </small>
        <div
            v-if="assertionsByOthers && assertionsByOthers.length > 0"
            class="assertions-others">
            <Assertion
                v-for="item in assertionsByOthers"
                :key="uri+item.id"
                :uri="item.id"
                title="Assertion from elsewhere" />
        </div>
    </div>
</template>
<script>
import {defineAsyncComponent} from 'vue';
import {useEditorStore} from '@/stores/editor';

export default {
    name: 'AssertionEditor',
    props: {
        uri: String
    },
    components: {
        Assertion: defineAsyncComponent(() => import('./Assertion.vue'))
    },
    data: function() {
        return {
            loading: false,
            canAssertion: false,
            cannotAssertion: false,
            assertionText: '',
            badge: false,
            badgeLink: null,
            repo: window.repo,
            competentStateEah: null,
            evidence: null,
            evidenceExplanation: null,
            assertionsByOthers: [],
            // The logged-in user's own claims about the current subject and this competency:
            // [{assertion, negative, evidence: [string]}]. Kept with their plain values so that
            // changing or removing a claim does not depend on decrypting it again; a claim made
            // in this page cannot always be decrypted here (e.g. with single sign-on, where the
            // server decrypts the values it returns).
            myClaims: [],
            evidenceShown: 0,
            iconAssertion: true
        };
    },
    created: function() {},
    mounted: function() {
        this.initAssertions();
    },
    computed: {
        badgeExists: function() {
            return this.badge;
        },
        assertionExists: function() {
            return this.canAssertion || this.cannotAssertion;
        },
        assertions: function() {
            let assertions = useEditorStore().sortedAssertions.filter((a) => {
                return a.competency === EcRemoteLinkedData.trimVersionFromUrl(this.uri);
            });
            return assertions;
        },
        me: function() {
            return useEditorStore().getMe;
        },
        subject: function() {
            return useEditorStore().getSubject;
        },
        reasonPlaceholder: function() {
            if (this.me === this.subject) {
                return 'do this because I...';
            } else {
                return 'do this because they...';
            }
        },
        canButtonText: function() {
            if (this.me === this.subject) {
                return 'I can';
            } else {
                return 'They can';
            }
        },
        cantButtonText: function() {
            if (this.me === this.subject) {
                return "I can't";
            } else {
                return "They can't";
            }
        },
        canButtonIcon: function() {
            if (this.canAssertion) {
                return 'far fa-check-circle';
            } else {
                return 'far fa-circle';
            }
        },
        cantButtonIcon: function() {
            if (this.cannotAssertion) {
                return 'far fa-check-square';
            } else {
                return 'far fa-square';
            }
        }
    },
    methods: {
        registerAssertion: function(a) {
            // The store otherwise only learns about new assertions from the
            // WebSocket feed; add eagerly so an immediate can/can't switch
            // can find and revoke this assertion.
            a.assertionDateDecrypted = Date.now();
            useEditorStore().addAssertion(a);
        },
        addMyClaim: function(assertion, negative, evidence) {
            let claim = {assertion: assertion, negative: negative, evidence: evidence || []};
            this.myClaims.push(claim);
            return claim;
        },
        showEvidence: function(evidence) {
            this.evidence = evidence;
            let shown = ++this.evidenceShown;
            if (evidence == null || evidence.length === 0) {
                this.evidenceExplanation = null;
                return;
            }
            useEditorStore().computeBecause(evidence).then((because) => {
                // Ignore explanations of evidence that has since changed.
                if (this.evidenceShown === shown) {
                    this.evidenceExplanation = because;
                }
            });
        },
        saveAssertion: function(assertion) {
            return new Promise((resolve, reject) => {
                EcRepository.save(assertion, resolve, reject);
            });
        },
        initAssertions: function() {
            this.canAssertion = false;
            this.cannotAssertion = false;
            this.assertionText = '';
            this.badge = false;
            this.badgeLink = null;
            this.competentStateEah = null;
            this.evidence = null;
            this.evidenceExplanation = null;
            this.assertionsByOthers = [];
            this.myClaims = [];
            this.iconAssertion = true;

            if (this.competentStateEah != null) {
                this.competentStateEah.stop();
            }
            this.competentStateEah = new EcAsyncHelper();
            this.competentStateEah.each(this.assertions, (assertion, callback) => {
                if (assertion !== null) {
                    assertion.getSubjectAsync((subject) => {
                        if (this.subject === subject.toPem()) {
                            assertion.getAgentAsync((agent) => {
                                if (this.me === agent.toPem()) {
                                    let claimEvidence = [];
                                    var negativeCallback = () => {
                                        if (assertion.negative != null) {
                                            assertion.getNegativeAsync((negative) => {
                                                this.addMyClaim(assertion, !!negative, claimEvidence);
                                                if (negative) {
                                                    this.canAssertion = false;
                                                    this.cannotAssertion = true;
                                                    this.badge = false;
                                                } else {
                                                    this.badge = assertion.hasReader(useEditorStore().badgePk);
                                                    this.badgeLink = EcRemote.urlAppend(this.repo.selectedServer, "badge/assertion/") + assertion.getGuid();
                                                    this.canAssertion = true;
                                                    this.cannotAssertion = false;
                                                }
                                                callback();
                                            }, callback);
                                        } else {
                                            this.addMyClaim(assertion, false, claimEvidence);
                                            this.canAssertion = true;
                                            this.cannotAssertion = false;
                                            this.badge = assertion.hasReader(useEditorStore().badgePk);
                                            this.badgeLink = EcRemote.urlAppend(this.repo.selectedServer, "badge/assertion/") + assertion.getGuid();
                                            callback();
                                        }
                                    };
                                    if (assertion.evidence != null) {
                                        assertion.getEvidencesAsync((evidences) => {
                                            claimEvidence = evidences;
                                            this.showEvidence(evidences);
                                            negativeCallback();
                                        }, callback);
                                    } else {
                                        this.showEvidence(null);
                                        negativeCallback();
                                    }
                                } else {
                                    this.assertionsByOthers.push(assertion);
                                    callback();
                                }
                            }, callback);
                        } else {
                            callback();
                        }
                    }, callback);
                } else {
                    callback();
                }
            }, () => {
                // TODO
            });
        },
        handleEvidenceAssertion: async function() {
            if (this.loading) {
                return;
            }
            this.loading = true;
            try {
                await this.evidenceAssertion();
            } catch (e) {
                appError(e);
            } finally {
                this.$nextTick(() => {
                    this.loading = false;
                });
            }
        },
        handleUnevidenceAssertion: async function(url) {
            if (this.loading) {
                return;
            }
            this.loading = true;
            try {
                await this.unevidenceAssertion(url);
            } catch (e) {
                appError(e);
            } finally {
                this.$nextTick(() => {
                    this.loading = false;
                });
            }
        },
        handleBadgeClick: async function() {
            this.loading = true;
            try {
                if (this.badge) {
                    await this.revokeBadge();
                } else {
                    await this.generateBadge();
                }
            } catch (e) {
                appError(e);
            } finally {
                this.$nextTick(() => {
                    this.loading = false;
                });
            }
        },
        handleCanClick: async function() {
            if (this.loading) {
                return;
            }
            this.loading = true;
            try {
                if (this.canAssertion) {
                    await this.revokeBadge();
                    await this.revokeCanAssertion();
                } else {
                    if (this.cannotAssertion) {
                        await this.revokeCannotAssertion();
                    }
                    await this.generateCanAssertion();
                }
            } catch (e) {
                appError(e);
            } finally {
                this.$nextTick(() => {
                    this.loading = false;
                });
            }
        },
        handleCannotClick: async function() {
            if (this.loading) {
                return;
            }

            this.loading = true;
            try {
                if (this.cannotAssertion) {
                    await this.revokeCannotAssertion();
                } else {
                    if (this.canAssertion) {
                        await this.revokeBadge();
                        await this.revokeCanAssertion();
                    }
                    await this.generateCannotAssertion();
                }
            } catch (e) {
                appError(e);
            } finally {
                this.$nextTick(() => {
                    this.loading = false;
                });
            }
        },
        generateBadge: async function() {
            for (let claim of this.myClaims.filter((c) => !c.negative)) {
                await claim.assertion.addReader(useEditorStore().badgePk);
                await this.saveAssertion(claim.assertion);
                this.badgeLink = EcRemote.urlAppend(this.repo.selectedServer, "badge/assertion/") + claim.assertion.getGuid();
                this.badge = true;
            }
        },
        viewBadge: function() {
            window.open(this.badgeLink, '_blank');
        },
        revokeBadge: async function() {
            if (!this.badge) {
                return;
            }
            for (let claim of this.myClaims.filter((c) => !c.negative)) {
                await claim.assertion.removeReader(useEditorStore().badgePk);
                await this.saveAssertion(claim.assertion);
            }
            this.badgeLink = null;
            this.badge = false;
        },
        // Deletes the user's own claims of one kind ("can" or "can't") about the subject.
        deleteMyClaims: async function(negative) {
            for (let claim of this.myClaims.filter((c) => c.negative === negative)) {
                await new Promise((resolve, reject) => {
                    EcRepository._delete(claim.assertion, resolve, reject);
                });
                useEditorStore().removeAssertion(claim.assertion);
                this.myClaims.splice(this.myClaims.indexOf(claim), 1);
            }
            if (this.myClaims.length === 0) {
                this.showEvidence(null);
            }
        },
        revokeCanAssertion: async function() {
            await this.deleteMyClaims(false);
            this.canAssertion = false;
        },
        revokeCannotAssertion: async function() {
            await this.deleteMyClaims(true);
            this.cannotAssertion = false;
        },
        competencyId: function() {
            let competency = EcRemoteLinkedData.trimVersionFromUrl(this.uri);
            if (competency == null || competency === '') {
                throw new Error("A claim needs a competency.");
            }
            return competency;
        },
        generateCanAssertion: function() {
            return new Promise((resolve, reject) => {
                let competency = this.competencyId();
                var a = new EcAssertion();
                a.generateId(this.repo.selectedServer);
                a.addOwner(EcIdentityManager.default.ids[0].ppk.toPk());
                if (this.repo.adminKeys) {
                    for (let key of this.repo.adminKeys) {
                        let adminPk = EcPk.fromPem(key);
                        a.addOwner(adminPk);
                    }
                }
                let saved = (evidences) => {
                    this.registerAssertion(a);
                    this.addMyClaim(a, false, evidences);
                    this.showEvidence(evidences);
                    this.canAssertion = true;
                    resolve();
                };
                a.setSubjectAsync(EcPk.fromPem(this.subject), () => {
                    a.setAgentAsync(EcPk.fromPem(this.me), () => {
                        a.setCompetency(competency);
                        a.setAssertionDateAsync(Date.now(), () => {
                            a.setExpirationDateAsync(Date.now() + 1000 * 60 * 60 * 24 * 365, () => {
                                a.setNegativeAsync(false, () => {
                                    a.setConfidence(1.0);
                                    var evidences = [];
                                    // Go find viewActions on related resources to attach to the assertion.
                                    if (this.me === this.subject) {
                                        repo.searchWithParams(
                                            "@type:CreativeWork AND educationalAlignment.targetUrl:\"" + EcRemoteLinkedData.trimVersionFromUrl(this.uri) + "\"",
                                            {size: 5000},
                                            null,
                                            (resources) => {
                                                new EcAsyncHelper().each(
                                                    resources,
                                                    (resource, resourceCallback) => {
                                                        repo.searchWithParams(
                                                            "@type:ChooseAction AND object:\"" + resource.shortId() + "\" AND \\*owner:\"" + this.subject + "\"",
                                                            {size: 5000},
                                                            null,
                                                            (views) => {
                                                                for (var i = 0; i < views.length; i++) {
                                                                    evidences.push(views[i].shortId());
                                                                }
                                                                resourceCallback();
                                                            },
                                                            resourceCallback
                                                        );
                                                    }, (resources) => {
                                                        if (evidences.length > 0) {
                                                            a.setEvidenceAsync(evidences, () => {
                                                                EcRepository.save(a, () => saved(evidences), reject);
                                                            }, reject);
                                                        } else {
                                                            EcRepository.save(a, () => saved([]), reject);
                                                        }
                                                    }
                                                );
                                            },
                                            reject
                                        );
                                    } else {
                                        EcRepository.save(a, () => saved([]), reject);
                                    }
                                }, reject); // This is an assertion that an individual *can* do something, not that they *cannot*.
                            }, reject); // UTC Milliseconds, 365 days in the future.
                        }, reject); // UTC Milliseconds
                    }, reject);
                }, reject);
            });
        },
        generateCannotAssertion: function() {
            return new Promise((resolve, reject) => {
                let competency = this.competencyId();
                var a = new EcAssertion();
                a.generateId(this.repo.selectedServer);
                a.addOwner(EcIdentityManager.default.ids[0].ppk.toPk());
                if (this.repo.adminKeys) {
                    for (let key of this.repo.adminKeys) {
                        let adminPk = EcPk.fromPem(key);
                        a.addOwner(adminPk);
                    }
                }
                a.setSubjectAsync(EcPk.fromPem(this.subject), () => {
                    a.setAgentAsync(EcPk.fromPem(this.me), () => {
                        a.setCompetency(competency);
                        a.setAssertionDateAsync(Date.now(), () => {
                            a.setExpirationDateAsync(Date.now() + 1000 * 60 * 60 * 24 * 365, () => {
                                a.setNegativeAsync(true, () => {
                                    a.setConfidence(1.0);
                                    EcRepository.save(a, () => {
                                        this.registerAssertion(a);
                                        this.addMyClaim(a, true, []);
                                        this.showEvidence(null);
                                        this.cannotAssertion = true;
                                        resolve();
                                    }, reject);
                                }, reject); // This is an assertion that an individual *cannot* do something, not that they *can*.
                            }, reject); // UTC Milliseconds, 365 days in the future.
                        }, reject); // UTC Milliseconds
                    }, reject);
                }, reject);
            });
        },
        // Replaces the evidence of the user's own claims. Evidence is always stored as an array
        // of encrypted values, one per item.
        setMyEvidence: async function(change) {
            let shown = null;
            for (let claim of this.myClaims) {
                let evidence = claim.evidence.slice();
                change(evidence);
                await claim.assertion.setEvidence(evidence);
                await this.saveAssertion(claim.assertion);
                claim.evidence = evidence;
                shown = evidence;
            }
            if (shown != null) {
                this.showEvidence(shown);
            }
        },
        evidenceAssertion: async function() {
            let text = this.assertionText.trim();
            if (text === '' || this.myClaims.length === 0) {
                return;
            }
            await this.setMyEvidence((evidence) => EcArray.setAdd(evidence, text));
            this.assertionText = '';
        },
        unevidenceAssertion: async function(url) {
            await this.setMyEvidence((evidence) => EcArray.setRemove(evidence, url));
        }
    },
    watch: {
        subject: function() {
            this.initAssertions();
        }
    }
};
</script>
