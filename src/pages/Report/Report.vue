<template>
    <AdminLayout>
        <div class="top">
            <div>
                <h1 class="title">Lập báo cáo thống kê</h1>
                <p class="subtitle">Thống kê xe ra vào xưởng và vật tư sử dụng theo khoảng thời gian</p>
            </div>
        </div>

        <a-card class="mb-16">
            <a-row :gutter="16" align="bottom">
                <a-col :span="9">
                    <div class="filter-label">Khoảng thời gian</div>
                    <a-range-picker v-model:value="range" style="width: 100%" format="DD/MM/YYYY"
                        :placeholder="['Từ ngày', 'Đến ngày']" :presets="presets" />
                </a-col>

                <a-col :span="7">
                    <div class="filter-label">Đơn vị</div>
                    <a-select v-model:value="unitId" placeholder="Tất cả đơn vị" style="width: 100%" allow-clear
                        show-search option-filter-prop="label">
                        <a-select-option v-for="u in units" :key="u.id" :value="u.id" :label="u.name">
                            {{ u.name }}
                        </a-select-option>
                    </a-select>
                </a-col>

                <a-col :span="8">
                    <a-space>
                        <a-button type="primary" :loading="loading" @click="generateReport">
                            <template #icon>
                                <FileSearchOutlined />
                            </template>
                            Xem báo cáo
                        </a-button>
                        <a-button :loading="exporting" :disabled="!report" @click="exportExcel">
                            <template #icon>
                                <FileExcelOutlined />
                            </template>
                            Xuất Excel
                        </a-button>
                    </a-space>
                </a-col>
            </a-row>
        </a-card>

        <a-empty v-if="!report && !loading" description="Chọn khoảng thời gian rồi bấm &quot;Xem báo cáo&quot;" />

        <template v-if="report">
            <a-row :gutter="16" class="mb-16">
                <a-col :span="8">
                    <a-card>
                        <a-statistic title="Xe vào xưởng trong kỳ" :value="report.summary.received" />
                    </a-card>
                </a-col>
                <a-col :span="8">
                    <a-card>
                        <a-statistic title="Xe bàn giao trong kỳ" :value="report.summary.returned" />
                    </a-card>
                </a-col>
                <a-col :span="8">
                    <a-card>
                        <a-statistic title="Xe còn trong xưởng cuối kỳ" :value="report.summary.remaining" />
                    </a-card>
                </a-col>
            </a-row>

            <a-row :gutter="16" class="mb-16">
                <a-col :span="8">
                    <a-card title="Xe vào xưởng theo lý do" size="small">
                        <a-table :columns="reasonColumns" :data-source="report.byReason" rowKey="key"
                            :pagination="false" size="small" bordered />
                    </a-card>
                </a-col>
                <a-col :span="16">
                    <a-card title="Theo đơn vị" size="small">
                        <a-table :columns="unitColumns" :data-source="report.byUnit" rowKey="unitName"
                            :pagination="false" size="small" bordered
                            :locale="{ emptyText: 'Không có xe trong kỳ' }" />
                    </a-card>
                </a-col>
            </a-row>

            <a-card title="Chi tiết xe trong kỳ" class="mb-16">
                <a-table :columns="orderColumns" :data-source="report.orders" rowKey="id" bordered size="middle"
                    :pagination="{ pageSize: 10, showSizeChanger: true }" :scroll="{ x: 1300 }"
                    :locale="{ emptyText: 'Không có xe trong kỳ' }">
                    <template #bodyCell="{ column, record }">
                        <template v-if="column.key === 'reason'">
                            <a-tag :color="reasonMap[record.repairReason]?.color">
                                {{ record.reasonLabel }}
                            </a-tag>
                        </template>
                        <template v-if="column.key === 'status'">
                            <a-tag :color="record.status === 'returned' ? 'green' : 'blue'">
                                {{ record.statusLabel }}
                            </a-tag>
                        </template>
                        <template v-if="column.key === 'startTime'">
                            {{ formatDate(record.startTime) }}
                        </template>
                        <template v-if="column.key === 'exitTime'">
                            {{ formatDate(record.exitTime) }}
                        </template>
                        <template v-if="column.key === 'leaderName'">
                            {{ record.leaderName || '—' }}
                        </template>
                    </template>
                </a-table>
            </a-card>

            <a-card title="Vật tư sử dụng trong kỳ">
                <a-table :columns="materialColumns" :data-source="report.materials" rowKey="name" bordered
                    size="middle" :pagination="{ pageSize: 10, hideOnSinglePage: true }"
                    :locale="{ emptyText: 'Không có vật tư được ghi nhận trong kỳ' }" />
            </a-card>
        </template>
    </AdminLayout>
