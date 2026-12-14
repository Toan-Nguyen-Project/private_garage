<template>
    <a-layout class="app-shell">
        <a-config-provider :theme="siderTheme">
            <a-layout-sider v-model:collapsed="collapsed" class="app-sider" :width="244" :collapsed-width="72"
                :trigger="null" collapsible>
                <div class="brand" :class="{ 'brand--collapsed': collapsed }">
                    <BrandMark :size="36" />
                    <div v-show="!collapsed" class="brand__text">
                        <div class="brand__name">Quản lý xưởng</div>
                        <div class="brand__sub">Xe ra vào · Sửa chữa</div>
                    </div>
                </div>

                <a-menu class="app-menu" theme="dark" mode="inline" :selected-keys="selectedKeys" :items="menuItems"
                    @click="onMenuClick" />
            </a-layout-sider>
        </a-config-provider>

        <a-layout class="app-main">
            <a-layout-header class="app-header">
                <div class="app-header__left">
                    <a-tooltip :title="collapsed ? 'Mở rộng menu' : 'Thu gọn menu'">
                        <a-button type="text" @click="toggleCollapsed">
                            <template #icon>
                                <MenuUnfoldOutlined v-if="collapsed" />
                                <MenuFoldOutlined v-else />
                            </template>
                        </a-button>
                    </a-tooltip>

                    <a-breadcrumb class="app-breadcrumb">
                        <a-breadcrumb-item v-for="crumb in breadcrumbs" :key="crumb.label">
                            <router-link v-if="crumb.to" :to="crumb.to">{{ crumb.label }}</router-link>
                            <span v-else>{{ crumb.label }}</span>
                        </a-breadcrumb-item>
                    </a-breadcrumb>
                </div>

                <div class="app-header__right">
                    <a-button v-if="update.status === 'downloaded'" type="primary" @click="confirmInstall">
                        <template #icon>
                            <SyncOutlined />
                        </template>
                        Có bản mới{{ update.newVersion ? ` ${update.newVersion}` : "" }}
                    </a-button>

                    <div class="clock">
                        <span class="clock__time">{{ clock.time }}</span>
                        <span class="clock__date">{{ clock.date }}</span>
                    </div>

                    <a-divider type="vertical" class="header-divider" />

                    <a-dropdown trigger="click" placement="bottomRight">
                        <button type="button" class="user-trigger">
                            <a-avatar :size="32" class="user-avatar">{{ userInitial }}</a-avatar>
                            <span class="user-trigger__text">
                                <span class="user-trigger__name">{{ user.username }}</span>
                                <span class="user-trigger__role">{{ roleLabel }}</span>
                            </span>
                            <DownOutlined class="user-trigger__caret" />
                        </button>

                        <template #overlay>
                            <a-menu class="user-menu">
                                <a-menu-item key="password" @click="router.push('/change-password')">
                                    <template #icon>
                                        <KeyOutlined />
                                    </template>
                                    Đổi mật khẩu
                                </a-menu-item>
                                <a-menu-item key="update" :disabled="updateBusy" @click="checkUpdate">
                                    <template #icon>
                                        <SyncOutlined :spin="updateBusy" />
                                    </template>
                                    {{ updateLabel }}
                                </a-menu-item>
                                <a-menu-item v-if="update.currentVersion" key="version" disabled>
                                    <template #icon>
                                        <InfoCircleOutlined />
                                    </template>
                                    Phiên bản {{ update.currentVersion }}
                                </a-menu-item>
                                <a-menu-divider />
                                <a-menu-item key="logout" danger @click="handleLogout">
                                    <template #icon>
                                        <LogoutOutlined />
                                    </template>
                                    Đăng xuất
                                </a-menu-item>
                            </a-menu>
                        </template>
                    </a-dropdown>
                </div>
            </a-layout-header>

            <a-layout-content class="app-content">
                <slot />
            </a-layout-content>
        </a-layout>
    </a-layout>
</template>

