<template>
    <div class="content-wrapper">
        <ContentHeaderPage :title="nameWithUpper + ' ' + header.title" :activeTitle="header.activeTitle" />
        <section class="content">
            <div class="container-fluid">
                <TableSearch :text="searchText" @inputSearch="onInputSearch" @updateSearch="onUpdateSearch"
                    @buttonSearch="onSearchSubmit" />
                <div class="card">
                    <TableComponent :key="getTableUrl" :searchText="searchText" @clickAction="clickAction"
                        :actionButtons="actionButtons" ref="tableComponent" :apiPath="getTableUrl" :fields="fields" />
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
            activeTitle: 'Cases',
            title: 'Cases'
        },
        role: '',
        searchText: '',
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
        console.log("mounted caseddddd", this.$route.params);
        this.role = localStorage.getItem('role');


    },

    computed: {
        getCurrentType() {
            console.log("caseddddd", this.$route.params)
            return this.$route.params.type
        },

        actionButtons() {
            if (this.role === 'sub-admin') {
                return this.baseActionButtons.filter(btn => btn.key !== 'delete');
            }
            return this.baseActionButtons;
        },

        getTableUrl() {

            if (this.getCurrentType === 'moderate') {
                if (this.role === 'admin') {
                    return 'casses/moderate/?is_admin=true';
                }

                if (this.role === 'sub-admin') {
                    return 'casses/subAdminModerate/?is_admin=true';
                }
                return;
            }

            else if (this.getCurrentType === 'edited') {
                if (this.role === 'admin') {
                    return 'casses/edited/?is_admin=true'
                }
                if (this.role === 'sub-admin') {
                    return 'casses/subAdminEdited/?is_admin=true'
                }
                return;

            }
            else if (this.getCurrentType === 'delete') {
                if (this.role === 'admin') {
                    return 'casses/deleted/?is_admin=true'
                }
                if (this.role === 'sub-admin') {
                    return 'casses/subAdminDeleted/?is_admin=true'
                }
                return;

            } else {
                console.log('lpooo');
                return 'casses/?is_admin=true'
            }
        },

        fields() {
            const baseFields = [
                { title: 'ID', key: 'id', className: 'ids-column', styles: 'width: 10px', renderAs: 'index' },
                { title: 'Photo', key: 'cover', renderAs: 'logo' },
                { title: 'Name', key: 'name' },
                { title: 'Description', key: 'description' },
                { title: 'User', key: 'user', renderAs: 'info-user' },
                { title: 'CreatedAt', key: 'createdAt', type: 'date', isSorting: true },
                { title: 'Likes', key: 'likes', renderAs: 'likes' },
                { title: 'Link', key: 'refUrl', renderAs: 'case-link' },
                { title: 'Action', key: '', isAction: true, styles: 'width: 40px', className: 'actions-column-2' }
            ];
            if (this.getCurrentType === 'delete') {
                return baseFields.filter(f => f.key !== 'refUrl');
            }
            return baseFields;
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
            switch (data.button.key) {
                case 'edit': {
                    this.$router.push(this.globalPath(`casses/moderation/${data.item.id}`));
                    // if (this.getCurrentType === 'moderate') {
                    //     this.$router.push({ path: this.globalPath(`casses/moderation/${data.item.id}`), query: { isModerate: true } });
                    // } else {
                    //     this.$router.push(this.globalPath(`casses/moderation/${data.item.id}`));
                    // }
                    break;
                }
                case 'delete': {
                    const isDone = await this._deleteConfirm();
                    if (!isDone) return false;

                    try {
                        const response = await provider.delete(`casses/${data.item.id}`);
                        if (!response.success) return this._serverError(response.message);

                        this._successMessage('Deleted!', 'Has been deleted.');
                        this.$refs.tableComponent.loadingData();
                    } catch (err) { console.error(err); }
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