<template>
    <AdminLayout>
        <div class="container">

            <!-- HEADER -->
            <div class="top">
                <div>
                    <h1 class="title">Đơn vị</h1>
                    <p class="subtitle">
                        Danh sách đơn vị quản lý xe
                    </p>
                </div>

                <router-link to="/units/create">
                    <a-button type="primary">
                        + Thêm đơn vị
                    </a-button>
                </router-link>
            </div>

            <!-- SEARCH -->
            <a-card class="mb-16">
                <a-input-search v-model:value="keyword" placeholder="Tìm đơn vị..." enter-button allow-clear
                    @search="fetchData" />
            </a-card>

            <!-- TABLE -->
            <a-table :columns="columns" :data-source="tableData" :pagination="{
                total: total,
                current: pagination.current,
                pageSize: pagination.pageSize,
                showSizeChanger: true
            }" :loading="loading" rowKey="id" bordered @change="handleChange">

                <template #bodyCell="{ column, record }">

                    <!-- CREATED -->
                    <template v-if="column.key === 'createdAt'">
                        {{ formatDate(record.createdAt) }}
                    </template>

                    <!-- ACTION -->
                    <template v-if="column.key === 'action'">
                        <div class="action-wrapper">

                            <a-button size="small" @click="goEdit(record.id)">
                                Sửa
                            </a-button>

                            <a-popconfirm title="Xóa đơn vị?" ok-text="Xóa" cancel-text="Hủy"
                                @confirm="deleteUnit(record.id)">
                                <a-button danger size="small">
                                    Xóa
                                </a-button>
                            </a-popconfirm>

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
import { formatDate } from "../../helpers/format"

const router = useRouter()

const loading = ref(false)
const tableData = ref([])
const total = ref(0)

const keyword = ref("")

const pagination = ref({
    current: 1,
    pageSize: 10
})

const sorter = ref({
    field: "createdAt",
    order: "desc"
})

const columns = [
    {
        title: "ID",
        dataIndex: "id",
        sorter: true,
        width: 80
    },
    {
        title: "Tên đơn vị",
        dataIndex: "name",
        sorter: true
    },
    {
        title: "Ngày tạo",
        dataIndex: "createdAt",
        key: "createdAt",
        sorter: true
    },
    {
        title: "Hành động",
        key: "action",
        width: 160
    }
]

const fetchData = async () => {
    loading.value = true

    try {

        const res = await window.api.unit.list({
            page: pagination.value.current,
            pageSize: pagination.value.pageSize,
            sortField: sorter.value.field,
            sortOrder: sorter.value.order === "ascend" ? "asc" : "desc",
            keyword: keyword.value
        })

        if (!res.ok) throw new Error(res.error)

        tableData.value = res.data.data
        total.value = res.data.total

    } catch (err) {
        message.error(err.message || "Không tải được dữ liệu")
    }

    loading.value = false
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

const goEdit = (id) => {
    router.push(`/units/${id}/edit`)
}

const deleteUnit = async (id) => {

    try {

        const res = await window.api.unit.delete(id)

        if (!res.ok) throw new Error(res.error)

        message.success("Xóa thành công")

        fetchData()

    } catch (err) {
        message.error(err.message)
    }
}

onMounted(fetchData)
</script>

<style scoped>
.container {
    padding: 16px;
}

.top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
}

.title {
    font-size: 20px;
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