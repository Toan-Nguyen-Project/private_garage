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

                <a-menu-item key="/vehicles">
                    <router-link to="/vehicles" class="menu-link">
                        <CarOutlined />
                        <span>Quản lí Xe</span>
                    </router-link>
                </a-menu-item>

                <a-menu-item key="/repairs">
                    <router-link to="/repairs" class="menu-link">
                        <ToolOutlined />
                        <span>Sửa chữa</span>
                    </router-link>
                </a-menu-item>

                <a-menu-item key="/materials">
                    <router-link to="/materials" class="menu-link">
                        <MinusSquareOutlined />
                        <span>Quản lí Vật tư</span>
                    </router-link>
                </a-menu-item>

                <a-menu-item key="/units">
                    <router-link to="/units" class="menu-link">
                        <MinusSquareOutlined />
                        <span>Đơn vị</span>
                    </router-link>
                </a-menu-item>

                <a-sub-menu key="human">
                    <template #title>
                        <UserOutlined />
                        <span>Nhân sự</span>
                    </template>

                    <a-menu-item key="/users">
                        <router-link to="/users" class="menu-link">
                            <span>Tài khoản</span>
                        </router-link>
                    </a-menu-item>

                    <a-menu-item key="/teams">
                        <router-link to="/teams" class="menu-link">
                            <span>Tổ sửa chữa</span>
                        </router-link>
                    </a-menu-item>
                </a-sub-menu>
            </a-menu>
        </a-layout-sider>

        <!-- MAIN -->
        <a-layout>
            <a-layout-header style="background: #fff;" class="header-top">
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
    CarOutlined,
    DashboardOutlined,
    SettingOutlined,
    MinusSquareOutlined,
    UserOutlined,
    ToolOutlined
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
    if (route.path.startsWith("/vehicles")) {
        return ["/vehicles"];
    }
    if (route.path.startsWith("/repairs")) {
        return ["/repairs"];
    }
    if (route.path.startsWith("/users")) {
        return ["/users"];
    }
    if (route.path.startsWith("/teams")) {
        return ["/teams"];
    }
    return [];
});
</script>

<style>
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

.header-top {
    padding: 0 3rem;
    display: flex;
    align-items: center;
    font-weight: 500;
}

.content {
    padding: 3rem;
    display: flex;
    flex-direction: column;
    gap: 2rem;
}

.section-card {
    margin-bottom: 1rem;
}

.action-bar {
    display: flex;
    flex-direction: row;
    justify-content: flex-end;
    gap: 1rem;
}
</style>