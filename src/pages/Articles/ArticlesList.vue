<template>
    <div class="content-wrapper">
        <ContentHeaderPage :title="nameWithUpper + ' ' + header.title" :activeTitle="header.activeTitle" />

        <section class="content">
            <div class="container-fluid">
                <TableSearch :text="searchText" @inputSearch="onInputSearch" @updateSearch="onUpdateSearch"
                    @buttonSearch="onSearchSubmit" />
                <div class="card">
                    <TableComponent :key="getTableUrl" :searchText="searchText" @clickAction="clickAction" :actionButtons="actionButtons"
                        ref="tableComponent" :apiPath="getTableUrl" :fields="fields" />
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
            activeTitle: 'Articles',
            title: 'Articles'
        },
        role:'',
        searchText: '',
        fields: [
            {
                title: 'ID',
                key: 'id',
                className: 'ids-column',
                styles: 'width: 10px',
                renderAs: 'index',
                //isSorting: true
            },{
                title: 'Photo',
                key: 'cover',
                renderAs: 'logo'
            },{
                title: 'Title',
                key: 'title',
            },{
                title: 'User',
                key: 'user',
                renderAs: 'info-user'
            },{
                title: 'Created',
                key: 'createdAt',
                type: 'date'
            },{
                title: 'Action',
                key: '',
                isAction: true,
                styles: 'width: 40px',
                className: 'actions-column-2'
            }
        ],
        baseActionButtons: [
            {
                cls: 'btn btn-primary',
                text: '<i class="fas fa-eye"></i>',
                key: 'edit'
            },
            {
                cls: 'btn btn-danger',
                text: '<i class="fas fa-trash-alt"></i>',
                key: 'delete',
            }
        ],
    }),

    mounted() {
        this.role=localStorage.getItem('role');
    },

    computed: {
        getCurrentType() {
            return this.$route.params.type
        },
        actionButtons() {
            if (this.getCurrentType === 'deleted' || this.role === 'sub-admin') {
                // Hide delete button in "deleted" view
                return this.baseActionButtons.filter(btn => btn.key !== 'delete');
            }
            return this.baseActionButtons;
        },
        getTableUrl() {
            if (this.getCurrentType === 'edited' && this.role === 'admin') {

                return `articles/edited`
            }
            else if (this.getCurrentType === 'deleted' && this.role === 'admin') {
                return `articles/deletedChanges`
            }
            else if (this.getCurrentType === 'edited' && this.role === 'sub-admin') {
                return `articles/subAdminEdited`
            }
            else if (this.getCurrentType) {
                if (this.role === 'admin') {                    
                    return `articles/moderation`
                } else if (this.role === 'sub-admin') {                  
                    return `articles/moderationSubadmin`
                }
                else{
                    return `articles/?is_admin=true`
                }
            }
            else {                
                return 'articles/?is_admin=true'
            }
        },
        nameWithUpper() {
            const currentType = this.getCurrentType

            if (!currentType) {
                return ''
            }

            return currentType.charAt(0).toUpperCase() + currentType.slice(1)
        }
    },
    
    methods: {
        async clickAction(data) {
            switch(data.button.key) {
                case 'edit': {
                    if (this.getCurrentType === 'edited') {
                        this.$router.push({ path: this.globalPath(`articles/moderation/${data.item.id}`), query: { isEdited: true } });
                    } else if (this.getCurrentType === 'deleted') {
                        this.$router.push({ path: this.globalPath(`articles/moderation/${data.item.id}`), query: { isDeleted: true } });
                    } else {
                        this.$router.push(this.globalPath(`articles/moderation/${data.item.id}`));
                    }
                    break;
                }
                case 'delete': {
                    const isDone = await this._deleteConfirm();
                    if(!isDone) return false;
                    try {
                        if (this.getCurrentType === 'edited') {
                            const response1 = await provider.delete(`articles/${data.item.id}?isEdited=true`);
                            if (!response1.success) return this._serverError(response1.message);
                            this._successMessage('Deleted!', 'Has been deleted.');
                            this.$refs.tableComponent.loadingData();
                        } else {
                            const response = await provider.delete(`articles/${data.item.id}`);
                            if (!response.success) return this._serverError(response.message);
                            this._successMessage('Deleted!', 'Has been deleted.');
                            this.$refs.tableComponent.loadingData();
                        }
                    } catch(err) { console.error(err); }
                    break;
                }
            }
        },
        onInputSearch(value) {
            this.searchText = value;
        },

        onUpdateSearch(value) {
            this.searchText = value;
        },

        onSearchSubmit(value) {
            this.searchText = value;
            this.$refs.tableComponent.pagination.page = 1;
            this.$refs.tableComponent.loadingData();

        },
    },
}
</script>