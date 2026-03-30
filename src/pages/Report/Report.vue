<template>
    <AdminLayout>
        <div class="top">
            <div>
                <h1 class="title">Lập báo cáo thống kê</h1>
                <p class="subtitle">Trích xuất dữ liệu sửa chữa và vật tư theo khoảng thời gian</p>
            </div>
        </div>

        <!-- <a-card class="mb-16">
            <a-row :gutter="24" align="bottom">
                <a-col :xs="24" :md="6">
                    <div class="filter-item">
                        <label>Loại báo cáo</label>
                        <a-select v-model:value="reportType" style="width: 100%" placeholder="Chọn loại báo cáo">
                            <a-select-option value="general">Báo cáo tổng hợp sửa chữa</a-select-option>
                            <a-select-option value="unit">Báo cáo theo đơn vị</a-select-option>
                            <a-select-option value="material">Thống kê vật tư tiêu hao</a-select-option>
                        </a-select>
                    </div>
                </a-col>

                <a-col :xs="24" :md="8">
                    <div class="filter-item">
                        <label>Khoảng thời gian</label>
                        <a-range-picker v-model:value="range" style="width: 100%" :placeholder="['Từ ngày', 'Đến ngày']"
                            format="DD/MM/YYYY" />
                    </div>
                </a-col>

                <a-col :xs="24" :md="10">
                    <div class="actions">
                        <a-space>
                            <a-button type="primary" @click="generateReport" :loading="loading">
                                <template #icon>
                                    <FileSearchOutlined />
                                </template>
                                Trích xuất dữ liệu
                            </a-button>
                            <a-button @click="exportExcel" :disabled="!reportData.length">
                                <template #icon>
                                    <FileExcelOutlined />
                                </template>
                                Xuất Excel
                            </a-button>
                        </a-space>
                    </div>
                </a-col>
            </a-row>
        </a-card> -->

        <!-- <a-card title="Xem trước dữ liệu" class="mt-24" :body-style="{ padding: '16px 24px' }">
            <a-table :columns="columns" :data-source="reportData" :loading="loading" :pagination="{ pageSize: 10 }"
                size="middle" rowKey="id">
                <template #bodyCell="{ column, record }">
                    <template v-if="column.key === 'status'">
                        <a-tag :color="statusColor(record.status)">
                            {{ record.status === 'returned' ? 'Đã bàn giao' : 'Đang xử lý' }}
                        </a-tag>
                    </template>
                </template>
            </a-table>
        </a-card> -->
    </AdminLayout>
</template>

<script setup>
import { ref } from 'vue';
import AdminLayout from "../../layouts/AdminLayout.vue"
import { FileSearchOutlined, FileExcelOutlined } from '@ant-design/icons-vue';
import { message } from 'ant-design-vue';

const reportType = ref('general');
const range = ref([]);
const loading = ref(false);
const reportData = ref([]);

// Cột mẫu (Bạn sẽ thay đổi tùy theo reportType)
const columns = [
    { title: "Ngày vào", dataIndex: "startTime", key: "startTime" },
    { title: "Biển số", dataIndex: "licensePlate", key: "licensePlate" },
    { title: "Loại xe", dataIndex: "vehicleType", key: "vehicleType" },
    { title: "Đơn vị", dataIndex: "unitName", key: "unitName" },
    { title: "Trạng thái", dataIndex: "status", key: "status" },
];

const statusColor = (status) => status === 'returned' ? 'green' : 'blue';

const generateReport = async () => {
    if (!range.value || range.value.length === 0) {
        return message.warning("Vui lòng chọn khoảng thời gian báo cáo");
    }
    loading.value = true;
    // Logic gọi API lấy dữ liệu báo cáo ở đây
    setTimeout(() => { loading.value = false; }, 800);
};

const exportExcel = () => {
    message.success("Đang chuẩn bị tệp Excel...");
};
</script>

<style scoped>
.mb-16 {
    margin-bottom: 16px;
}

.actions {
    margin-top: 8px;
}

:deep(.ant-table-thead > tr > th) {
    background-color: #fafafa;
}
</style>