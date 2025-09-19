<template>
    <div class="content-wrapper">
        <div class="content-header">
            <div class="container-fluid">
                <div class="row mb-2">
                    <div class="col-sm-6">
                        <h1 class="m-0">Dashboard</h1>
                    </div>
                </div>
            </div>
        </div>
        <section class="content">
            <div class="container-fluid">
                <div class="row">
                    <div class="col-lg-3 col-12">
                        <div class="small-box bg-primary">
                            <div class="inner">
                                <h3>
                                    <NumberAnimation :key="data.countUsers"
                                        :from="0" :to="data.countUsers"
                                        :format="theFormat" :duration="1" autoplay
                                        easing="linear"
                                    />
                                </h3>
                                <p>Users</p>
                            </div>
                            <div class="icon">
                                <i class="fas fa-users"></i>
                            </div>
                            <router-link :to="globalPath('users')" class="small-box-footer" v-if="adminAccount">
                                More info <i class="fas fa-arrow-circle-right"></i>
                            </router-link>
                        </div>
                    </div>
                    <div class="col-lg-3 col-12">
                        <div class="small-box bg-warning">
                            <div class="inner">
                                <h3>
                                    <NumberAnimation :key="data.countProfessions"
                                        :from="0" :to="data.countProfessions"
                                        :format="theFormat" :duration="2" autoplay
                                        easing="linear"
                                    />
                                </h3>
                                <p>Professions</p>
                            </div>
                            <div class="icon">
                                <i class="fas fa-user-tie"></i>
                            </div>
                            <router-link :to="globalPath('professions')" class="small-box-footer" v-if="adminAccount">
                                More info <i class="fas fa-arrow-circle-right"></i>
                            </router-link>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    </div>
</template>
<script>
import provider from '../provider';
import sweetalert2Mixin from '../mixins/sweetalert2Mixin';
import NumberAnimation from 'vue-number-animation';
import {backendUrl} from '@/globalConfig'
export default {
    mixins: [sweetalert2Mixin],
    components: { NumberAnimation },
    data: () => ({
        adminAccount: false,
        data: {
            countProfessions: 0,
            countUsers: 0
        }
    }),
    methods: {
        theFormat(val) {
            return parseInt(val);
        },
        async checkAdmin() {
            const role = localStorage.getItem("role");
            if (role === "admin") {
                this.adminAccount = true;
            }
        },
    },
    async mounted() {
        provider.get(backendUrl+`:4044/admin/dashboard-data`, undefined, { prefix: '' }).then(result => { 
        this.checkAdmin();
            if(!result.success) return this._serverError(result.message);
            this.data = result.data;
        });
    }
}
</script>