<template>
    <AdminLayout>
        <div class="container">

            <!-- HEADER -->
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

            <!-- SEARCH -->
            <a-card class="mb-16">
                <a-input-search v-model:value="keyword" placeholder="Tìm theo biển số..." enter-button allow-clear
                    @search="() => fetchData(true)" />
            </a-card>

            <!-- TABLE -->
            <a-table :columns="columns" :data-source="tableData" :pagination="{
                total: total,
                current: pagination.current,
                pageSize: pagination.pageSize,
                showSizeChanger: true,
            }" :loading="loading" rowKey="id" bordered :scroll="{ x: 1000 }" @change="handleChange">

                <template #bodyCell="{ column, record }">

                    <!-- STATUS -->
                    <template v-if="column.key === 'status'">
                        <a-tag :color="statusColor(record.status)">
                            {{ statusLabel(record.status) }}
                        </a-tag>
                    </template>

                    <!-- START TIME -->
                    <template v-if="column.key === 'startTime'">
                        {{ formatDate(record.startTime) }}
                    </template>

                    <!-- REPAIR REASON -->
                    <template v-if="column.key === 'repairReason'">
                        <a-tag :color="reasonMap[record.repairReason]?.color || 'default'">
                            {{ reasonMap[record.repairReason]?.text || record.repairReason }}
                        </a-tag>
                    </template>

                    <!-- ACTION -->
                    <template v-if="column.key === 'action'">
                        <div class="action-wrapper">

                            <a-button type="primary" size="small" @click="goDetail(record.id)">
                                Xem
                            </a-button>

                            <a-button size="small" @click="goEdit(record.id)">
                                Cập nhật
                            </a-button>

                        </div>
                    </template>

                </template>

            </a-table>

        </div>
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

const pagination = ref({
    current: 1,
    pageSize: 10,
})

const sorter = ref({
    field: "startTime",
    order: "desc",
})

/*
|--------------------------------------------------------------------------
| TABLE COLUMNS
|--------------------------------------------------------------------------
*/

const columns = [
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
        responsive: ["md"],
    },
    {
        title: "Thời gian vào",
        dataIndex: "startTime",
        key: "startTime",
        sorter: true,
    },
    {
        title: "Trạng thái",
        dataIndex: "status",
        key: "status",
    },
    {
        title: "Lý do",
        dataIndex: "repairReason",
        key: "repairReason",
        responsive: ["lg"],
    },
    {
        title: "Hành động",
        key: "action",
        width: 200,
    },
]

/*
|--------------------------------------------------------------------------
| STATUS LABEL
|--------------------------------------------------------------------------
*/

const statusLabel = (status) => {

    return REPAIR_STATUS_LABELS[status] || status

}

/*
|--------------------------------------------------------------------------
| STATUS COLOR
|--------------------------------------------------------------------------
*/

const statusColor = (status) => {

    const map = {
        pending_intake: "orange",
        pending: "blue",
        assigned: "cyan",
        repairing: "gold",
        waiting_parts: "purple",
        completed: "green",
        returned: "default",
    }

    return map[status] || "default"

}

/*
|--------------------------------------------------------------------------
| NAVIGATION
|--------------------------------------------------------------------------
*/

const goDetail = (id) => {

    router.push(`/repairs/${id}/detail`)

}

const goEdit = (id) => {

    router.push(`/repairs/${id}/edit`)

}

/*
|--------------------------------------------------------------------------
| FETCH DATA
|--------------------------------------------------------------------------
*/

const fetchData = async (resetPage = false) => {

    if (resetPage) {
        pagination.value.current = 1
    }

    loading.value = true

    try {

        const res = await window.api.repair.list({

            page: pagination.value.current,
            pageSize: pagination.value.pageSize,

            sortField: sorter.value.field,

            sortOrder:
                sorter.value.order === "ascend"
                    ? "asc"
                    : sorter.value.order === "descend"
                        ? "desc"
                        : "desc",

            keyword: keyword.value,

        })

        if (!res.ok) throw new Error(res.error)

        tableData.value = res.data.data
        total.value = res.data.total

    } catch (err) {

        message.error(err.message || "Không tải được dữ liệu")

    }

    loading.value = false

}

/*
|--------------------------------------------------------------------------
| TABLE CHANGE
|--------------------------------------------------------------------------
*/

const handleChange = (pag, filters, sort) => {

    pagination.value.current = pag.current
    pagination.value.pageSize = pag.pageSize

    if (sort.field) {

        sorter.value.field = sort.field
        sorter.value.order = sort.order

    }

    fetchData()

}

onMounted(fetchData)

</script>

<style scoped>
.container {
    padding: 20px;
}

.top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
}

.title {
    font-size: 22px;
    font-weight: 600;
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