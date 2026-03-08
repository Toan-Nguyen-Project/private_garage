<script setup>
import { ref, onMounted } from "vue";
import { message } from "ant-design-vue";
import { useRouter } from "vue-router";
import AdminLayout from "../../layouts/AdminLayout.vue";

const router = useRouter();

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

const columns = [
    {
        title: "Tên tổ",
        dataIndex: "name",
        sorter: true,
    },
    {
        title: "Tổ trưởng",
        dataIndex: "leaderName",
    },
    {
        title: "Số thành viên",
        dataIndex: "memberCount",
    },
    {
        title: "Mô tả",
        dataIndex: "description",
    },
    {
        title: "Ngày tạo",
        dataIndex: "createdAt",
        sorter: true,
    },
    {
        title: "Hành động",
        key: "action",
        width: 160,
    },
];

const fetchData = async () => {
    loading.value = true;

    const res = await window.api.team.list({
        page: pagination.value.current,
        pageSize: pagination.value.pageSize,
        sortField: sorter.value.field,
        sortOrder: sorter.value.order === "ascend" ? "asc" : "desc",
        keyword: keyword.value,
    });

    if (!res.ok) {
        message.error(res.error);
        loading.value = false;
        return;
    }

    tableData.value = res.data.data;
    total.value = res.data.total;

    loading.value = false;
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

const goEdit = (id) => {
    router.push(`/teams/${id}/edit`);
};

const handleDelete = async (id) => {
    const res = await window.api.team.delete(id);

    if (!res.ok) {
        message.error(res.error);
        return;
    }

    message.success("Đã xoá tổ sửa chữa");
    fetchData();
};

onMounted(fetchData);
</script>

<template>
    <AdminLayout>
        <div class="container">

            <!-- HEADER -->
            <div class="top">
                <div>
                    <h1 class="title">Tổ sửa chữa</h1>
                    <p class="subtitle">
                        Quản lý các tổ sửa chữa trong xưởng
                    </p>
                </div>

                <router-link to="/teams/create">
                    <a-button type="primary">
                        + Thêm tổ
                    </a-button>
                </router-link>
            </div>

            <!-- SEARCH -->
            <a-card class="mb-16">
                <a-input-search v-model:value="keyword" placeholder="Tìm theo tên tổ..." enter-button allow-clear
                    @search="fetchData" />
            </a-card>

            <!-- TABLE -->
            <a-table :columns="columns" :data-source="tableData" :loading="loading" rowKey="id" bordered :pagination="{
                total: total,
                current: pagination.current,
                pageSize: pagination.pageSize,
                showSizeChanger: true
            }" @change="handleChange">

                <template #bodyCell="{ column, record }">

                    <template v-if="column.key === 'action'">
                        <div class="action-wrapper">

                            <a-button type="primary" size="small" @click="goEdit(record.id)">
                                Sửa
                            </a-button>

                            <a-popconfirm title="Bạn chắc chắn muốn xoá tổ này?" ok-text="Xoá" cancel-text="Huỷ"
                                ok-type="danger" @confirm="handleDelete(record.id)">
                                <a-button danger size="small">
                                    Xoá
                                </a-button>
                            </a-popconfirm>

                        </div>
                    </template>

                </template>

            </a-table>

        </div>
    </AdminLayout>
</template>