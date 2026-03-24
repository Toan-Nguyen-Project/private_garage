<template>
    <AdminLayout>
        <div class="mb-24">
            <h1 class="title">Bảng điều khiển</h1>
            <p class="subtitle">Thống kê hoạt động sửa chữa trong hệ thống</p>
        </div>

        <a-row :gutter="[16, 16]">
            <a-col :xs="24" :sm="12" :md="6">
                <a-card class="stat-card car-in-workshop">
                    <a-statistic title="Xe trong xưởng" :value="stats.total" :value-style="{ color: '#1890ff' }">
                        <template #prefix>
                            <CarOutlined />
                        </template>
                    </a-statistic>
                    <div class="stat-footer">Tổng số xe hiện có</div>
                </a-card>
            </a-col>

            <a-col :xs="24" :sm="12" :md="6">
                <a-card class="stat-card car-repairing">
                    <a-statistic title="Xe đang sửa" :value="stats.repairing" :value-style="{ color: '#faad14' }">
                        <template #prefix>
                            <SettingOutlined />
                        </template>
                    </a-statistic>
                    <div class="stat-footer">Đang thực hiện sửa chữa</div>
                </a-card>
            </a-col>

            <a-col :xs="24" :sm="12" :md="6">
                <a-card class="stat-card car-waiting">
                    <a-statistic title="Xe chờ vật tư" :value="stats.waiting" :value-style="{ color: '#ff4d4f' }">
                        <template #prefix>
                            <InboxOutlined />
                        </template>
                    </a-statistic>
                    <div class="stat-footer">Tạm dừng do thiếu linh kiện</div>
                </a-card>
            </a-col>

            <a-col :xs="24" :sm="12" :md="6">
                <a-card class="stat-card car-completed">
                    <a-statistic title="Xe đã hoàn thành" :value="stats.completed" :value-style="{ color: '#52c41a' }">
                        <template #prefix>
                            <CheckCircleOutlined />
                        </template>
                    </a-statistic>
                    <div class="stat-footer">Sẵn sàng bàn giao</div>
                </a-card>
            </a-col>
        </a-row>

        <a-row :gutter="[16, 16]" class="mt-24">
            <a-col :span="16">
                <a-card title="Danh sách xe đang trong xưởng">
                    <template #extra>
                        <a-button type="link" @click="router.push('/repairs')">Xem tất cả</a-button>
                    </template>

                    <a-table :columns="workshopColumns" :data-source="workshopData" :pagination="false" size="small"
                        rowKey="id">
                        <template #bodyCell="{ column, record }">
                            <template v-if="column.key === 'status'">
                                <a-tag :color="statusColor(record.status)">{{ statusLabel(record.status) }}</a-tag>
                            </template>
                        </template>
                    </a-table>
                </a-card>
            </a-col>

            <a-col :span="8">
                <a-card title="Xe đã bàn giao gần đây">
                    <template #extra>
                        <a-button type="link" @click="router.push('/histories')">Xem tất cả</a-button>
                    </template>

                    <a-list :data-source="recentHistoryData" size="small">
                        <template #renderItem="{ item }">
                            <a-list-item class="history-item" @click="goDetail(item)">
                                <div class="history-content">
                                    <div class="history-header">
                                        <span class="license-plate">{{ item.licensePlate }}</span>
                                        <span class="exit-time">{{ formatDate(item.exitTime) }}</span>
                                    </div>
                                    <div class="history-footer">
                                        <span class="vehicle-type">{{ item.vehicleType }}</span>
                                        <span class="unit-name">{{ item.unitName }}</span>
                                    </div>
                                </div>
                            </a-list-item>
                        </template>
                    </a-list>
                </a-card>
            </a-col>
        </a-row>

    </AdminLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import AdminLayout from "../layouts/AdminLayout.vue";
import {
    CarOutlined,
    SettingOutlined,
    InboxOutlined,
    CheckCircleOutlined
} from '@ant-design/icons-vue';
import { formatDate } from "../helpers/format";
import { REPAIR_STATUS_LABELS } from '../constant/enum';
import { useRouter } from 'vue-router';

const stats = ref({
    total: 0,
    repairing: 0,
    waiting: 0,
    completed: 0
});

const router = useRouter();
const workshopData = ref([]);
const recentHistoryData = ref([]);

const statusColor = (status) => {
    const map = {
        pending: "orange",
        repairing: "blue",
        maintenancing: "cyan",
        waiting_parts: "red",
        completed: "green",
        returned: "default",
    }
    return map[status] || "default"
}

const statusLabel = (status) => {
    return REPAIR_STATUS_LABELS[status] || status
}

const workshopColumns = [
    { title: "Thời gian vào", dataIndex: "startTime", key: "startTime", customRender: ({ text }) => formatDate(text) },
    { title: "Biển số", dataIndex: "licensePlate", key: "licensePlate" },
    { title: "Loại xe", dataIndex: "vehicleType", key: "vehicleType" },
    { title: "Trạng thái", dataIndex: "status", key: "status" },
    { title: "Phụ trách", dataIndex: "leaderName", key: "leaderName" },
];

const fetchDataDashboard = async () => {
    const resWorkshop = await window.api.repair.list({
        page: 1,
        pageSize: 5,
        sortField: 'startTime',
        sortOrder: 'desc'
    });
    if (resWorkshop.ok) workshopData.value = resWorkshop.data.data;

    const resHistory = await window.api.repair.list({
        page: 1,
        pageSize: 5,
        status: 'returned',
        sortField: 'exitTime',
        sortOrder: 'desc'
    });
    if (resHistory.ok) recentHistoryData.value = resHistory.data.data;
};

const fetchDashboardStats = async () => {
    try {
        const res = await window.api.dashboard.getStats();
        console.log("Thống kê:", res.data);
        if (res.ok) {
            stats.value = res.data;
        }
    } catch (error) {
        console.error("Lỗi lấy thống kê:", error);
    }
};

onMounted(() => {
    fetchDashboardStats();
    fetchDataDashboard();
});
</script>

<style scoped>
.title {
    font-size: 24px;
    font-weight: 700;
    margin-bottom: 4px;
}

.subtitle {
    color: #666;
}

.mb-24 {
    margin-bottom: 24px;
}

.stat-card {
    border-radius: 16px;
    border: none;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
    transition: all 0.3s;
}

.stat-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
}

.car-in-workshop {
    background-color: #f0f2ff;
}

.car-repairing {
    background-color: #fffbe6;
}

.car-waiting {
    background-color: #fff1f0;
}

.car-completed {
    background-color: #f6ffed;
}

.stat-footer {
    margin-top: 12px;
    font-size: 12px;
    color: #8c8c8c;
    border-top: 1px solid rgba(0, 0, 0, 0.05);
    padding-top: 8px;
}

:deep(.ant-statistic-title) {
    font-weight: 600;
    font-size: 16px;
    color: #262626;
}

:deep(.ant-statistic-content-value) {
    font-size: 28px;
    font-weight: 800;
}

.mt-24 {
    margin-top: 24px;
}

.history-item {
    cursor: pointer;
    padding: 12px !important;
    border-bottom: 1px solid #f0f0f0;
    transition: background 0.3s;
}

.history-item:hover {
    background-color: #fafafa;
}

.history-content {
    width: 100%;
}

.history-header {
    display: flex;
    justify-content: space-between;
    margin-bottom: 4px;
}

.license-plate {
    font-weight: 700;
    color: #1890ff;
}

.exit-time {
    font-size: 12px;
    color: #8c8c8c;
}

.history-footer {
    display: flex;
    justify-content: space-between;
    font-size: 13px;
    color: #595959;
}
</style>