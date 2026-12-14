<template>
    <AdminLayout>
        <PageHeader title="Xe trong xưởng" subtitle="Các xe đang được tiếp nhận, sửa chữa hoặc chờ bàn giao">
            <template #extra>
                <a-button type="primary" @click="router.push('/repairs/create')">
                    <template #icon>
                        <PlusOutlined />
                    </template>
                    Tiếp nhận xe
                </a-button>
            </template>
        </PageHeader>

        <a-card>
            <div class="toolbar">
                <a-input-search v-model:value="keyword" class="toolbar__search" placeholder="Tìm theo biển số"
                    allow-clear @search="() => fetchData(true)" />

                <a-select v-model:value="filterStatus" class="toolbar__select" placeholder="Tất cả trạng thái"
                    allow-clear @change="() => fetchData(true)">
                    <a-select-option v-for="status in ACTIVE_REPAIR_STATUSES" :key="status" :value="status">
                        {{ REPAIR_STATUS_LABELS[status] }}
                    </a-select-option>
                </a-select>

                <a-select v-model:value="filterUnit" class="toolbar__select" placeholder="Tất cả đơn vị" allow-clear
                    show-search option-filter-prop="label" @change="() => fetchData(true)">
                    <a-select-option v-for="u in units" :key="u.id" :value="u.id" :label="u.name">
                        {{ u.name }}
                    </a-select-option>
                </a-select>
            </div>

            <a-table :columns="columns" :data-source="tableData" :pagination="paginationConfig(total, pagination)"
                :loading="loading" rowKey="id" :scroll="{ x: 1080 }" @change="handleChange"
                :locale="{ emptyText: 'Không có xe nào phù hợp' }">

                <template #bodyCell="{ column, record }">
                    <template v-if="column.key === 'licensePlate'">
                        <span class="plate">{{ record.licensePlate }}</span>
                    </template>

                    <template v-else-if="column.key === 'startTime'">
                        {{ formatDate(record.startTime) }}
                    </template>

                    <template v-else-if="column.key === 'status'">
                        <StatusTag :status="record.status" />
                    </template>

                    <template v-else-if="column.key === 'repairReason'">
                        <ReasonTag :reason="record.repairReason" />
                    </template>

                    <template v-else-if="column.key === 'leaderName'">
                        <span v-if="record.leaderName">{{ record.leaderName }}</span>
                        <span v-else class="muted">Chưa phân công</span>
                    </template>

                    <template v-else-if="column.key === 'action'">
                        <div class="table-actions">
                            <a-button v-if="record.status === 'completed'" type="primary" size="small"
                                @click="router.push(`/repairs/${record.id}/done`)">
                                <template #icon>
                                    <ExportOutlined />
                                </template>
                                Bàn giao
                            </a-button>

                            <a-button v-else type="link" size="small" @click="router.push(`/repairs/${record.id}`)">
                                <template #icon>
                                    <EditOutlined />
                                </template>
                                Cập nhật
                            </a-button>
                        </div>
                    </template>
                </template>
            </a-table>
        </a-card>
    </AdminLayout>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { message } from "ant-design-vue";
import { useRouter } from "vue-router";
import { PlusOutlined, EditOutlined, ExportOutlined } from "@ant-design/icons-vue";
import AdminLayout from "../../layouts/AdminLayout.vue";
import PageHeader from "../../components/PageHeader.vue";
import StatusTag from "../../components/StatusTag.vue";
import ReasonTag from "../../components/ReasonTag.vue";
import { ACTIVE_REPAIR_STATUSES, REPAIR_STATUS_LABELS } from "../../constant/enum.js";
import { formatDate } from "../../helpers/format.js";
import { applyTableChange, paginationConfig, toSortOrder, type SortState } from "../../helpers/table.ts";
import { errorMessage } from "../../helpers/error.ts";
import type { ChannelResult, RepairStatus } from "../../shared/ipcContract.ts";
import type { TableColumnsType, TableProps } from "ant-design-vue";

const router = useRouter();

const loading = ref(false);
const tableData = ref<ChannelResult<"repair:list">["data"]>([]);
const total = ref(0);
const keyword = ref("");
const filterStatus = ref<RepairStatus>();
const filterUnit = ref<number>();
const units = ref<ChannelResult<"unit:getAll">>([]);

const pagination = ref({ current: 1, pageSize: 10 });
const sorter = ref<SortState>({ field: "startTime", order: "descend" });

const columns: TableColumnsType = [
    { title: "Biển số", dataIndex: "licensePlate", key: "licensePlate", width: 120 },
    { title: "Loại xe", dataIndex: "vehicleType", key: "vehicleType", ellipsis: true },
    { title: "Đơn vị", dataIndex: "unitName", key: "unitName", width: 150, ellipsis: true },
    { title: "Lý do", dataIndex: "repairReason", key: "repairReason", width: 100 },
    { title: "Thời gian vào", dataIndex: "startTime", key: "startTime", sorter: true, defaultSortOrder: "descend", width: 160 },
    { title: "Trạng thái", dataIndex: "status", key: "status", width: 140 },
    { title: "Phụ trách", dataIndex: "leaderName", key: "leaderName", width: 160, ellipsis: true },
    { title: "", key: "action", width: 120, fixed: "right" },
];

const fetchData = async (resetPage = false) => {
    if (resetPage) pagination.value.current = 1;
    loading.value = true;

    try {
        const res = await window.api.repair.list({
            page: pagination.value.current,
            pageSize: pagination.value.pageSize,
            sortField: sorter.value.field,
            sortOrder: toSortOrder(sorter.value.order),
            keyword: keyword.value,
            status: filterStatus.value || "dashboard",
            unitId: filterUnit.value,
        });

        if (!res.ok) throw new Error(res.error);

        tableData.value = res.data.data;
        total.value = res.data.total;
    } catch (err) {
        message.error(errorMessage(err, "Không tải được dữ liệu"));
    } finally {
        loading.value = false;
    }
};

const handleChange: TableProps["onChange"] = (pag, _filters, sort) => {
    applyTableChange(pagination.value, sorter.value, pag, sort);

    fetchData();
};

onMounted(async () => {
    fetchData();
    const res = await window.api.unit.getAll();
    if (res.ok) units.value = res.data;
});
</script>
