<!--
    Read-only list of the saved versions of one object (a framework or a competency), newest first.
    Selecting a version shows what that version stored. The versions come from CaSS
    (EcRepository.history, /api/data/<id>?history=true), which returns only the versions the
    logged-in user may read.

    Used by Versions.vue (the framework's right aside) and VersionHistoryModal.vue (a competency's
    edit modal).
-->
<template>
    <div class="version-history">
        <div class="version-history__bar">
            <span
                v-if="!loading && !error && versions.length > 0"
                class="version-history__count">
                {{ versions.length }} saved {{ versions.length === 1 ? 'version' : 'versions' }}
            </span>
            <button
                type="button"
                class="button is-small is-text version-history__refresh"
                title="Reload version history"
                :disabled="loading"
                @click="load">
                <span class="icon">
                    <i class="fa fa-sync-alt" />
                </span>
            </button>
        </div>
        <div
            v-if="loading"
            class="has-text-centered version-history__loading">
            <span class="icon is-large has-text-link">
                <i class="fas fa-2x fa-spinner fa-pulse" />
            </span>
        </div>
        <div
            v-else-if="error"
            class="notification is-danger is-light version-history__error"
            role="alert">
            <p>
                <i class="fa fa-exclamation-triangle" />
                Could not load the version history.
            </p>
            <p class="is-size-7">
                {{ error }}
            </p>
            <button
                type="button"
                class="button is-small is-outlined is-danger mt-2"
                @click="load">
                Try again
            </button>
        </div>
        <div
            v-else-if="versions.length === 0"
            class="has-text-centered version-history__empty">
            <p><i class="fa fa-exclamation-circle" /> No saved versions of this {{ typeLabel }} were found.</p>
        </div>
        <template v-else>
            <p
                v-if="versions.length === 1"
                class="help version-history__single">
                This is the only saved version of this {{ typeLabel }}.
            </p>
            <ul class="version-history__list">
                <li
                    v-for="(version, index) in versions"
                    :key="version.key"
                    class="version-history__item"
                    :class="{'is-selected': selected === index}">
                    <button
                        type="button"
                        class="version-history__item-toggle"
                        :aria-expanded="selected === index ? 'true' : 'false'"
                        @click="select(index)">
                        <span class="version-history__date">{{ version.when }}</span>
                        <span
                            v-if="index === 0"
                            class="tag is-primary is-light is-small ml-1">latest</span>
                        <span class="version-history__item-name">{{ version.name || '(no name)' }}</span>
                    </button>
                    <div
                        v-if="selected === index"
                        class="version-history__detail">
                        <p
                            v-if="version.unreadable"
                            class="help is-danger">
                            This version is encrypted and could not be read with your keys.
                        </p>
                        <template v-else>
                            <div class="version-history__field">
                                <span class="version-history__label">Name</span>
                                <span class="version-history__name">{{ version.name || '(none)' }}</span>
                            </div>
                            <div class="version-history__field">
                                <span class="version-history__label">Description</span>
                                <span class="version-history__description">{{ version.description || '(none)' }}</span>
                            </div>
                            <div
                                v-if="objectType === 'Framework'"
                                class="version-history__field">
                                <span class="version-history__label">Competencies ({{ version.competencies.length }})</span>
                                <ul
                                    v-if="version.competencies.length > 0"
                                    class="version-history__competencies">
                                    <li
                                        v-for="competencyId in version.competencies"
                                        :key="competencyId"
                                        :title="competencyId">
                                        {{ competencyId }}
                                    </li>
                                </ul>
                                <span v-else>(none)</span>
                            </div>
                        </template>
                        <div class="version-history__field">
                            <span class="version-history__label">Version id</span>
                            <span
                                class="version-history__id"
                                :title="version.id">{{ version.id }}</span>
                        </div>
                    </div>
                </li>
            </ul>
        </template>
    </div>
</template>

<script>
import dayjs from 'dayjs';

