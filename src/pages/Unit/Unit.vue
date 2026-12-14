<template>
    <AdminLayout>
        <PageHeader title="Đơn vị" subtitle="Các đơn vị quản lý xe gửi vào xưởng">
            <template #extra>
                <a-button type="primary" @click="router.push('/units/create')">
                    <template #icon>
                        <PlusOutlined />
                    </template>
                    Thêm đơn vị
                </a-button>
            </template>
        </PageHeader>

        <a-card>
            <div class="toolbar">
                <a-input-search v-model:value="keyword" class="toolbar__search" placeholder="Tìm theo tên đơn vị"
                    allow-clear @search="() => fetchData(true)" />
            </div>

            <a-table :columns="columns" :data-source="tableData" :pagination="paginationConfig(total, pagination)"
                :loading="loading" rowKey="id" @change="handleChange"
                :locale="{ emptyText: 'Chưa có đơn vị nào' }">
                <template #bodyCell="{ column, record }">
                    <template v-if="column.key === 'name'">
                        <span class="strong">{{ record.name }}</span>
                    </template>

                    <template v-else-if="column.key === 'createdAt'">
                        {{ formatDate(record.createdAt) }}
                    </template>

                    <template v-else-if="column.key === 'action'">
                        <div class="table-actions">
                            <a-button type="link" size="small" @click="router.push(`/units/${record.id}/edit`)">
                                <template #icon>
                                    <EditOutlined />
                                </template>
                                Sửa
                            </a-button>

                            <a-popconfirm :title="`Xóa đơn vị &quot;${record.name}&quot;?`" ok-text="Xóa"
                                cancel-text="Hủy" :ok-button-props="{ danger: true }" @confirm="deleteUnit(record.id)">
                                <a-button type="link" size="small" danger>
                                    <template #icon>
                                        <DeleteOutlined />
                                    </template>
                                    Xóa
                                </a-button>
                            </a-popconfirm>
                        </div>
                    </template>
                </template>
            </a-table>
        </a-card>
    </AdminLayout>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { message } from "ant-design-vue";
import { useRouter } from "vue-router";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons-vue";
import AdminLayout from "../../layouts/AdminLayout.vue";
import PageHeader from "../../components/PageHeader.vue";
import { formatDate } from "../../helpers/format.js";
import { applyTableChange, paginationConfig, toSortOrder, type SortState } from "../../helpers/table.ts";
import { errorMessage } from "../../helpers/error.ts";
import type { ChannelResult } from "../../shared/ipcContract.ts";
import type { TableColumnsType, TableProps } from "ant-design-vue";

const router = useRouter();

const loading = ref(false);
const tableData = ref<ChannelResult<"unit:list">["data"]>([]);
const total = ref(0);
const keyword = ref("");

const pagination = ref({ current: 1, pageSize: 10 });
const sorter = ref<SortState>({ field: "createdAt", order: "descend" });

const columns: TableColumnsType = [
    { title: "Mã", dataIndex: "id", key: "id", sorter: true, width: 90 },
    { title: "Tên đơn vị", dataIndex: "name", key: "name", sorter: true },
    { title: "Ngày tạo", dataIndex: "createdAt", key: "createdAt", sorter: true, defaultSortOrder: "descend", width: 220 },
    { title: "", key: "action", width: 170 },
];

const fetchData = async (resetPage = false) => {
    if (resetPage) pagination.value.current = 1;
    loading.value = true;

    try {
        const res = await window.api.unit.list({
            page: pagination.value.current,
            pageSize: pagination.value.pageSize,
            sortField: sorter.value.field,
            sortOrder: toSortOrder(sorter.value.order),
            keyword: keyword.value,
        });

        if (!res.ok) throw new Error(res.error);

        tableData.value = res.data.data;
        total.value = res.data.total;
    } catch (err) {
        message.error(errorMessage(err, "Không tải được dữ liệu"));
    } finally {
        loading.value = false;
    }
};

const handleChange: TableProps["onChange"] = (pag, _filters, sort) => {
    applyTableChange(pagination.value, sorter.value, pag, sort);

    fetchData();
};

const deleteUnit = async (id: number) => {
    try {
        const res = await window.api.unit.delete(id);

        if (!res.ok) throw new Error(res.error);

        message.success("Đã xóa đơn vị");
        fetchData();
    } catch (err) {
        message.error(errorMessage(err));
    }
};

onMounted(() => fetchData());
</script>

<style scoped>
.strong {
    font-weight: 500;
}
</style>
