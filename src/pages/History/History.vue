<template>
    <AdminLayout>
        <PageHeader title="Lịch sử bàn giao" subtitle="Các xe đã sửa chữa xong và bàn giao cho đơn vị" />

        <a-card>
            <div class="toolbar">
                <a-input-search v-model:value="keyword" class="toolbar__search" placeholder="Tìm theo biển số"
                    allow-clear @search="() => fetchData(true)" />

                <a-range-picker v-model:value="dateRange" class="toolbar__range" format="DD/MM/YYYY"
                    :placeholder="['Bàn giao từ ngày', 'Đến ngày']" @change="() => fetchData(true)" />

                <a-select v-model:value="filterUnit" class="toolbar__select" placeholder="Tất cả đơn vị" allow-clear
                    show-search option-filter-prop="label" @change="() => fetchData(true)">
                    <a-select-option v-for="u in units" :key="u.id" :value="u.id" :label="u.name">
                        {{ u.name }}
                    </a-select-option>
                </a-select>
            </div>

            <a-table :columns="columns" :data-source="tableData" :pagination="paginationConfig(total, pagination)"
                :loading="loading" rowKey="id" :scroll="{ x: 960 }" @change="handleChange"
                :locale="{ emptyText: 'Không có xe nào phù hợp' }">

                <template #bodyCell="{ column, record }">
                    <template v-if="column.key === 'licensePlate'">
                        <span class="plate">{{ record.licensePlate }}</span>
                    </template>

                    <template v-else-if="column.key === 'exitTime'">
                        {{ formatDate(record.exitTime) }}
                    </template>

                    <template v-else-if="column.key === 'handoverPerson'">
                        {{ record.handoverPerson || "—" }}
                    </template>

                    <template v-else-if="column.key === 'receiverPerson'">
                        {{ record.receiverPerson || "—" }}
                    </template>

                    <template v-else-if="column.key === 'action'">
                        <a-button type="link" size="small" @click="router.push(`/repairs/${record.id}/view`)">
                            <template #icon>
                                <EyeOutlined />
                            </template>
                            Xem hồ sơ
                        </a-button>
                    </template>
                </template>
            </a-table>
        </a-card>
    </AdminLayout>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { message } from "ant-design-vue";
import { EyeOutlined } from "@ant-design/icons-vue";
import AdminLayout from "../../layouts/AdminLayout.vue";
import PageHeader from "../../components/PageHeader.vue";
import { formatDate } from "../../helpers/format.js";
import { applyTableChange, paginationConfig, toSortOrder, type SortState } from "../../helpers/table.ts";
import { errorMessage } from "../../helpers/error.ts";
import type { ChannelResult } from "../../shared/ipcContract.ts";
import type { Dayjs } from "dayjs";
import type { TableColumnsType, TableProps } from "ant-design-vue";

const router = useRouter();
const loading = ref(false);
const tableData = ref<ChannelResult<"repair:list">["data"]>([]);
const total = ref(0);
const keyword = ref("");
const filterUnit = ref<number>();
const units = ref<ChannelResult<"unit:getAll">>([]);
const dateRange = ref<[Dayjs, Dayjs]>();

const pagination = ref({ current: 1, pageSize: 10 });
const sorter = ref<SortState>({ field: "exitTime", order: "descend" });

const columns: TableColumnsType = [
    { title: "Biển số", dataIndex: "licensePlate", key: "licensePlate", width: 140 },
    { title: "Loại xe", dataIndex: "vehicleType", key: "vehicleType", width: 140 },
    { title: "Đơn vị", dataIndex: "unitName", key: "unitName" },
    { title: "Thời gian bàn giao", dataIndex: "exitTime", key: "exitTime", sorter: true, defaultSortOrder: "descend", width: 190 },
    { title: "Người giao xe", dataIndex: "handoverPerson", key: "handoverPerson" },
    { title: "Người nhận xe", dataIndex: "receiverPerson", key: "receiverPerson" },
    { title: "", key: "action", width: 130, fixed: "right" },
];

const fetchData = async (resetPage = false) => {
    if (resetPage) pagination.value.current = 1;
    loading.value = true;

    try {
        const startDate = dateRange.value?.[0] ? dateRange.value[0].startOf("day").valueOf() : null;
        const endDate = dateRange.value?.[1] ? dateRange.value[1].endOf("day").valueOf() : null;

        const res = await window.api.repair.list({
            page: pagination.value.current,
            pageSize: pagination.value.pageSize,
            sortField: sorter.value.field,
            sortOrder: toSortOrder(sorter.value.order),
            keyword: keyword.value,
            status: "returned",
            unitId: filterUnit.value,
            startDate,
            endDate,
        });

        if (!res.ok) throw new Error(res.error);

        tableData.value = res.data.data;
        total.value = res.data.total;
    } catch (err) {
        message.error(errorMessage(err, "Không tải được lịch sử"));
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
