<template>
    <a-layout style="min-height: 100vh">
        <!-- SIDEBAR -->
        <a-layout-sider v-model:collapsed="collapsed" collapsible breakpoint="lg">
            <div class="logo">
                PRIVATE GARAGE
            </div>

            <a-menu theme="dark" mode="inline" :selectedKeys="selectedKeys">
                <a-menu-item key="/dashboard">
                    <router-link to="/dashboard" class="menu-link">
                        <DashboardOutlined />
                        <span>Dashboard</span>
                    </router-link>
                </a-menu-item>

                <a-menu-item key="/materials">
                    <router-link to="/materials" class="menu-link">
                        <SettingOutlined />
                        <span>Vật tư</span>
                    </router-link>
                </a-menu-item>
            </a-menu>
        </a-layout-sider>

        <!-- MAIN -->
        <a-layout>
            <a-layout-header class="header">
                Admin Panel
            </a-layout-header>

            <a-layout-content class="content">
                <slot />
            </a-layout-content>
        </a-layout>
    </a-layout>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { useRoute } from "vue-router";
import {
    DashboardOutlined,
    SettingOutlined
} from "@ant-design/icons-vue";

const route = useRoute();
const collapsed = ref(false);

/**
 * Auto active menu theo route
 * Hỗ trợ nested route
 */
const selectedKeys = computed(() => {
    if (route.path.startsWith("/materials")) {
        return ["/materials"];
    }
    if (route.path.startsWith("/dashboard")) {
        return ["/dashboard"];
    }
    return [];
});
</script>

<style scoped>
.logo {
    height: 64px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: bold;
    color: white;
    font-size: 16px;
}

.menu-link {
    display: flex;
    align-items: center;
    gap: 10px;
}

.header {
    background: #fff;
    padding: 0 20px;
    display: flex;
    align-items: center;
    font-weight: 500;
}

.content {
    margin: 24px;
    padding: 24px;
}
</style>