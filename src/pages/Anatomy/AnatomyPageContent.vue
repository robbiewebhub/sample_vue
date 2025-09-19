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
<!--                                                    <div class="col-md-12">-->
<!--                                                        <div class="form-group">-->
<!--                                                            <label>Status</label>-->
<!--                                                            <div>{{ data.status }}</div>-->
<!--                                                        </div>-->
<!--                                                    </div>-->



                                                    <div  class="col-md-12">
                                                        <div class="form-group">
                                                            <label>Content</label>
                                                            <HTMLEditor :html="data.content" @print="changeDataByKey('content', $event); isEdit = true" />
                                                        </div>
                                                    </div>




                                                </div>
                                            </div>

                                            <div class="card-footer">
                                                <div class="row">
                                                    <button class="btn btn-danger mr-2" :class="{'disabled': inNoContent}"  @click="deleteContent">Delete</button>
                                                    <button class="btn btn-success" :class="{'disabled': !isEdit}" @click="save">Save</button>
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

export default {
    mixins: [sweetalert2Mixin],
    components: {
        ImageOrVideoPreview,
        ImageOrVideoInput,
        HTMLEditor, DateTimePicker, TableComponent, EventParticipants, DatePicker, ImageInput },
    data: () => ({
        header: { activeTitle: 'Page Content', title: 'Anatomy Page Content' },

        data: {
            content: '',
        },

        isEdit: false,
        inNoContent: false,

    }),

    async mounted() {
        this.switchLoader('global', true);
        
        console.log('mount')

        try {
            await this.loadData();
        } catch(err) {
            this._serverError(err.message).then(res => {
                this.$router.push(this.globalPath(`pages`));
            });
        }

        this.switchLoader('global', false);
    },

    computed: {
    },

    methods: {
        async loadData() {

                const response = await provider.get(`anatomy/admin/page-content`);

                if(!response.success) throw Error(response.message);

                if (!response.data) {
                    this.inNoContent = true

                    this.data = {
                        content: '',
                    }

                    return
                }

                this.inNoContent = false

                this.data = {
                    content: response.data.content,
                }

        },

        async save() {
            this.switchLoader('global', true);
            try {
                const approveRes = await this.updateContent();


                if (approveRes.success) {
                    this._successMessage('Saved!', 'Has been save.')
                }

                if(approveRes && !approveRes.success) return this._serverError(approveRes.message);
            } catch(err) {
                console.error(err);
                this._serverError('Something went wrong');
            }

            await this.loadData();

            this.switchLoader('global', false);
        },

        async deleteContent() {

            const isDone = await this._deleteConfirm();
            if(!isDone) return false;

            this.switchLoader('global', true);
            try {
                const approveRes = await this.deleteContentReq();


                if (approveRes.success) {
                    this._successMessage('Deleted!', 'Has been delete.')
                    this.isEdit = false
                }

                if(approveRes && !approveRes.success) return this._serverError(approveRes.message);
            } catch(err) {
                console.error(err);
                this._serverError('Something went wrong');
            }

            await this.loadData();

            this.switchLoader('global', false);
        },

        async deleteContentReq() {
            return provider.delete(`anatomy/admin/page-content`);
        },

        async updateContent() {

            const resType = this.inNoContent ? 'post' : 'put'

            return provider[resType](`anatomy/admin/page-content`,
                JSON.stringify({
                    content: this.data.content
                }));
        },
    }
}
</script>