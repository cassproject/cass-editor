<!--
    The saved versions of a competency (read-only), opened from its edit modal (ThingEditing.vue).
    The edit modal covers the right aside, where the framework's history is shown, so this opens
    on top of it as the export modal does.
    Payload: {component: 'VersionHistoryModal', objectId, objectType, title}.
-->
<template>
    <modal-template
        type="primary"
        size="small"
        :active="true">
        <template #modal-header>
            {{ title || 'Version history' }}
        </template>
        <template #modal-body>
            <VersionHistory
                :objectId="content.objectId"
                :objectType="content.objectType || 'Competency'" />
        </template>
        <template #modal-foot>
            <button
                class="button is-outlined is-dark"
                @click="closeModal">
                <span>
                    Close
                </span>
            </button>
        </template>
    </modal-template>
</template>
<script>
import ModalTemplate from './ModalTemplate.vue';
import VersionHistory from '@/components/framework/VersionHistory.vue';
import {useAppStore} from '@/stores/app';

export default {
    name: 'VersionHistoryModal',
    props: {
        title: {
            type: String,
            default: ''
        },
        content: {
            type: Object,
            default: () => ({})
        }
    },
    components: {
        ModalTemplate,
        VersionHistory
    },
    methods: {
        closeModal() {
            useAppStore().closeModal();
        }
    }
};
</script>
