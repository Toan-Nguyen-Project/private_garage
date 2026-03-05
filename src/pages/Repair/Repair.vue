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
                    @search="fetchData" />
            </a-card>

            <!-- TABLE -->
            <a-table :columns="columns" :data-source="tableData" :pagination="{
                total: total,
                current: pagination.current,
                pageSize: pagination.pageSize,
                showSizeChanger: true,
            }" :loading="loading" rowKey="id" bordered @change="handleChange" :scroll="{ x: 1000 }">

                <template #bodyCell="{ column, record }">

                    <!-- STATUS -->
                    <template v-if="column.key === 'status'">
                        <a-tag :color="statusColor(record.status)">
                            {{ statusLabel(record.status) }}
                        </a-tag>
                    </template>

                    <!-- ENTRY TIME -->
                    <template v-if="column.key === 'entryTime'">
                        {{ formatDate(record.entryTime) }}
                    </template>

                    <template v-if="column.dataIndex === 'reason'">
                        <a-tag :color="reasonMap[record.reason]?.color || 'default'">
                            {{ reasonMap[record.reason]?.text || record.reason }}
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
import AdminLayout from "../../layouts/AdminLayout.vue";
import { ref, onMounted } from "vue";
import { message } from "ant-design-vue";
import { useRouter } from "vue-router";
import { reasonMap } from "../../constant/enum";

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
    field: "entryTime",
    order: "desc",
});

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
        title: "Đơn vị",
        dataIndex: "unitName",
        responsive: ["md"],
    },
    {
        title: "Thời gian vào",
        dataIndex: "entryTime",
        key: "entryTime",
        sorter: true,
    },
    {
        title: "Trạng thái",
        dataIndex: "status",
        key: "status",
    },
    {
        title: "Lý do",
        dataIndex: "reason",
        responsive: ["lg"],
    },
    {
        title: "Hành động",
        key: "action",
        width: 200,
    },
];

const statusLabel = (status) => {
    const map = {
        pending_intake: "Chờ tiếp nhận",
        repairing: "Đang sửa",
        waiting_parts: "Chờ vật tư",
        completed: "Hoàn thành",
    };

    return map[status] || status;
};

const statusColor = (status) => {
    const map = {
        pending_intake: "orange",
        repairing: "blue",
        waiting_parts: "purple",
        completed: "green",
    };

    return map[status] || "default";
};

const formatDate = (date) => {
    return new Date(date).toLocaleString("vi-VN");
};

const goDetail = (id) => {
    router.push(`/repairs/${id}`);
};

const goEdit = (id) => {
    router.push(`/repairs/${id}/edit`);
};

const fetchData = async () => {
    loading.value = true;

    try {
        const res = await window.api.repair.list({
            page: pagination.value.current,
            pageSize: pagination.value.pageSize,
            sortField: sorter.value.field,
            sortOrder: sorter.value.order === "ascend" ? "asc" : "desc",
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