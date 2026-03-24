<template>
    <AdminLayout>
        <div class="top">
            <div>
                <h1 class="title">Lịch Sử Bàn Giao</h1>
                <p class="subtitle">Danh sách xe đã hoàn thành sửa chữa và xuất xưởng</p>
            </div>
        </div>

        <a-card class="mb-16">
            <a-row :gutter="16">
                <a-col :span="6">
                    <a-input-search v-model:value="keyword" placeholder="Tìm biển số, loại xe..." enter-button
                        allow-clear @search="() => fetchData(true)" />
                </a-col>

                <a-col :span="10">
                    <a-range-picker v-model:value="dateRange" style="width: 100%"
                        :placeholder="['Từ ngày nhập/xuất', 'Đến ngày']" @change="() => fetchData(true)" />
                </a-col>

                <a-col :span="8">
                    <a-select v-model:value="filterUnit" placeholder="Lọc theo đơn vị" style="width: 100%" allow-clear
                        show-search option-filter-prop="label" @change="() => fetchData(true)">
                        <a-select-option v-for="u in units" :key="u.id" :value="u.id" :label="u.name">
                            {{ u.name }}
                        </a-select-option>
                    </a-select>
                </a-col>
            </a-row>
        </a-card>

        <a-table :columns="columns" :data-source="tableData" :pagination="{
            total: total,
            current: pagination.current,
            pageSize: pagination.pageSize,
            showSizeChanger: true,
        }" :loading="loading" rowKey="id" bordered :scroll="{ x: 1200 }" @change="handleChange">

            <template #bodyCell="{ column, record }">
                <template v-if="column.key === 'exitTime'">
                    <span style="font-weight: 500; color: #1890ff">
                        {{ formatDate(record.exitTime) }}
                    </span>
                </template>

                <template v-if="column.key === 'status'">
                    <a-tag color="green">Đã bàn giao</a-tag>
                </template>

                <template v-if="column.key === 'handoverPerson'">
                    {{ record.handoverPerson || '—' }}
                </template>

                <template v-if="column.key === 'receiverPerson'">
                    {{ record.receiverPerson || '—' }}
                </template>

                <template v-if="column.key === 'action'">
                    <div class="action-wrapper">
                        <a-button type="default" size="small" @click="goDetail(record)">
                            Xem chi tiết
                        </a-button>
                    </div>
                </template>
            </template>
        </a-table>
    </AdminLayout>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { message } from "ant-design-vue";
import AdminLayout from "../../layouts/AdminLayout.vue";
import { formatDate } from "../../helpers/format";

const router = useRouter();
const loading = ref(false);
const tableData = ref([]);
const total = ref(0);
const keyword = ref("");
const filterUnit = ref(null);
const units = ref([]);
const dateRange = ref([]);

const pagination = ref({
    current: 1,
    pageSize: 10,
});

const sorter = ref({
    field: "exitTime",
    order: "desc",
});

const columns = [
    {
        title: "Thời gian bàn giao",
        dataIndex: "exitTime",
        key: "exitTime",
        sorter: true,
        width: 170,
    },
    {
        title: "Biển số",
        dataIndex: "licensePlate",
        key: "licensePlate",
        sorter: true,
        width: 120,
    },
    {
        title: "Loại xe",
        dataIndex: "vehicleType",
        key: "vehicleType",
        width: 120,
    },
    {
        title: "Đơn vị",
        dataIndex: "unitName",
        key: "unitName",
    },
    {
        title: "Trạng thái",
        dataIndex: "status",
        key: "status",
        width: 130,
        align: 'center'
    },
    {
        title: "Người giao xe",
        dataIndex: "handoverPerson",
        key: "handoverPerson",
    },
    {
        title: "Người nhận xe",
        dataIndex: "receiverPerson",
        key: "receiverPerson",
    },
    {
        title: "Hành động",
        key: "action",
        width: 110,
        fixed: 'right',
        align: 'center'
    },
];

const goDetail = (record) => {
    router.push(`/repairs/${record.id}/view`);
};

const fetchData = async (resetPage = false) => {
    if (resetPage) pagination.value.current = 1;
    loading.value = true;
    try {
        const startDate = dateRange.value?.[0] ? dateRange.value[0].startOf('day').valueOf() : null;
        const endDate = dateRange.value?.[1] ? dateRange.value[1].endOf('day').valueOf() : null;

        const res = await window.api.repair.list({
            page: pagination.value.current,
            pageSize: pagination.value.pageSize,
            sortField: sorter.value.field,
            sortOrder: sorter.value.order === "ascend" ? "asc" : "desc",
            keyword: keyword.value,
            status: 'returned',
            unitId: filterUnit.value,
            startDate,
            endDate
        });

        if (!res.ok) throw new Error(res.error);
        tableData.value = res.data.data;
        total.value = res.data.total;
    } catch (err) {
        message.error(err.message || "Lỗi tải lịch sử");
    } finally {
        loading.value = false;
    }
};

const handleChange = (pag, filters, sort) => {
    pagination.value.current = pag.current;
    pagination.value.pageSize = pag.pageSize;
    if (sort.field) {
        sorter.value.field = sort.field;
        sorter.value.order = sort.order;
    }
    fetchData();
};

onMounted(async () => {
    fetchData();
    const res = await window.api.unit.getAll();
    if (res.ok) units.value = res.data;
});
</script>

<style scoped>
.top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
}

.title {
    font-size: 24px;
    font-weight: 700;
    margin-bottom: 4px;
}

.subtitle {
    color: #666;
    margin-bottom: 0;
}

.mb-16 {
    margin-bottom: 16px;
}

.action-wrapper {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 8px;
    width: 100%;
}
</style>