export default {
    name: 'VersionHistory',
    props: {
        // The object's id, with or without a version: history covers every version.
        objectId: {
            type: String,
            required: true
        },
        // 'Framework' or 'Competency'.
        objectType: {
            type: String,
            default: 'Framework'
        },
        // Changes when the object is saved again (its versioned id), to reload the list.
        currentVersion: {
            type: String,
            default: ''
        }
    },
    data() {
        return {
            loading: false,
            error: null,
            versions: [],
            selected: null,
            requestCounter: 0
        };
    },
    computed: {
        typeLabel() {
            return this.objectType.toLowerCase();
        }
    },
    watch: {
        objectId() {
            this.load();
        },
        currentVersion() {
            this.load();
        }
    },
    mounted() {
        this.load();
    },
    methods: {
        select(index) {
            this.selected = this.selected === index ? null : index;
        },
        async load() {
            // Only the answer to the latest request is shown.
            const request = ++this.requestCounter;
            this.loading = true;
            this.error = null;
            try {
                const id = EcRemoteLinkedData.trimVersionFromUrl(this.objectId);
                // Null when CaSS has no version this user may read.
                const found = await EcRepository.history(id, window.repo);
                const versions = [];
                for (const version of found || []) {
                    versions.push(await this.describe(version));
                }
                // Newest first; versions without a known time go last.
                versions.sort((a, b) => (b.time ?? -Infinity) - (a.time ?? -Infinity));
                if (request !== this.requestCounter) return;
                this.versions = versions;
                this.selected = null;
            } catch (e) {
                if (request !== this.requestCounter) return;
                appLog(e);
                this.versions = [];
                this.error = e?.message || String(e ?? '') || 'The server did not answer.';
            } finally {
                if (request === this.requestCounter) this.loading = false;
            }
        },
        async describe(version) {
            let obj = version;
            let unreadable = false;
            try {
                obj = await EcEncryptedValue.fromEncryptedValue(version);
            } catch (e) {
                unreadable = true;
            }
            if (obj == null) {
                obj = version;
                unreadable = true;
            }
            let time = EcRemoteLinkedData.getVersionFromUrl(obj.id);
            if (time == null && obj['schema:dateModified']) {
                const modified = Date.parse(obj['schema:dateModified']);
                if (!Number.isNaN(modified)) time = modified;
            }
            return {
                key: (obj.id || '') + '|' + time,
                id: obj.id,
                time: time,
                when: time == null ? 'Unknown date' : dayjs(time).format('MMM D, YYYY h:mm:ss A'),
                unreadable: unreadable,
                name: this.displayString(obj.name),
                description: this.displayString(obj.description),
                competencies: obj.competency == null ? [] : [].concat(obj.competency)
            };
        },
        displayString(value) {
            const s = schema.Thing.getDisplayStringFrom(value);
            return s == null ? '' : String(s);
        }
    }
};
</script>

<style lang="scss" scoped>
.version-history {
    direction: ltr;
    padding: .5rem 1rem;
}
.version-history__bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 2rem;
}
.version-history__count {
    font-size: .9rem;
    font-weight: 500;
}
.version-history__refresh {
    margin-left: auto;
}
.version-history__single {
    margin-bottom: .5rem;
}
.version-history__item {
    background-color: white;
    border: solid 1px rgba(var(--dark-grey-rgb), .2);
    border-radius: 4px;
    margin-bottom: .5rem;
    &.is-selected {
        border-color: rgba(var(--dark-grey-rgb), .5);
    }
}
.version-history__item-toggle {
    width: 100%;
    background: none;
    border: none;
    cursor: pointer;
    text-align: left;
    padding: .5rem;
    font: inherit;
    color: inherit;
}
.version-history__date {
    font-weight: 600;
    font-size: .9rem;
}
.version-history__item-name {
    display: block;
    font-size: .85rem;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
.version-history__detail {
    border-top: solid 1px rgba(var(--dark-grey-rgb), .2);
    padding: .5rem;
    font-size: .85rem;
}
.version-history__field {
    margin-bottom: .5rem;
}
.version-history__label {
    display: block;
    font-weight: 600;
}
.version-history__competencies li,
.version-history__id {
    font-size: .75rem;
    word-break: break-all;
}
</style>
