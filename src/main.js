import { createApp } from 'vue';
import App from './App.vue';
import router from './router';
import store from './store';
import vSelect from "vue-select";
import "vue-select/dist/vue-select.css";
import { Chart } from "./helper/renderChart.js";
window.Chart = Chart;


RTE_DefaultConfig.url_base = '/admin/richtexteditor';

const app = createApp(App);
app.component("v-select", vSelect);

app.config.globalProperties.globalPath = path => {
  return process.env.BASE_URL + path;
};

app.use(store);
app.use(router).mount('#app');

window.store = store;
app.config.globalProperties.$store = store;
