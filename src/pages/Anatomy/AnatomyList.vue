<template>
    <div class="content-wrapper">
        <ContentHeaderPage :title="nameWithUpper + ' ' + header.title" :activeTitle="header.activeTitle"/>

        <section class="content">
            <div class="container-fluid">
                <div class="card">

<!--                    <div class="card-header flex items-center">-->
<!--                        <h3 class="card-title mr-auto"></h3>-->

<!--                        <router-link to="calendar-event" class="btn btn-primary">-->
<!--                            Add Event-->
<!--                        </router-link>-->
<!--                    </div>-->

                    <TableComponent :key="getTableUrl" @clickAction="clickAction" :actionButtons="actionButtons" ref="tableComponent" :apiPath="getTableUrl" :fields="fields"/>
                </div>
            </div>
        </section>
    </div>
</template>

<script>
import TableComponent from '../../components/TableComponent.vue';
import sweetalert2Mixin from '../../mixins/sweetalert2Mixin';
import TableSearch from '../../components/table/TableSearch.vue';
import provider from '@/provider';

export default {
    mixins: [sweetalert2Mixin],
    components: { TableComponent, TableSearch },
    data: () => ({
        header: {
            activeTitle: 'Anatomy',
            title: 'Anatomy'
        },

        searchText: '',
        fields: [{
            title: 'ID',
            key: 'id',
            className: 'ids-column',
            styles: 'width: 10px',
            renderAs: 'index',
            //isSorting: true
        }, {
            title: 'Title',
            key: 'title',
        },{
            title: 'Status',
            key: 'settings.isAnatomyApproved',
        }, {
            title: 'Action',
            key: '',
            isAction: true,
            styles: 'width: 40px',
            className: 'actions-column-2'
        }],

        actionButtons: [{
            cls: 'btn btn-primary',
            text: '<i class="fas fa-eye"></i>',
            key: 'edit'
        },
        //     {
        //     cls: 'btn btn-danger',
        //     text: '<i class="fas fa-trash-alt"></i>',
        //     key: 'delete',
        // }
        ],
    }),

    computed: {
        getCurrentType() {
            console.log(this.$route.params.type)
            return this.$route.params.type
        },
        getTableUrl() {
            return 'anatomy/admin/' + this.getCurrentType
        },
        nameWithUpper() {
            const currentType = this.getCurrentType
            return currentType.charAt(0).toUpperCase() + currentType.slice(1)
        }
    },

    methods: {
        async clickAction(data) {
            switch(data.button.key) {
                case 'edit': {
                    this.$router.push(this.globalPath(`anatomy-approve/${this.getCurrentType}/${data.item.id}`));
                    break;
                }

                // case 'delete': {
                //     const isDone = await this._deleteConfirm();
                //     if(!isDone) return false;
                //
                //     try {
                //         const response = await provider.delete(`events/${data.item.id}`);
                //         if(!response.success) return this._serverError(response.message);
                //
                //         this._successMessage('Deleted!', 'Has been deleted.');
                //         this.$refs.tableComponent.loadingData();
                //     } catch(err) { console.error(err); }
                //     break;
                // }
            }
        },
    },
}
</script>