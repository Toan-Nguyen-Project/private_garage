<template>
    <AdminLayout>
        <PageHeader title="Bảng điều khiển" subtitle="Tình hình xe trong xưởng tại thời điểm hiện tại">
            <template #extra>
                <a-button type="primary" @click="router.push('/repairs/create')">
                    <template #icon>
                        <PlusOutlined />
                    </template>
                    Tiếp nhận xe
                </a-button>
            </template>
        </PageHeader>

        <a-row :gutter="[16, 16]">
            <a-col v-for="tile in tiles" :key="tile.key" :xs="24" :sm="12" :xl="6">
                <div class="stat-tile">
                    <div class="stat-tile__icon" :style="{ color: tile.color, background: tile.bg }">
                        <component :is="tile.icon" />
                    </div>
                    <div class="stat-tile__body">
                        <div class="stat-tile__label">{{ tile.label }}</div>
                        <div class="stat-tile__value">
                            <a-skeleton-button v-if="statsLoading" active size="small" />
                            <template v-else>{{ stats[tile.key] }}</template>
                        </div>
                        <div class="stat-tile__hint">{{ tile.hint }}</div>
                    </div>
                </div>
            </a-col>
        </a-row>

        <a-row :gutter="[16, 16]" class="dashboard-lists">
            <a-col :xs="24" :xl="16">
                <a-card title="Xe đang trong xưởng" class="panel">
                    <template #extra>
                        <router-link to="/repairs">Xem tất cả <RightOutlined /></router-link>
                    </template>

                    <a-table :columns="workshopColumns" :data-source="workshopData" :pagination="false"
                        :loading="listLoading" rowKey="id" :custom-row="workshopRow" class="clickable-table"
                        :locale="{ emptyText: 'Hiện không có xe nào trong xưởng' }">
                        <template #bodyCell="{ column, record }">
                            <template v-if="column.key === 'licensePlate'">
                                <span class="plate">{{ record.licensePlate }}</span>
                            </template>
                            <template v-else-if="column.key === 'status'">
                                <StatusTag :status="record.status" />
                            </template>
                            <template v-else-if="column.key === 'leaderName'">
                                <span v-if="record.leaderName">{{ record.leaderName }}</span>
                                <span v-else class="muted">Chưa phân công</span>
                            </template>
                        </template>
                    </a-table>
                </a-card>
            </a-col>

            <a-col :xs="24" :xl="8">
                <a-card title="Bàn giao gần đây" class="panel">
                    <template #extra>
                        <router-link to="/histories">Xem tất cả <RightOutlined /></router-link>
                    </template>

                    <a-list :data-source="recentHistoryData" :loading="listLoading"
                        :locale="{ emptyText: 'Chưa có xe nào được bàn giao' }">
                        <template #renderItem="{ item }">
                            <a-list-item class="history-item" @click="router.push(`/repairs/${item.id}/view`)">
                                <div class="history-item__main">
                                    <span class="plate">{{ item.licensePlate }}</span>
                                    <span class="history-item__meta">
                                        {{ item.vehicleType || "—" }} · {{ item.unitName || "—" }}
                                    </span>
                                </div>
                                <span class="history-item__time">{{ formatDate(item.exitTime) }}</span>
                            </a-list-item>
                        </template>
                    </a-list>
                </a-card>
            </a-col>
        </a-row>
    </AdminLayout>
</template>

<script setup lang="ts">
import { ref, onMounted, type Component } from "vue";
import { useRouter } from "vue-router";
import {
    CarOutlined,
    ToolOutlined,
    InboxOutlined,
    CheckCircleOutlined,
    PlusOutlined,
    RightOutlined,
} from "@ant-design/icons-vue";
import AdminLayout from "../layouts/AdminLayout.vue";
import PageHeader from "../components/PageHeader.vue";
import StatusTag from "../components/StatusTag.vue";
import { formatDate } from "../helpers/format.js";
import type { ChannelResult } from "../shared/ipcContract.ts";
import type { TableColumnsType } from "ant-design-vue";

type Stats = ChannelResult<"repair:getStats">;
type RepairRow = ChannelResult<"repair:list">["data"][number];

const router = useRouter();

