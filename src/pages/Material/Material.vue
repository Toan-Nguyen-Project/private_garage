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
            }" :loading="loading" rowKey="id" bordered @change="handleChange" :scroll="{ x: 900 }">
                <template #bodyCell="{ column, record }">

                    <template v-if="column.dataIndex === 'stock'">
                        <a-tag v-if="record.stock <= record.minStock" color="red">
                            {{ record.stock }}
                        </a-tag>

                        <span v-else>
                            {{ record.stock }}
                        </span>
                    </template>

                    <template v-if="column.key === 'createdAt'">
                        {{ formatDate(record.createdAt) }}
                    </template>

                    <template v-if="column.key === 'updatedAt'">
                        {{ formatDate(record.updatedAt) }}
                    </template>

                    <template v-if="column.key === 'action'">
                        <div class="action-wrapper">

                            <a-button type="primary" size="small" @click="goEdit(record.id)">
                                Sửa
                            </a-button>

                            <a-button size="small" @click="openImport(record)">
                                Nhập kho
                            </a-button>

                            <a-popconfirm title="Bạn chắc chắn muốn xoá?" ok-text="Xoá" cancel-text="Huỷ"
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

        <a-modal v-model:open="importModal" title="Nhập vật tư" @ok="submitImport" :confirm-loading="importLoading"
            ok-text="Lưu" cancel-text="Hủy">
            <a-form layout="vertical" :model="importForm">

                <a-form-item label="Số lượng">
                    <a-input-number v-model:value="importForm.quantity" style="width:100%" :min="1" />
                </a-form-item>

                <a-form-item label="Giá">
                    <a-input-number v-model:value="importForm.price" style="width:100%" />
                </a-form-item>

                <a-form-item label="Nguồn">
                    <a-input v-model:value="importForm.source" />
                </a-form-item>

            </a-form>
        </a-modal>
    </AdminLayout>
</template>

<script setup>
import AdminLayout from "../../layouts/AdminLayout.vue";
import { ref, onMounted, h } from "vue";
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
    order: "descend",
});


const importModal = ref(false)
const importLoading = ref(false)

const importForm = ref({
    materialId: null,
    quantity: 1,
    price: 0,
    source: "",
})

const openImport = (record) => {

    importForm.value = {
        materialId: record.id,
        quantity: 1,
        price: 0,
        source: "",
    }

    importModal.value = true
}

const submitImport = async () => {
    importLoading.value = true

    try {

        const payload = {
            materialId: importForm.value.materialId,
            quantity: importForm.value.quantity,
            price: importForm.value.price,
            source: importForm.value.source,
        }

        const res = await window.api.material.import(payload)

        if (!res.ok) throw new Error(res.error)

        message.success("Nhập kho thành công")

        importModal.value = false
        fetchData()

    } catch (err) {
        message.error(err.message || "Nhập kho thất bại")
    }

    importLoading.value = false
}

const goEdit = (id) => {
    router.push(`/materials/${id}/edit`);
};

const columns = [
    {
        title: "ID",
        dataIndex: "id",
        sorter: true,
        width: 80,
    },
    {
        title: "Tên vật tư",
        dataIndex: "name",
        sorter: true,
    },
    {
        title: "Đơn vị",
        dataIndex: "unit",
        width: 120,
    },
    {
        title: "Tồn kho",
        dataIndex: "stock",
        sorter: true,
        width: 120,
    },
    {
        title: "Tồn tối thiểu",
        dataIndex: "minStock",
        width: 140,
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
        width: 200,
    },
];

const handleDelete = async (id) => {
    try {
        const res = await window.api.material.delete(id);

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
.section-card {
    margin-bottom: 1rem;
}

.action-bar {
    display: flex;
    flex-direction: row;
    justify-content: flex-end;
    gap: 1rem;
}

.mb-16 {
    margin-bottom: 16px;
}
</style>