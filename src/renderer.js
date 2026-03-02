import { createApp } from "vue";
import App from "./App.vue";
import Antd from "ant-design-vue";
import "ant-design-vue/dist/reset.css";
import router from "./router";
import { createPinia } from "pinia";

createApp(App).use(Antd).use(router).use(createPinia()).mount("#app");
