<template>
    <AdminLayout>
        <div class="container">

            <!-- HEADER -->
            <div class="top">
                <div>
                    <h1 class="title">Vật Tư và Phụ Tùng</h1>
                    <p class="subtitle">
                        Quản lý vật tư trong kho garage
                    </p>
                </div>

                <router-link to="/materials/create">
                    <a-button type="primary">
                        + Thêm mới vật tư
                    </a-button>
                </router-link>
            </div>

            <!-- SEARCH -->
            <a-card class="mb-16">
                <a-input-search v-model:value="keyword" placeholder="Tìm theo tên vật tư..." enter-button allow-clear
                    @search="fetchData" />
            </a-card>

            <!-- TABLE -->
            <a-table :columns="columns" :data-source="tableData" :pagination="{
                total: total,
                current: pagination.current,
                pageSize: pagination.pageSize,
                showSizeChanger: true,
            }" :loading="loading" rowKey="id" bordered @change="handleChange" :scroll="{ x: 900 }" />

        </div>
    </AdminLayout>
</template>

<script setup>
import AdminLayout from "../../layouts/AdminLayout.vue";
import { ref, onMounted } from "vue";
import { message } from "ant-design-vue";

const loading = ref(false);
const tableData = ref([]);
const total = ref(0);
const keyword = ref("");

const pagination = ref({
    current: 1,
    pageSize: 10,
});

const sorter = ref({
    field: "createdAt",
    order: "desc",
});

/**
 * Columns đúng theo schema materials
 */
const columns = [
    {
        title: "Tên",
        dataIndex: "name",
        sorter: true,
    },
    {
        title: "Đơn vị",
        dataIndex: "unit",
    },
    {
        title: "Số lượng",
        dataIndex: "quantity",
        sorter: true,
    },
    {
        title: "Giá",
        dataIndex: "price",
        sorter: true,
        customRender: ({ text }) =>
            new Intl.NumberFormat("vi-VN").format(text) + " đ",
    },
    {
        title: "Nguồn",
        dataIndex: "source",
        responsive: ["md"],
    },
    {
        title: "Ngày tạo",
        dataIndex: "createdAt",
        sorter: true,
        responsive: ["lg"],
        customRender: ({ text }) =>
            new Date(text).toLocaleDateString("vi-VN"),
    },
];

/**
 * Fetch data từ IPC
 */
const fetchData = async () => {
    loading.value = true;

    try {
        const res = await window.api.material.list({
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
    margin-top: 4px;
}

.mb-16 {
    margin-bottom: 16px;
}
</style>