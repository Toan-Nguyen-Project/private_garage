<template>
    <AdminLayout>
        <div class="top">
            <div>
                <h1 class="title">Xe Trong Xưởng</h1>
                <p class="subtitle">
                    Danh sách xe đang sửa chữa trong garage
                </p>
            </div>

            <router-link to="/repairs/create">
                <a-button type="primary">
                    + Tiếp nhận xe
                </a-button>
            </router-link>
        </div>

        <a-card class="mb-16">
            <a-row :gutter="16">
                <a-col :span="8">
                    <a-input-search v-model:value="keyword" placeholder="Tìm biển số..." enter-button allow-clear
                        @search="() => fetchData(true)" />
                </a-col>
                <a-col :span="6">
                    <a-select v-model:value="filterStatus" placeholder="Trạng thái" style="width: 100%" allow-clear
                        @change="() => fetchData(true)">
                        <template v-for="(label, value) in REPAIR_STATUS_LABELS" :key="value">
                            <a-select-option v-if="value !== 'returned'" :value="value">
                                {{ label }}
                            </a-select-option>
                        </template>
                    </a-select>
                </a-col>
                <a-col :span="6">
                    <a-select v-model:value="filterUnit" placeholder="Đơn vị" style="width: 100%" allow-clear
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
        }" :loading="loading" rowKey="id" bordered :scroll="{ x: 1000 }" @change="handleChange">

            <template #bodyCell="{ column, record }">
                <template v-if="column.key === 'status'">
                    <a-tag :color="statusColor(record.status)">
                        {{ statusLabel(record.status) }}
                    </a-tag>
                </template>

                <template v-if="column.key === 'startTime'">
                    <span style="font-weight: 500; color: #1890ff">
                        {{ formatDate(record.startTime) }}
                    </span>
                </template>

                <template v-if="column.key === 'repairReason'">
                    <a-tag :color="reasonMap[record.repairReason]?.color || 'default'">
                        {{ reasonMap[record.repairReason]?.text || record.repairReason }}
                    </a-tag>
                </template>

                <template v-else-if="column.key === 'leaderName'">
                    <span v-if="record.leaderName">
                        <user-outlined /> {{ record.leaderName }}
                    </span>
                    <a-tag v-else color="default" style="font-style: italic; opacity: 0.6;">
                        Chưa phân công
                    </a-tag>
                </template>

                <!-- ACTION -->
                <template v-if="column.key === 'action'">
                    <div class="action-wrapper">
                        <a-button v-if="record.status === 'returned'" type="default" size="small"
                            @click="goDetail(record)">
                            Xem chi tiết
                        </a-button>

                        <a-button v-else-if="record.status === 'completed'" type="primary" size="small"
                            @click="goHandover(record.id)">
                            Bàn giao
                        </a-button>

                        <a-button v-else type="default" size="small" @click="goDetail(record)">
                            Cập nhật
                        </a-button>
                    </div>
                </template>

            </template>

        </a-table>
    </AdminLayout>
</template>

<script setup>
import AdminLayout from "../../layouts/AdminLayout.vue"

import { ref, onMounted } from "vue"
import { message } from "ant-design-vue"
import { useRouter } from "vue-router"

import { reasonMap, REPAIR_STATUS_LABELS } from "../../constant/enum"
import { formatDate } from "../../helpers/format"

const router = useRouter()

const loading = ref(false)
const tableData = ref([])
const total = ref(0)
const keyword = ref("")
const filterStatus = ref(null)
const filterUnit = ref(null)
const units = ref([])

const pagination = ref({
    current: 1,
    pageSize: 10,
})

const sorter = ref({
    field: "startTime",
    order: "desc",
})

const columns = [
    {
        title: "Thời gian vào",
        dataIndex: "startTime",
        key: "startTime",
        sorter: true,
        width: 170,
    },
    {
        title: "Biển số",
        dataIndex: "licensePlate",
        key: "licensePlate",
        sorter: true,
    },
    {
        title: "Loại xe",
        dataIndex: "vehicleType",
        key: "vehicleType",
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
        width: 150,
    },
    {
        title: "Người phụ trách",
        dataIndex: "leaderName",
        key: "leaderName",
    },
    {
        title: "Hành động",
        key: "action",
        width: 120,
        fixed: 'right',
    },
]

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

const goDetail = (record) => {
    if (!record.id) {
        console.error("Lỗi: Record không có trường 'id'. Hãy kiểm tra lại cột ID trong Table.");
        return;
    }

    if (record.status === 'returned') {
        router.push(`/repairs/${record.id}/view`);
    } else {
        router.push(`/repairs/${record.id}`);
    }
}

const goHandover = (id) => {
    router.push(`/repairs/${id}/done`)
}

const fetchData = async (resetPage = false) => {
    if (resetPage) pagination.value.current = 1
    loading.value = true
    try {
        const res = await window.api.repair.list({
            page: pagination.value.current,
            pageSize: pagination.value.pageSize,
            sortField: sorter.value.field,
            sortOrder: sorter.value.order === "ascend" ? "asc" : "desc",
            keyword: keyword.value,
            status: filterStatus.value || "dashboard",
            unitId: filterUnit.value
        })
        if (!res.ok) throw new Error(res.error)
        tableData.value = res.data.data
        total.value = res.data.total
    } catch (err) {
        message.error(err.message || "Lỗi tải dữ liệu")
    } finally {
        loading.value = false
    }
}

const handleChange = (pag, filters, sort) => {

    pagination.value.current = pag.current
    pagination.value.pageSize = pag.pageSize

    if (sort.field) {

        sorter.value.field = sort.field
        sorter.value.order = sort.order

    }

    fetchData()

}

onMounted(async () => {
    fetchData()
    const res = await window.api.unit.getAll()
    if (res.ok) units.value = res.data
})

</script>

<style scoped>
.top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
}

.title {
    font-size: 24px;
    font-weight: 700;
    margin-bottom: 4px;
}

.subtitle {
    color: #888;
}

.mb-16 {
    margin-bottom: 16px;
}

.action-wrapper {
    display: flex;
    gap: 8px;
}
</style>