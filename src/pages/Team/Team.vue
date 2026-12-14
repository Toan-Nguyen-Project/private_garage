<template>
    <AdminLayout>
        <PageHeader title="Thợ sửa chữa" subtitle="Danh sách thợ có thể phân công vào các phiếu sửa chữa">
            <template #extra>
                <a-button type="primary" @click="router.push('/teams/create')">
                    <template #icon>
                        <PlusOutlined />
                    </template>
                    Thêm thợ
                </a-button>
            </template>
        </PageHeader>

        <a-card>
            <div class="toolbar">
                <a-input-search v-model:value="keyword" class="toolbar__search" placeholder="Tìm theo tên thợ"
                    allow-clear @search="() => fetchData(true)" />
            </div>

            <a-table :columns="columns" :data-source="tableData" :loading="loading" rowKey="id"
                :pagination="paginationConfig(total, pagination)" @change="handleChange"
                :locale="{ emptyText: 'Chưa có thợ nào' }">
                <template #bodyCell="{ column, record }">
                    <template v-if="column.key === 'name'">
                        <div class="member">
                            <a-avatar :size="30" class="member__avatar">{{ record.name?.trim().split(" ").pop()?.charAt(0) }}</a-avatar>
                            <span class="member__name">{{ record.name }}</span>
                        </div>
                    </template>

                    <template v-else-if="column.key === 'rank' || column.key === 'position'">
                        <span v-if="record[column.key]">{{ record[column.key] }}</span>
                        <span v-else class="muted">—</span>
                    </template>

                    <template v-else-if="column.key === 'action'">
                        <div class="table-actions">
                            <a-button type="link" size="small" @click="router.push(`/teams/${record.id}/edit`)">
                                <template #icon>
                                    <EditOutlined />
                                </template>
                                Sửa
                            </a-button>

                            <a-popconfirm :title="`Xóa thợ ${record.name}?`" ok-text="Xóa" cancel-text="Hủy"
                                :ok-button-props="{ danger: true }" @confirm="handleDelete(record.id)">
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
import { applyTableChange, paginationConfig, toSortOrder, type SortState } from "../../helpers/table.ts";
import { errorMessage } from "../../helpers/error.ts";
import type { ChannelResult } from "../../shared/ipcContract.ts";
import type { TableColumnsType, TableProps } from "ant-design-vue";

const router = useRouter();

const loading = ref(false);
const tableData = ref<ChannelResult<"teamMember:list">["data"]>([]);
const total = ref(0);
const keyword = ref("");

const pagination = ref({ current: 1, pageSize: 10 });
const sorter = ref<SortState>({ field: "name", order: "ascend" });

const columns: TableColumnsType = [
    { title: "Họ và tên", dataIndex: "name", key: "name", sorter: true, defaultSortOrder: "ascend" },
    { title: "Cấp bậc", dataIndex: "rank", key: "rank" },
    { title: "Chức vụ / chuyên môn", dataIndex: "position", key: "position" },
    { title: "", key: "action", width: 170 },
];

const fetchData = async (resetPage = false) => {
    if (resetPage) pagination.value.current = 1;
    loading.value = true;

    try {
        const res = await window.api.teamMember.list({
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

const handleDelete = async (id: number) => {
    const res = await window.api.teamMember.delete(id);

    if (!res.ok) {
        message.error(res.error);
        return;
    }

    message.success("Đã xóa thợ");
    fetchData();
};

onMounted(() => fetchData());
</script>

<style scoped>
.member {
    display: flex;
    align-items: center;
    gap: 10px;
}

.member__avatar {
    flex-shrink: 0;
    color: var(--brand-dark);
    background: var(--brand-soft);
    font-weight: 600;
}

.member__name {
    font-weight: 500;
}
</style>
