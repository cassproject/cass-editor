<!--
Adds competencies to an existing framework from pasted text (issue #200), in the Paste Text
import's format: one competency per line, indented lines go under the line above them.
Opened by the hierarchy toolbar's "add from text" with the payload
{component: 'AddCompetenciesFromText', targetName, underCompetency, add(text)}, where add saves
the competencies and resolves once they are saved.
-->
<template>
    <modal-template
        :active="true"
        :content="content"
        @close="cancel">
        <template #modal-header>
            Add competencies from text
        </template>
        <template #modal-body>
            <p class="mb-3">
                Type or paste one competency per line. Indent a line with spaces or tabs to put it
                under the line above it.
                <span v-if="underCompetency">
                    The competencies will be added under <b>{{ targetName }}</b>.
                </span>
                <span v-else>
                    The competencies will be added at the top level of <b>{{ targetName }}</b>.
                </span>
            </p>
            <div class="field">
                <label
                    class="label"
                    for="add-competencies-text">
                    Competencies
                </label>
                <div class="control">
                    <textarea
                        id="add-competencies-text"
                        class="textarea"
                        rows="10"
                        placeholder="Start typing or paste your text here..."
                        :disabled="saving"
                        v-model="text" />
                </div>
            </div>
            <p
                class="add-competencies-from-text__preview"
                aria-live="polite">
                {{ preview }}
            </p>
            <p
                v-if="error"
                class="has-text-danger">
                {{ error }}
            </p>
        </template>
        <template #modal-foot>
            <div class="buttons">
                <button
                    type="button"
                    class="button is-dark is-outlined"
                    :disabled="saving"
                    @click="cancel">
                    cancel
                </button>
                <button
                    type="button"
                    class="button is-primary"
                    :class="{'is-loading': saving}"
                    :disabled="counts.competencies === 0 || saving"
                    @click="addCompetencies">
                    add
                </button>
            </div>
        </template>
    </modal-template>
</template>

<script>
import ModalTemplate from '@/components/modalContent/ModalTemplate.vue';
import {parseIndentedText} from '@/utils/textCompetencies.js';
import {useAppStore} from '@/stores/app';

const plural = (n, one, many) => n + ' ' + (n === 1 ? one : many);

export default {
    name: 'AddCompetenciesFromText',
    components: {
        ModalTemplate
    },
    props: {
        content: {
            type: Object,
            default: () => ({})
        }
    },
    data() {
        return {
            text: '',
            counts: {competencies: 0, relations: 0},
            // Counts the parses, so a slow one cannot overwrite the preview of newer text.
            parses: 0,
            saving: false,
            error: null
        };
    },
    computed: {
        targetName() {
            return this.content.targetName;
        },
        underCompetency() {
            return this.content.underCompetency === true;
        },
        preview() {
            if (this.counts.competencies === 0) {
                return 'No competencies yet.';
            }
            return plural(this.counts.competencies, 'competency', 'competencies') + ' and ' +
                plural(this.counts.relations, 'relation', 'relations') + ' will be added.';
        }
    },
    watch: {
        text: async function(text) {
            const parse = ++this.parses;
            // The preview only counts, so ids need no particular server.
            const parsed = await parseIndentedText(text, window.repo.selectedServer, window.repo);
            if (parse !== this.parses) {
                return;
            }
            this.counts = {
                competencies: parsed.competencies.length,
                // Under a competency, every top-level line also gets a relation to it.
                relations: parsed.relations.length + (this.underCompetency ? parsed.topLevel.length : 0)
            };
        }
    },
    methods: {
        async addCompetencies() {
            this.saving = true;
            this.error = null;
            try {
                await this.content.add(this.text);
                useAppStore().closeModal();
            } catch (e) {
                appError(e);
                this.error = 'The competencies could not be saved: ' + (e && e.message ? e.message : e);
            }
            this.saving = false;
        },
        cancel() {
            if (!this.saving) {
                useAppStore().closeModal();
            }
        }
    }
};
</script>