<script setup lang="ts">
import { computed, h, onMounted, onUnmounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { Modal, message, type MenuProps } from "ant-design-vue";
import dayjs from "dayjs";
import {
    MenuFoldOutlined,
    MenuUnfoldOutlined,
    DownOutlined,
    KeyOutlined,
    LogoutOutlined,
    SyncOutlined,
    InfoCircleOutlined,
} from "@ant-design/icons-vue";
import BrandMark from "../components/BrandMark.vue";
import { siderTheme } from "../theme.ts";
import { MENU_GROUPS, findMenuEntry, type MenuItem } from "./menu.ts";
import type { UpdateState } from "../shared/ipcContract.ts";

const COLLAPSED_KEY = "sider-collapsed";

const route = useRoute();
const router = useRouter();

const collapsed = ref(localStorage.getItem(COLLAPSED_KEY) === "1");

const toggleCollapsed = () => {
    collapsed.value = !collapsed.value;
    localStorage.setItem(COLLAPSED_KEY, collapsed.value ? "1" : "0");
};

const menuItems = computed(() => {
    const toItem = (item: MenuItem) => ({
        key: item.key,
        icon: () => h(item.icon),
        label: item.label,
        title: item.label,
    });

    if (collapsed.value) {
        return MENU_GROUPS.flatMap((group) => group.items.map(toItem));
    }

    return MENU_GROUPS.map((group) => ({
        type: "group",
        key: group.key,
        label: group.label,
        children: group.items.map(toItem),
    }));
});

const menuEntry = computed(() => findMenuEntry(route.path));

const selectedKeys = computed(() => (menuEntry.value ? [menuEntry.value.item.key] : []));

const breadcrumbs = computed(() => {
    const entry = menuEntry.value;
    const pageTitle = route.meta.title;

    if (!entry) {
        return [{ label: "Tài khoản" }, { label: pageTitle || "" }];
    }

    const isListPage = route.path === entry.item.key;
    const crumbs = [
        { label: entry.group.label },
        { label: entry.item.label, to: isListPage ? null : entry.item.key },
    ];

    if (!isListPage && pageTitle) crumbs.push({ label: pageTitle });

    return crumbs;
});

const onMenuClick: MenuProps["onClick"] = ({ key }) => {
    if (key !== route.path) router.push(String(key));
};

const user = computed((): { username: string; role?: string | null } => {
    try {
        return JSON.parse(localStorage.getItem("user") ?? "null") || { username: "" };
    } catch {
        return { username: "" };
    }
});

const userInitial = computed(() => (user.value.username || "?").charAt(0).toUpperCase());

const roleLabel = computed(() => (user.value.role === "admin" ? "Quản trị viên" : "Người dùng"));

const clock = ref({ time: "", date: "" });
let timer: ReturnType<typeof setInterval> | undefined;

const updateClock = () => {
    const now = dayjs();
    const weekday = now.format("dddd");
    clock.value = {
        time: now.format("HH:mm"),
        date: `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)}, ${now.format("DD/MM/YYYY")}`,
    };
};

const update = ref<UpdateState>({ supported: false, status: "idle", currentVersion: "", newVersion: null, error: null });
let stopUpdateListener: (() => void) | undefined;
// Chỉ báo kết quả khi người dùng tự bấm kiểm tra; kiểm tra ngầm thì im lặng.
let manualCheck = false;

const updateBusy = computed(() => ["checking", "downloading"].includes(update.value.status));

const updateLabel = computed(() => {
    if (update.value.status === "checking") return "Đang kiểm tra...";
    if (update.value.status === "downloading") return "Đang tải bản mới...";
    if (update.value.status === "downloaded") return "Cài đặt bản mới";
    return "Kiểm tra cập nhật";
});

function onUpdateState(state: UpdateState) {
    const previous = update.value.status;
    update.value = state;

    if (state.status === previous) return;

    if (state.status === "downloaded") {
        manualCheck = false;
        message.info("Đã tải xong bản cập nhật. Bấm \"Có bản mới\" để cài đặt.");
        return;
    }

    if (!manualCheck) return;

    if (state.status === "up-to-date") {
        manualCheck = false;
        message.success("Bạn đang dùng phiên bản mới nhất");
    } else if (state.status === "error") {
        manualCheck = false;
        message.error(state.error);
    }
}

async function checkUpdate() {
    if (update.value.status === "downloaded") {
        confirmInstall();
        return;
    }

    manualCheck = true;
    const res = await window.api.update.check();

    if (!res.ok) {
        manualCheck = false;
        message.error(res.error);
    }
}

function confirmInstall() {
    const version = update.value.newVersion ? ` ${update.value.newVersion}` : "";

    Modal.confirm({
        title: `Cập nhật lên phiên bản mới${version}?`,
        content: "Phần mềm sẽ đóng và tự mở lại sau ít giây. Hãy lưu việc đang làm dở trước khi tiếp tục.",
        okText: "Khởi động lại",
        cancelText: "Để sau",
        async onOk() {
            const res = await window.api.update.install();
            if (!res.ok) message.error(res.error);
        },
    });
}

onMounted(async () => {
    updateClock();
    timer = setInterval(updateClock, 15000);

    stopUpdateListener = window.api.update.onState(onUpdateState);

    const res = await window.api.update.getState();
    if (res.ok) update.value = res.data;
});

onUnmounted(() => {
    clearInterval(timer);
    stopUpdateListener?.();
});

function handleLogout() {
    Modal.confirm({
        title: "Đăng xuất khỏi hệ thống?",
        content: "Bạn sẽ cần đăng nhập lại để tiếp tục làm việc.",
        okText: "Đăng xuất",
        cancelText: "Hủy",
        async onOk() {
            await window.api.logout();
            localStorage.removeItem("user");
            message.success("Đã đăng xuất");
            router.push("/login");
        },
    });
}
</script>

<style scoped>
.app-shell {
    height: 100vh;
    overflow: hidden;
}

.app-sider {
    height: 100vh;
    overflow-y: auto;
    overflow-x: hidden;
    box-shadow: 1px 0 0 rgba(0, 0, 0, 0.2);
}

.brand {
    display: flex;
    align-items: center;
    gap: 12px;
    height: 64px;
    padding: 0 18px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.07);
}

