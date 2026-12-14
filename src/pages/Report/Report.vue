<template>
    <AdminLayout>
        <PageHeader title="Báo cáo thống kê" subtitle="Thống kê xe ra vào xưởng và vật tư sử dụng theo khoảng thời gian">
            <template #extra>
                <a-button :loading="exporting" :disabled="!report" @click="exportExcel">
                    <template #icon>
                        <FileExcelOutlined />
                    </template>
                    Xuất Excel
                </a-button>
            </template>
        </PageHeader>

        <a-card class="mb-16">
            <div class="report-filter">
                <div class="report-filter__field">
                    <label class="report-filter__label">Khoảng thời gian</label>
                    <a-range-picker v-model:value="range" class="toolbar__range" format="DD/MM/YYYY"
                        :placeholder="['Từ ngày', 'Đến ngày']" :presets="presets" :allow-clear="false" />
                </div>

                <div class="report-filter__field">
                    <label class="report-filter__label">Đơn vị</label>
                    <a-select v-model:value="unitId" class="toolbar__select" placeholder="Tất cả đơn vị" allow-clear
                        show-search option-filter-prop="label">
                        <a-select-option v-for="u in units" :key="u.id" :value="u.id" :label="u.name">
                            {{ u.name }}
                        </a-select-option>
                    </a-select>
                </div>

                <a-button type="primary" :loading="loading" @click="generateReport">
                    <template #icon>
                        <FileSearchOutlined />
                    </template>
                    Xem báo cáo
                </a-button>

                <span v-if="periodLabel" class="report-filter__period">
                    Đang xem: <strong>{{ periodLabel }}</strong>
                </span>
            </div>
        </a-card>

        <a-card v-if="!report && !loading">
            <a-empty description="Chọn khoảng thời gian rồi bấm &quot;Xem báo cáo&quot;" />
        </a-card>

        <a-skeleton v-if="!report && loading" active :paragraph="{ rows: 8 }" />

        <div v-if="report" class="section-stack">
            <a-row :gutter="[16, 16]">
                <a-col v-for="tile in summaryTiles" :key="tile.key" :xs="24" :md="8">
                    <div class="summary-tile" :style="{ borderTopColor: tile.color }">
                        <div class="summary-tile__label">{{ tile.label }}</div>
                        <div class="summary-tile__value">{{ report.summary[tile.key] }}</div>
                        <div class="summary-tile__hint">{{ tile.hint }}</div>
                    </div>
                </a-col>
            </a-row>

            <a-row :gutter="[16, 16]">
                <a-col :xs="24" :xl="8">
                    <a-card title="Xe vào xưởng theo lý do" class="full-height">
                        <a-table :columns="reasonColumns" :data-source="report.byReason" rowKey="key"
                            :pagination="false" size="small">
                            <template #bodyCell="{ column, record }">
                                <template v-if="column.key === 'label'">
                                    <ReasonTag :reason="record.key" />
                                </template>
                            </template>
                        </a-table>
                    </a-card>
                </a-col>
                <a-col :xs="24" :xl="16">
                    <a-card title="Theo đơn vị" class="full-height">
                        <a-table :columns="unitColumns" :data-source="report.byUnit" rowKey="unitName"
                            :pagination="false" size="small" :locale="{ emptyText: 'Không có xe trong kỳ' }" />
                    </a-card>
                </a-col>
            </a-row>

            <a-card title="Chi tiết xe trong kỳ">
                <a-table :columns="orderColumns" :data-source="report.orders" rowKey="id" size="middle"
                    :pagination="{ pageSize: 10, showSizeChanger: true, showTotal: (t) => `Tổng ${t} xe` }"
                    :scroll="{ x: 1300 }" :locale="{ emptyText: 'Không có xe trong kỳ' }">
                    <template #bodyCell="{ column, record }">
                        <template v-if="column.key === 'licensePlate'">
                            <span class="plate">{{ record.licensePlate }}</span>
                        </template>
                        <template v-else-if="column.key === 'reason'">
                            <ReasonTag :reason="record.repairReason" />
                        </template>
                        <template v-else-if="column.key === 'status'">
                            <StatusTag :status="record.status" />
                        </template>
                        <template v-else-if="column.key === 'startTime'">
                            {{ formatDate(record.startTime) }}
                        </template>
                        <template v-else-if="column.key === 'exitTime'">
                            {{ formatDate(record.exitTime) }}
                        </template>
                        <template v-else-if="column.key === 'leaderName'">
                            {{ record.leaderName || "—" }}
                        </template>
                    </template>
                </a-table>
            </a-card>

            <a-card title="Vật tư sử dụng trong kỳ">
                <a-table :columns="materialColumns" :data-source="report.materials" rowKey="name" size="middle"
                    :pagination="{ pageSize: 10, hideOnSinglePage: true }"
                    :locale="{ emptyText: 'Không có vật tư được ghi nhận trong kỳ' }" />
            </a-card>
        </div>
    </AdminLayout>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from "vue";
import dayjs, { type Dayjs } from "dayjs";
import { message, type TableColumnsType } from "ant-design-vue";
import { FileSearchOutlined, FileExcelOutlined } from "@ant-design/icons-vue";
import AdminLayout from "../../layouts/AdminLayout.vue";
import PageHeader from "../../components/PageHeader.vue";
import StatusTag from "../../components/StatusTag.vue";
import ReasonTag from "../../components/ReasonTag.vue";
import { formatDate } from "../../helpers/format.js";
import { errorMessage } from "../../helpers/error.ts";
import type { ChannelResult, ReportParams } from "../../shared/ipcContract.ts";

