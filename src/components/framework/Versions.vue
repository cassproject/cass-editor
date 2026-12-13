<!--
    Right aside content listing the saved versions of the framework being edited (read-only).
    Opened from the history button in EditorToolbar.vue; the list itself is VersionHistory.vue.
-->
<template>
    <div id="right-side-bar__versions">
        <VersionHistory
            v-if="framework"
            :objectId="framework.shortId()"
            :currentVersion="framework.id"
            objectType="Framework" />
    </div>
</template>
<script>
import VersionHistory from './VersionHistory.vue';
import {useEditorStore} from '@/stores/editor';

export default {
    name: 'Versions',
    components: {
        VersionHistory
    },
    computed: {
        framework() {
            return useEditorStore().framework;
        }
    }
};
</script>

<style lang="scss">
#right-side-bar__versions {
    width: auto;
    height: calc(100% - 44px);
    overflow-y: auto;
    margin-top: 44px;
}
</style>