</template>

<script setup>
import { ref, onMounted } from "vue";
import dayjs from "dayjs";
import { message } from "ant-design-vue";
import { FileSearchOutlined, FileExcelOutlined } from "@ant-design/icons-vue";
import AdminLayout from "../../layouts/AdminLayout.vue";
import { formatDate } from "../../helpers/format";
import { reasonMap } from "../../constant/enum";

const range = ref([dayjs().startOf("month"), dayjs()]);
const unitId = ref(null);
const units = ref([]);
const loading = ref(false);
const exporting = ref(false);
const report = ref(null);
const reportParams = ref(null);

const presets = [
    { label: "Tháng này", value: [dayjs().startOf("month"), dayjs()] },
    { label: "Tháng trước", value: [dayjs().subtract(1, "month").startOf("month"), dayjs().subtract(1, "month").endOf("month")] },
    { label: "Quý này", value: [dayjs().month(Math.floor(dayjs().month() / 3) * 3).startOf("month"), dayjs()] },
    { label: "Năm nay", value: [dayjs().startOf("year"), dayjs()] },
];

const reasonColumns = [
    { title: "Lý do", dataIndex: "label" },
    { title: "Số xe", dataIndex: "count", width: 90, align: "right" },
];

const unitColumns = [
    { title: "Đơn vị", dataIndex: "unitName" },
    { title: "Vào xưởng", dataIndex: "received", width: 110, align: "right" },
    { title: "Bàn giao", dataIndex: "returned", width: 110, align: "right" },
    { title: "Còn trong xưởng", dataIndex: "remaining", width: 140, align: "right" },
];

const orderColumns = [
    { title: "Biển số", dataIndex: "licensePlate", width: 120, fixed: "left" },
    { title: "Loại xe", dataIndex: "vehicleType", width: 120 },
    { title: "Đơn vị", dataIndex: "unitName", width: 160 },
    { title: "Lý do", key: "reason", width: 110 },
    { title: "Trạng thái", key: "status", width: 150 },
    { title: "Ngày vào", key: "startTime", width: 170 },
    { title: "Ngày ra", key: "exitTime", width: 170 },
    { title: "Tổ trưởng", key: "leaderName", width: 160 },
    { title: "Người bàn giao", dataIndex: "handoverPerson", width: 150 },
    { title: "Người nhận xe", dataIndex: "receiverPerson", width: 150 },
];

const materialColumns = [
    { title: "Tên vật tư", dataIndex: "name" },
    { title: "Tổng số lượng", dataIndex: "quantity", width: 150, align: "right" },
    { title: "Số phiếu sử dụng", dataIndex: "orderCount", width: 170, align: "right" },
];

const buildParams = () => {
    if (!range.value?.[0] || !range.value?.[1]) return null;

    return {
        startDate: range.value[0].startOf("day").valueOf(),
        endDate: range.value[1].endOf("day").valueOf(),
        unitId: unitId.value || null,
    };
};

const generateReport = async () => {
    const params = buildParams();
    if (!params) return message.warning("Vui lòng chọn khoảng thời gian báo cáo");

    loading.value = true;

    try {
        const res = await window.api.report.get(params);

        if (!res.ok) throw new Error(res.error);

        report.value = res.data;
        reportParams.value = params;
    } catch (err) {
        message.error(err.message);
    } finally {
        loading.value = false;
    }
};

const exportExcel = async () => {
    exporting.value = true;

    try {
        const res = await window.api.report.export({ ...reportParams.value });

        if (!res.ok) throw new Error(res.error);
        if (res.data.canceled) return;

        message.success(`Đã xuất báo cáo: ${res.data.path}`);
    } catch (err) {
        message.error(err.message);
    } finally {
        exporting.value = false;
    }
};

const fetchUnits = async () => {
    const res = await window.api.unit.getAll();

    if (res.ok) units.value = res.data;
};

onMounted(() => {
    fetchUnits();
    generateReport();
});
</script>

<style scoped>
.filter-label {
    margin-bottom: 6px;
    color: #555;
}
</style>
