<template>
    <a-layout style="min-height: 100vh">
        <!-- SIDEBAR -->
        <a-layout-sider v-model:collapsed="collapsed" collapsible breakpoint="lg">
            <div class="logo">
                QUẢN LÍ XE
            </div>

            <a-menu theme="dark" mode="inline" :selectedKeys="selectedKeys">

                <!-- Dashboard -->
                <a-menu-item key="/dashboard">
                    <router-link to="/dashboard" class="menu-link">
                        <DashboardOutlined />
                        <span>Dashboard</span>
                    </router-link>
                </a-menu-item>

                <!-- Đơn vị -->
                <a-menu-item key="/units">
                    <router-link to="/units" class="menu-link">
                        <TagsOutlined />
                        <span>Đơn vị</span>
                    </router-link>
                </a-menu-item>

                <!-- Xe -->
                <a-menu-item key="/vehicles">
                    <router-link to="/vehicles" class="menu-link">
                        <CarOutlined />
                        <span>Quản lí Xe</span>
                    </router-link>
                </a-menu-item>

                <!-- Tổ sửa chữa -->
                <a-menu-item key="/teams">
                    <router-link to="/teams" class="menu-link">
                        <TeamOutlined />
                        <span>Tổ sửa chữa</span>
                    </router-link>
                </a-menu-item>

                <!-- Sửa chữa -->
                <a-menu-item key="/repairs">
                    <router-link to="/repairs" class="menu-link">
                        <ToolOutlined />
                        <span>Sửa chữa</span>
                    </router-link>
                </a-menu-item>

                <!-- Vật tư -->
                <a-menu-item key="/materials">
                    <router-link to="/materials" class="menu-link">
                        <AppstoreOutlined />
                        <span>Quản lí Vật tư</span>
                    </router-link>
                </a-menu-item>



            </a-menu>
        </a-layout-sider>

        <!-- MAIN -->
        <a-layout>
            <a-layout-header class="header-top">
                <div class="header-inner">
                    <div class="header-left">
                        Admin
                    </div>

                    <div class="header-right">
                        <a-dropdown trigger="click">
                            <template #overlay>
                                <a-menu class="user-menu">

                                    <a-menu-item disabled>
                                        <div class="user-info">
                                            <div class="name">Admin</div>
                                            <div class="role">Quản trị viên</div>
                                        </div>
                                    </a-menu-item>


                                    <a-menu-item @click="$router.push('/change-password')">
                                        Đổi mật khẩu
                                    </a-menu-item>

                                    <a-menu-divider />

                                    <a-menu-item @click="handleLogout">
                                        <span class="logout">Đăng xuất</span>
                                    </a-menu-item>

                                </a-menu>
                            </template>

                            <div class="user-trigger">
                                <UserOutlined />
                                <span>Admin</span>
                            </div>
                        </a-dropdown>
                    </div>
                </div>
            </a-layout-header>

            <a-layout-content class="content">
                <slot />
            </a-layout-content>
        </a-layout>
    </a-layout>
</template>

<script setup>
import { ref, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { Modal, message } from "ant-design-vue";

import {
    DashboardOutlined,
    CarOutlined,
    ToolOutlined,
    AppstoreOutlined,
    TagsOutlined,
    UserOutlined,
    TeamOutlined
} from "@ant-design/icons-vue";

const route = useRoute();
const router = useRouter();
const collapsed = ref(false);

const selectedKeys = computed(() => {
    if (route.path.startsWith("/materials")) return ["/materials"];
    if (route.path.startsWith("/dashboard")) return ["/dashboard"];
    if (route.path.startsWith("/vehicles")) return ["/vehicles"];
    if (route.path.startsWith("/repairs")) return ["/repairs"]
    if (route.path.startsWith("/teams")) return ["/teams"];
    if (route.path.startsWith("/units")) return ["/units"];
    return [];
});

/* LOGOUT */
function handleLogout() {
    Modal.confirm({
        title: "Xác nhận đăng xuất",
        content: "Bạn có chắc muốn đăng xuất?",
        okText: "Đăng xuất",
        cancelText: "Hủy",

        onOk() {
            localStorage.clear();
            message.success("Đã đăng xuất");
            router.push("/login");
        },
    });
}
</script>

<style scoped>
/* LOGO */
.logo {
    height: 64px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: bold;
    color: white;
    font-size: 16px;
}

/* MENU */
.menu-link {
    display: flex;
    align-items: center;
    gap: 10px;
}

/* HEADER */
.header-top {
    background: #fff;
    padding: 0 24px;
    border-bottom: 1px solid #f0f0f0;
}

.header-inner {
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: 100%;
}

.header-left {
    font-weight: 600;
    font-size: 16px;
}

.header-right {
    display: flex;
    align-items: center;
}

/* USER */
.user-trigger {
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    padding: 6px 12px;
    border-radius: 8px;
    transition: 0.2s;
}

.user-trigger:hover {
    background: #f5f5f5;
}

/* DROPDOWN */
.user-menu {
    min-width: 180px;
}

/* USER INFO */
.user-info {
    display: flex;
    flex-direction: column;
}

.name {
    font-weight: 600;
}

.role {
    font-size: 12px;
    color: #888;
}

/* LOGOUT */
.logout {
    color: #ff4d4f;
}

/* CONTENT */
.content {
    padding: 24px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    background: #f5f7fa;
    min-height: calc(100vh - 64px);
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