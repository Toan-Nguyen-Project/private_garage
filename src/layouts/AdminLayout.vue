<template>
    <a-layout style="min-height: 100vh">
        <!-- SIDEBAR -->
        <a-layout-sider v-model:collapsed="collapsed" collapsible breakpoint="lg">
            <div class="logo">
                ADMIN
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

                <a-menu-item key="/histories">
                    <router-link to="/histories" class="menu-link">
                        <HistoryOutlined />
                        <span>Lịch sử</span>
                    </router-link>
                </a-menu-item>

                <a-menu-item key="/reports">
                    <router-link to="/reports" class="menu-link">
                        <PrinterOutlined />
                        <span>Lập báo cáo</span>
                    </router-link>
                </a-menu-item>

                <a-menu-item key="/backup">
                    <router-link to="/backup" class="menu-link">
                        <DatabaseOutlined />
                        <span>Sao lưu dữ liệu</span>
                    </router-link>
                </a-menu-item>

            </a-menu>
        </a-layout-sider>

        <!-- MAIN -->
        <a-layout>
            <a-layout-header class="header-top">
                <div class="header-inner">

                    <div class="header-left"></div>

                    <div class="header-center">
                        HỆ THỐNG QUẢN LÍ XE RA VÀO XƯỞNG
                    </div>

                    <div class="header-right">

                        <!-- TIME -->
                        <div class="header-time">
                            {{ currentTime }}
                        </div>

                        <!-- USER -->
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
import { ref, computed, onMounted, onUnmounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { Modal, message } from "ant-design-vue";

import {
    DashboardOutlined,
    CarOutlined,
    ToolOutlined,
    TagsOutlined,
    UserOutlined,
    TeamOutlined,
    HistoryOutlined,
    PrinterOutlined,
    DatabaseOutlined
} from "@ant-design/icons-vue";

const currentTime = ref("");

let timer = null;

function updateTime() {
    const now = new Date();

    const date = now.toLocaleDateString("vi-VN");
    const time = now.toLocaleTimeString("vi-VN");

    currentTime.value = `${date} ${time}`;
}

onMounted(() => {
    updateTime();
    timer = setInterval(updateTime, 1000);
});

onUnmounted(() => {
    clearInterval(timer);
});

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
    if (route.path.startsWith("/histories")) return ["/histories"];
    if (route.path.startsWith("/reports")) return ["/reports"];
    if (route.path.startsWith("/backup")) return ["/backup"];
    return [];
});

/* LOGOUT */
function handleLogout() {
    Modal.confirm({
        title: "Xác nhận đăng xuất",
        content: "Bạn có chắc muốn đăng xuất?",
        okText: "Đăng xuất",
        cancelText: "Hủy",

        async onOk() {
            await window.api.logout();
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
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    height: 100%;
}

/* CENTER TITLE */
.header-center {
    text-align: center;
    font-weight: 700;
    font-size: 20px;
}

/* RIGHT */
.header-right {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 16px;
}

/* TIME */
.header-time {
    font-size: 14px;
    color: #555;
    font-weight: 500;
}

/* USER */
.user-trigger {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    cursor: pointer;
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
    background: #f4f4f2;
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

:deep(.ant-layout-sider) {
    background: #2B2F23 !important;
}

.logo {
    height: 64px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: bold;
    color: white;
    font-size: 16px;
    background: #2B2F23;
    /* Đảm bảo logo cùng màu nền */
}

:deep(.ant-layout-sider-trigger) {
    background: #1F221A !important;
    color: #fff;
}

:deep(.ant-menu.ant-menu-dark) {
    background-color: #2B2F23 !important;
}

:deep(.ant-menu-dark .ant-menu-item:hover) {
    background-color: #3C402E !important;
}

:deep(.ant-menu-dark.ant-menu-dark:not(.ant-menu-horizontal) .ant-menu-item-selected) {
    background-color: #828A5E !important;
    color: #fff !important;
}
</style>