.brand--collapsed {
    justify-content: center;
    padding: 0;
}

.brand__text {
    min-width: 0;
    line-height: 1.25;
}

.brand__name {
    color: #ffffff;
    font-size: 15px;
    font-weight: 650;
    letter-spacing: 0.2px;
    white-space: nowrap;
}

.brand__sub {
    color: rgba(255, 255, 255, 0.5);
    font-size: 12px;
    white-space: nowrap;
}

.app-menu {
    padding: 8px 0 16px;
    border-inline-end: none !important;
}

.app-menu :deep(.ant-menu-item-group-title) {
    padding-top: 16px;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.8px;
    text-transform: uppercase;
}

.app-menu :deep(.ant-menu-item) {
    width: calc(100% - 16px);
    margin-inline: 8px;
}

.app-main {
    display: flex;
    flex-direction: column;
    min-width: 0;
}

.app-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    height: 60px;
    padding: 0 20px 0 12px;
    line-height: normal;
    background: #ffffff;
    border-bottom: 1px solid var(--border);
}

.app-header__left {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
}

.app-breadcrumb {
    font-size: 14px;
}

.app-header__right {
    display: flex;
    align-items: center;
    gap: 12px;
}

.clock {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    line-height: 1.2;
}

.clock__time {
    font-size: 15px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    color: var(--text);
}

.clock__date {
    font-size: 12px;
    color: var(--text-secondary);
}

.header-divider {
    height: 28px;
    margin: 0 4px;
}

.user-trigger {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    padding: 4px 8px 4px 4px;
    border: none;
    border-radius: 8px;
    background: transparent;
    cursor: pointer;
    font: inherit;
    text-align: left;
    transition: background 0.2s;
}

.user-trigger:hover,
.user-trigger:focus-visible {
    background: #f2f3ee;
    outline: none;
}

.user-avatar {
    background: var(--brand);
    font-weight: 600;
}

.user-trigger__text {
    display: flex;
    flex-direction: column;
    line-height: 1.2;
}

.user-trigger__name {
    font-weight: 600;
    color: var(--text);
}

.user-trigger__role {
    font-size: 12px;
    color: var(--text-secondary);
}

.user-trigger__caret {
    font-size: 10px;
    color: var(--text-tertiary);
}

.user-menu {
    min-width: 190px;
}

.app-content {
    flex: 1;
    overflow-y: auto;
    padding: 24px 28px 32px;
}
</style>
