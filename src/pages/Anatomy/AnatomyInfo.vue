<template>
    <div class="content-wrapper">
        <ContentHeaderPage :title="header.title" :activeTitle="header.activeTitle"/>

        <section class="content">
            <div class="container-fluid">
                <div class="row">
                    <div class="col-md-12">
                        <div class="card">
                            <div class="card-body">
                                <div class="tab-content">
                                    <div class="tab-pane active" id="settings">
                                        <div class="card">
                                            <div class="card-body">
                                                <div class="row">
                                                    <div class="col-md-12">
                                                        <div class="form-group">
                                                            <label>Status</label>
                                                            <div>{{ data.status }}</div>
                                                        </div>
                                                    </div>
                                                    <div class="col-md-12">
                                                        <div class="form-group">
                                                            <label>Title</label>
                                                            <div>{{ data.title }}</div>
                                                        </div>
                                                    </div>

                                                    <div v-if="data.description" class="col-md-12">
                                                        <div class="form-group">
                                                            <label>Description</label>
                                                            <div>{{ data.description }}</div>
                                                        </div>
                                                    </div>

                                                    <div v-if="data.media" class="col-md-12">
                                                        <div class="form-group">
                                                            <label>Media</label>
                                                            <div class="row">
                                                                <div v-for="(item,idx) in data.media" class="col-md-12" :key="idx">
                                                                    <ImageOrVideoPreview v-if="item.type === 'image' || item.type === 'video'" :src="getMediaUrl(item)" />
                                                                </div>
                                                            </div>

                                                        </div>
                                                    </div>

                                                    <div v-if="data.content" class="col-md-12">
                                                        <div class="form-group">
                                                            <label>Content</label>
                                                            <HTMLEditor :html="data.content" :is-ediatable="false"/>
                                                        </div>
                                                    </div>

                                                    <div class="col-md-12">
                                                        <div class="form-group">
                                                            <label>Filter</label>
                                                            <div>{{ data.filterName }}</div>
                                                        </div>
                                                    </div>

                                                    <div class="col-md-12">
                                                        <div class="form-group">
                                                            <label>Created At</label>
                                                            <div>{{ data.createdAt ? parseDate(data.createdAt) : '' }}</div>
                                                        </div>
                                                    </div>

                                                </div>
                                            </div>

                                            <div class="card-footer">
                                                <div class="row">
                                                    <button class="btn btn-danger mr-2" :class="{ disabled:  data.isApproved }" @click="() => approve(false)">Reject</button>
                                                    <button class="btn btn-success" :class="{'disabled': data.isApproved}" @click="() => approve(true)">Approve</button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <teleport to="body" v-if="loaders?.global"><LoaderFull/></teleport>
    </div>
</template>

<script>
import sweetalert2Mixin from '../../mixins/sweetalert2Mixin';
import provider from '@/provider';
import DatePicker from '../../components/inc/DatePicker.vue';
import ImageInput from '../../components/inc/ImageInput.vue';
import EventParticipants from "@/pages/EventsCalendar/EventParticipants.vue";
import TableComponent from "@/components/TableComponent.vue";
import DateTimePicker from "@/components/inc/DateTimePicker.vue";
import HTMLEditor from "@/components/inc/HTMLEditor.vue";
import ImageOrVideoInput from "@/components/inc/ImageOrVideoInput.vue";
import ImageOrVideoPreview from "@/components/inc/ImageOrVideoPreview.vue";
import {backendUrl} from "@/globalConfig";

export default {
    mixins: [sweetalert2Mixin],
    components: {
        ImageOrVideoPreview,
        ImageOrVideoInput,
        HTMLEditor, DateTimePicker, TableComponent, EventParticipants, DatePicker, ImageInput },
    data: () => ({
        header: { activeTitle: '', title: '' },

        data: {
            content: '',
            title: '',
            filterName: null,
            createdAt: null,
            status: null,
            isApproved: true,

            description: null,
            media: null,
        },

    }),

    async mounted() {
        this.switchLoader('global', true);

        try {
            // await this.loadFilters();
            await this.loadData();
        } catch(err) {
            this._serverError(err.message).then(res => {
                this.$router.push(this.globalPath(`pages`));
            });
        }

        this.switchLoader('global', false);
    },

    computed: {
        nameWithUpper() {
            const currentType = this.$route.params.type
            return currentType.charAt(0).toUpperCase() + currentType.slice(1)
        }
    },

    methods: {
        parseDate(date) {
            return moment(date).format('DD.MM.YY');
        },

        getMediaUrl(item) {
            return "https://"+backendUrl+":4044" + item.fileName
        },

        async loadData() {
            if(this.loadItemById) {
                const response = await provider.get(`anatomy/admin/${this.$route.params.type}/${this.$route.params.id}`);
                
                console.log(response, '!!!!!!!!!!!!!!!!!')
                
                if(!response.success) throw Error(response.message);

                this.header = { title: response.data.title, activeTitle: 'Anatomy' + ' ' + this.nameWithUpper }

                this.data = {
                    content: response.data.content,
                    title: response.data.title,
                    filterName:  Array.isArray(response.data.settings?.filter)
                        ? response.data.settings.filter.map(item => item.name).join(' ')
                        : (response.data.settings?.filter?.name || ''),
                    createdAt: response.data.createdAt,
                    status: response.data.settings?.isAnatomyApproved || null,
                    isApproved: response.data.settings?.isAnatomyApproved !== 'pending',

                    description: response.data?.description || null,

                    media: response.data?.media || null,
                }
            }
        },
        async approve(status) {
            this.switchLoader('global', true);
            try {
                const approveRes = await this.approveAnatomy(status);


                if (approveRes.success) {
                    status
                        ? this._successMessage('Approved!', 'Has been approved.')
                        : this._successMessage('Rejected!', 'Has been rejected.')

                }

                if(approveRes && !approveRes.success) return this._serverError(approveRes.message);
            } catch(err) {
                console.error(err);
                this._serverError('Something went wrong');
            }

            await this.loadData();

            this.switchLoader('global', false);
        },

        async approveAnatomy(status) {
            return provider.patch(`anatomy/admin/${this.$route.params.type}/${this.$route.params.id}`,
                JSON.stringify({
                    isAnatomyApproved: status ? "approved" : "rejected"
                }));
        },
    }
}
</script>