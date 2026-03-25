<template>
    <AdminLayout>
            <!-- HEADER -->
            <div class="top">
                <div>
                    <h1 class="title">Danh Sách Xe</h1>
                    <p class="subtitle">
                        Quản lý xe trong hệ thống garage
                    </p>
                </div>

                <router-link to="/vehicles/create">
                    <a-button type="primary">
                        + Thêm xe mới
                    </a-button>
                </router-link>
            </div>

            <!-- SEARCH -->
            <a-card class="mb-16">
                <a-input-search v-model:value="keyword" placeholder="Tìm theo biển số..." enter-button allow-clear
                    @search="fetchData" />
            </a-card>

            <!-- TABLE -->
            <a-table :columns="columns" :data-source="tableData" :pagination="{
                total: total,
                current: pagination.current,
                pageSize: pagination.pageSize,
                showSizeChanger: true,
            }" :loading="loading" rowKey="id" bordered @change="handleChange">
                <template #bodyCell="{ column, record }">

                    <template v-if="column.key === 'createdAt'">
                        {{ formatDate(record.createdAt) }}
                    </template>

                    <template v-if="column.key === 'action'">
                        <div class="action-wrapper">
                            <a-button type="primary" size="small" @click="goEdit(record.id)">
                                Sửa
                            </a-button>

                            <a-popconfirm title="Bạn chắc chắn muốn xoá xe này?" ok-text="Xoá" cancel-text="Huỷ"
                                ok-type="danger" @confirm="handleDelete(record.id)">
                                <a-button danger size="small">
                                    Xoá
                                </a-button>
                            </a-popconfirm>
                        </div>
                    </template>
                </template>
            </a-table>
    </AdminLayout>
</template>

<script setup>
import AdminLayout from "../../layouts/AdminLayout.vue";
import { ref, onMounted } from "vue";
import { message } from "ant-design-vue";
import { useRouter } from "vue-router";
import { formatDate } from "../../helpers/format";

const loading = ref(false);
const tableData = ref([]);
const total = ref(0);
const keyword = ref("");

const router = useRouter();

const pagination = ref({
    current: 1,
    pageSize: 10,
});

const sorter = ref({
    field: "createdAt",
    order: "desc",
});

const goEdit = (id) => {
    router.push(`/vehicles/${id}/edit`);
};

/**
 * Columns theo schema vehicles
 */
const columns = [
    {
        title: "Biển số",
        dataIndex: "licensePlate",
        sorter: true,
    },
    {
        title: "Loại xe",
        dataIndex: "vehicleType",
    },
    {
        title: "Đơn vị quản lý",
        dataIndex: "unitName",
    },
    {
        title: "Ngày tạo",
        dataIndex: "createdAt",
        key: "createdAt",
        sorter: true,
        responsive: ["lg"],
    },
    {
        title: "Hành động",
        key: "action",
        width: 160,
    },
];

const handleDelete = async (id) => {
    try {
        const res = await window.api.vehicle.delete(id);

        if (!res.ok) throw new Error(res.error);

        message.success("Đã xoá thành công");
        fetchData();
    } catch (err) {
        message.error(err.message || "Xoá thất bại");
    }
};

/**
 * Fetch data từ IPC
 */
const fetchData = async () => {
    loading.value = true;

    try {
        const res = await window.api.vehicle.list({
            page: pagination.value.current,
            pageSize: pagination.value.pageSize,
            sortField: sorter.value.field,
            sortOrder:
                sorter.value.order === "ascend" ? "asc" : "desc",
            keyword: keyword.value,
        });

        if (!res.ok) throw new Error(res.error);

        tableData.value = res.data.data;
        total.value = res.data.total;

    } catch (err) {
        message.error(err.message || "Không tải được dữ liệu");
    }

    loading.value = false;
};

/**
 * Table change (paginate + sort)
 */
const handleChange = (pag, filters, sort) => {
    pagination.value.current = pag.current;
    pagination.value.pageSize = pag.pageSize;

    if (sort.field) {
        sorter.value.field = sort.field;
        sorter.value.order = sort.order;
    }

    fetchData();
};

onMounted(fetchData);
</script>

<style scoped>
.mb-16 {
    margin-bottom: 16px;
}
</style>