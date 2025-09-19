<template>
    <div class="wrapper">
        <Header/>
        <Sidebar/>
        <router-view></router-view>

        <aside class="control-sidebar control-sidebar-dark"></aside>

        <Modal/>
    </div>
</template>
<script>
import Header from './components/Header.vue';
import Sidebar from './components/Sidebar.vue';
import Modal from './components/Modal.vue';
export default {
    components: { Header, Sidebar, Modal },
}
</script>
<style>
    .disabled {
        opacity: .7;
        pointer-events: none;
        cursor: default;
    }
    .vs__dropdown-toggle {
        padding: 5px !important;
    }
    .vs__clear {
        height: 10px !important;
    }
    .vs__clear > svg {
        transform: translateY(calc(-100% + 1px));
    }
    .draggable-ul {
        user-select: none;
        cursor: move;
    }
    .sortable-ghost {
        opacity: 0.5;
        background: #c8ebfb;
    }
</style>
<style src="vue-multiselect/dist/vue-multiselect.css"></style>