type Report = ChannelResult<"report:get">;

const range = ref<[Dayjs, Dayjs]>([dayjs().startOf("month"), dayjs()]);
const unitId = ref<number>();
const units = ref<ChannelResult<"unit:getAll">>([]);
const loading = ref(false);
const exporting = ref(false);
const report = ref<Report | null>(null);
const reportParams = ref<ReportParams | null>(null);

const presets: { label: string; value: [Dayjs, Dayjs] }[] = [
    { label: "Tháng này", value: [dayjs().startOf("month"), dayjs()] },
    { label: "Tháng trước", value: [dayjs().subtract(1, "month").startOf("month"), dayjs().subtract(1, "month").endOf("month")] },
    { label: "Quý này", value: [dayjs().month(Math.floor(dayjs().month() / 3) * 3).startOf("month"), dayjs()] },
    { label: "Năm nay", value: [dayjs().startOf("year"), dayjs()] },
];

const summaryTiles: { key: keyof Report["summary"]; label: string; hint: string; color: string }[] = [
    { key: "received", label: "Xe vào xưởng trong kỳ", hint: "Có mặt trong xưởng ít nhất một lúc trong kỳ", color: "#556b2f" },
    { key: "returned", label: "Xe bàn giao trong kỳ", hint: "Đã xuất xưởng trong khoảng thời gian này", color: "#2f8a3e" },
    { key: "remaining", label: "Xe còn trong xưởng cuối kỳ", hint: "Chưa bàn giao tại ngày cuối của kỳ", color: "#c96a00" },
];

const periodLabel = computed(() => {
    const params = reportParams.value;
    if (!params) return "";
    const from = dayjs(params.startDate).format("DD/MM/YYYY");
    const to = dayjs(params.endDate).format("DD/MM/YYYY");
    const unit = units.value.find((u) => u.id === params.unitId)?.name;
    return `${from} – ${to}${unit ? ` · ${unit}` : ""}`;
});

const reasonColumns: TableColumnsType<Report["byReason"][number]> = [
    { title: "Lý do", dataIndex: "label", key: "label" },
    { title: "Số xe", dataIndex: "count", width: 90, align: "right" },
];

const unitColumns: TableColumnsType<Report["byUnit"][number]> = [
    { title: "Đơn vị", dataIndex: "unitName" },
    { title: "Vào xưởng", dataIndex: "received", width: 110, align: "right" },
    { title: "Bàn giao", dataIndex: "returned", width: 110, align: "right" },
    { title: "Còn trong xưởng", dataIndex: "remaining", width: 140, align: "right" },
];

const orderColumns: TableColumnsType<Report["orders"][number]> = [
    { title: "Biển số", dataIndex: "licensePlate", key: "licensePlate", width: 130, fixed: "left" },
    { title: "Loại xe", dataIndex: "vehicleType", width: 120 },
    { title: "Đơn vị", dataIndex: "unitName", width: 160 },
    { title: "Lý do", key: "reason", width: 110 },
    { title: "Trạng thái", key: "status", width: 150 },
    { title: "Ngày vào", key: "startTime", width: 170 },
    { title: "Ngày ra", key: "exitTime", width: 170 },
    { title: "Phụ trách", key: "leaderName", width: 160 },
    { title: "Người bàn giao", dataIndex: "handoverPerson", width: 150 },
    { title: "Người nhận xe", dataIndex: "receiverPerson", width: 150 },
];

const materialColumns: TableColumnsType<Report["materials"][number]> = [
    { title: "Tên vật tư", dataIndex: "name" },
    { title: "Tổng số lượng", dataIndex: "quantity", width: 150, align: "right" },
    { title: "Số phiếu sử dụng", dataIndex: "orderCount", width: 170, align: "right" },
];

const buildParams = (): ReportParams | null => {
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
        message.error(errorMessage(err));
    } finally {
        loading.value = false;
    }
};

const exportExcel = async () => {
    const params = reportParams.value;
    if (!params) return;

    exporting.value = true;

    try {
        const res = await window.api.report.export({ ...params });

        if (!res.ok) throw new Error(res.error);
        if ("canceled" in res.data) return;

        message.success(`Đã xuất báo cáo: ${res.data.path}`);
    } catch (err) {
        message.error(errorMessage(err));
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
.mb-16 {
    margin-bottom: 16px;
}

.report-filter {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: 16px;
}

.report-filter__field {
    display: flex;
    flex-direction: column;
    gap: 6px;
}

.report-filter__label {
    color: var(--text-secondary);
    font-size: 13px;
    font-weight: 500;
}

.report-filter__period {
    margin-left: auto;
    color: var(--text-secondary);
}

.summary-tile {
    height: 100%;
    padding: 18px 20px;
    border: 1px solid var(--border);
    border-top: 3px solid;
    border-radius: 10px;
    background: var(--surface);
}

.summary-tile__label {
    color: var(--text-secondary);
    font-weight: 500;
}

.summary-tile__value {
    margin: 4px 0;
    font-size: 30px;
    font-weight: 700;
    line-height: 1.2;
    font-variant-numeric: tabular-nums;
}

.summary-tile__hint {
    color: var(--text-tertiary);
    font-size: 12px;
}

.full-height {
    height: 100%;
}
</style>
