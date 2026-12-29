<template>
    <div :class="[{'modal-card': view === 'dynamic-modal'}, {'section': view !== 'dynamic-modal'}]">
        <section :class="[{ 'container': view !== 'dynamic-modal'}, { 'modal-card-body': view === 'dynamic-modal'}]">
            <div class="section">
                <h3 class="title">
                    <i class="fa fa-plug" /> {{ pluginName }}
                </h3>
            </div>
            <div
                class="modal"
                :class="[{'is-active': pluginBusy}]">
                <div class="modal-background" />
                <div class="modal-content has-text-centered">
                    <span class="icon is-large has-text-center has-text-link">
                        <i class="fas fa-2x fa-spinner is-info fa-pulse" />
                    </span>
                </div>
            </div>
            <div :class="[{'is-active': !pluginBusy}]">
                <iframe
                    id="pluginFrame"
                    ref="pluginFrame"
                    sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads allow-modals"
                    :src="iFrameSource"
                    @load="handlePluginFrameLoaded" />
            </div>
        </section>
    </div>
</template>

<script>

import {useAppStore} from '@/stores/app';

export default {
    props: {
        view: {
            default: '',
            type: String
        }
    },
    name: 'PluginContainer',
    components: {},
    data: () => ({
        WAITING_MESSAGE: "waiting",
        INIT_IDENTITY_ACTION: "initIdentity",
        pluginName: '',
        iFrameSource: '',
        pluginBusy: true
    }),
    methods: {
        getQueryParameterValue(queryParamValue) {
            if (queryParamValue.equalsIgnoreCase(':origin')) return window.location.origin;
            else return null;
        },
        getQueryStringForParameter(queryParam) {
            if (queryParam.name && queryParam.value) {
                let realValue = null;
                if (queryParam.value.startsWith(':')) realValue = this.getQueryParameterValue(queryParam.value);
                else realValue = queryParam.value;
                if (realValue) return queryParam.name + '=' + realValue;
                else return null;
            } else return null;
        },
        buildQueryParameterString(launchQueryParameters) {
            let queryString = '';
            if (launchQueryParameters && launchQueryParameters.length > 0) {
                let cnt = 0;
                for (let qp of launchQueryParameters) {
                    let queryStringPart = this.getQueryStringForParameter(qp);
                    if (queryStringPart) {
                        if (queryString.equals('')) queryString += '?';
                        if (cnt > 0) queryString += '&';
                        queryString += queryStringPart;
                    }
                    cnt++;
                }
            }
            return queryString;
        },
        setIFrameSource() {
            if (this.pluginToLaunch) {
                this.pluginBusy = true;
                this.pluginName = this.pluginToLaunch.launchName;
                this.iFrameSource = this.pluginToLaunch.launchUrl + this.buildQueryParameterString(this.pluginToLaunch.queryParams);
            } else {
                appLog('Cannot determine launch plugin');
            }
        },
        // The origin of the plugin being shown, from its launch URL.
        pluginOrigin() {
            if (!this.pluginToLaunch || !this.pluginToLaunch.launchUrl) return null;
            try {
                return new URL(this.pluginToLaunch.launchUrl, window.location.href).origin;
            } catch (e) {
                return null;
            }
        },
        sendIdentityToPlugin() {
            const frame = this.$refs.pluginFrame;
            const origin = this.pluginOrigin();
            const identity = EcIdentityManager.default.ids[0];
            if (!frame || !frame.contentWindow || !origin || !identity) return;
            appLog('Sending "' + this.INIT_IDENTITY_ACTION + '" message to plugin');
            let messageObj = {
                action: this.INIT_IDENTITY_ACTION,
                serverParm: window.repo.selectedServer,
                nameParm: identity.displayName,
                pemParm: identity.ppk.toPem()
            };
            // Delivered only while the frame is still showing a page from the plugin's origin.
            frame.contentWindow.postMessage(JSON.stringify(messageObj), origin);
        },
        handlePluginFrameMessage(msg) {
            if (!msg || !msg.data || msg.data.message !== this.WAITING_MESSAGE) return;
            // Answer only the plugin's own frame, on a page from the plugin's origin.
            const frame = this.$refs.pluginFrame;
            if (!frame || msg.source !== frame.contentWindow || msg.origin !== this.pluginOrigin()) return;
            this.sendIdentityToPlugin();
        },
        handlePluginFrameLoaded() {
            this.pluginBusy = false;
            window.addEventListener('message', this.handlePluginFrameMessage);
        }
    },
    computed: {
        pluginToLaunch: function() {
            const appStore = useAppStore();
            return appStore.pluginToLaunch;
        },
        pluginToLaunchLastUpdate: function() {
            const appStore = useAppStore();
            return appStore.pluginToLaunchLastUpdate;
        }
    },
    watch: {
        pluginToLaunchLastUpdate: function() {
            // TODO handle clear event listener...reestablish (plugin crosstalk???)
            this.setIFrameSource();
        }
    },
    mounted() {
        this.setIFrameSource();
    },
    beforeUnmount() {
        window.removeEventListener('message', this.handlePluginFrameMessage);
    }
};
</script>


<style lang="scss">
    #pluginFrame {
        border: 0;
        width: 100%;
        height: 100%;
    }
</style>