const stats = ref<Stats>({ total: 0, repairing: 0, waiting: 0, completed: 0 });
const statsLoading = ref(true);
const listLoading = ref(true);
const workshopData = ref<RepairRow[]>([]);
const recentHistoryData = ref<RepairRow[]>([]);

const tiles: { key: keyof Stats; label: string; hint: string; icon: Component; color: string; bg: string }[] = [
    {
        key: "total",
        label: "Xe trong xưởng",
        hint: "Tổng số xe chưa bàn giao",
        icon: CarOutlined,
        color: "#556b2f",
        bg: "#eef1e4",
    },
    {
        key: "repairing",
        label: "Đang sửa chữa",
        hint: "Gồm cả xe đang bảo dưỡng",
        icon: ToolOutlined,
        color: "#1d6fd1",
        bg: "#e8f1fc",
    },
    {
        key: "waiting",
        label: "Chờ vật tư",
        hint: "Tạm dừng do thiếu linh kiện",
        icon: InboxOutlined,
        color: "#c96a00",
        bg: "#fdf1e2",
    },
    {
        key: "completed",
        label: "Hoàn thành",
        hint: "Sẵn sàng bàn giao cho đơn vị",
        icon: CheckCircleOutlined,
        color: "#2f8a3e",
        bg: "#e7f5e9",
    },
];

const workshopColumns: TableColumnsType<RepairRow> = [
    { title: "Biển số", dataIndex: "licensePlate", key: "licensePlate", width: 120 },
    { title: "Loại xe", dataIndex: "vehicleType", key: "vehicleType", ellipsis: true },
    { title: "Thời gian vào", dataIndex: "startTime", key: "startTime", width: 150, customRender: ({ text }) => formatDate(text) },
    { title: "Trạng thái", dataIndex: "status", key: "status", width: 140 },
    { title: "Phụ trách", dataIndex: "leaderName", key: "leaderName", width: 150, ellipsis: true },
];

const workshopRow = (record: RepairRow) => ({
    onClick: () => router.push(`/repairs/${record.id}`),
});

const fetchLists = async () => {
    listLoading.value = true;

    try {
        const [workshop, history] = await Promise.all([
            window.api.repair.list({
                page: 1,
                pageSize: 6,
                sortField: "startTime",
                sortOrder: "desc",
                status: "dashboard",
            }),
            window.api.repair.list({
                page: 1,
                pageSize: 6,
                status: "returned",
                sortField: "exitTime",
                sortOrder: "desc",
            }),
        ]);

        if (workshop.ok) workshopData.value = workshop.data.data;
        if (history.ok) recentHistoryData.value = history.data.data;
    } finally {
        listLoading.value = false;
    }
};

const fetchStats = async () => {
    try {
        const res = await window.api.dashboard.getStats();
        if (res.ok) stats.value = res.data;
    } finally {
        statsLoading.value = false;
    }
};

onMounted(() => {
    fetchStats();
    fetchLists();
});
</script>

<style scoped>
.stat-tile {
    display: flex;
    align-items: flex-start;
    gap: 16px;
    height: 100%;
    padding: 20px;
    border: 1px solid var(--border);
    border-radius: 10px;
    background: var(--surface);
}

.stat-tile__icon {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 48px;
    height: 48px;
    border-radius: 12px;
    font-size: 22px;
}

.stat-tile__label {
    color: var(--text-secondary);
    font-weight: 500;
}

.stat-tile__value {
    margin: 2px 0;
    font-size: 30px;
    font-weight: 700;
    line-height: 1.2;
    font-variant-numeric: tabular-nums;
    color: var(--text);
}

.stat-tile__hint {
    color: var(--text-tertiary);
    font-size: 12px;
}

.dashboard-lists {
    margin-top: 16px;
}

.panel {
    height: 100%;
}

.clickable-table :deep(.ant-table-tbody > tr) {
    cursor: pointer;
}

.history-item {
    gap: 12px;
    padding: 12px 4px !important;
    cursor: pointer;
    transition: background 0.2s;
}

.history-item:hover {
    background: #f7f8f3;
}

.history-item__main {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
    min-width: 0;
}

.history-item__meta {
    color: var(--text-secondary);
    font-size: 13px;
}

.history-item__time {
    flex-shrink: 0;
    color: var(--text-tertiary);
    font-size: 12px;
}
</style>
